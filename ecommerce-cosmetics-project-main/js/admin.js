const adminOrderStatuses = {
  pending: "Chờ xác nhận",
  assigned: "Đã phân công",
  setting_up: "Đang setup",
  completed: "Hoàn thành",
  cancelled: "Đã hủy"
};

const orderStatusTransitions = {
  pending: ["pending", "assigned", "cancelled"],
  assigned: ["assigned", "setting_up", "cancelled"],
  setting_up: ["setting_up", "completed", "cancelled"],
  completed: ["completed"],
  cancelled: ["cancelled"]
};

const ACCOUNT_ROLES = ["admin", "manager", "staff", "customer"];
const FALLBACK_IMAGE = "images/hero.jpg";
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

const adminState = {
  categories: [],
  shipments: [],
  paymentMethods: [],
  products: [],
  services: [],
  users: [],
  drawerMode: null, // "service" | "user" | "password"
  editingServiceId: null,
  editingUserId: null,
  currentRole: null,
  currentUserId: null
};

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(amount);
}

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function setStatus(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.textContent = message;
  element.style.color = isError ? "#b91c1c" : "#166534";
}

function showToast(message, isError = false) {
  const toast = document.getElementById("tv-toast");
  if (!toast) return;
  toast.textContent = message;
  toast.style.background = isError ? "#b91c1c" : "#166534";
  toast.style.display = "block";
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.style.display = "none";
  }, 3500);
}

async function adminRequest(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error("Không thể kết nối máy chủ quản trị.");
  }

  const responseText = await response.text();
  let result = {};
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(`Máy chủ trả về phản hồi không hợp lệ (${response.status}: ${responseText.slice(0, 120)})`);
    }
  }

  if (response.status === 401) {
    window.location.assign("/?login=required&next=admin");
    throw new Error("Phiên quản trị đã hết hạn.");
  }
  if (!response.ok) throw new Error(result.error || "Yêu cầu không thành công.");
  return result;
}

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text == null || text === "" ? "—" : String(text);
  return cell;
}

function createInput(value, maxLength, type = "text") {
  const input = document.createElement("input");
  input.type = type;
  input.maxLength = maxLength;
  input.value = value || "";
  return input;
}

function createTextarea(value, maxLength) {
  const textarea = document.createElement("textarea");
  textarea.maxLength = maxLength;
  textarea.value = value || "";
  return textarea;
}

function renderEmptyRow(tbody, columnCount, message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = columnCount;
  cell.textContent = message;
  row.appendChild(cell);
  tbody.replaceChildren(row);
}

function createActionCell(buttons, statusElement = null) {
  const cell = document.createElement("td");
  const wrap = document.createElement("div");
  wrap.className = "row-actions";
  wrap.append(...buttons);
  cell.appendChild(wrap);
  if (statusElement) cell.appendChild(statusElement);
  return cell;
}

function createRowStatus() {
  const el = document.createElement("small");
  el.className = "row-status";
  return el;
}

async function runRowAction(button, statusEl, pendingText, successText, fn) {
  button.disabled = true;
  if (statusEl) {
    statusEl.textContent = pendingText;
    statusEl.style.color = "";
  }
  try {
    await fn();
    if (statusEl && successText) {
      statusEl.textContent = successText;
      statusEl.style.color = "#166534";
    }
    if (successText) showToast(successText);
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = error.message;
      statusEl.style.color = "#b91c1c";
    }
    showToast(error.message, true);
    button.disabled = false;
    return;
  }
  button.disabled = false;
}

function openDrawer(title, mode) {
  adminState.drawerMode = mode;
  document.getElementById("tv-drawer-title").textContent = title;
  document.getElementById("tv-drawer").classList.add("is-open");
  document.getElementById("tv-drawer-backdrop").classList.add("is-open");
}

function closeDrawer() {
  const drawer = document.getElementById("tv-drawer");
  drawer?.classList.remove("is-open", "has-sections");
  document.getElementById("tv-drawer-backdrop")?.classList.remove("is-open");
  const form = document.getElementById("tv-drawer-form");
  if (form) form.innerHTML = "";
  const hint = document.getElementById("tv-drawer-price-hint");
  if (hint) hint.textContent = "";
  adminState.drawerMode = null;
  adminState.editingServiceId = null;
  adminState.editingUserId = null;
}

