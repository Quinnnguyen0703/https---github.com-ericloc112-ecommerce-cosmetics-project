// [DEV: Võ Thị Ngọc Hiển & Nguyễn Thị Kim Nguyên] Cổng thanh toán Sandbox (Mục 2.5.1 & 2.5.2)

// Hàm tạo chữ ký bảo mật Checksum (SHA-256 giả lập phục vụ đối soát IPN/Callback)
function generatePaymentChecksum(orderId, amount, secretKey = "TEAVENTO_SECRET_2027") {
  const raw = `${orderId}|${amount}|${secretKey}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return "HMAC_" + Math.abs(hash).toString(16).toUpperCase();
}

function getOrdersHistory() {
  return JSON.parse(localStorage.getItem("teavento_orders") || "[]");
}

function saveOrderHistory(order) {
  const orders = getOrdersHistory();
  const idx = orders.findIndex((o) => o.orderId === order.orderId);
  if (idx >= 0) {
    orders[idx] = order;
  } else {
    orders.unshift(order);
  }
  localStorage.setItem("teavento_orders", JSON.stringify(orders));
}

document.addEventListener("DOMContentLoaded", () => {
  const voucherBox = document.getElementById("teavento-voucher-box");
  const targetContainer = voucherBox || document.querySelector("form");
  if (!targetContainer || document.getElementById("teavento-payment-box")) return;

  // Khung chọn cổng thanh toán gắn ngay dưới Voucher
  const paymentBox = document.createElement("div");
  paymentBox.id = "teavento-payment-box";
  paymentBox.style.cssText =
    "margin-top:16px;padding:18px;border-radius:12px;background:#fff;border:1.5px solid #8b1e24;";

  paymentBox.innerHTML = `
    <h4 style="margin:0 0 10px 0;color:#8b1e24;font-size:16px;">
      <i class="fa-solid fa-credit-card"></i> Thanh toán trực tuyến (Payment Gateway Sandbox)
    </h4>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
      <label style="flex:1;min-width:140px;padding:10px;border:1px solid #d1d5db;border-radius:8px;cursor:pointer;">
        <input type="radio" name="pay_gateway" value="VNPay Sandbox" checked> <strong>VNPay QR / Thẻ nội địa</strong>
      </label>
      <label style="flex:1;min-width:140px;padding:10px;border:1px solid #d1d5db;border-radius:8px;cursor:pointer;">
        <input type="radio" name="pay_gateway" value="MoMo Sandbox"> <strong>Ví điện tử MoMo</strong>
      </label>
    </div>
    <button type="button" id="btn-open-gateway" class="btn btn-primary" style="width:100%;padding:12px;font-size:15px;">
      Tiến hành thanh toán qua Cổng Sandbox
    </button>
    <div id="payment-result-banner" style="margin-top:12px;font-size:14px;"></div>
  `;

  targetContainer.insertAdjacentElement("afterend", paymentBox);

  // Tạo Modal mô phỏng giao diện Cổng thanh toán (VNPay/MoMo Sandbox)
  const modal = document.createElement("div");
  modal.id = "sandbox-gateway-modal";
  modal.style.cssText =
    "display:none;position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:9999;align-items:center;justify-content:center;padding:16px;";
  modal.innerHTML = `
    <div style="background:#fff;max-width:460px;width:100%;border-radius:16px;padding:24px;box-shadow:0 20px 40px rgba(0,0,0,0.25);">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:12px;">
        <h3 id="gw-title" style="margin:0;color:#1d4ed8;font-size:18px;">CỔNG THANH TOÁN SANDBOX</h3>
        <span style="background:#fef3c7;color:#b45309;padding:4px 8px;border-radius:6px;font-size:12px;font-weight:700;">TEST MODE</span>
      </div>
      <div style="margin:16px 0;font-size:14px;line-height:1.7;background:#f8fafc;padding:14px;border-radius:10px;">
        <div>Mã giao dịch (Order ID): <strong id="gw-order-id"></strong></div>
        <div>Khách hàng: <strong id="gw-customer"></strong></div>
        <div>Mã giảm giá áp dụng: <strong id="gw-voucher">Không có</strong></div>
        <div>Số tiền thanh toán: <strong id="gw-amount" style="color:#8b1e24;font-size:18px;"></strong></div>
        <div style="font-size:12px;color:#64748b;word-break:break-all;margin-top:6px;">
          Chữ ký bảo mật (Checksum): <code id="gw-checksum"></code>
        </div>
      </div>
      <p style="font-size:13px;color:#475569;margin-bottom:12px;">
        Chọn kịch bản Callback / IPN trả về để kiểm thử đối soát đơn hàng:
      </p>
      <div style="display:grid;grid-template-columns:1fr;gap:8px;">
        <button type="button" id="btn-sim-success" style="padding:11px;border:none;border-radius:8px;background:#15803d;color:#fff;font-weight:600;cursor:pointer;">
          ✔ Giả lập Thanh toán Thành công (ResponseCode: 00)
        </button>
        <button type="button" id="btn-sim-failed" style="padding:11px;border:none;border-radius:8px;background:#b91c1c;color:#fff;font-weight:600;cursor:pointer;">
          ✖ Giả lập Thanh toán Thất bại / Không đủ số dư (Code: 51)
        </button>
        <button type="button" id="btn-sim-cancel" style="padding:11px;border:1px solid #cbd5e1;border-radius:8px;background:#f1f5f9;color:#334155;font-weight:600;cursor:pointer;">
          ↩ Hủy giao dịch & Quay lại (Code: 24)
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let currentTx = null;

  document.getElementById("btn-open-gateway").addEventListener("click", () => {
    const gateway = document.querySelector('input[name="pay_gateway"]:checked').value;
    const appliedVoucher = JSON.parse(localStorage.getItem("teavento_applied_voucher") || "null");
    const totalText = document.getElementById("totalPrice")?.textContent || "";
    const rawSubtotal = Number(totalText.replace(/[^\d]/g, "")) || 0;
    if (rawSubtotal <= 0) {
      alert("Vui lòng chọn dịch vụ và số khách để có báo giá trước.");
      return;
    }

    const voucherIsCurrent = appliedVoucher && appliedVoucher.valid && appliedVoucher.subtotal === rawSubtotal;
    const finalAmount = voucherIsCurrent ? appliedVoucher.finalTotal : rawSubtotal;
    const voucherCode = voucherIsCurrent ? appliedVoucher.voucher.code : "Không áp dụng";
    const customerInput = document.querySelector('input[type="text"]');
    const customerName = customerInput && customerInput.value.trim() ? customerInput.value.trim() : "Khách Doanh Nghiệp Demo";

    const orderId = "TVT" + Date.now().toString().slice(-6);
    const checksum = generatePaymentChecksum(orderId, finalAmount);

    currentTx = {
      orderId,
      customerName,
      gateway,
      subtotal: rawSubtotal,
      discount: voucherIsCurrent ? appliedVoucher.discount : 0,
      finalAmount,
      voucherCode,
      checksum,
      paymentStatus: "Chờ thanh toán",
      orderStatus: "Chờ xác nhận",
      createdAt: new Date().toLocaleString("vi-VN")
    };

    saveOrderHistory(currentTx);

    document.getElementById("gw-title").textContent = gateway.toUpperCase();
    document.getElementById("gw-order-id").textContent = orderId;
    document.getElementById("gw-customer").textContent = customerName;
    document.getElementById("gw-voucher").textContent = voucherCode;
    document.getElementById("gw-amount").textContent = finalAmount.toLocaleString("vi-VN") + "đ";
    document.getElementById("gw-checksum").textContent = checksum;

    modal.style.display = "flex";
  });

  function handleCallback(statusType, code, msg) {
    // Đối soát chữ ký bảo mật trước khi cập nhật đơn
    const expectedHash = generatePaymentChecksum(currentTx.orderId, currentTx.finalAmount);
    if (expectedHash !== currentTx.checksum) {
      alert("Cảnh báo bảo mật: Sai chữ ký Checksum IPN!");
      return;
    }

    const banner = document.getElementById("payment-result-banner");
    if (statusType === "success") {
      currentTx.paymentStatus = "Đã thanh toán";
      currentTx.orderStatus = "Đã xác nhận";
      banner.innerHTML = `<div style="padding:12px;border-radius:8px;background:#dcfce7;color:#166534;font-weight:600;">
        ✔ [IPN Code ${code}] Thanh toán thành công đơn <strong>${currentTx.orderId}</strong> (${currentTx.finalAmount.toLocaleString("vi-VN")}đ) qua ${currentTx.gateway}!
      </div>`;
    } else if (statusType === "failed") {
      currentTx.paymentStatus = "Thanh toán thất bại";
      currentTx.orderStatus = "Chờ thanh toán lại";
      banner.innerHTML = `<div style="padding:12px;border-radius:8px;background:#fee2e2;color:#991b1b;font-weight:600;">
        ✖ [IPN Code ${code}] ${msg}. Đơn <strong>${currentTx.orderId}</strong> giữ trạng thái Chờ thanh toán.
      </div>`;
    } else {
      currentTx.paymentStatus = "Đã hủy giao dịch";
      currentTx.orderStatus = "Đã hủy";
      banner.innerHTML = `<div style="padding:12px;border-radius:8px;background:#f1f5f9;color:#475569;font-weight:600;">
        ↩ [Return Code ${code}] Khách hàng đã hủy giao dịch đơn <strong>${currentTx.orderId}</strong>.
      </div>`;
    }

    saveOrderHistory(currentTx);
    modal.style.display = "none";
  }

  document.getElementById("btn-sim-success").onclick = () =>
    handleCallback("success", "00", "Giao dịch thành công");
  document.getElementById("btn-sim-failed").onclick = () =>
    handleCallback("failed", "51", "Giao dịch thất bại do thẻ/tài khoản không đủ số dư");
  document.getElementById("btn-sim-cancel").onclick = () =>
    handleCallback("cancelled", "24", "Khách hàng hủy giao dịch");
});