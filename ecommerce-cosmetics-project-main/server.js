require('dotenv').config()

const crypto = require('node:crypto')
const path = require('node:path')
const express = require('express')
const bcrypt = require('bcryptjs')
const { rateLimit } = require('express-rate-limit')

const app = express()
const port = Number(process.env.PORT || 3000)
const sessionDurationMs = 8 * 60 * 60 * 1000
const sessions = new Map()

const STAFF_ROLES = new Set(['admin', 'manager', 'staff'])
const ALLOWED_ROLES = new Set(['admin', 'manager', 'staff', 'customer'])
const ROLE_HOME = {
  admin: '/pages/admin/index.html',
  manager: '/pages/admin/index.html',
  staff: '/pages/admin/index.html',
  customer: '/pages/profile/index.html'
}
const ROLE_PERMISSIONS = {
  admin: ['*'],
  manager: [
    'customers:read',
    'customers:write',
    'orders:read',
    'orders:update',
    'categories:read',
    'categories:write',
    'shipments:read',
    'shipments:write',
    'payments:read',
    'payments:write',
    'products:read',
    'products:write',
    'services:read',
    'services:write'
  ],
  staff: [
    'customers:read',
    'orders:read',
    'orders:update'
  ],
  customer: ['profile:self', 'orders:self']
}

const getHomeByRole = (role) => ROLE_HOME[role] || '/'
const getPermissionsByRole = (role) => ROLE_PERMISSIONS[role] || []
const hasPermission = (role, permission) => {
  const perms = getPermissionsByRole(role)
  return perms.includes('*') || perms.includes(permission)
}

function getSessionToken(req) {
  const cookie = (req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('teavento_session='))
  return cookie ? cookie.slice('teavento_session='.length) : null
}

function getSessionAccount(req) {
  const token = getSessionToken(req)
  if (!token) return null
  const session = sessions.get(token)
  if (!session) return null
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token)
    return null
  }
  return session.account
}

function createSession(account) {
  const now = Date.now()
  for (const [token, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(token)
  }
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, { account, expiresAt: now + sessionDurationMs })
  return token
}

function setSessionCookie(res, token) {
  res.cookie('teavento_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionDurationMs
  })
}

function clearSessionCookie(res) {
  res.clearCookie('teavento_session', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  })
}

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng thử lại sau.' })
})