function computeCategoryCounts(services) {
  const counts = new Map();
  for (const service of services || []) {
    if (service.category_id == null) continue;
    const key = String(service.category_id);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

async function loadSessionBadge() {
  try {
    const res = await fetch("/api/auth/session");
    if (!res.ok) return;
    const data = await res.json();
    adminState.currentRole = data.user?.role || null;
    adminState.currentUserId = data.user?.id ?? null;
    const rolePill = document.getElementById("admin-current-role");
    if (rolePill && data.user?.role) {
      rolePill.textContent = `Role: ${data.user.role}`;
    }
    const addCustomerForm = document.getElementById("form-add-customer");
    if (addCustomerForm) addCustomerForm.style.display = adminState.currentRole === "admin" ? "grid" : "none";
    applyRoleMenuVisibility(adminState.currentRole);
  } catch {
    // Không chặn tải dữ liệu chính
  }
}

function applyRoleMenuVisibility(role) {
  const allowedPanels = {
    admin: ["admin-customers", "admin-orders", "admin-categories", "admin-shipments", "admin-payment-methods", "admin-products", "admin-users"],
    manager: ["admin-customers", "admin-orders", "admin-categories", "admin-shipments", "admin-payment-methods", "admin-products"],
    staff: ["admin-orders", "admin-customers"]
  };
  const visible = allowedPanels[role] || [];
  document.querySelectorAll(".tv-nav-btn[data-panel]").forEach((button) => {
    const allowed = visible.includes(button.dataset.panel);
    button.style.display = allowed ? "" : "none";
  });
  document.querySelectorAll(".admin-panel").forEach((panel) => {
    if (!visible.includes(panel.id)) panel.classList.remove("is-active");
  });
  const active = document.querySelector(".admin-panel.is-active");
  if (!active && visible.length) {
    const panel = document.getElementById(visible[0]);
    const button = document.querySelector(`.tv-nav-btn[data-panel="${visible[0]}"]`);
    panel?.classList.add("is-active");
    button?.classList.add("is-active");
  }
}

async function loadCustomers() {
  const tbody = document.getElementById("admin-customers-body");
  setStatus("customers-status", "Đang tải khách hàng...");

  try {
    const { customers } = await adminRequest("/api/admin/customers");
    document.getElementById("kpi-customers").textContent = String(customers.length);
    tbody.replaceChildren();

    if (!customers.length) {
      renderEmptyRow(tbody, 7, "Chưa có tài khoản khách hàng.");
      setStatus("customers-status", "");
      return;
    }

    customers.forEach((customer) => {
      const profile = Array.isArray(customer.profiles) ? customer.profiles[0] : customer.profiles;
      const row = document.createElement("tr");
      row.append(createCell(customer.username), createCell(customer.email));

      const fullName = createInput(profile?.full_name || customer.username, 150);
      const phone = createInput(profile?.phone, 30, "tel");
      const address = createTextarea(profile?.address, 500);
      const company = createInput(profile?.company_name, 150);
      [fullName, phone, address, company].forEach((input) => {
        const cell = document.createElement("td");
        cell.appendChild(input);
        row.appendChild(cell);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-primary";
      saveBtn.textContent = "Lưu";
      const statusEl = createRowStatus();

      saveBtn.addEventListener("click", () =>
        runRowAction(saveBtn, statusEl, "Đang lưu...", "Đã lưu.", () =>
          adminRequest(`/api/admin/customers/${encodeURIComponent(customer.id)}`, {
            method: "PATCH",
            body: JSON.stringify({
              full_name: fullName.value.trim(),
              phone: phone.value.trim(),
              address: address.value.trim(),
              company_name: company.value.trim()
            })
          })
        )
      );

      if (adminState.currentRole === "admin" || adminState.currentRole === "manager") {
        const actions = [saveBtn];
        if (adminState.currentRole === "admin") {
          const deleteBtn = document.createElement("button");
          deleteBtn.type = "button";
          deleteBtn.className = "btn btn-outline";
          deleteBtn.textContent = "Xóa";
          deleteBtn.addEventListener("click", async () => {
            if (!window.confirm(`Xóa khách hàng "${customer.username}"?`)) return;
            await runRowAction(deleteBtn, statusEl, "Đang xóa...", "Đã xóa khách hàng.", async () => {
              await adminRequest(`/api/admin/customers/${encodeURIComponent(customer.id)}`, { method: "DELETE" });
              await loadCustomers();
            });
          });
          actions.push(deleteBtn);
        }
        row.appendChild(createActionCell(actions, statusEl));
      } else {
        [fullName, phone, address, company].forEach((input) => { input.disabled = true; });
        row.appendChild(createCell("Chỉ xem"));
      }
      tbody.appendChild(row);
    });

    setStatus("customers-status", "");
  } catch (error) {
    setStatus("customers-status", error.message, true);
  }
}

function createOrderStatusSelect(currentStatus) {
  const select = document.createElement("select");
  const validStatuses = orderStatusTransitions[currentStatus] || [currentStatus];
  validStatuses.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = adminOrderStatuses[value] || value;
    select.appendChild(option);
  });
  select.value = currentStatus;
  return select;
}

async function loadOrders() {
  const tbody = document.getElementById("admin-orders-body");
  setStatus("orders-status", "Đang tải đơn hàng...");

  try {
    const { orders } = await adminRequest("/api/admin/orders");
    document.getElementById("kpi-orders").textContent = String(orders.length);
    document.getElementById("kpi-pending").textContent = String(
      orders.filter((order) => order.order_status === "pending").length
    );
    tbody.replaceChildren();

    if (!orders.length) {
      renderEmptyRow(tbody, 10, "Chưa có đơn hàng trên Supabase.");
      setStatus("orders-status", "");
      return;
    }

    orders.forEach((order) => {
      const row = document.createElement("tr");

      const customerCell = document.createElement("td");
      const orderCode = document.createElement("div");
      orderCode.textContent = order.order_code;
      const customerName = document.createElement("strong");
      customerName.textContent = order.customer?.full_name || order.customer?.username || "Khách hàng";
      const customerEmail = document.createElement("small");
      customerEmail.textContent = order.customer?.email || "";
      customerCell.append(orderCode, customerName, document.createElement("br"), customerEmail);
      row.appendChild(customerCell);

      const eventDate = order.event_date
        ? new Date(`${order.event_date}T00:00:00`).toLocaleDateString("vi-VN")
        : "—";
      row.append(
        createCell(`${eventDate} · ${order.setup_time_slot || "Chưa có khung giờ"}`),
        createCell([order.event_address, order.district].filter(Boolean).join(", ")),
        createCell(order.guest_count)
      );

      const itemsCell = document.createElement("td");
      if (Array.isArray(order.order_items) && order.order_items.length) {
        order.order_items.forEach((item) => {
          const line = document.createElement("div");
          line.textContent = `${item.service_name} — ${item.package_name} × ${item.quantity}`;
          itemsCell.appendChild(line);
        });
      } else {
        itemsCell.textContent = "Chưa có chi tiết món";
      }
      row.appendChild(itemsCell);

      const amountCell = document.createElement("td");
      const subtotal = document.createElement("div");
      subtotal.textContent = `Tạm tính: ${formatCurrency(order.subtotal)}`;
      const discount = document.createElement("div");
      discount.textContent = `Giảm: ${formatCurrency(order.discount_amount)}`;
      const total = document.createElement("strong");
      total.textContent = `Tổng: ${formatCurrency(order.total_amount)}`;
      amountCell.append(subtotal, discount, total);
      row.insertBefore(createCell(order.shipment_description || order.shipment_type || "—"), amountCell);
      row.insertBefore(createCell(order.payment_method ? `${order.payment_method.name} (${order.payment_method.code})` : "—"), amountCell);
      row.append(amountCell, createCell(order.payment_status));

      const actionCell = document.createElement("td");
      const select = createOrderStatusSelect(order.order_status);
      const updateBtn = document.createElement("button");
      updateBtn.type = "button";
      updateBtn.className = "btn btn-outline";
      updateBtn.textContent = "Cập nhật";
      const statusEl = createRowStatus();

      updateBtn.addEventListener("click", () =>
        runRowAction(updateBtn, statusEl, "Đang cập nhật...", "Đã cập nhật trạng thái.", async () => {
          await adminRequest(`/api/admin/orders/${encodeURIComponent(order.id)}/status`, {
            method: "PATCH",
            body: JSON.stringify({ order_status: select.value })
          });
          await loadOrders();
        })
      );

      actionCell.append(select, updateBtn, statusEl);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    });

    setStatus("orders-status", "");
  } catch (error) {
    setStatus("orders-status", error.message, true);
  }
}

function renderCategoriesTable() {
  const tbody = document.getElementById("admin-categories-body");
  if (!tbody) return;
  const counts = computeCategoryCounts(adminState.services);
  tbody.replaceChildren();

  if (!adminState.categories.length) {
    renderEmptyRow(tbody, 5, "Chưa có danh mục sản phẩm.");
    return;
  }

  adminState.categories.forEach((category, idx) => {
    const row = document.createElement("tr");
    const name = createInput(category.name, 150);
    const slug = createInput(category.slug, 100);
    const description = createTextarea(category.description, 1000);

    const nameCell = document.createElement("td");
    const countBadge = document.createElement("small");
    countBadge.style.color = "#6b7280";
    countBadge.textContent = `${counts.get(String(category.id)) || 0} SP`;
    nameCell.append(name, countBadge);

    const slugCell = document.createElement("td");
    slugCell.appendChild(slug);

    const orderCell = createCell(category.sort_order ?? idx + 1);

    const descCell = document.createElement("td");
    descCell.appendChild(description);

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-primary";
    saveBtn.textContent = "Lưu";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-outline";
    deleteBtn.textContent = "Xóa";

    const statusEl = createRowStatus();

    saveBtn.addEventListener("click", () =>
      runRowAction(saveBtn, statusEl, "Đang lưu...", "Đã lưu danh mục.", async () => {
        await adminRequest(`/api/admin/categories/${encodeURIComponent(category.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: name.value.trim(),
            slug: slug.value.trim(),
            description: description.value.trim()
          })
        });
        await Promise.all([loadCategories(), loadServices()]);
      })
    );

    deleteBtn.addEventListener("click", async () => {
      if (!window.confirm("Xóa danh mục này? Các dịch vụ liên quan sẽ không bị xóa.")) return;
      await runRowAction(deleteBtn, statusEl, "Đang xóa...", "Đã xóa danh mục.", async () => {
        await adminRequest(`/api/admin/categories/${encodeURIComponent(category.id)}`, { method: "DELETE" });
        await Promise.all([loadCategories(), loadServices()]);
      });
    });

    row.append(nameCell, slugCell, orderCell, descCell, createActionCell([saveBtn, deleteBtn], statusEl));
    tbody.appendChild(row);
  });
}

async function loadCategories() {
  setStatus("categories-status", "Đang tải danh mục...");
  try {
    const { categories } = await adminRequest("/api/admin/categories");
    adminState.categories = Array.isArray(categories) ? categories : [];
    document.getElementById("kpi-categories").textContent = String(adminState.categories.length);
    renderCategoriesTable();
    setStatus("categories-status", "");
  } catch (error) {
    setStatus("categories-status", error.message, true);
  }
}

function renderShipmentsTable() {
  const tbody = document.getElementById("admin-shipments-body");
  if (!tbody) return;
  tbody.replaceChildren();
  if (!adminState.shipments.length) {
    renderEmptyRow(tbody, 3, "Chưa có danh mục vận chuyển.");
    return;
  }

  for (const shipment of adminState.shipments) {
    const row = document.createElement("tr");
    const typeCell = createCell(shipment.shipment_type);
    const description = createTextarea(shipment.description || "", 1000);
    const descriptionCell = document.createElement("td");
    descriptionCell.appendChild(description);
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "btn btn-outline";
    saveButton.textContent = "Lưu";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-outline";
    deleteButton.textContent = "Xóa";
    const statusEl = createRowStatus();

    saveButton.addEventListener("click", () =>
      runRowAction(saveButton, statusEl, "Đang lưu...", "Đã lưu hình thức vận chuyển.", async () => {
        await adminRequest(`/api/admin/shipments/${encodeURIComponent(shipment.shipment_type)}`, {
          method: "PATCH",
          body: JSON.stringify({ shipment_type: shipment.shipment_type, description: description.value.trim() })
        });
        await loadShipments();
      })
    );
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm(`Xóa hình thức vận chuyển "${shipment.shipment_type}"?`)) return;
      await runRowAction(deleteButton, statusEl, "Đang xóa...", "Đã xóa hình thức vận chuyển.", async () => {
        await adminRequest(`/api/admin/shipments/${encodeURIComponent(shipment.shipment_type)}`, { method: "DELETE" });
        await loadShipments();
      });
    });

    row.append(typeCell, descriptionCell, createActionCell([saveButton, deleteButton], statusEl));
    tbody.appendChild(row);
  }
}

async function loadShipments() {
  setStatus("shipments-status", "Đang tải danh mục vận chuyển...");
  try {
    const { shipments } = await adminRequest("/api/admin/shipments");
    adminState.shipments = Array.isArray(shipments) ? shipments : [];
    renderShipmentsTable();
    setStatus("shipments-status", "");
  } catch (error) {
    setStatus("shipments-status", error.message, true);
  }
}

function renderPaymentMethodsTable() {
  const tbody = document.getElementById("admin-payment-methods-body");
  if (!tbody) return;
  tbody.replaceChildren();
  if (!adminState.paymentMethods.length) {
    renderEmptyRow(tbody, 5, "Chưa có hình thức thanh toán.");
    return;
  }

  for (const method of adminState.paymentMethods) {
    const row = document.createElement("tr");
    const code = createInput(method.code || "", 100);
    code.disabled = true;
    const codeCell = document.createElement("td");
    codeCell.appendChild(code);

    const name = createInput(method.name || "", 255);
    const description = createTextarea(method.description || "", 2000);
    const active = document.createElement("select");
    [{ value: "true", label: "Đang hoạt động" }, { value: "false", label: "Ngừng hoạt động" }]
      .forEach((option) => {
        const el = document.createElement("option");
        el.value = option.value;
        el.textContent = option.label;
        el.selected = String(Boolean(method.is_active)) === option.value;
        active.appendChild(el);
      });

    const nameCell = document.createElement("td");
    nameCell.appendChild(name);
    const descriptionCell = document.createElement("td");
    descriptionCell.appendChild(description);
    const activeCell = document.createElement("td");
    activeCell.appendChild(active);

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "btn btn-outline";
    saveButton.textContent = "Lưu";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-outline";
    deleteButton.textContent = "Xóa";
    const statusEl = createRowStatus();

    saveButton.addEventListener("click", () =>
      runRowAction(saveButton, statusEl, "Đang lưu...", "Đã lưu hình thức thanh toán.", async () => {
        await adminRequest(`/api/admin/payment-methods/${encodeURIComponent(method.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            code: method.code,
            name: name.value.trim(),
            description: description.value.trim(),
            is_active: active.value === "true"
          })
        });
        await loadPaymentMethods();
      })
    );
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm(`Xóa hình thức thanh toán "${method.name}"?`)) return;
      await runRowAction(deleteButton, statusEl, "Đang xóa...", "Đã xóa hình thức thanh toán.", async () => {
        await adminRequest(`/api/admin/payment-methods/${encodeURIComponent(method.id)}`, { method: "DELETE" });
        await loadPaymentMethods();
      });
    });

    row.append(codeCell, nameCell, descriptionCell, activeCell, createActionCell([saveButton, deleteButton], statusEl));
    tbody.appendChild(row);
  }
}

