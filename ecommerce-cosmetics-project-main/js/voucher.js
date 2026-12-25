function formatVoucherAmount(amount) {
  return Number(amount || 0).toLocaleString("vi-VN") + "đ";
}

function getLocalDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentQuoteTotal() {
  const totalText = document.getElementById("totalPrice")?.textContent || "";
  return Number(totalText.replace(/[^\d]/g, "")) || 0;
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bookingForm");
  if (!form || document.getElementById("teavento-voucher-box")) return;

  const voucherBox = document.createElement("section");
  voucherBox.id = "teavento-voucher-box";
  voucherBox.style.cssText =
    "margin:20px 0;padding:18px;border-radius:12px;background:#fdf8f6;border:1.5px dashed #8b1e24;";
  voucherBox.innerHTML = `
    <h4 style="margin:0 0 8px;color:#8b1e24;font-size:16px;">
      <i class="fa-solid fa-ticket"></i> Mã giảm giá
    </h4>
    <label for="voucher-code-select" style="display:block;margin-bottom:8px;">Chọn voucher</label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
      <select id="voucher-code-select" style="flex:1;min-width:220px;padding:10px;border:1px solid #d1d5db;border-radius:8px;" disabled>
        <option value="">Đang tải voucher...</option>
      </select>
      <button type="button" id="btn-apply-voucher" class="btn btn-primary" style="padding:10px 18px;" disabled>
        Áp dụng mã
      </button>
    </div>
    <p id="voucher-description" style="font-size:13px;color:#666;margin:0 0 8px;"></p>
    <p id="voucher-subtotal" style="font-size:13px;color:#666;margin:0 0 8px;"></p>
    <div id="voucher-feedback" role="status" aria-live="polite" style="font-size:14px;font-weight:600;margin-bottom:6px;"></div>
    <div id="voucher-summary" style="font-size:14px;color:#333;display:none;border-top:1px solid #e5e7eb;padding-top:8px;">
      <div>Tạm tính: <strong id="v-sub">0đ</strong></div>
      <div style="color:#15803d;">Giảm giá Voucher: <strong id="v-disc">-0đ</strong></div>
      <div style="font-size:16px;color:#8b1e24;margin-top:4px;">Tổng thanh toán sau giảm: <strong id="v-final">0đ</strong></div>
    </div>
  `;
  form.appendChild(voucherBox);

  const select = document.getElementById("voucher-code-select");
  const applyButton = document.getElementById("btn-apply-voucher");
  const feedback = document.getElementById("voucher-feedback");
  const summary = document.getElementById("voucher-summary");
  const voucherDescription = document.getElementById("voucher-description");
  const subtotalPreview = document.getElementById("voucher-subtotal");
  let vouchers = [];

  function selectedVoucher() {
    return vouchers.find((voucher) => voucher.code === select.value) || null;
  }

  function updateSelectedVoucherDescription() {
    const voucher = selectedVoucher();
    voucherDescription.textContent = voucher
      ? voucher.description || "Không có mô tả cho voucher này."
      : "";
  }

  function updateSubtotalPreview() {
    subtotalPreview.textContent = `Tạm tính theo báo giá hiện tại: ${formatVoucherAmount(getCurrentQuoteTotal())}`;
  }

  function calculateVoucher(voucher, subtotal) {
    if (!voucher) {
      return { valid: false, message: "Vui lòng chọn voucher.", discount: 0 };
    }

    if (voucher.expiry_date < getLocalDateString()) {
      return { valid: false, message: `Mã ${voucher.code} đã hết hạn.`, discount: 0 };
    }

    if (Number(voucher.used_count || 0) >= Number(voucher.usage_limit)) {
      return { valid: false, message: `Mã ${voucher.code} đã hết lượt sử dụng.`, discount: 0 };
    }

    const minimumOrder = Number(voucher.min_order || 0);
    if (subtotal < minimumOrder) {
      return {
        valid: false,
        message: `Đơn tối thiểu ${formatVoucherAmount(minimumOrder)} mới được áp dụng mã ${voucher.code}.`,
        discount: 0
      };
    }

    let discount = voucher.type === "percent"
      ? Math.round((subtotal * Number(voucher.value)) / 100)
      : Number(voucher.value);

    const maximumDiscount = Number(voucher.max_discount || 0);
    if (voucher.type === "percent" && maximumDiscount > 0) {
      discount = Math.min(discount, maximumDiscount);
    }
    discount = Math.min(discount, subtotal);

    return {
      valid: true,
      voucher,
      subtotal,
      discount,
      finalTotal: subtotal - discount,
      message: `Áp dụng thành công mã ${voucher.code}: giảm ${formatVoucherAmount(discount)}.`
    };
  }

  async function loadVouchers() {
    try {
      const response = await fetch("/api/vouchers");
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("API voucher chưa được tải. Hãy khởi động lại server bằng `npm start`.");
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không thể tải voucher.");
      if (!Array.isArray(result.vouchers)) throw new Error("Dữ liệu voucher trả về không hợp lệ.");

      vouchers = result.vouchers;
      select.replaceChildren(new Option(
        vouchers.length ? "-- Chọn voucher --" : "Hiện không có voucher",
        ""
      ));

      vouchers.forEach((voucher) => {
        const option = new Option(voucher.code, voucher.code);
        const expired = voucher.expiry_date < getLocalDateString();
        const exhausted = Number(voucher.used_count || 0) >= Number(voucher.usage_limit);
        const benefit = voucher.type === "percent"
          ? `${Number(voucher.value)}%`
          : formatVoucherAmount(voucher.value);

        option.textContent = `${voucher.code} — giảm ${benefit}`;
        if (expired) {
          option.disabled = true;
          option.textContent += " (hết hạn)";
        } else if (exhausted) {
          option.disabled = true;
          option.textContent += " (hết lượt)";
        }
        select.append(option);
      });

      select.disabled = vouchers.length === 0;
      applyButton.disabled = vouchers.length === 0;
      updateSelectedVoucherDescription();
      updateSubtotalPreview();

      if (vouchers.length === 0) {
        feedback.textContent = "Chưa có voucher đang hoạt động.";
      }
    } catch (error) {
      select.replaceChildren(new Option("Không tải được voucher", ""));
      feedback.style.color = "#b91c1c";
      feedback.textContent = error.message || "Không thể kết nối máy chủ để tải voucher.";
    }
  }

  select.addEventListener("change", () => {
    updateSelectedVoucherDescription();
    localStorage.removeItem("teavento_applied_voucher");
    summary.style.display = "none";
    feedback.textContent = "";
  });

  applyButton.addEventListener("click", () => {
    const subtotal = getCurrentQuoteTotal();
    if (subtotal <= 0) {
      feedback.style.color = "#b91c1c";
      feedback.textContent = "Vui lòng chọn dịch vụ và số khách để có báo giá trước.";
      summary.style.display = "none";
      localStorage.removeItem("teavento_applied_voucher");
      return;
    }

    const result = calculateVoucher(selectedVoucher(), subtotal);
    if (!result.valid) {
      feedback.style.color = "#b91c1c";
      feedback.textContent = "✖ " + result.message;
      summary.style.display = "none";
      localStorage.removeItem("teavento_applied_voucher");
      return;
    }

    feedback.style.color = "#15803d";
    feedback.textContent = "✔ " + result.message;
    summary.style.display = "block";
    document.getElementById("v-sub").textContent = formatVoucherAmount(result.subtotal);
    document.getElementById("v-disc").textContent = "-" + formatVoucherAmount(result.discount);
    document.getElementById("v-final").textContent = formatVoucherAmount(result.finalTotal);
    localStorage.setItem("teavento_applied_voucher", JSON.stringify(result));
  });

  const totalPrice = document.getElementById("totalPrice");
  if (totalPrice) {
    new MutationObserver(() => {
      updateSubtotalPreview();
      if (localStorage.getItem("teavento_applied_voucher")) {
        localStorage.removeItem("teavento_applied_voucher");
        summary.style.display = "none";
        feedback.style.color = "#b91c1c";
        feedback.textContent = "Báo giá đã thay đổi. Vui lòng áp dụng lại voucher.";
      }
    }).observe(totalPrice, { childList: true, characterData: true, subtree: true });
  }

  loadVouchers();
});