async function startServer() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY before starting the server.')
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabaseSecretKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })

  app.use(express.json({ limit: '64kb' }))

  const profileColumns = 'account_id, full_name, phone, address, company_name, updated_at'
  const serviceColumns = 'id, category_id, name, description, price_per_guest, min_guests, image_url, is_featured, metadata'

  function requireCustomer(req, res, next) {
    const user = getSessionAccount(req)
    if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập để xem hồ sơ.' })
    if (user.role !== 'customer') return res.status(403).json({ error: 'Chỉ khách hàng mới có hồ sơ này.' })
    req.customer = user
    next()
  }

  function requireStaff(req, res, next) {
    const user = getSessionAccount(req)
    if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' })
    if (!STAFF_ROLES.has(user.role)) return res.status(403).json({ error: 'Bạn không có quyền quản trị.' })
    req.admin = user
    next()
  }

  function requirePermission(permission) {
    return (req, res, next) => {
      const user = req.admin || getSessionAccount(req)
      if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' })
      if (!hasPermission(user.role, permission)) {
        return res.status(403).json({ error: 'Vai trò hiện tại không có quyền thực hiện thao tác này.' })
      }
      req.admin = user
      next()
    }
  }

  function requireAdminOnly(req, res, next) {
    const user = req.admin || getSessionAccount(req)
    if (!user) return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' })
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Chỉ tài khoản admin mới có quyền thực hiện thao tác này.' })
    }
    req.admin = user
    next()
  }

  function parseRecordId(value) {
    const id = Number(value)
    return Number.isSafeInteger(id) && id > 0 ? id : null
  }

  async function assertCategoryExists(categoryId) {
    if (categoryId == null) return true
    const { data, error } = await supabase
      .from('categories')
      .select('id')
      .eq('id', categoryId)
      .maybeSingle()
    if (error) throw error
    return Boolean(data)
  }

  function parseCategoryInput(body) {
    if (!body || typeof body !== 'object') return null
    if (typeof body.name !== 'string' || typeof body.slug !== 'string') return null
    if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') return null

    const name = body.name.trim()
    const slug = body.slug.trim().toLowerCase()
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    if (!name || name.length > 150 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || description.length > 1000) {
      return null
    }
    return { name, slug, description: description || null }
  }

  function parseShipmentInput(body) {
    if (!body || typeof body !== 'object') return null
    const shipmentType = typeof body.shipment_type === 'string' ? body.shipment_type.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    if (!shipmentType || shipmentType.length > 100 || description.length > 1000) return null
    return { shipment_type: shipmentType, description: description || null }
  }

  function parsePaymentMethodInput(body) {
    if (!body || typeof body !== 'object') return null
    const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const isActive = body.is_active === true || body.is_active === 'true' || body.is_active === 1
    if (!code || code.length > 100 || !name || name.length > 255 || description.length > 2000) return null
    return { code, name, description: description || null, is_active: isActive }
  }

  function parseProductInput(body) {
    if (!body || typeof body !== 'object') return null
    const productCode = typeof body.product_code === 'string' ? body.product_code.trim() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const category = typeof body.category === 'string' ? body.category.trim() : ''
    const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
    const price = Number(body.price)
    const stockQuantity = Number(body.stock_quantity)
    const isActive = body.is_active === true || body.is_active === 'true' || body.is_active === 1

    if (!productCode || productCode.length > 100 || !name || name.length > 255) return null
    if (description.length > 5000 || category.length > 150 || imageUrl.length > 1000) return null
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stockQuantity) || stockQuantity < 0) return null

    return {
      product_code: productCode,
      name,
      description: description || null,
      price,
      stock_quantity: stockQuantity,
      category: category || null,
      image_url: imageUrl || null,
      is_active: isActive
    }
  }

  function parseServiceMetadata(raw) {
    if (!raw || typeof raw !== 'object') {
      return { badge: null, lead_time: '48 giờ', image_alt: null, gallery: [], sample_menu: [], packages: [] }
    }
    const badge = typeof raw.badge === 'string' ? raw.badge.trim().slice(0, 80) || null : null
    const leadTime = typeof raw.lead_time === 'string' ? raw.lead_time.trim().slice(0, 40) || '48 giờ' : '48 giờ'
    const imageAlt = typeof raw.image_alt === 'string' ? raw.image_alt.trim().slice(0, 160) || null : null
    const gallery = Array.isArray(raw.gallery)
      ? raw.gallery.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim().slice(0, 500)).slice(0, 12)
      : []
    const sampleMenu = Array.isArray(raw.sample_menu)
      ? raw.sample_menu.filter((m) => typeof m === 'string' && m.trim()).map((m) => m.trim().slice(0, 150)).slice(0, 50)
      : []
    const packages = Array.isArray(raw.packages)
      ? raw.packages
          .map((p) => ({
            name: typeof p?.name === 'string' ? p.name.trim().slice(0, 80) : '',
            price: Math.max(0, Number(p?.price) || 0),
            unit: typeof p?.unit === 'string' ? p.unit.trim().slice(0, 20) || '/khách' : '/khách',
            description: typeof p?.description === 'string' ? p.description.trim().slice(0, 300) : '',
            is_recommended: Boolean(p?.is_recommended)
          }))
          .filter((p) => p.name)
          .slice(0, 12)
      : []

    return { badge, lead_time: leadTime, image_alt: imageAlt, gallery, sample_menu: sampleMenu, packages }
  }

  function parseServiceInput(body) {
    if (!body || typeof body !== 'object') return null
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const imageUrl = typeof body.image_url === 'string' ? body.image_url.trim() : ''
    const hasCategory = body.category_id !== undefined && body.category_id !== null && body.category_id !== ''
    const categoryId = hasCategory ? parseRecordId(body.category_id) : null
    const pricePerGuest = Number(body.price_per_guest)
    const minGuests = Number(body.min_guests)
    const isFeatured = body.is_featured === true || body.is_featured === 'true' || body.is_featured === 1
    const metadata = parseServiceMetadata(body.metadata)

    if (!name || name.length > 150) return null
    if (description.length > 1500 || imageUrl.length > 500) return null
    if (hasCategory && !categoryId) return null
    if (!Number.isFinite(pricePerGuest) || pricePerGuest < 0) return null
    if (!Number.isInteger(minGuests) || minGuests < 1) return null

    return {
      category_id: categoryId,
      name,
      description: description || null,
      image_url: imageUrl || null,
      price_per_guest: pricePerGuest,
      min_guests: minGuests,
      is_featured: isFeatured,
      metadata
    }
  }

  function parseProfileFields(body) {
    const b = body && typeof body === 'object' ? body : {}
    if (
      typeof b.full_name !== 'string' ||
      (b.phone !== undefined && b.phone !== null && typeof b.phone !== 'string') ||
      (b.address !== undefined && b.address !== null && typeof b.address !== 'string') ||
      (b.company_name !== undefined && b.company_name !== null && typeof b.company_name !== 'string')
    ) {
      return null
    }
    const fullName = b.full_name.trim()
    const phone = (b.phone || '').trim()
    const address = (b.address || '').trim()
    const companyName = (b.company_name || '').trim()
    if (!fullName || fullName.length > 150 || phone.length > 30 || address.length > 500 || companyName.length > 150) {
      return null
    }
    return {
      full_name: fullName,
      phone: phone || null,
      address: address || null,
      company_name: companyName || null,
      updated_at: new Date().toISOString()
    }
  }

  app.get('/api/admin/customers', requireStaff, requirePermission('customers:read'), async (_req, res) => {
    const { data: customers, error } = await supabase
      .from('accounts')
      .select('id, username, email, is_active, created_at, profiles(account_id, full_name, phone, address, company_name, updated_at)')
      .eq('role', 'customer')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase admin customer lookup failed:', error.message)
      return res.status(500).json({ error: 'Không thể tải danh sách khách hàng.' })
    }
    return res.json({ customers })
  })

  app.post('/api/admin/customers', requireStaff, requireAdminOnly, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const username = typeof body.username === 'string' ? body.username.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!username || username.length > 80 || !email || email.length > 254 || password.length < 8) {
      return res.status(400).json({ error: 'Thông tin khách hàng không hợp lệ (mật khẩu tối thiểu 8 ký tự).' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const { data: account, error } = await supabase
      .from('accounts')
      .insert({ username, email, password_hash: passwordHash, role: 'customer', is_active: true })
      .select('id, username, email, role, is_active, created_at')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Email hoặc username đã tồn tại.' })
      console.error('Supabase create customer failed:', error)
      return res.status(500).json({ error: 'Không thể thêm khách hàng.' })
    }
    return res.status(201).json({ customer: account })
  })

  app.patch('/api/admin/customers/:id', requireStaff, requirePermission('customers:write'), async (req, res) => {
    const accountId = parseRecordId(req.params.id)
    if (!accountId) return res.status(400).json({ error: 'Mã khách hàng không hợp lệ.' })

    const fields = parseProfileFields(req.body)
    if (!fields) {
      return res.status(400).json({ error: 'Vui lòng kiểm tra họ tên, số điện thoại, địa chỉ và tên công ty.' })
    }

    const { data: account, error: accountError } = await supabase
      .from('accounts')
      .select('id')
      .eq('id', accountId)
      .eq('role', 'customer')
      .maybeSingle()

    if (accountError) return res.status(500).json({ error: 'Không thể xác minh khách hàng.' })
    if (!account) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' })

    const { data: profile, error } = await supabase
      .from('profiles')
      .upsert({ account_id: accountId, ...fields }, { onConflict: 'account_id' })
      .select(profileColumns)
      .single()

    if (error) return res.status(500).json({ error: 'Không thể cập nhật thông tin khách hàng.' })
    return res.json({ profile })
  })

  app.delete('/api/admin/customers/:id', requireStaff, requireAdminOnly, async (req, res) => {
    const accountId = parseRecordId(req.params.id)
    if (!accountId) return res.status(400).json({ error: 'Mã khách hàng không hợp lệ.' })

    const { data: account, error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', accountId)
      .eq('role', 'customer')
      .select('id')
      .maybeSingle()

    if (error) {
      console.error('Supabase delete customer failed:', error)
      return res.status(500).json({ error: 'Không thể xóa khách hàng.' })
    }
    if (!account) return res.status(404).json({ error: 'Không tìm thấy khách hàng.' })
    return res.json({ success: true })
  })

  app.get('/api/admin/orders', requireStaff, requirePermission('orders:read'), async (_req, res) => {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('id, order_code, account_id, event_date, setup_time_slot, event_address, district, guest_count, subtotal, discount_amount, total_amount, order_status, payment_status, payment_method_id, notes, shipment_type, created_at, order_items(id, service_name, package_name, quantity, line_total)')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải danh sách đơn hàng.' })
    if (!orders.length) return res.json({ orders: [] })

    const accountIds = [...new Set(orders.map((order) => order.account_id))]
    const [accountsResult, profilesResult, shipmentsResult, paymentMethodsResult] = await Promise.all([
      supabase.from('accounts').select('id, username, email').in('id', accountIds),
      supabase.from('profiles').select('account_id, full_name, phone').in('account_id', accountIds),
      supabase.from('shipment').select('shipment_type, description'),
      supabase.from('payment_methods').select('id, code, name')
    ])

    if (accountsResult.error || profilesResult.error || shipmentsResult.error || paymentMethodsResult.error) {
      return res.status(500).json({ error: 'Không thể tải thông tin khách hàng của đơn hàng.' })
    }

    const accountsById = new Map(accountsResult.data.map((a) => [String(a.id), a]))
    const profilesByAccountId = new Map(profilesResult.data.map((p) => [String(p.account_id), p]))
    const shipmentsByType = new Map((shipmentsResult.data || []).map((shipment) => [String(shipment.shipment_type), shipment.description]))
    const paymentMethodsById = new Map((paymentMethodsResult.data || []).map((method) => [String(method.id), method]))

    return res.json({
      orders: orders.map((order) => ({
        ...order,
        shipment_description: shipmentsByType.get(String(order.shipment_type)) || null,
        payment_method: paymentMethodsById.get(String(order.payment_method_id)) || null,
        customer: {
          ...accountsById.get(String(order.account_id)),
          ...profilesByAccountId.get(String(order.account_id))
        }
      }))
    })
  })

  app.get('/api/admin/bookings', requireStaff, requirePermission('bookings:read'), async (_req, res) => {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('id, customer_name, company_name, phone, email, service_id, event_date, event_time, location, guest_count, total_price, notes, status, created_at')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải các yêu cầu đặt tiệc cũ.' })
    if (!bookings.length) return res.json({ bookings: [] })

    const serviceIds = [...new Set(bookings.map((b) => b.service_id).filter(Boolean))]
    let servicesById = new Map()
    if (serviceIds.length) {
      const { data: services, error: serviceError } = await supabase
        .from('services')
        .select('id, name')
        .in('id', serviceIds)
      if (serviceError) return res.status(500).json({ error: 'Không thể tải thông tin dịch vụ của yêu cầu đặt tiệc.' })
      servicesById = new Map(services.map((s) => [String(s.id), s.name]))
    }

    return res.json({
      bookings: bookings.map((b) => ({ ...b, service_name: servicesById.get(String(b.service_id)) || null }))
    })
  })

  app.patch('/api/admin/orders/:id/status', requireStaff, requirePermission('orders:update'), async (req, res) => {
    const orderId = parseRecordId(req.params.id)
    const requestedStatus = req.body && req.body.order_status
    const validStatuses = ['pending', 'assigned', 'setting_up', 'completed', 'cancelled']
    if (!orderId || !validStatuses.includes(requestedStatus)) {
      return res.status(400).json({ error: 'Mã đơn hàng hoặc trạng thái không hợp lệ.' })
    }

    const { data: currentOrder, error: lookupError } = await supabase
      .from('orders')
      .select('id, order_status')
      .eq('id', orderId)
      .maybeSingle()

    if (lookupError) return res.status(500).json({ error: 'Không thể xác minh đơn hàng.' })
    if (!currentOrder) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' })

    const transitions = {
      pending: ['assigned', 'cancelled'],
      assigned: ['setting_up', 'cancelled'],
      setting_up: ['completed', 'cancelled'],
      completed: [],
      cancelled: []
    }
    if (
      requestedStatus !== currentOrder.order_status &&
      !(transitions[currentOrder.order_status] || []).includes(requestedStatus)
    ) {
      return res.status(409).json({ error: 'Trạng thái đơn hàng không thể chuyển theo luồng hiện tại.' })
    }
    if (requestedStatus === currentOrder.order_status) return res.json({ order: currentOrder })

    const { data: order, error } = await supabase
      .from('orders')
      .update({ order_status: requestedStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select('id, order_code, order_status, updated_at')
      .single()

    if (error) return res.status(500).json({ error: 'Không thể cập nhật trạng thái đơn hàng.' })
    return res.json({ order })
  })

  app.get('/api/admin/categories', requireStaff, requirePermission('categories:read'), async (_req, res) => {
    const [categoriesResult, servicesResult] = await Promise.all([
      supabase.from('categories').select('id, name, slug, description, created_at').order('name'),
      supabase.from('services').select('id, category_id')
    ])

    if (categoriesResult.error || servicesResult.error) {
      return res.status(500).json({ error: 'Không thể tải danh mục sản phẩm.' })
    }

    const countByCategoryId = new Map()
    for (const service of servicesResult.data || []) {
      if (service.category_id == null) continue
      const key = String(service.category_id)
      countByCategoryId.set(key, (countByCategoryId.get(key) || 0) + 1)
    }

    const categories = (categoriesResult.data || []).map((category, index) => ({
      ...category,
      sort_order: index + 1,
      services_count: countByCategoryId.get(String(category.id)) || 0
    }))

    return res.json({ categories })
  })

  app.post('/api/admin/categories', requireStaff, requirePermission('categories:write'), async (req, res) => {
    const categoryInput = parseCategoryInput(req.body)
    if (!categoryInput) return res.status(400).json({ error: 'Tên, slug hoặc mô tả danh mục không hợp lệ.' })

    const { data: category, error } = await supabase
      .from('categories')
      .insert(categoryInput)
      .select('id, name, slug, description, created_at')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Slug danh mục đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể tạo danh mục.' })
    }
    return res.status(201).json({ category: { ...category, sort_order: 0, services_count: 0 } })
  })

  app.patch('/api/admin/categories/:id', requireStaff, requirePermission('categories:write'), async (req, res) => {
    const categoryId = parseRecordId(req.params.id)
    const categoryInput = parseCategoryInput(req.body)
    if (!categoryId || !categoryInput) return res.status(400).json({ error: 'Mã hoặc dữ liệu danh mục không hợp lệ.' })

    const { data: category, error } = await supabase
      .from('categories')
      .update(categoryInput)
      .eq('id', categoryId)
      .select('id, name, slug, description, created_at')
      .maybeSingle()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Slug danh mục đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể cập nhật danh mục.' })
    }
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục.' })
    return res.json({ category })
  })

  app.delete('/api/admin/categories/:id', requireStaff, requirePermission('categories:write'), async (req, res) => {
    const categoryId = parseRecordId(req.params.id)
    if (!categoryId) return res.status(400).json({ error: 'Mã danh mục không hợp lệ.' })

    const { data: category, error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId)
      .select('id')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể xóa danh mục.' })
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục.' })
    return res.json({ success: true })
  })

  app.get('/api/admin/shipments', requireStaff, requirePermission('shipments:read'), async (_req, res) => {
    const { data: shipments, error } = await supabase
      .from('shipment')
      .select('shipment_type, description')
      .order('shipment_type')

    if (error) return res.status(500).json({ error: 'Không thể tải danh mục vận chuyển.' })
    return res.json({ shipments: shipments || [] })
  })

  app.post('/api/admin/shipments', requireStaff, requirePermission('shipments:write'), async (req, res) => {
    const payload = parseShipmentInput(req.body)
    if (!payload) return res.status(400).json({ error: 'Dữ liệu hình thức vận chuyển không hợp lệ.' })

    const { data: shipment, error } = await supabase
      .from('shipment')
      .insert(payload)
      .select('shipment_type, description')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Loại vận chuyển đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể tạo hình thức vận chuyển.' })
    }
    return res.status(201).json({ shipment })
  })

  app.patch('/api/admin/shipments/:shipmentType', requireStaff, requirePermission('shipments:write'), async (req, res) => {
    const shipmentType = String(req.params.shipmentType || '').trim()
    const payload = parseShipmentInput(req.body)
    if (!shipmentType || !payload) return res.status(400).json({ error: 'Loại hoặc dữ liệu vận chuyển không hợp lệ.' })

    const { data: shipment, error } = await supabase
      .from('shipment')
      .update({ description: payload.description })
      .eq('shipment_type', shipmentType)
      .select('shipment_type, description')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể cập nhật hình thức vận chuyển.' })
    if (!shipment) return res.status(404).json({ error: 'Không tìm thấy hình thức vận chuyển.' })
    return res.json({ shipment })
  })

  app.delete('/api/admin/shipments/:shipmentType', requireStaff, requirePermission('shipments:write'), async (req, res) => {
    const shipmentType = String(req.params.shipmentType || '').trim()
    if (!shipmentType) return res.status(400).json({ error: 'Loại vận chuyển không hợp lệ.' })

    const { data: shipment, error } = await supabase
      .from('shipment')
      .delete()
      .eq('shipment_type', shipmentType)
      .select('shipment_type')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể xóa hình thức vận chuyển.' })
    if (!shipment) return res.status(404).json({ error: 'Không tìm thấy hình thức vận chuyển.' })
    return res.json({ success: true })
  })

  app.get('/api/admin/payment-methods', requireStaff, requirePermission('payments:read'), async (_req, res) => {
    const { data: methods, error } = await supabase
      .from('payment_methods')
      .select('id, code, name, description, is_active, created_at')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải hình thức thanh toán.' })
    return res.json({ paymentMethods: methods || [] })
  })

  app.post('/api/admin/payment-methods', requireStaff, requirePermission('payments:write'), async (req, res) => {
    const payload = parsePaymentMethodInput(req.body)
    if (!payload) return res.status(400).json({ error: 'Dữ liệu hình thức thanh toán không hợp lệ.' })

    const { data: method, error } = await supabase
      .from('payment_methods')
      .insert(payload)
      .select('id, code, name, description, is_active, created_at')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Mã hình thức thanh toán đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể thêm hình thức thanh toán.' })
    }
    return res.status(201).json({ paymentMethod: method })
  })

  app.patch('/api/admin/payment-methods/:id', requireStaff, requirePermission('payments:write'), async (req, res) => {
    const methodId = parseRecordId(req.params.id)
    const payload = parsePaymentMethodInput(req.body)
    if (!methodId || !payload) return res.status(400).json({ error: 'Mã hoặc dữ liệu hình thức thanh toán không hợp lệ.' })

    const { data: method, error } = await supabase
      .from('payment_methods')
      .update(payload)
      .eq('id', methodId)
      .select('id, code, name, description, is_active, created_at')
      .maybeSingle()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Mã hình thức thanh toán đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể cập nhật hình thức thanh toán.' })
    }
    if (!method) return res.status(404).json({ error: 'Không tìm thấy hình thức thanh toán.' })
    return res.json({ paymentMethod: method })
  })

  app.delete('/api/admin/payment-methods/:id', requireStaff, requirePermission('payments:write'), async (req, res) => {
    const methodId = parseRecordId(req.params.id)
    if (!methodId) return res.status(400).json({ error: 'Mã hình thức thanh toán không hợp lệ.' })

    const { data: method, error } = await supabase
      .from('payment_methods')
      .delete()
      .eq('id', methodId)
      .select('id')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể xóa hình thức thanh toán.' })
    if (!method) return res.status(404).json({ error: 'Không tìm thấy hình thức thanh toán.' })
    return res.json({ success: true })
  })

  app.get('/api/admin/products', requireStaff, requirePermission('products:read'), async (_req, res) => {
    const { data: products, error } = await supabase
      .from('products')
      .select('id, product_code, name, description, price, stock_quantity, category, image_url, is_active, created_at, updated_at')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải danh sách sản phẩm.' })
    return res.json({ products: products || [] })
  })

  app.post('/api/admin/products', requireStaff, requirePermission('products:write'), async (req, res) => {
    const payload = parseProductInput(req.body)
    if (!payload) return res.status(400).json({ error: 'Dữ liệu sản phẩm không hợp lệ.' })

    const { data: product, error } = await supabase
      .from('products')
      .insert(payload)
      .select('id, product_code, name, description, price, stock_quantity, category, image_url, is_active, created_at, updated_at')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Mã sản phẩm đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể tạo sản phẩm.' })
    }
    return res.status(201).json({ product })
  })

  app.patch('/api/admin/products/:id', requireStaff, requirePermission('products:write'), async (req, res) => {
    const productId = parseRecordId(req.params.id)
    const payload = parseProductInput(req.body)
    if (!productId || !payload) return res.status(400).json({ error: 'Mã hoặc dữ liệu sản phẩm không hợp lệ.' })

    const { data: product, error } = await supabase
      .from('products')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', productId)
      .select('id, product_code, name, description, price, stock_quantity, category, image_url, is_active, created_at, updated_at')
      .maybeSingle()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Mã sản phẩm đã tồn tại.' })
      return res.status(500).json({ error: 'Không thể cập nhật sản phẩm.' })
    }
    if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' })
    return res.json({ product })
  })

  app.delete('/api/admin/products/:id', requireStaff, requirePermission('products:write'), async (req, res) => {
    const productId = parseRecordId(req.params.id)
    if (!productId) return res.status(400).json({ error: 'Mã sản phẩm không hợp lệ.' })

    const { data: product, error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)
      .select('id')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể xóa sản phẩm.' })
    if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' })
    return res.json({ success: true })
  })

  app.post('/api/admin/services', requireStaff, requirePermission('services:write'), async (req, res) => {
    const payload = parseServiceInput(req.body)
    if (!payload) return res.status(400).json({ error: 'Dữ liệu gói dịch vụ không hợp lệ.' })

    try {
      if (!(await assertCategoryExists(payload.category_id))) {
        return res.status(400).json({ error: 'Danh mục liên kết không tồn tại.' })
      }
    } catch {
      return res.status(500).json({ error: 'Không thể xác minh danh mục.' })
    }

    const { data: service, error } = await supabase
      .from('services')
      .insert(payload)
      .select(serviceColumns)
      .single()

    if (error) return res.status(500).json({ error: 'Không thể tạo gói dịch vụ.' })
    return res.status(201).json({ service })
  })

  app.patch('/api/admin/services/:id', requireStaff, requirePermission('services:write'), async (req, res) => {
    const serviceId = parseRecordId(req.params.id)
    const payload = parseServiceInput(req.body)
    if (!serviceId || !payload) return res.status(400).json({ error: 'Mã hoặc dữ liệu gói dịch vụ không hợp lệ.' })

    try {
      if (!(await assertCategoryExists(payload.category_id))) {
        return res.status(400).json({ error: 'Danh mục liên kết không tồn tại.' })
      }
    } catch {
      return res.status(500).json({ error: 'Không thể xác minh danh mục.' })
    }

    const { data: service, error } = await supabase
      .from('services')
      .update(payload)
      .eq('id', serviceId)
      .select(serviceColumns)
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể cập nhật gói dịch vụ.' })
    if (!service) return res.status(404).json({ error: 'Không tìm thấy gói dịch vụ.' })
    return res.json({ service })
  })

  app.delete('/api/admin/services/:id', requireStaff, requirePermission('services:write'), async (req, res) => {
    const serviceId = parseRecordId(req.params.id)
    if (!serviceId) return res.status(400).json({ error: 'Mã gói dịch vụ không hợp lệ.' })

    const { data: service, error } = await supabase
      .from('services')
      .delete()
      .eq('id', serviceId)
      .select('id')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể xóa gói dịch vụ.' })
    if (!service) return res.status(404).json({ error: 'Không tìm thấy gói dịch vụ.' })
    return res.json({ success: true })
  })

  app.get('/api/admin/users', requireStaff, requireAdminOnly, async (_req, res) => {
    const { data: users, error } = await supabase
      .from('accounts')
      .select('id, username, email, role, is_active, created_at')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải danh sách tài khoản.' })
    return res.json({ users })
  })

  app.post('/api/admin/users', requireStaff, requireAdminOnly, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const username = typeof body.username === 'string' ? body.username.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : ''

    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ error: 'Vai trò không hợp lệ.' })
    }
    if (!username || username.length > 80 || !email || email.length > 254 || password.length < 8) {
      return res.status(400).json({ error: 'Thông tin tài khoản không hợp lệ (mật khẩu tối thiểu 8 ký tự).' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    if (!passwordHash || !passwordHash.startsWith('$2')) {
      return res.status(500).json({ error: 'Không thể mã hóa mật khẩu khi tạo tài khoản.' })
    }
    const { data: user, error } = await supabase
      .from('accounts')
      .insert({ username, email, password_hash: passwordHash, role, is_active: true })
      .select('id, username, email, role, is_active, created_at')
      .single()

    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Email hoặc username đã tồn tại.' })
      if (error.code === '23514' || String(error.message || '').includes('accounts_role_check')) {
        return res.status(500).json({ error: 'Lỗi CHECK role accounts_role_check. Hãy chạy database/sync_accounts_roles.sql trong Supabase rồi thử lại.' })
      }
      console.error('Supabase create account failed:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      })
      const detail = [error.message, error.details, error.hint].filter(Boolean).join(' | ').slice(0, 500)
      return res.status(500).json({ error: detail ? `Không thể tạo tài khoản: ${detail}` : 'Không thể tạo tài khoản.' })
    }
    return res.status(201).json({ user })
  })

  app.patch('/api/admin/users/:id', requireStaff, requirePermission('*'), async (req, res) => {
    const targetId = parseRecordId(req.params.id)
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    if (!targetId) return res.status(400).json({ error: 'Mã tài khoản không hợp lệ.' })

    const updates = {}
    if (body.role !== undefined) {
      const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : ''
      if (!ALLOWED_ROLES.has(role)) return res.status(400).json({ error: 'Vai trò không hợp lệ.' })
      updates.role = role
    }
    if (body.is_active !== undefined) {
      updates.is_active = body.is_active === true || body.is_active === 'true' || body.is_active === 1
    }
    if (!Object.keys(updates).length) return res.status(400).json({ error: 'Không có trường nào để cập nhật.' })
    if (updates.is_active !== undefined) {
      updates.is_active = updates.is_active === true || updates.is_active === 'true' || updates.is_active === 1
    }

    const { data: user, error } = await supabase
      .from('accounts')
      .update(updates)
      .eq('id', targetId)
      .select('id, username, email, role, is_active, created_at')
      .maybeSingle()

    if (error) {
      console.error('Supabase update account failed:', {
        targetId,
        updates,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      })
      const detail = [error.message, error.details, error.hint].filter(Boolean).join(' | ').slice(0, 500)
      return res.status(500).json({ error: detail ? `Không thể cập nhật tài khoản: ${detail}` : 'Không thể cập nhật tài khoản.' })
    }
    if (!user) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' })
    return res.json({ user })
  })

  app.delete('/api/admin/users/:id', requireStaff, requireAdminOnly, async (req, res) => {
    const targetId = parseRecordId(req.params.id)
    if (!targetId) return res.status(400).json({ error: 'Mã tài khoản không hợp lệ.' })
    if (String(targetId) === String(req.admin.id)) return res.status(400).json({ error: 'Không thể tự xóa tài khoản đang đăng nhập.' })

    const { data: user, error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', targetId)
      .select('id')
      .maybeSingle()

    if (error) {
      console.error('Supabase delete account failed:', {
        targetId,
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      })
      const detail = [error.message, error.details, error.hint].filter(Boolean).join(' | ').slice(0, 500)
      return res.status(500).json({ error: detail ? `Không thể xóa tài khoản: ${detail}` : 'Không thể xóa tài khoản.' })
    }
    if (!user) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' })
    return res.json({ success: true })
  })

  // Đặt ngay sau route trên (chỉ admin mới có quyền đổi mật khẩu)
  app.patch('/api/admin/users/:id/password', requireStaff, requireAdminOnly, async (req, res) => {
    const targetId = parseRecordId(req.params.id)
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const newPassword = typeof body.password === 'string' ? body.password : ''

    if (!targetId) {
      return res.status(400).json({ error: 'Mã tài khoản không hợp lệ.' })
    }
    if (newPassword.length < 8 || Buffer.byteLength(newPassword, 'utf8') > 72) {
      return res.status(400).json({ error: 'Mật khẩu mới phải từ 8 ký tự và tối đa 72 byte.' })
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    if (!passwordHash || !passwordHash.startsWith('$2')) {
      return res.status(500).json({ error: 'Không thể mã hóa mật khẩu mới.' })
    }
    const { data: user, error } = await supabase
      .from('accounts')
      .update({ password_hash: passwordHash })
      .eq('id', targetId)
      .select('id, username, email, role, is_active, created_at')
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể cập nhật mật khẩu.' })
    if (!user) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' })
    return res.json({ success: true, user })
  })

  app.get('/api/orders', requireCustomer, async (req, res) => {
    const { data: orders, error } = await supabase
      .from('orders')
      .select(`
        id, order_code, event_date, setup_time_slot, event_address, district,
        guest_count, subtotal, discount_amount, total_amount, order_status,
        payment_status, created_at,
        order_items(id, service_name, package_name, quantity, line_total)
      `)
      .eq('account_id', req.customer.id)
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải đơn hàng.' })
    return res.json({ orders })
  })

  app.get('/api/services', async (_req, res) => {
    const [servicesResult, categoriesResult] = await Promise.all([
      supabase.from('services').select(serviceColumns).order('id'),
      supabase.from('categories').select('id, name, slug')
    ])

    if (servicesResult.error || categoriesResult.error) {
      return res.status(500).json({ error: 'Không thể tải danh sách dịch vụ lúc này.' })
    }

    const categoriesById = new Map(categoriesResult.data.map((c) => [String(c.id), c]))
    const services = servicesResult.data.map((service) => {
      const category = categoriesById.get(String(service.category_id))
      return {
        ...service,
        metadata: parseServiceMetadata(service.metadata),
        category_name: category?.name || 'Chưa phân loại',
        category_slug: category?.slug || null
      }
    })
    return res.json({ services })
  })

  app.get('/api/vouchers', async (_req, res) => {
    const { data: vouchers, error } = await supabase
      .from('vouchers')
      .select('id, code, description, type, value, min_order, max_discount, expiry_date, usage_limit, used_count')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: 'Không thể tải danh sách voucher lúc này.' })
    return res.json({ vouchers })
  })

  app.get('/api/profile', requireCustomer, async (req, res) => {
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select(profileColumns)
      .eq('account_id', req.customer.id)
      .maybeSingle()

    if (profileError) return res.status(500).json({ error: 'Không thể tải hồ sơ.' })
    if (existingProfile) {
      return res.json({ profile: { ...existingProfile, email: req.customer.email } })
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .upsert({
        account_id: req.customer.id,
        full_name: req.customer.username,
        phone: null,
        address: null,
        company_name: null
      }, { onConflict: 'account_id' })
      .select(profileColumns)
      .single()

    if (error) return res.status(500).json({ error: 'Không thể khởi tạo hồ sơ khách hàng.' })
    return res.json({ profile: { ...profile, email: req.customer.email } })
  })

  app.patch('/api/profile', requireCustomer, async (req, res) => {
    const fields = parseProfileFields(req.body)
    if (!fields) {
      return res.status(400).json({ error: 'Vui lòng kiểm tra họ tên, số điện thoại, địa chỉ và tên công ty.' })
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .upsert({ account_id: req.customer.id, ...fields }, { onConflict: 'account_id' })
      .select(profileColumns)
      .single()

    if (error) return res.status(500).json({ error: 'Không thể lưu hồ sơ khách hàng.' })

    const token = getSessionToken(req)
    const session = token && sessions.get(token)
    if (session) {
      session.account = { ...session.account, full_name: profile.full_name, phone: profile.phone }
    }
    return res.json({ profile: { ...profile, email: req.customer.email } })
  })

  app.post('/api/auth/login', loginRateLimit, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!email || email.length > 254 || !password || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu hợp lệ.' })
    }

    const { data: account, error } = await supabase
      .from('accounts')
      .select('id, username, email, password_hash, role, is_active')
      .eq('email', email)
      .maybeSingle()

    if (error) return res.status(500).json({ error: 'Không thể đăng nhập lúc này. Vui lòng thử lại.' })

    const validPassword = account && await bcrypt.compare(password, account.password_hash)
    if (!validPassword || !account.is_active) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' })
    }

    const user = {
      id: account.id,
      username: account.username,
      email: account.email,
      full_name: account.username,
      phone: null,
      role: account.role
    }

    setSessionCookie(res, createSession(user))
    return res.json({
      user,
      homeUrl: getHomeByRole(user.role),
      permissions: getPermissionsByRole(user.role)
    })
  })

  app.get('/api/auth/session', (req, res) => {
    const user = getSessionAccount(req)
    return res.json({
      user,
      homeUrl: user ? getHomeByRole(user.role) : '/',
      permissions: user ? getPermissionsByRole(user.role) : []
    })
  })

  app.post('/api/auth/logout', (req, res) => {
    const token = getSessionToken(req)
    if (token) sessions.delete(token)
    clearSessionCookie(res)
    return res.json({ success: true })
  })

  app.use('/pages/admin', (req, res, next) => {
    const user = getSessionAccount(req)
    if (!user) return res.redirect('/?login=required&next=admin')
    if (!STAFF_ROLES.has(user.role)) return res.redirect(getHomeByRole(user.role))
    next()
  })

  app.use('/pages/profile', (req, res, next) => {
    const user = getSessionAccount(req)
    if (!user) return res.redirect('/?login=required&next=profile')
    if (user.role !== 'customer') return res.redirect(getHomeByRole(user.role))
    next()
  })

  app.get(['/', '/index.html'], (_req, res) => res.sendFile(path.join(__dirname, 'index.html')))
  for (const directory of ['css', 'js', 'images', 'pages']) {
    app.use(`/${directory}`, express.static(path.join(__dirname, directory)))
  }

  app.use((err, _req, res, _next) => {
    console.error('Request failed:', err.message)
    res.status(500).json({ error: 'Đã xảy ra lỗi máy chủ.' })
  })

  app.listen(port, () => {
    console.log(`TEAVENTO is running at http://localhost:${port}`)
  })
}

startServer().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})