async function loadPaymentMethods() {
  setStatus("payment-methods-status", "Đang tải hình thức thanh toán...");
  try {
    const { paymentMethods } = await adminRequest("/api/admin/payment-methods");
    adminState.paymentMethods = Array.isArray(paymentMethods) ? paymentMethods : [];
    renderPaymentMethodsTable();
    setStatus("payment-methods-status", "");
  } catch (error) {
    setStatus("payment-methods-status", error.message, true);
  }
}

function openServiceDetailModal(service) {
  const backdrop = document.getElementById("tv-detail-backdrop");
  if (!backdrop || !service) return;
  const meta = service.metadata || {};

  const banner = document.getElementById("td-banner");
  banner.onerror = () => {
    banner.onerror = null;
    banner.src = FALLBACK_IMAGE;
  };
  banner.src = service.image_url || FALLBACK_IMAGE;
  banner.alt = meta.image_alt || service.name;

  const badge = document.getElementById("td-badge");
  if (meta.badge) {
    badge.textContent = meta.badge;
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }

  document.getElementById("td-title").textContent = service.name;
  document.getElementById("td-desc").textContent = service.description || "Chưa có mô tả chi tiết.";
  document.getElementById("td-min-guests").textContent = `${service.min_guests || 1} khách`;
  document.getElementById("td-lead-time").textContent = meta.lead_time || "48 giờ";
  document.getElementById("td-price-from").textContent = formatCurrency(service.price_per_guest);

  const menuItems = Array.isArray(meta.sample_menu) ? meta.sample_menu : [];
  document.getElementById("td-menu-grid").innerHTML = menuItems.length
    ? menuItems
        .map(
          (m) =>
            `<div style="padding:10px 12px;border:1px solid #f0e2dc;border-radius:10px;background:#fdf8f6;">${escapeAttr(m)}</div>`
        )
        .join("")
    : `<div style="padding:10px 12px;border:1px solid #f0e2dc;border-radius:10px;background:#fdf8f6;">Danh mục: <strong>${escapeAttr(service.category_name || "Chưa phân loại")}</strong></div>`;

  const packages = Array.isArray(meta.packages) ? meta.packages : [];
  document.getElementById("td-packages-grid").innerHTML = packages.length
    ? packages
        .map((pkg) => {
          const rec = pkg.is_recommended;
          return `<div style="border:${rec ? "2px solid #8b1e24" : "1px solid #e5e7eb"};background:${rec ? "#8b1e24" : "#fff"};color:${rec ? "#fff" : "#1f1b1a"};border-radius:14px;padding:16px;text-align:center;">
            <h4 style="margin:0;">${escapeAttr(pkg.name)}</h4>
            <div style="font-size:20px;font-weight:800;margin:8px 0;">${formatCurrency(pkg.price)} <small>${escapeAttr(pkg.unit || "/khách")}</small></div>
            <p style="margin:0;font-size:13px;">${escapeAttr(pkg.description || "")}</p>
          </div>`;
        })
        .join("")
    : `<div style="border:1px solid #e5e7eb;border-radius:14px;padding:16px;text-align:center;">Giá từ ${formatCurrency(service.price_per_guest)} / khách</div>`;

  backdrop.style.display = "block";
}

