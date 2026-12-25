document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("profile-form");
  const status = document.getElementById("profile-status");
  const saveButton = document.getElementById("profile-save");

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.style.color = isError ? "#b91c1c" : "#166534";
  }

  function fillProfile(profile) {
    document.getElementById("profile-full-name").value = profile.full_name || "";
    document.getElementById("profile-email").value = profile.email || "";
    document.getElementById("profile-phone").value = profile.phone || "";
    document.getElementById("profile-address").value = profile.address || "";
    document.getElementById("profile-company").value = profile.company_name || "";
    document.getElementById("profile-updated").textContent = profile.updated_at
      ? `Cập nhật lần cuối: ${new Date(profile.updated_at).toLocaleDateString("vi-VN")}`
      : "";
    form.hidden = false;
    saveButton.hidden = false;
  }

  function formatCurrency(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "—";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function appendOrderDetail(container, label, value) {
    const detail = document.createElement("p");
    const labelElement = document.createElement("strong");
    labelElement.textContent = `${label}: `;
    detail.append(labelElement, document.createTextNode(value || "—"));
    container.appendChild(detail);
  }

  function renderOrders(orders) {
    const list = document.getElementById("orders-list");
    list.replaceChildren();

    if (!orders.length) {
      const emptyMessage = document.createElement("p");
      emptyMessage.textContent = "Bạn chưa có đơn hàng nào trên hệ thống.";
      list.appendChild(emptyMessage);
      return;
    }

    const orderLabels = {
      pending: "Chờ xác nhận",
      assigned: "Đã phân công",
      setting_up: "Đang setup",
      completed: "Hoàn thành",
      cancelled: "Đã hủy"
    };
    const paymentLabels = {
      pending: "Chờ thanh toán",
      paid: "Đã thanh toán",
      failed: "Thanh toán thất bại",
      cancelled: "Đã hủy thanh toán"
    };

    orders.forEach((order) => {
      const card = document.createElement("article");
      card.className = "order-card";

      const header = document.createElement("div");
      header.className = "order-card-header";
      const title = document.createElement("h3");
      title.textContent = `Đơn ${order.order_code}`;
      const statusBadge = document.createElement("span");
      statusBadge.textContent = orderLabels[order.order_status] || order.order_status || "Chưa cập nhật";
      header.append(title, statusBadge);
      card.appendChild(header);

      const details = document.createElement("div");
      details.className = "order-card-details";
      const eventDate = order.event_date
        ? new Date(`${order.event_date}T00:00:00`).toLocaleDateString("vi-VN")
        : "—";
      appendOrderDetail(details, "Ngày tổ chức", eventDate);
      appendOrderDetail(details, "Khung giờ setup", order.setup_time_slot);
      appendOrderDetail(details, "Địa điểm", [order.event_address, order.district].filter(Boolean).join(", "));
      appendOrderDetail(details, "Số khách", order.guest_count == null ? "—" : String(order.guest_count));
      appendOrderDetail(details, "Thanh toán", paymentLabels[order.payment_status] || order.payment_status || "—");
      appendOrderDetail(details, "Tổng tiền", formatCurrency(order.total_amount));
      card.appendChild(details);

      if (Array.isArray(order.order_items) && order.order_items.length) {
        const items = document.createElement("div");
        items.className = "order-items";
        order.order_items.forEach((item) => {
          const itemRow = document.createElement("p");
          itemRow.textContent = `${item.service_name} — ${item.package_name} × ${item.quantity}: ${formatCurrency(item.line_total)}`;
          items.appendChild(itemRow);
        });
        card.appendChild(items);
      }

      list.appendChild(card);
    });
  }

  async function readResponse(response) {
    const result = await response.json();
    if (response.status === 401) {
      window.location.assign("/?login=required&next=profile");
      throw new Error("Phiên đăng nhập đã hết hạn.");
    }
    if (!response.ok) throw new Error(result.error || "Yêu cầu không thành công.");
    return result;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    saveButton.disabled = true;
    showStatus("Đang lưu hồ sơ...");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: document.getElementById("profile-full-name").value,
          phone: document.getElementById("profile-phone").value,
          address: document.getElementById("profile-address").value,
          company_name: document.getElementById("profile-company").value
        })
      });
      const result = await readResponse(response);
      fillProfile(result.profile);
      showStatus("Đã lưu hồ sơ.");
    } catch (error) {
      showStatus(error.message || "Không thể lưu hồ sơ. Hãy thử lại.", true);
    } finally {
      saveButton.disabled = false;
    }
  });

  document.getElementById("profile-logout").addEventListener("click", async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Không thể đăng xuất. Vui lòng thử lại.");
      window.location.assign("/");
    } catch (error) {
      showStatus(error.message || "Không thể kết nối máy chủ.", true);
    }
  });

  try {
    const response = await fetch("/api/profile");
    const result = await readResponse(response);
    fillProfile(result.profile);
    showStatus("");
  } catch (error) {
    showStatus(error.message || "Không thể tải hồ sơ. Hãy thử lại.", true);
  }

  const ordersStatus = document.getElementById("orders-status");
  try {
    const response = await fetch("/api/orders");
    const result = await readResponse(response);
    renderOrders(result.orders);
    ordersStatus.textContent = "";
  } catch (error) {
    ordersStatus.textContent = error.message || "Không thể tải đơn hàng. Hãy thử lại.";
    ordersStatus.style.color = "#b91c1c";
  }
});
