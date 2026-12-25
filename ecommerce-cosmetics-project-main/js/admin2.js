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

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(amount);
}

function setStatus(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  element.textContent = message;
  element.style.color = isError ? "#b91c1c" : "#166534";
}

async function adminRequest(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error("Không thể kết nối máy chủ quản trị.")
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("Máy chủ trả về phản hồi không hợp lệ.");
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

async function loadCustomers() {
  const tbody = document.getElementById("admin-customers-body");
  setStatus("customers-status", "Đang tải khách hàng...");

  try {
    const { customers } = await adminRequest("/api/admin/customers");
    document.getElementById("kpi-customers").textContent = String(customers.length);
    tbody.replaceChildren();

    if (!customers.length) {
      renderEmptyRow(tbody, 7, "Chưa có tài khoản khách hàng.");
    }

    customers.forEach((customer) => {
      const profile = Array.isArray(customer.profiles) ? customer.profiles[0] : customer.profiles;
      const row = document.createElement("tr");
      row.append(createCell(customer.username), createCell(customer.email));

      const fullName = createInput(profile && profile.full_name || customer.username, 150);
      const phone = createInput(profile && profile.phone, 30, "tel");
      const address = createTextarea(profile && profile.address, 500);
      const company = createInput(profile && profile.company_name, 150);
      [fullName, phone, address, company].forEach((input) => {
        const cell = document.createElement("td");
        cell.appendChild(input);
        row.appendChild(cell);
      });

      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "btn btn-primary";
      saveButton.textContent = "Lưu";
      const message = document.createElement("small");
      message.className = "row-status";
      saveButton.addEventListener("click", async () => {
        saveButton.disabled = true;
        message.textContent = "Đang lưu...";
        message.style.color = "";
        try {
          await adminRequest(`/api/admin/customers/${encodeURIComponent(customer.id)}`, {
            method: "PATCH",
            body: JSON.stringify({
              full_name: fullName.value.trim(),
              phone: phone.value.trim(),
              address: address.value.trim(),
              company_name: company.value.trim()
            })
          });
          message.textContent = "Đã lưu.";
          message.style.color = "#166534";
        } catch (error) {
          message.textContent = error.message;
          message.style.color = "#b91c1c";
        } finally {
          saveButton.disabled = false;
        }
      });
      actions.appendChild(saveButton);
      actionCell.append(actions, message);
      row.appendChild(actionCell);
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
      renderEmptyRow(tbody, 8, "Chưa có đơn hàng trên Supabase.");
    }

    orders.forEach((order) => {
      const row = document.createElement("tr");
      const customerCell = document.createElement("td");
      const customerName = document.createElement("strong");
      customerName.textContent = order.customer && (order.customer.full_name || order.customer.username) || "Khách hàng";
      const customerEmail = document.createElement("small");
      customerEmail.textContent = order.customer && order.customer.email || "";
      customerCell.append(customerName, document.createElement("br"), customerEmail);
      const orderCode = document.createElement("div");
      orderCode.textContent = order.order_code;
      customerCell.prepend(orderCode);
      row.appendChild(customerCell);

      const eventCell = document.createElement("td");
      const eventDate = order.event_date
        ? new Date(`${order.event_date}T00:00:00`).toLocaleDateString("vi-VN")
        : "—";
      eventCell.textContent = `${eventDate} · ${order.setup_time_slot || "Chưa có khung giờ"}`;
      row.appendChild(eventCell);
      row.appendChild(createCell([order.event_address, order.district].filter(Boolean).join(", ")));
      row.appendChild(createCell(order.guest_count));
      const itemsCell = document.createElement("td");
      if (Array.isArray(order.order_items) && order.order_items.length) {
        order.order_items.forEach((item) => {
          const itemLine = document.createElement("div");
          itemLine.textContent = `${item.service_name} — ${item.package_name} × ${item.quantity}`;
          itemsCell.appendChild(itemLine);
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
      row.appendChild(amountCell);
      row.appendChild(createCell(order.payment_status));

      const actionCell = document.createElement("td");
      const select = createOrderStatusSelect(order.order_status);
      const updateButton = document.createElement("button");
      updateButton.type = "button";
      updateButton.className = "btn btn-outline";
      updateButton.textContent = "Cập nhật";
      const message = document.createElement("small");
      message.className = "row-status";
      updateButton.addEventListener("click", async () => {
        updateButton.disabled = true;
        message.textContent = "Đang cập nhật...";
        try {
          await adminRequest(`/api/admin/orders/${encodeURIComponent(order.id)}/status`, {
            method: "PATCH",
            body: JSON.stringify({ order_status: select.value })
          });
          await loadOrders();
        } catch (error) {
          message.textContent = error.message;
          message.style.color = "#b91c1c";
          updateButton.disabled = false;
        }
      });
      actionCell.append(select, updateButton, message);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    });

    setStatus("orders-status", "");
  } catch (error) {
    setStatus("orders-status", error.message, true);
  }
}

async function loadBookings() {
  const tbody = document.getElementById("admin-bookings-body");
  setStatus("bookings-status", "Đang tải yêu cầu đặt tiệc...");

  try {
    const { bookings } = await adminRequest("/api/admin/bookings");
    document.getElementById("kpi-bookings").textContent = String(bookings.length);
    tbody.replaceChildren();

    if (!bookings.length) {
      renderEmptyRow(tbody, 8, "Chưa có yêu cầu nào trong bảng bookings.");
    }

    bookings.forEach((booking) => {
      const row = document.createElement("tr");
      const customerCell = document.createElement("td");
      const customerName = document.createElement("strong");
      customerName.textContent = booking.customer_name;
      const customerContact = document.createElement("small");
      customerContact.textContent = [booking.company_name, booking.email, booking.phone].filter(Boolean).join(" · ");
      customerCell.append(customerName, document.createElement("br"), customerContact);
      row.appendChild(customerCell);

      const eventDate = booking.event_date
        ? new Date(`${booking.event_date}T00:00:00`).toLocaleDateString("vi-VN")
        : "—";
      row.appendChild(createCell(`${eventDate} · ${booking.event_time || "Chưa có giờ"}`));
      row.appendChild(createCell(booking.service_name));
      row.appendChild(createCell(booking.location));
      row.appendChild(createCell(booking.guest_count));
      row.appendChild(createCell(formatCurrency(booking.total_price)));
      row.appendChild(createCell(booking.notes));
      row.appendChild(createCell(booking.status));
      tbody.appendChild(row);
    });

    setStatus("bookings-status", "");
  } catch (error) {
    setStatus("bookings-status", error.message, true);
  }
}

async function loadCategories() {
  const tbody = document.getElementById("admin-categories-body");
  setStatus("categories-status", "Đang tải danh mục...");

  try {
    const { categories } = await adminRequest("/api/admin/categories");
    document.getElementById("kpi-categories").textContent = String(categories.length);
    tbody.replaceChildren();

    if (!categories.length) {
      renderEmptyRow(tbody, 4, "Chưa có danh mục sản phẩm.");
    }

    categories.forEach((category) => {
      const row = document.createElement("tr");
      const name = createInput(category.name, 150);
      const slug = createInput(category.slug, 100);
      const description = createTextarea(category.description, 1000);
      [name, slug, description].forEach((input) => {
        const cell = document.createElement("td");
        cell.appendChild(input);
        row.appendChild(cell);
      });

      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "btn btn-primary";
      saveButton.textContent = "Lưu";
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-outline";
      deleteButton.textContent = "Xóa";
      const message = document.createElement("small");
      message.className = "row-status";

      saveButton.addEventListener("click", async () => {
        saveButton.disabled = true;
        message.textContent = "Đang lưu...";
        try {
          await adminRequest(`/api/admin/categories/${encodeURIComponent(category.id)}`, {
            method: "PATCH",
            body: JSON.stringify({
              name: name.value.trim(),
              slug: slug.value.trim(),
              description: description.value.trim()
            })
          });
          message.textContent = "Đã lưu.";
          message.style.color = "#166534";
          await loadCategories();
        } catch (error) {
          message.textContent = error.message;
          message.style.color = "#b91c1c";
        } finally {
          saveButton.disabled = false;
        }
      });

      deleteButton.addEventListener("click", async () => {
        if (!window.confirm("Xóa danh mục này? Các dịch vụ liên quan sẽ không bị xóa.")) return;
        deleteButton.disabled = true;
        message.textContent = "Đang xóa...";
        try {
          await adminRequest(`/api/admin/categories/${encodeURIComponent(category.id)}`, { method: "DELETE" });
          await loadCategories();
        } catch (error) {
          message.textContent = error.message;
          message.style.color = "#b91c1c";
          deleteButton.disabled = false;
        }
      });

      actions.append(saveButton, deleteButton);
      actionCell.append(actions, message);
      row.appendChild(actionCell);
      tbody.appendChild(row);
    });

    setStatus("categories-status", "");
  } catch (error) {
    setStatus("categories-status", error.message, true);
  }
}

async function loadServices() {
  const tbody = document.getElementById("admin-services-body");
  setStatus("services-status", "Đang tải gói dịch vụ...");

  try {
    const { services } = await adminRequest("/api/services");
    tbody.replaceChildren();

    if (!services.length) {
      renderEmptyRow(tbody, 5, "Chưa có gói dịch vụ.");
    }

    services.forEach((service) => {
      const row = document.createElement("tr");
      row.append(
        createCell(service.name),
        createCell(service.category_name),
        createCell(formatCurrency(service.price_per_guest)),
        createCell(service.min_guests),
        createCell(service.is_featured ? "Có" : "Không")
      );
      tbody.appendChild(row);
    });

    setStatus("services-status", "");
  } catch (error) {
    setStatus("services-status", error.message, true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("form-add-category").addEventListener("submit", async (event) => {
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
      await loadCategories();
      setStatus("categories-status", "Đã thêm danh mục.");
    } catch (error) {
      setStatus("categories-status", error.message, true);
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("admin-logout").addEventListener("click", async (event) => {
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

  loadCustomers();
  loadOrders();
  loadBookings();
  loadCategories();
  loadServices();
});
(() => {
  const CAT_KEY = "teavento_categories_v1";
  const MENU_KEY = "teavento_menu_items";
  const ORDER_KEY = "teavento_category_orders";
  const FALLBACK_IMG = "images/hero.jpg";

  let toastTimer = null;
  function showToast(message, isError = false) {
    const el = document.getElementById("tv-toast");
    if (!el) return;
    el.textContent = message;
    el.style.background = isError ? "#b91c1c" : "#166534";
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = "none"; }, 3500);
    if (isError) console.error("[TEAVENTO Admin]", message);
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      showToast(`Không đọc được dữ liệu ${key} từ localStorage.`, true);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      const msg = err?.name === "QuotaExceededError"
        ? "Ảnh/Data URL vượt dung lượng localStorage. Hãy chọn ảnh nhỏ hơn hoặc dùng URL."
        : `Lỗi lưu ${key}: ${err.message}`;
      showToast(msg, true);
      return false;
    }
  }

  function updateKpiCounters() {
    const cats = safeRead(CAT_KEY, []);
    const items = safeRead(MENU_KEY, []);
    const catKpi = document.getElementById("kpi-categories");
    if (catKpi && (catKpi.textContent === "—" || !catKpi.dataset.fromApi)) {
      catKpi.textContent = String(cats.length);
    }
    window.TeaventoCatalog = {
      categories: cats,
      menuItems: items,
      getById(id) { return safeRead(MENU_KEY, []).find((x) => String(x.id) === String(id)); }
    };
    window.dispatchEvent(new CustomEvent("teavento:catalog-synced", { detail: window.TeaventoCatalog }));
  }

  // --- 1. DANH MỤC (API trước, fallback/đồng bộ localStorage + đếm sản phẩm) ---
  async function syncAndRenderCategories() {
    const tbody = document.getElementById("admin-categories-body");
    const ordersMap = safeRead(ORDER_KEY, {});
    const items = safeRead(MENU_KEY, []);
    let categories = [];

    try {
      if (typeof adminRequest === "function") {
        const res = await adminRequest("/api/admin/categories");
        categories = Array.isArray(res.categories) ? res.categories : [];
        document.getElementById("kpi-categories").dataset.fromApi = "1";
      }
    } catch {
      categories = safeRead(CAT_KEY, []);
    }

    const localCats = safeRead(CAT_KEY, []);
    const mergedMap = new Map();
    [...categories, ...localCats].forEach((c) => {
      const key = c.slug || String(c.id || c.name);
      mergedMap.set(key, {
        id: c.id ?? key,
        name: c.name,
        slug: c.slug || key,
        description: c.description || "",
        sort_order: Number(c.sort_order ?? ordersMap[key] ?? 1)
      });
    });

    const list = [...mergedMap.values()].sort((a, b) => a.sort_order - b.sort_order);
    safeWrite(CAT_KEY, list);
    document.getElementById("kpi-categories").textContent = String(list.length);

    if (!tbody) return;
    tbody.innerHTML = "";
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5">Chưa có danh mục nào.</td></tr>`;
      return;
    }

    list.forEach((cat) => {
      const count = items.filter((m) => m.category_id === cat.slug || m.category_name === cat.name).length;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${cat.name}</strong> <small style="color:#6b7280;">(${count} SP)</small></td>
        <td><code>${cat.slug}</code></td>
        <td>${cat.sort_order}</td>
        <td>${cat.description || "—"}</td>
        <td><button type="button" class="btn btn-outline" data-del-cat="${cat.slug}">Xóa</button></td>
      `;
      tr.querySelector("[data-del-cat]").addEventListener("click", async () => {
        if (!confirm(`Xóa danh mục "${cat.name}"?`)) return;
        const next = safeRead(CAT_KEY, []).filter((x) => x.slug !== cat.slug);
        safeWrite(CAT_KEY, next);
        await syncAndRenderCategories();
        showToast("Đã xóa danh mục.");
      });
      tbody.appendChild(tr);
    });
  }

  // Bắt submit form thêm danh mục (chặn double-submit của admin.js nếu cần, luôn await + re-render)
  const catForm = document.getElementById("form-add-category");
  if (catForm) {
    catForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("new-category-name").value.trim();
      const slug = document.getElementById("new-category-slug").value.trim().toLowerCase();
      const sortOrder = Number(document.getElementById("new-category-order")?.value || 1);
      const description = document.getElementById("new-category-description").value.trim();
      if (!name || !slug) return showToast("Thiếu tên hoặc slug danh mục.", true);

      const ordersMap = safeRead(ORDER_KEY, {});
      ordersMap[slug] = sortOrder;
      safeWrite(ORDER_KEY, ordersMap);

      const payload = { id: slug, name, slug, sort_order: sortOrder, description };
      try {
        if (typeof adminRequest === "function") {
          await adminRequest("/api/admin/categories", { method: "POST", body: JSON.stringify(payload) });
        }
      } catch (err) {
        console.warn("API category fallback local:", err.message);
      }

      const current = safeRead(CAT_KEY, []).filter((c) => c.slug !== slug);
      current.push(payload);
      if (!safeWrite(CAT_KEY, current)) return;

      catForm.reset();
      await syncAndRenderCategories();
      showToast("Đã lưu danh mục và cập nhật danh sách.");
    });
  }

  // --- 2. SẢN PHẨM / THỰC ĐƠN (giữ tóm tắt + nút Xem chi tiết + Sửa đủ trường + Xóa rõ ràng) ---
  window.openMenuItemDetailModal = function openMenuItemDetailModal(item) {
    if (!item) return;
    const backdrop = document.getElementById("tv-detail-backdrop");
    const banner = document.getElementById("td-banner");
    banner.onerror = () => { banner.onerror = null; banner.src = FALLBACK_IMG; };
    banner.src = item.image?.src || FALLBACK_IMG;
    banner.alt = item.image?.alt || item.name;

    const badge = document.getElementById("td-badge");
    if (item.badge) { badge.textContent = item.badge; badge.style.display = "inline-block"; }
    else { badge.style.display = "none"; }

    document.getElementById("td-title").textContent = item.name;
    document.getElementById("td-desc").textContent = item.short_description || "";
    document.getElementById("td-min-guests").textContent = `${item.min_guests || 20} khách`;
    document.getElementById("td-lead-time").textContent = item.lead_time || "48 giờ";
    document.getElementById("td-price-from").textContent = `${Number(item.price_from || 0).toLocaleString("vi-VN")} ₫`;

    const menuGrid = document.getElementById("td-menu-grid");
    menuGrid.innerHTML = (item.sample_menu || []).map((m) =>
      `<div style="padding:10px 12px;border:1px solid #f0e2dc;border-radius:10px;background:#fdf8f6;">✓ ${m}</div>`
    ).join("") || `<div style="color:#6b7280;">Chưa có thực đơn tham khảo.</div>`;

    const pkgGrid = document.getElementById("td-packages-grid");
    pkgGrid.innerHTML = (item.packages || []).map((p) => {
      const rec = Boolean(p.is_recommended);
      return `
        <div style="border:2px solid ${rec ? "#8b1e24" : "#e5e7eb"};background:${rec ? "#8b1e24" : "#fff"};color:${rec ? "#fff" : "#1f1b1a"};border-radius:14px;padding:16px;position:relative;">
          ${rec ? `<span style="position:absolute;top:-11px;left:50%;transform:translateX(-50%);background:#e6b85c;color:#3b1417;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;">GÓI ĐỀ XUẤT</span>` : ""}
          <h4 style="margin:0;text-align:center;">${p.name}</h4>
          <div style="text-align:center;font-size:20px;font-weight:800;margin:8px 0;">${Number(p.price || 0).toLocaleString("vi-VN")} ₫ <small style="font-weight:500;">${p.unit || "/khách"}</small></div>
          <p style="margin:0;font-size:13px;text-align:center;opacity:.9;">${p.description || ""}</p>
        </div>`;
    }).join("") || `<div style="color:#6b7280;">Chưa có gói dịch vụ.</div>`;

    backdrop.style.display = "block";
  };

  document.getElementById("td-close")?.addEventListener("click", () => {
    document.getElementById("tv-detail-backdrop").style.display = "none";
  });

  // Ghi đè submit drawer để lưu merge (không mất dữ liệu cũ) + await re-render + toast
  const drawerForm = document.getElementById("tv-drawer-form");
  drawerForm?.addEventListener("submit", async (e) => {
    if (window.drawerMode !== "menu_item" && !document.getElementById("mi-name")) return;
    e.preventDefault();
    const name = document.getElementById("mi-name")?.value.trim();
    if (!name) return showToast("Vui lòng nhập tên sản phẩm.", true);

    const existingId = window.editingMenuItemId || `menu-${Date.now()}`;
    const prevItem = safeRead(MENU_KEY, []).find((x) => String(x.id) === String(existingId)) || {};
    const packages = [...document.querySelectorAll("#mi-package-repeater .tv-pkg-card")].map((card) => ({
      name: card.querySelector(".pkg-name").value.trim(),
      price: Number(card.querySelector(".pkg-price").value) || 0,
      unit: card.querySelector(".pkg-unit").value.trim() || "/khách",
      description: card.querySelector(".pkg-desc").value.trim(),
      is_recommended: card.querySelector(".pkg-rec").checked
    })).filter((p) => p.name);

    const sampleMenu = [...document.querySelectorAll("#mi-menu-repeater .mi-menu-input")]
      .map((i) => i.value.trim()).filter(Boolean);

    const manualPrice = Number(document.getElementById("mi-price-from")?.value);
    const minPkg = packages.length ? Math.min(...packages.map((p) => p.price)) : 0;
    const catSelect = document.getElementById("mi-category");

    const nextRecord = {
      ...prevItem,
      id: existingId,
      category_id: catSelect?.value || prevItem.category_id || "",
      category_name: catSelect?.selectedOptions?.[0]?.textContent?.trim() || prevItem.category_name || "",
      name,
      badge: document.getElementById("mi-badge")?.value.trim() || "",
      short_description: document.getElementById("mi-desc")?.value.trim() || "",
      min_guests: Math.max(1, Number(document.getElementById("mi-min-guests")?.value) || 1),
      lead_time: document.getElementById("mi-lead-time")?.value.trim() || "48 giờ",
      price_from: manualPrice > 0 ? manualPrice : minPkg,
      auto_price_from: !(manualPrice > 0),
      image: {
        ...(prevItem.image || {}),
        src: document.getElementById("mi-image-url")?.value.trim() || FALLBACK_IMG,
        fallback_url: FALLBACK_IMG,
        alt: document.getElementById("mi-image-alt")?.value.trim() || name,
        gallery: (document.getElementById("mi-gallery")?.value || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
      },
      sample_menu: sampleMenu,
      packages,
      updated_at: new Date().toISOString()
    };

    try {
      if (typeof adminRequest === "function" && Number.isSafeInteger(Number(existingId))) {
        await adminRequest(`/api/admin/services/${existingId}`, { method: "PATCH", body: JSON.stringify(nextRecord) });
      }
    } catch (err) {
      console.warn("API service fallback local:", err.message);
    }

    const items = safeRead(MENU_KEY, []);
    const idx = items.findIndex((x) => String(x.id) === String(existingId));
    if (idx >= 0) items[idx] = nextRecord;
    else items.unshift(nextRecord);

    if (!safeWrite(MENU_KEY, items)) return;

    updateKpiCounters();
    if (typeof renderMenuItemsTable === "function") renderMenuItemsTable();
    await syncAndRenderCategories();
    document.getElementById("tv-drawer-close")?.click();
    showToast(`Đã lưu "${nextRecord.name}".`);
  }, true);

  // Gắn nút Xem chi tiết + Sửa + Xóa rõ ràng cho mọi dòng sau khi render
  const origRender = window.renderMenuItemsTable;
  window.renderMenuItemsTable = function wrappedRenderMenuItemsTable() {
    if (typeof origRender === "function") origRender();
    const tbody = document.getElementById("admin-services-body");
    const items = safeRead(MENU_KEY, []);
    if (!tbody || !items.length) return;

    tbody.querySelectorAll("tr").forEach((tr, i) => {
      const item = items[i];
      if (!item) return;
      const actionTd = tr.lastElementChild;
      actionTd.innerHTML = `
        <div class="row-actions" style="flex-wrap:nowrap;">
          <button type="button" class="btn btn-outline" data-view="${item.id}">Xem</button>
          <button type="button" class="btn btn-outline" data-edit="${item.id}">Sửa</button>
          <button type="button" class="btn btn-primary" data-del="${item.id}">Xóa</button>
        </div>`;
      actionTd.querySelector("[data-view]").onclick = () => window.openMenuItemDetailModal(item);
      actionTd.querySelector("[data-edit]").onclick = () => openMenuItemDrawer(item);
      actionTd.querySelector("[data-del]").onclick = async () => {
        if (!confirm(`Xóa "${item.name}"?`)) return;
        const next = safeRead(MENU_KEY, []).filter((x) => String(x.id) !== String(item.id));
        safeWrite(MENU_KEY, next);
        updateKpiCounters();
        wrappedRenderMenuItemsTable();
        await syncAndRenderCategories();
        showToast("Đã xóa sản phẩm.");
      };
    });
    updateKpiCounters();
  };

  document.addEventListener("DOMContentLoaded", () => {
    updateKpiCounters();
    syncAndRenderCategories();
    window.renderMenuItemsTable();
  });
})();