function compressImageForDrawer(file, maxWidth = 1024, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File ảnh không hợp lệ."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function updateDrawerPriceHint() {
  const hint = document.getElementById("tv-drawer-price-hint");
  if (!hint || adminState.drawerMode !== "service") {
    if (hint) hint.textContent = "";
    return;
  }
  const manualPrice = Number(document.getElementById("svc-price-from")?.value);
  const prices = [...document.querySelectorAll("#svc-pkg-list .pkg-price")]
    .map((el) => Number(el.value))
    .filter((n) => Number.isFinite(n) && n >= 0);
  const effective = manualPrice > 0 ? manualPrice : (prices.length ? Math.min(...prices) : 0);
  hint.textContent = manualPrice > 0
    ? `Giá từ đang đặt: ${formatCurrency(effective)}`
    : `Tự lấy giá gói thấp nhất: ${formatCurrency(effective)}`;
}

function appendMenuRow(container, value = "") {
  const row = document.createElement("div");
  row.style.cssText = "display:grid;grid-template-columns:1fr auto auto auto;gap:6px;align-items:center;";
  row.innerHTML = `
    <input class="svc-menu-input" value="${escapeAttr(value)}" placeholder="VD: Bánh tart trái cây">
    <button type="button" class="btn btn-outline tv-icon-btn" data-dir="up" title="Lên">↑</button>
    <button type="button" class="btn btn-outline tv-icon-btn" data-dir="down" title="Xuống">↓</button>
    <button type="button" class="btn btn-outline tv-icon-btn" data-del title="Xóa">✕</button>
  `;
  row.querySelector('[data-dir="up"]').onclick = () => {
    if (row.previousElementSibling) container.insertBefore(row, row.previousElementSibling);
  };
  row.querySelector('[data-dir="down"]').onclick = () => {
    if (row.nextElementSibling) container.insertBefore(row.nextElementSibling, row);
  };
  row.querySelector("[data-del]").onclick = () => row.remove();
  container.appendChild(row);
}

function appendPackageRow(container, pkg = {}) {
  const card = document.createElement("div");
  card.className = `tv-pkg-card${pkg.is_recommended ? " is-recommended" : ""}`;
  card.innerHTML = `
    <div class="tv-grid-3" style="grid-template-columns:1.4fr 1fr 0.8fr auto;align-items:center;">
      <input class="pkg-name" value="${escapeAttr(pkg.name || "")}" placeholder="Basic / Premium / Luxury">
      <input class="pkg-price" type="number" min="0" value="${escapeAttr(pkg.price ?? 0)}" placeholder="Đơn giá">
      <input class="pkg-unit" value="${escapeAttr(pkg.unit || "/khách")}" placeholder="/khách">
      <button type="button" class="btn btn-outline tv-icon-btn" data-del title="Xóa gói">✕</button>
    </div>
    <input class="pkg-desc" value="${escapeAttr(pkg.description || "")}" placeholder="Mô tả ngắn gói dịch vụ">
    <label style="display:flex;align-items:center;gap:8px;color:#8b1e24;">
      <input type="checkbox" class="pkg-rec" style="width:auto;min-width:0;" ${pkg.is_recommended ? "checked" : ""}>
      Gói đề xuất (nhãn &amp; highlight như Premium)
    </label>
  `;
  const checkbox = card.querySelector(".pkg-rec");
  checkbox.addEventListener("change", () => card.classList.toggle("is-recommended", checkbox.checked));
  card.querySelector(".pkg-price").addEventListener("input", updateDrawerPriceHint);
  card.querySelector("[data-del]").onclick = () => {
    card.remove();
    updateDrawerPriceHint();
  };
  container.appendChild(card);
  updateDrawerPriceHint();
}

