// ==========================================
// TEAVENTO - SMART QUOTATION & PDF EXPORT
// Cập nhật: Tối thiểu 15 khách, phí tiệc nhỏ 15-29 khách (500k), Lưu thẳng file PDF
// ==========================================
"use strict";

(function () {
    // Bảng phí vận chuyển & setup xuất phát từ cửa hàng TEAVENTO Quận 7
    const hcmDistricts = [
        { id: "q7", name: "Quận 7 (Khu vực cửa hàng - Gần nhất)", fee: 300000 },
        { id: "q4", name: "Quận 4 (Giáp ranh Quận 7)", fee: 350000 },
        { id: "q1", name: "Quận 1 (Giáp ranh Quận 7)", fee: 350000 },
        { id: "q8", name: "Quận 8 (Giáp ranh Quận 7)", fee: 350000 },
        { id: "nhabe", name: "Huyện Nhà Bè (Giáp ranh Quận 7)", fee: 350000 },
        { id: "q3", name: "Quận 3 (Khu vực trung tâm)", fee: 400000 },
        { id: "q5", name: "Quận 5 (Khu vực trung tâm)", fee: 400000 },
        { id: "q10", name: "Quận 10 (Khu vực trung tâm)", fee: 400000 },
        { id: "q11", name: "Quận 11", fee: 400000 },
        { id: "binhthanh", name: "Quận Bình Thạnh", fee: 400000 },
        { id: "phunhuan", name: "Quận Phú Nhuận", fee: 400000 },
        { id: "tanbinh", name: "Quận Tân Bình", fee: 400000 },
        { id: "thuduc", name: "TP. Thủ Đức (Khu vực Q2, Q9, Thủ Đức)", fee: 420000 },
        { id: "q6", name: "Quận 6", fee: 450000 },
        { id: "tanphu", name: "Quận Tân Phú", fee: 450000 },
        { id: "govap", name: "Quận Gò Vấp", fee: 450000 },
        { id: "binhtan", name: "Quận Bình Tân", fee: 500000 },
        { id: "q12", name: "Quận 12", fee: 500000 },
        { id: "binhchanh", name: "Huyện Bình Chánh", fee: 500000 },
        { id: "hocmon", name: "Huyện Hóc Môn", fee: 500000 },
        { id: "cuchi", name: "Huyện Củ Chi", fee: 500000 },
        { id: "cangio", name: "Huyện Cần Giờ", fee: 500000 }
    ];

    const extraServices = [
        {
            id: "staff",
            name: "Nhân sự trực tiệc tại chỗ",
            price: 100000,
            unit: "tiếng",
            desc: "Phục vụ châm trà, dọn dẹp xuyên suốt tiệc",
            max: 12
        },
        {
            id: "flower",
            name: "Bình hoa tươi trang trí bàn tiệc",
            price: 100000,
            unit: "bình",
            desc: "Hoa tươi tông Tết sang trọng đặt bàn",
            max: 20
        },
        {
            id: "vipSet",
            name: "Bộ khay kệ tầng & ấm tách sứ VIP",
            price: 150000,
            unit: "bộ",
            desc: "Nâng cấp thẩm mỹ bàn tiệc doanh nghiệp",
            max: 10
        },
        {
            id: "standee",
            name: "Bảng tên sự kiện / Menu để bàn in màu",
            price: 80000,
            unit: "cái",
            desc: "Thiết kế in ấn theo logo công ty",
            max: 10
        }
    ];

    function formatVND(num) {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(num || 0);
    }

    // Tự động nạp thư viện xuất file PDF trực tiếp (không cần mở hộp thoại In)
    function ensureHtml2Pdf() {
        return new Promise((resolve, reject) => {
            if (window.html2pdf) {
                resolve(window.html2pdf);
                return;
            }
            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
            script.onload = () => resolve(window.html2pdf);
            script.onerror = () => reject(new Error("Không tải được thư viện xuất PDF."));
            document.head.appendChild(script);
        });
    }

    function initSmartQuotation() {
        const bookingForm = document.getElementById("bookingForm");
        const locationInput = document.getElementById("location");
        const notesInput = document.getElementById("notes");
        const serviceSelect = document.getElementById("serviceSelect");
        const packageSelect = document.getElementById("packageSelect");
        const guestCountInput = document.getElementById("guestCount");
        const bookingSummary = document.querySelector(".booking-summary");
        const totalPriceEl = document.getElementById("totalPrice");

        if (!bookingForm || !bookingSummary || !totalPriceEl) return;

        // Thiết lập số lượng tối thiểu 15 khách
        if (guestCountInput) {
            guestCountInput.min = "15";
            guestCountInput.placeholder = "Tối thiểu 15 khách";
        }

        const quoteState = {
            districtId: "q7",
            quantities: {
                staff: 0,
                flower: 0,
                vipSet: 0,
                standee: 0
            },
            includeVat: true,
            currentQuoteCode: "BG-" + Date.now().toString().slice(-6)
        };

        // 1. Chèn khối chọn Quận HCM + Dịch vụ thêm + VAT 8% vào Form đặt tiệc
        const addonsBox = document.createElement("div");
        addonsBox.className = "tv-quote-addons-box";
        addonsBox.innerHTML = `
            <div class="tv-quote-addons-header">
                <h4>
                    <i class="fa-solid fa-file-invoice-dollar"></i>
                    Tùy chọn Vận chuyển, Dịch vụ thêm & Hóa đơn VAT
                </h4>
                <span class="tv-store-origin">
                    <i class="fa-solid fa-location-dot"></i> Xuất phát từ bếp TEAVENTO Quận 7
                </span>
            </div>

            <div class="tv-district-row">
                <label for="tvDistrictSelect">
                    Khu vực giao hàng & setup tại TP.HCM *
                </label>
                <div class="tv-district-select-wrap">
                    <select id="tvDistrictSelect">
                        ${hcmDistricts.map(d => `
                            <option value="${d.id}">${d.name} — Phí ship: ${formatVND(d.fee)}</option>
                        `).join("")}
                    </select>
                    <span class="tv-shipping-pill" id="tvShippingBadge">
                        Phí vận chuyển: 300.000 ₫
                    </span>
                </div>
            </div>

            <div class="tv-addon-list">
                ${extraServices.map(item => `
                    <div class="tv-addon-card" id="tvAddonCard_${item.id}">
                        <div class="tv-addon-info">
                            <h5>${item.name}</h5>
                            <p>${formatVND(item.price)} / ${item.unit}</p>
                            <small>${item.desc}</small>
                        </div>
                        <div class="tv-qty-stepper">
                            <button type="button" data-addon="${item.id}" data-step="-1" aria-label="Giảm">−</button>
                            <input type="number" id="tvAddonQty_${item.id}" value="0" min="0" max="${item.max}" readonly>
                            <button type="button" data-addon="${item.id}" data-step="1" aria-label="Tăng">+</button>
                        </div>
                    </div>
                `).join("")}
            </div>

            <div class="tv-vat-toggle-row">
                <label class="tv-vat-label" for="tvVatCheckbox">
                    <input type="checkbox" id="tvVatCheckbox" checked>
                    <span>Xuất hóa đơn đỏ doanh nghiệp (Thuế GTGT / VAT)</span>
                </label>
                <span class="tv-vat-badge">VAT 8%</span>
            </div>
        `;

        const notesGroup = notesInput?.closest(".form-group");
        if (notesGroup) {
            notesGroup.insertAdjacentElement("beforebegin", addonsBox);
        } else {
            bookingForm.appendChild(addonsBox);
        }

        // 2. Chèn các dòng chi tiết vào khung "Chi phí dự kiến"
        const summaryExtraRows = document.createElement("div");
        summaryExtraRows.className = "tv-summary-extra-rows";
        summaryExtraRows.innerHTML = `
            <div class="summary-row">
                <span>Tiền gói tiệc (Tối thiểu 15 khách)</span>
                <strong id="tvSummaryBase">0 ₫</strong>
            </div>
            <div class="summary-row" id="tvSmallPartyRow">
                <span>Phí dịch vụ tiệc nhỏ (15 – 29 khách)</span>
                <strong id="tvSummarySmallParty">0 ₫</strong>
            </div>
            <div class="summary-row">
                <span>Phí vận chuyển (<em id="tvSummaryDistrictName" style="font-style:normal;">Quận 7</em>)</span>
                <strong id="tvSummaryShipping">300.000 ₫</strong>
            </div>
            <div class="summary-row">
                <span>Dịch vụ bổ sung</span>
                <strong id="tvSummaryAddons">0 ₫</strong>
            </div>
            <div class="summary-row">
                <span>Thuế VAT (8%)</span>
                <strong id="tvSummaryVat">0 ₫</strong>
            </div>
        `;

        const hrEl = bookingSummary.querySelector("hr");
        if (hrEl) {
            hrEl.insertAdjacentElement("beforebegin", summaryExtraRows);
        }

        const existingNote = bookingSummary.querySelector(".summary-note");
        const hotlineBox = document.createElement("div");
        hotlineBox.className = "tv-hotline-note";
        hotlineBox.innerHTML = `
            * Báo giá này là căn bản tổng chi phí dự kiến (áp dụng tối thiểu 15 khách). Quý khách có yêu cầu gì thêm vui lòng liên hệ số Hotline tư vấn:
            <a href="tel:0923123456">0923 123 456</a>
        `;

        const exportBtn = document.createElement("button");
        exportBtn.type = "button";
        exportBtn.className = "tv-export-quote-btn";
        exportBtn.id = "tvOpenQuoteSheetBtn";
        exportBtn.innerHTML = `
            <i class="fa-solid fa-file-pdf"></i>
            <span>Xem & Lưu Báo Giá File PDF</span>
        `;

        if (existingNote) {
            existingNote.replaceWith(hotlineBox);
        } else {
            bookingSummary.appendChild(hotlineBox);
        }
        hotlineBox.insertAdjacentElement("afterend", exportBtn);

        // 3. Tạo Popup Phiếu Báo Giá + Nút tải thẳng file PDF
        const quoteBackdrop = document.createElement("div");
        quoteBackdrop.className = "tv-quote-modal-backdrop";
        quoteBackdrop.id = "tvQuoteModalBackdrop";
        quoteBackdrop.hidden = true;
        quoteBackdrop.innerHTML = `
            <div class="tv-quote-sheet">
                <div id="tvPrintableQuoteArea" style="background:#ffffff; padding: 8px;">
                    <div class="tv-quote-sheet-header">
                        <div class="tv-quote-brand">
                            <h2>BẢNG BÁO GIÁ DỊCH VỤ TIỆC</h2>
                            <p>TEAVENTO CATERING & CORPORATE EVENTS — Bếp Quận 7, TP.HCM</p>
                        </div>
                        <div class="tv-quote-meta" id="tvQuoteMeta"></div>
                    </div>

                    <div class="tv-quote-customer-info" id="tvQuoteCustomer"></div>

                    <table class="tv-quote-table">
                        <thead>
                            <tr>
                                <th>STT</th>
                                <th>Hạng mục dịch vụ</th>
                                <th class="num">Đơn giá</th>
                                <th class="num">SL</th>
                                <th class="num">Thành tiền</th>
                            </tr>
                        </thead>
                        <tbody id="tvQuoteTableBody"></tbody>
                    </table>

                    <div class="tv-quote-totals" id="tvQuoteTotals"></div>

                    <div class="tv-hotline-note" style="margin-top: 18px;">
                        * Báo giá này là căn bản tổng chi phí dự kiến (có hiệu lực trong 07 ngày). Quý khách có yêu cầu đặc biệt gì thêm vui lòng liên hệ Hotline tư vấn:
                        <strong>0923 123 456</strong>.
                    </div>
                </div>

                <div class="tv-quote-actions">
                    <button type="button" class="btn btn-secondary" id="tvCloseQuoteSheet">Đóng</button>
                    <button type="button" class="btn btn-primary" id="tvDownloadPdfBtn">
                        <i class="fa-solid fa-download"></i> Lưu File PDF
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(quoteBackdrop);

        // 4. Hàm tính toán chi phí (Quy tắc: Tối thiểu 15 khách, 15 - 29 khách phụ thu 500k)
        function calculateFullQuote() {
            let selectedService = null;
            let selectedPkg = null;
            if (typeof services !== "undefined") {
                selectedService = services.find(s => s.id === serviceSelect?.value) || null;
                selectedPkg = selectedService?.packages.find(p => p.name === packageSelect?.value) || null;
            }

            const isMiniSet = serviceSelect?.value === "mini-set-setup";
            let rawGuests = parseInt(guestCountInput?.value, 10) || 0;
            const guests = isMiniSet
                ? Math.max(1, rawGuests || 1)
                : (rawGuests > 0 ? Math.max(15, rawGuests) : 0);

            const unitPrice = selectedPkg ? selectedPkg.price : 0;
            const baseTotal = unitPrice * guests;

            // Phí dịch vụ tiệc nhóm nhỏ: Từ 15 đến dưới 30 khách = 500.000đ (Mini Set tự set up không tính phí này)
            const smallPartyFee = (!isMiniSet && guests >= 15 && guests < 30) ? 500000 : 0;

            // Phí vận chuyển theo Quận
            const district = hcmDistricts.find(d => d.id === quoteState.districtId) || hcmDistricts[0];
            const shippingFee = district.fee;

            // Tiền dịch vụ thêm
            let addonsTotal = 0;
            const activeAddons = [];
            extraServices.forEach(item => {
                const qty = quoteState.quantities[item.id] || 0;
                const card = document.getElementById(`tvAddonCard_${item.id}`);
                const input = document.getElementById(`tvAddonQty_${item.id}`);
                if (input) input.value = qty;
                if (card) card.classList.toggle("active", qty > 0);

                if (qty > 0) {
                    const sub = item.price * qty;
                    addonsTotal += sub;
                    activeAddons.push({ ...item, qty, sub });
                }
            });

            const subTotal = baseTotal + smallPartyFee + shippingFee + addonsTotal;
            const vatAmount = quoteState.includeVat ? Math.round(subTotal * 0.08) : 0;
            const grandTotal = subTotal + vatAmount;

            // Cập nhật hiển thị
            document.getElementById("tvShippingBadge").textContent = `Phí vận chuyển: ${formatVND(shippingFee)}`;
            document.getElementById("tvSummaryBase").textContent = formatVND(baseTotal);

            const smallPartyEl = document.getElementById("tvSummarySmallParty");
            if (guests >= 15 && guests < 30) {
                smallPartyEl.textContent = formatVND(smallPartyFee);
            } else if (guests >= 30) {
                smallPartyEl.textContent = "0 ₫ (Miễn phí ≥ 30 khách)";
            } else {
                smallPartyEl.textContent = "0 ₫";
            }

            document.getElementById("tvSummaryDistrictName").textContent = district.name.split("(")[0].trim();
            document.getElementById("tvSummaryShipping").textContent = formatVND(shippingFee);
            document.getElementById("tvSummaryAddons").textContent = formatVND(addonsTotal);
            document.getElementById("tvSummaryVat").textContent = quoteState.includeVat
                ? formatVND(vatAmount)
                : "0 ₫ (Không xuất VAT)";

            totalPriceEl.textContent = formatVND(grandTotal);

            return {
                selectedService,
                selectedPkg,
                guests,
                unitPrice,
                baseTotal,
                smallPartyFee,
                district,
                shippingFee,
                activeAddons,
                addonsTotal,
                subTotal,
                vatAmount,
                grandTotal
            };
        }

        // Ép tối thiểu 15 khách khi người dùng rời khỏi ô nhập số khách
        if (guestCountInput) {
            guestCountInput.addEventListener("blur", () => {
                const val = parseInt(guestCountInput.value, 10) || 0;
                if (val > 0 && val < 15) {
                    guestCountInput.value = "15";
                }
                calculateFullQuote();
            });
        }

        const districtSelect = document.getElementById("tvDistrictSelect");
        districtSelect.addEventListener("change", () => {
            quoteState.districtId = districtSelect.value;
            const district = hcmDistricts.find(d => d.id === quoteState.districtId);
            if (district && locationInput && !locationInput.value.trim()) {
                locationInput.placeholder = `Nhập số nhà, tên đường tại ${district.name.split("(")[0].trim()}...`;
            }
            calculateFullQuote();
        });

        addonsBox.addEventListener("click", event => {
            const btn = event.target.closest("button[data-addon]");
            if (!btn) return;
            const id = btn.dataset.addon;
            const step = parseInt(btn.dataset.step, 10);
            const item = extraServices.find(x => x.id === id);
            if (!item) return;

            const nextVal = (quoteState.quantities[id] || 0) + step;
            quoteState.quantities[id] = Math.max(0, Math.min(item.max, nextVal));
            calculateFullQuote();
        });

        const vatCheckbox = document.getElementById("tvVatCheckbox");
        vatCheckbox.addEventListener("change", () => {
            quoteState.includeVat = vatCheckbox.checked;
            calculateFullQuote();
        });

        [serviceSelect, packageSelect, guestCountInput].forEach(el => {
            if (!el) return;
            el.addEventListener("change", () => {
                if (guestCountInput) guestCountInput.min = "15";
                setTimeout(calculateFullQuote, 10);
            });
            el.addEventListener("input", () => setTimeout(calculateFullQuote, 10));
        });

        document.addEventListener("click", event => {
            if (event.target.closest("button[data-action='book'], button[data-service]")) {
                setTimeout(() => {
                    if (guestCountInput) {
                        guestCountInput.min = "15";
                        const cur = parseInt(guestCountInput.value, 10) || 0;
                        if (cur > 0 && cur < 15) guestCountInput.value = "15";
                    }
                    calculateFullQuote();
                }, 30);
            }
        });

        // Mở Bảng Báo Giá Chi Tiết
        exportBtn.addEventListener("click", () => {
            if (guestCountInput) {
                const cur = parseInt(guestCountInput.value, 10) || 0;
                if (cur > 0 && cur < 15) guestCountInput.value = "15";
            }
            const data = calculateFullQuote();
            const fullName = document.getElementById("fullName")?.value.trim() || "Quý khách hàng";
            const company = document.getElementById("company")?.value.trim() || "Khách hàng doanh nghiệp / cá nhân";
            const phone = document.getElementById("phone")?.value.trim() || "Chưa nhập";
            const eventDate = document.getElementById("eventDate")?.value || "Chưa chọn ngày";

            const todayStr = new Date().toLocaleDateString("vi-VN");
            quoteState.currentQuoteCode = "BG-" + Date.now().toString().slice(-6);

            document.getElementById("tvQuoteMeta").innerHTML = `
                <div><strong>Mã báo giá:</strong> ${quoteState.currentQuoteCode}</div>
                <div><strong>Ngày lập:</strong> ${todayStr}</div>
                <div><strong>Hotline:</strong> 0923 123 456</div>
            `;

            document.getElementById("tvQuoteCustomer").innerHTML = `
                <div><strong>Khách hàng:</strong> ${fullName}</div>
                <div><strong>Đơn vị:</strong> ${company}</div>
                <div><strong>Điện thoại:</strong> ${phone}</div>
                <div><strong>Ngày dự kiến:</strong> ${eventDate}</div>
                <div style="grid-column: 1 / -1;"><strong>Khu vực giao:</strong> ${data.district.name}</div>
            `;

            const rows = [];
            let idx = 1;

            rows.push(`
                <tr>
                    <td>${idx++}</td>
                    <td>${data.selectedService ? `${data.selectedService.name} (Gói ${data.selectedPkg?.name || "Basic"})` : "Gói tiệc TEAVENTO (Tối thiểu 15 khách)"}</td>
                    <td class="num">${formatVND(data.unitPrice)}</td>
                    <td class="num">${data.guests} ${data.selectedService?.unit || "khách"}</td>
                    <td class="num"><strong>${formatVND(data.baseTotal)}</strong></td>
                </tr>
            `);

            if (data.smallPartyFee > 0) {
                rows.push(`
                    <tr>
                        <td>${idx++}</td>
                        <td>Phí dịch vụ phục vụ tiệc nhóm nhỏ (từ 15 đến 29 khách)</td>
                        <td class="num">${formatVND(data.smallPartyFee)}</td>
                        <td class="num">1 tiệc</td>
                        <td class="num"><strong>${formatVND(data.smallPartyFee)}</strong></td>
                    </tr>
                `);
            }

            rows.push(`
                <tr>
                    <td>${idx++}</td>
                    <td>Phí vận chuyển & setup tận nơi (Từ bếp Q7 đến ${data.district.name.split("(")[0].trim()})</td>
                    <td class="num">${formatVND(data.shippingFee)}</td>
                    <td class="num">1 chuyến</td>
                    <td class="num"><strong>${formatVND(data.shippingFee)}</strong></td>
                </tr>
            `);

            data.activeAddons.forEach(addon => {
                rows.push(`
                    <tr>
                        <td>${idx++}</td>
                        <td>${addon.name}</td>
                        <td class="num">${formatVND(addon.price)}</td>
                        <td class="num">${addon.qty} ${addon.unit}</td>
                        <td class="num"><strong>${formatVND(addon.sub)}</strong></td>
                    </tr>
                `);
            });

            document.getElementById("tvQuoteTableBody").innerHTML = rows.join("");

            document.getElementById("tvQuoteTotals").innerHTML = `
                <div><span>Tạm tính trước thuế:</span><strong>${formatVND(data.subTotal)}</strong></div>
                <div><span>Thuế GTGT (VAT 8%):</span><strong>${formatVND(data.vatAmount)}</strong></div>
                <div class="grand"><span>TỔNG CỘNG:</span><span>${formatVND(data.grandTotal)}</span></div>
            `;

            quoteBackdrop.hidden = false;
        });

        document.getElementById("tvCloseQuoteSheet").addEventListener("click", () => {
            quoteBackdrop.hidden = true;
        });

        quoteBackdrop.addEventListener("click", event => {
            if (event.target === quoteBackdrop) quoteBackdrop.hidden = true;
        });

        // Tải thẳng file PDF về máy (không mở cửa sổ in)
        const downloadPdfBtn = document.getElementById("tvDownloadPdfBtn");
        downloadPdfBtn.addEventListener("click", async () => {
            const originalHtml = downloadPdfBtn.innerHTML;
            downloadPdfBtn.disabled = true;
            downloadPdfBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang tạo file PDF...`;

            try {
                const html2pdfLib = await ensureHtml2Pdf();
                const element = document.getElementById("tvPrintableQuoteArea");
                const fileName = `Bao-Gia-TEAVENTO-${quoteState.currentQuoteCode}.pdf`;

                await html2pdfLib()
                    .set({
                        margin: [10, 10, 10, 10],
                        filename: fileName,
                        image: { type: "jpeg", quality: 0.98 },
                        html2canvas: { scale: 2, useCORS: true },
                        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
                    })
                    .from(element)
                    .save();
            } catch (err) {
                alert("Không thể xuất file PDF lúc này. Vui lòng kiểm tra kết nối mạng để tải bộ xuất PDF.");
            } finally {
                downloadPdfBtn.disabled = false;
                downloadPdfBtn.innerHTML = originalHtml;
            }
        });

        calculateFullQuote();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initSmartQuotation);
    } else {
        initSmartQuotation();
    }
})();