function openServiceDrawer(service = null) {
  adminState.editingServiceId = service ? service.id : null;
  adminState.editingUserId = null;
  const meta = service?.metadata || {};
  const counts = computeCategoryCounts(adminState.services);

  const packages = Array.isArray(meta.packages) && meta.packages.length
    ? meta.packages
    : [
        { name: "Basic", price: 149000, unit: "/khách", description: "Tiết kiệm và tinh tế", is_recommended: false },
        { name: "Premium", price: 199000, unit: "/khách", description: "Cân bằng chi phí và trải nghiệm", is_recommended: true },
        { name: "Luxury", price: 249000, unit: "/khách", description: "Trải nghiệm ẩm thực cao cấp", is_recommended: false }
      ];
  const sampleMenu = Array.isArray(meta.sample_menu) && meta.sample_menu.length ? meta.sample_menu : [""];
  const catOptions = adminState.categories
    .map((c) => {
      const selected = String(service?.category_id) === String(c.id) ? " selected" : "";
      const count = counts.get(String(c.id)) || 0;
      return `<option value="${escapeAttr(c.id)}"${selected}>${escapeAttr(c.name)} (${count} SP)</option>`;
    })
    .join("");

  const form = document.getElementById("tv-drawer-form");
  form.innerHTML = `
    <div class="tv-box" id="sec-general">
      <div class="tv-box-title">Thông tin chung</div>
      <label>Tên sản phẩm / thực đơn * <input id="svc-name" maxlength="150" required value="${escapeAttr(service?.name || "")}"></label>
      <div class="tv-grid-2">
        <label>Danh mục <select id="svc-category"><option value="">-- Không chọn danh mục --</option>${catOptions}</select></label>
        <label>Badge / Nhãn <input id="svc-badge" maxlength="80" value="${escapeAttr(meta.badge || "")}" placeholder="TẾT COLLECTION 2027"></label>
      </div>
      <label>Mô tả ngắn <textarea id="svc-desc" maxlength="1500" rows="2">${escapeAttr(service?.description || "")}</textarea></label>
      <div class="tv-grid-3">
        <label>Khách tối thiểu <input id="svc-min-guests" type="number" min="1" required value="${escapeAttr(service?.min_guests ?? 20)}"></label>
        <label>Đặt trước <input id="svc-lead-time" maxlength="40" value="${escapeAttr(meta.lead_time || "48 giờ")}"></label>
        <label>Giá từ (trống = tự lấy thấp nhất) <input id="svc-price-from" type="number" min="0" value="${escapeAttr(service?.price_per_guest ?? "")}"></label>
      </div>
      <label style="display:flex;align-items:center;gap:8px;">
        <input id="svc-featured" type="checkbox" style="width:auto;min-width:0;" ${service?.is_featured ? "checked" : ""}> Đánh dấu nổi bật
      </label>
    </div>

    <div class="tv-box" id="sec-media">
      <div class="tv-box-title">Hình ảnh sản phẩm (JPG, PNG, WebP · tối đa 2MB)</div>
      <div class="tv-upload-bar">
        <input id="svc-image-file" type="file" accept="image/jpeg,image/png,image/webp" style="flex:1;min-width:180px;">
        <button type="button" class="btn btn-outline" id="svc-clear-image">Đặt lại ảnh</button>
      </div>
      <input id="svc-image-url" maxlength="500" value="${escapeAttr(service?.image_url || FALLBACK_IMAGE)}" placeholder="images/hero.jpg">
      <input id="svc-image-alt" maxlength="160" value="${escapeAttr(meta.image_alt || "")}" placeholder="Alt text mô tả ảnh">
      <div class="tv-preview-wrap"><img id="svc-preview" src="${escapeAttr(service?.image_url || FALLBACK_IMAGE)}" alt="Preview"></div>
      <label>Gallery phụ (mỗi dòng 1 URL/path)
        <textarea id="svc-gallery" rows="2" placeholder="images/gallery-1.jpg">${escapeAttr((meta.gallery || []).join("\n"))}</textarea>
      </label>
    </div>

    <div class="tv-box" id="sec-menu">
      <div class="tv-repeater-head">
        <span class="tv-box-title">Thực đơn tham khảo</span>
        <button type="button" class="btn btn-outline" id="btn-add-menu-row">+ Thêm món</button>
      </div>
      <div id="svc-menu-list" style="display:grid;gap:6px;"></div>
    </div>

    <div class="tv-box" id="sec-packages">
      <div class="tv-repeater-head">
        <span class="tv-box-title">Gói dịch vụ của dịch vụ</span>
        <button type="button" class="btn btn-outline" id="btn-add-pkg-row">+ Thêm gói</button>
      </div>
      <p class="tv-hint">Đánh dấu gói đề xuất để làm nổi bật thẻ gói trên modal chi tiết.</p>
      <div id="svc-pkg-list" style="display:grid;gap:8px;"></div>
    </div>
  `;

  const preview = document.getElementById("svc-preview");
  const urlInput = document.getElementById("svc-image-url");
  const fileInput = document.getElementById("svc-image-file");
  preview.onerror = () => { preview.onerror = null; preview.src = FALLBACK_IMAGE; };
  urlInput.addEventListener("input", () => { preview.src = urlInput.value.trim() || FALLBACK_IMAGE; });
  document.getElementById("svc-clear-image").addEventListener("click", () => {
    fileInput.value = "";
    urlInput.value = FALLBACK_IMAGE;
    preview.src = FALLBACK_IMAGE;
  });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showToast("Chỉ hỗ trợ JPG, PNG hoặc WebP.", true);
      fileInput.value = "";
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      showToast("Dung lượng ảnh tối đa 2MB.", true);
      fileInput.value = "";
      return;
    }
    try {
      const compressed = await compressImageForDrawer(file);
      preview.src = compressed;
      if (compressed.length <= 500) {
        urlInput.value = compressed;
      } else {
        showToast("Đã xem trước ảnh. Hãy nhập URL/path ảnh (vd: images/hero.jpg) để lưu DB.", true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  });
  document.getElementById("svc-price-from").addEventListener("input", updateDrawerPriceHint);

  const menuList = document.getElementById("svc-menu-list");
  sampleMenu.forEach((item) => appendMenuRow(menuList, item));
  document.getElementById("btn-add-menu-row").onclick = () => appendMenuRow(menuList, "");

  const pkgList = document.getElementById("svc-pkg-list");
  packages.forEach((pkg) => appendPackageRow(pkgList, pkg));
  document.getElementById("btn-add-pkg-row").onclick = () => appendPackageRow(pkgList, {});

  document.getElementById("tv-drawer").classList.add("has-sections");
  document.querySelectorAll(".tv-drawer-tab").forEach((t, i) => t.classList.toggle("is-active", i === 0));
  openDrawer(service ? `Sửa dịch vụ: ${service.name}` : "Thêm dịch vụ", "service");
}

function openUserDrawer() {
  adminState.editingServiceId = null;
  adminState.editingUserId = null;
  const form = document.getElementById("tv-drawer-form");
  form.innerHTML = `
    <div class="tv-box">
      <div class="tv-box-title">Tài khoản nội bộ &amp; phân quyền</div>
      <label>Username * <input id="usr-username" maxlength="80" required></label>
      <label>Email * <input id="usr-email" type="email" maxlength="254" required></label>
      <label>Mật khẩu (tối thiểu 8 ký tự) * <input id="usr-password" type="password" minlength="8" required></label>
      <label>Vai trò *
        <select id="usr-role">
          ${ACCOUNT_ROLES.map((r) => `<option value="${r}">${r}</option>`).join("")}
        </select>
      </label>
    </div>
  `;
  openDrawer("Thêm user", "user");
}

function openPasswordDrawer(user) {
  adminState.editingServiceId = null;
  adminState.editingUserId = user.id;

  const form = document.getElementById("tv-drawer-form");
  form.innerHTML = `
    <div class="tv-box">
      <div class="tv-box-title">Đặt lại mật khẩu tài khoản</div>
      <p class="tv-hint">Tài khoản: <strong>${escapeAttr(user.username)}</strong> (${escapeAttr(user.email)}) · Role: <strong>${escapeAttr(user.role)}</strong></p>
      <label>Mật khẩu mới (8–72 ký tự) *
        <input id="pwd-new" type="password" minlength="8" maxlength="72" required autocomplete="new-password">
      </label>
      <label>Nhập lại mật khẩu mới *
        <input id="pwd-confirm" type="password" minlength="8" maxlength="72" required autocomplete="new-password">
      </label>
    </div>
  `;
  openDrawer(`Đổi mật khẩu: ${user.username}`, "password");
}

function renderServicesTable() {
  const tbody = document.getElementById("admin-services-body");
  if (!tbody) return;
  tbody.replaceChildren();

  if (!adminState.services.length) {
    renderEmptyRow(tbody, 7, "Chưa có sản phẩm / gói dịch vụ.");
    return;
  }

  adminState.services.forEach((service) => {
    const meta = service.metadata || {};
    const pkgs = Array.isArray(meta.packages) ? meta.packages : [];
    const menuCount = Array.isArray(meta.sample_menu) ? meta.sample_menu.length : 0;
    const catName =
      service.category_name ||
      adminState.categories.find((c) => String(c.id) === String(service.category_id))?.name ||
      "Chưa phân loại";

    const nameCell = document.createElement("td");
    const pkgSummary = pkgs.length
      ? pkgs.map((p) => `${p.name}${p.is_recommended ? " ★" : ""}: ${formatCurrency(p.price)}`).join(" · ")
      : "Gói tiêu chuẩn";
    nameCell.innerHTML = `
      <div style="display:flex;gap:10px;align-items:center;">
        <img src="${escapeAttr(service.image_url || FALLBACK_IMAGE)}" alt="${escapeAttr(service.name)}" style="width:64px;height:42px;object-fit:cover;border-radius:6px;border:1px solid #e5e7eb;" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';">
        <div>
          <strong>${escapeAttr(service.name)}</strong>
          <div style="font-size:12px;color:#6b7280;">${escapeAttr(service.description || "")}</div>
        </div>
      </div>
    `;

    const metaCell = document.createElement("td");
    metaCell.style.fontSize = "12px";
    metaCell.innerHTML = `<div><strong>${menuCount}</strong> món · <strong>${pkgs.length}</strong> gói</div><div style="color:#6b7280;">${escapeAttr(pkgSummary)}</div>`;

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn btn-outline";
    viewBtn.textContent = "Xem";
    viewBtn.addEventListener("click", () => openServiceDetailModal(service));

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-outline";
    editBtn.textContent = "Sửa";
    editBtn.addEventListener("click", () => openServiceDrawer(service));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-primary";
    delBtn.textContent = "Xóa";
    delBtn.addEventListener("click", async () => {
      if (!window.confirm(`Xóa "${service.name}"?`)) return;
      await runRowAction(delBtn, null, "", "Đã xóa sản phẩm.", async () => {
        await adminRequest(`/api/admin/services/${encodeURIComponent(service.id)}`, { method: "DELETE" });
        await Promise.all([loadServices(), loadCategories()]);
      });
    });

    const row = document.createElement("tr");
    row.append(
      nameCell,
      createCell(catName),
      createCell(meta.badge || (service.is_featured ? "Nổi bật" : "—")),
      createCell(`${service.min_guests} khách · ${meta.lead_time || "48 giờ"}`),
      createCell(formatCurrency(service.price_per_guest)),
      metaCell,
      createActionCell([viewBtn, editBtn, delBtn])
    );
    tbody.appendChild(row);
  });
}

async function loadServices() {
  setStatus("services-status", "Đang tải sản phẩm / gói dịch vụ...");
  try {
    const { services } = await adminRequest("/api/services");
    adminState.services = Array.isArray(services) ? services : [];
    renderServicesTable();
    renderCategoriesTable();
    setStatus("services-status", "");
  } catch (error) {
    setStatus("services-status", error.message, true);
  }
}

async function loadUsers() {
  const tbody = document.getElementById("admin-users-body");
  if (!tbody) return;
  setStatus("users-status", "Đang tải tài khoản...");

  try {
    const { users } = await adminRequest("/api/admin/users");
    adminState.users = Array.isArray(users) ? users : [];
    tbody.replaceChildren();

    if (!adminState.users.length) {
      renderEmptyRow(tbody, 6, "Chưa có tài khoản.");
      setStatus("users-status", "");
      return;
    }

    adminState.users.forEach((user) => {
      const row = document.createElement("tr");

      const roleSelect = document.createElement("select");
      ACCOUNT_ROLES.forEach((role) => {
        const opt = document.createElement("option");
        opt.value = role;
        opt.textContent = role;
        opt.selected = user.role === role;
        roleSelect.appendChild(opt);
      });

      const activeSelect = document.createElement("select");
      [
        { value: "true", label: "Hoạt động" },
        { value: "false", label: "Đã khóa" }
      ].forEach((st) => {
        const opt = document.createElement("option");
        opt.value = st.value;
        opt.textContent = st.label;
        opt.selected = String(Boolean(user.is_active)) === st.value;
        activeSelect.appendChild(opt);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-outline";
      saveBtn.textContent = "Lưu";
      const statusEl = createRowStatus();

      saveBtn.addEventListener("click", () =>
        runRowAction(saveBtn, statusEl, "Đang lưu...", "Đã cập nhật tài khoản.", async () => {
          await adminRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, {
            method: "PATCH",
            body: JSON.stringify({
              role: roleSelect.value,
              is_active: activeSelect.value === "true"
            })
          });
          await loadUsers();
        })
      );

      const actions = [saveBtn];
      if (adminState.currentRole === "admin") {
        const pwdBtn = document.createElement("button");
        pwdBtn.type = "button";
        pwdBtn.className = "btn btn-outline";
        pwdBtn.textContent = "Đổi MK";
        pwdBtn.addEventListener("click", () => openPasswordDrawer(user));
        actions.push(pwdBtn);
      }

      const roleCell = document.createElement("td");
      roleCell.appendChild(roleSelect);
      const activeCell = document.createElement("td");
      activeCell.appendChild(activeSelect);

      row.append(
        createCell(user.username),
        createCell(user.email),
        roleCell,
        activeCell,
        createCell(user.created_at ? new Date(user.created_at).toLocaleDateString("vi-VN") : "—"),
        createActionCell(actions, statusEl)
      );
      tbody.appendChild(row);
    });

    setStatus("users-status", "");
  } catch (error) {
    setStatus("users-status", error.message, true);
  }
}

async function handleDrawerSubmit(event) {
  event.preventDefault();
  const submitBtn = document.getElementById("tv-drawer-submit");
  if (submitBtn) submitBtn.disabled = true;

  try {
    if (adminState.drawerMode === "service") {
      const packages = [...document.querySelectorAll("#svc-pkg-list .tv-pkg-card")]
        .map((card) => ({
          name: card.querySelector(".pkg-name").value.trim(),
          price: Number(card.querySelector(".pkg-price").value) || 0,
          unit: card.querySelector(".pkg-unit").value.trim() || "/khách",
          description: card.querySelector(".pkg-desc").value.trim(),
          is_recommended: card.querySelector(".pkg-rec").checked
        }))
        .filter((p) => p.name);

      const manualPrice = Number(document.getElementById("svc-price-from").value);
      const minPkgPrice = packages.length ? Math.min(...packages.map((p) => p.price)) : 0;
      const categoryRaw = document.getElementById("svc-category").value;

      const payload = {
        name: document.getElementById("svc-name").value.trim(),
        category_id: categoryRaw ? Number(categoryRaw) : null,
        description: document.getElementById("svc-desc").value.trim(),
        price_per_guest: manualPrice > 0 ? manualPrice : minPkgPrice,
        min_guests: Math.max(1, Number(document.getElementById("svc-min-guests").value) || 1),
        image_url: document.getElementById("svc-image-url").value.trim() || FALLBACK_IMAGE,
        is_featured: document.getElementById("svc-featured").checked,
        metadata: {
          badge: document.getElementById("svc-badge").value.trim() || null,
          lead_time: document.getElementById("svc-lead-time").value.trim() || "48 giờ",
          image_alt: document.getElementById("svc-image-alt").value.trim() || null,
          gallery: document
            .getElementById("svc-gallery")
            .value.split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean),
          sample_menu: [...document.querySelectorAll(".svc-menu-input")]
            .map((i) => i.value.trim())
            .filter(Boolean),
          packages
        }
      };

      const isEdit = adminState.editingServiceId != null;
      await adminRequest(
        isEdit ? `/api/admin/services/${encodeURIComponent(adminState.editingServiceId)}` : "/api/admin/services",
        { method: isEdit ? "PATCH" : "POST", body: JSON.stringify(payload) }
      );
      closeDrawer();
      await Promise.all([loadServices(), loadCategories()]);
      showToast(isEdit ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.");
      return;
    }

    if (adminState.drawerMode === "user") {
      const payload = {
        username: document.getElementById("usr-username").value.trim(),
        email: document.getElementById("usr-email").value.trim(),
        password: document.getElementById("usr-password").value,
        role: document.getElementById("usr-role").value
      };
      await adminRequest("/api/admin/users", { method: "POST", body: JSON.stringify(payload) });
      closeDrawer();
      await loadUsers();
      showToast("Đã tạo tài khoản.");
      return;
    }

    if (adminState.drawerMode === "password") {
      const password = document.getElementById("pwd-new").value;
      const confirm = document.getElementById("pwd-confirm").value;
      if (password !== confirm) {
        throw new Error("Mật khẩu nhập lại không khớp.");
      }
      await adminRequest(`/api/admin/users/${encodeURIComponent(adminState.editingUserId)}/password`, {
        method: "PATCH",
        body: JSON.stringify({ password })
      });
      closeDrawer();
      showToast("Đã cập nhật mật khẩu mới.");
    }
  } catch (error) {
    showToast(error.message, true);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function productFilterText() {
  return {
    search: (document.getElementById("products-search")?.value || "").trim().toLowerCase(),
    category: (document.getElementById("products-category-filter")?.value || "").trim().toLowerCase(),
    status: document.getElementById("products-status-filter")?.value || ""
  };
}

function renderProducts() {
  const tbody = document.getElementById("admin-products-body");
  if (!tbody) return;
  const filters = productFilterText();
  const products = adminState.products.filter((product) => {
    const haystack = `${product.product_code || ""} ${product.name || ""} ${product.category || ""}`.toLowerCase();
    const statusMatches = !filters.status ||
      (filters.status === "active" && product.is_active) ||
      (filters.status === "inactive" && !product.is_active);
    return (!filters.search || haystack.includes(filters.search)) &&
      (!filters.category || String(product.category || "").toLowerCase().includes(filters.category)) &&
      statusMatches;
  });

  tbody.replaceChildren();
  if (!products.length) {
    renderEmptyRow(tbody, 9, "Không có sản phẩm phù hợp.");
    return;
  }

  for (const product of products) {
    const row = document.createElement("tr");
    const imageCell = document.createElement("td");
    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name || "Sản phẩm";
      image.style.cssText = "width:64px;height:64px;object-fit:cover;border-radius:8px;";
      imageCell.appendChild(image);
    } else {
      imageCell.textContent = "—";
    }
    row.append(
      createCell(product.product_code),
      createCell(product.name),
      createCell(product.description),
      createCell(product.category),
      createCell(formatCurrency(product.price)),
      createCell(product.stock_quantity),
      imageCell
    );
    const statusCell = document.createElement("td");
    statusCell.textContent = product.is_active ? "Đang hoạt động" : "Ngừng hoạt động";
    row.appendChild(statusCell);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-outline";
    editButton.textContent = "Sửa";
    editButton.addEventListener("click", () => openProductForm(product));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-outline";
    deleteButton.textContent = "Xóa";
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm(`Xóa sản phẩm "${product.name}"?`)) return;
      await runRowAction(deleteButton, null, "Đang xóa...", "Đã xóa sản phẩm.", async () => {
        await adminRequest(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
        adminState.products = adminState.products.filter((item) => item.id !== product.id);
        renderProducts();
      });
    });
    row.appendChild(createActionCell([editButton, deleteButton]));
    tbody.appendChild(row);
  }
}

async function loadProducts() {
  setStatus("products-status", "Đang tải sản phẩm...");
  try {
    const { products } = await adminRequest("/api/admin/products");
    adminState.products = products;
    const kpiProducts = document.getElementById("kpi-products");
    if (kpiProducts) kpiProducts.textContent = String(products.length);
    renderProducts();
    setStatus("products-status", "");
  } catch (error) {
    setStatus("products-status", error.message, true);
  }
}

function openProductForm(product = null) {
  document.getElementById("product-form").style.display = "grid";
  document.getElementById("product-id").value = product?.id || "";
  document.getElementById("product-code").value = product?.product_code || "";
  document.getElementById("product-name").value = product?.name || "";
  document.getElementById("product-description").value = product?.description || "";
  document.getElementById("product-price").value = product?.price ?? 0;
  document.getElementById("product-stock").value = product?.stock_quantity ?? 0;
  document.getElementById("product-category").value = product?.category || "";
  document.getElementById("product-image").value = product?.image_url || "";
  document.getElementById("product-active").value = product ? String(Boolean(product.is_active)) : "true";
  document.getElementById("product-code").focus();
}

function closeProductForm() {
  const form = document.getElementById("product-form");
  form?.reset();
  if (form) form.style.display = "none";
  document.getElementById("product-id").value = "";
}

async function reloadAll() {
  await loadSessionBadge();
  const tasks = [loadOrders()];
  if (adminState.currentRole === "admin" || adminState.currentRole === "manager") tasks.push(loadCustomers());
  if (adminState.currentRole === "staff") tasks.push(loadCustomers());
  if (adminState.currentRole === "admin" || adminState.currentRole === "manager") {
    tasks.push(loadServices(), loadCategories(), loadShipments(), loadPaymentMethods(), loadProducts());
  }
  if (adminState.currentRole === "admin") tasks.push(loadUsers());
  return Promise.all(tasks);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("form-add-payment-method")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatus("payment-methods-status", "Đang thêm hình thức thanh toán...");
    try {
      await adminRequest("/api/admin/payment-methods", {
        method: "POST",
        body: JSON.stringify({
          code: document.getElementById("new-payment-code").value.trim(),
          name: document.getElementById("new-payment-name").value.trim(),
          description: document.getElementById("new-payment-description").value.trim(),
          is_active: document.getElementById("new-payment-active").value === "true"
        })
      });
      form.reset();
      await loadPaymentMethods();
      setStatus("payment-methods-status", "Đã thêm hình thức thanh toán.");
      showToast("Đã thêm hình thức thanh toán.");
    } catch (error) {
      setStatus("payment-methods-status", error.message, true);
      showToast(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });
  document.getElementById("form-add-customer")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      await adminRequest("/api/admin/customers", {
        method: "POST",
        body: JSON.stringify({
          username: document.getElementById("new-customer-username").value.trim(),
          email: document.getElementById("new-customer-email").value.trim(),
          password: document.getElementById("new-customer-password").value
        })
      });
      form.reset();
      await loadCustomers();
      showToast("Đã thêm khách hàng.");
    } catch (error) {
      setStatus("customers-status", error.message, true);
      showToast(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("form-add-shipment")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatus("shipments-status", "Đang thêm hình thức vận chuyển...");
    try {
      await adminRequest("/api/admin/shipments", {
        method: "POST",
        body: JSON.stringify({
          shipment_type: document.getElementById("new-shipment-type").value.trim(),
          description: document.getElementById("new-shipment-description").value.trim()
        })
      });
      form.reset();
      await loadShipments();
      setStatus("shipments-status", "Đã thêm hình thức vận chuyển.");
      showToast("Đã thêm hình thức vận chuyển.");
    } catch (error) {
      setStatus("shipments-status", error.message, true);
      showToast(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("form-add-category")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatus("categories-status", "Đang thêm danh mục...");

    try {
      await adminRequest("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("new-category-name").value.trim(),
          slug: document.getElementById("new-category-slug").value.trim(),
          description: document.getElementById("new-category-description").value.trim()
        })
      });
      form.reset();
      await Promise.all([loadCategories(), loadServices()]);
      setStatus("categories-status", "Đã thêm danh mục.");
      showToast("Đã thêm danh mục.");
    } catch (error) {
      setStatus("categories-status", error.message, true);
      showToast(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("btn-new-product")?.addEventListener("click", () => openProductForm());
  document.getElementById("product-cancel")?.addEventListener("click", closeProductForm);
  ["products-search", "products-category-filter", "products-status-filter"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", renderProducts);
  });
  document.getElementById("product-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    const productId = document.getElementById("product-id").value;
    const payload = {
      product_code: document.getElementById("product-code").value.trim(),
      name: document.getElementById("product-name").value.trim(),
      description: document.getElementById("product-description").value.trim(),
      price: Number(document.getElementById("product-price").value),
      stock_quantity: Number(document.getElementById("product-stock").value),
      category: document.getElementById("product-category").value.trim(),
      image_url: document.getElementById("product-image").value.trim(),
      is_active: document.getElementById("product-active").value === "true"
    };
    try {
      setStatus("products-status", productId ? "Đang cập nhật sản phẩm..." : "Đang thêm sản phẩm...");
      const result = await adminRequest(productId ? `/api/admin/products/${encodeURIComponent(productId)}` : "/api/admin/products", {
        method: productId ? "PATCH" : "POST",
        body: JSON.stringify(payload)
      });
      if (productId) {
        adminState.products = adminState.products.map((item) => item.id === result.product.id ? result.product : item);
      } else {
        adminState.products = [result.product, ...adminState.products];
      }
      closeProductForm();
      renderProducts();
      setStatus("products-status", productId ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm.");
      showToast(productId ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm.");
    } catch (error) {
      setStatus("products-status", error.message, true);
      showToast(error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });
  document.getElementById("btn-open-service-drawer")?.addEventListener("click", () => openServiceDrawer(null));
  document.getElementById("btn-open-user-drawer")?.addEventListener("click", openUserDrawer);
  document.getElementById("tv-drawer-close")?.addEventListener("click", closeDrawer);
  document.getElementById("tv-drawer-cancel")?.addEventListener("click", closeDrawer);
  document.getElementById("tv-drawer-backdrop")?.addEventListener("click", closeDrawer);
  document.getElementById("tv-drawer-form")?.addEventListener("submit", handleDrawerSubmit);
  document.getElementById("td-close")?.addEventListener("click", () => {
    document.getElementById("tv-detail-backdrop").style.display = "none";
  });
  document.getElementById("admin-refresh")?.addEventListener("click", reloadAll);

  document.getElementById("admin-logout")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await adminRequest("/api/auth/logout", { method: "POST" });
      window.location.assign("/");
    } catch (error) {
      setStatus("admin-status", error.message, true);
      button.disabled = false;
    }
  });

  reloadAll();
});