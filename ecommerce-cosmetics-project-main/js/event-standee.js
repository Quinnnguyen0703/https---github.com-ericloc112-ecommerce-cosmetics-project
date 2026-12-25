/* ============================================================================
 * Author: Hồ Thu Hằng
 * Project: TEAVENTO Catering - E-Commerce Application Development
 * Module: TEAVENTO Event Invitation Studio (Bố cục 2 mặt, 5 Chủ đề & Mã QR)
 * ============================================================================ */
(function () {
    "use strict";

    const STORAGE_KEY = "teavento_bookings_v1";

    // Cấu hình 5 chủ đề sự kiện (Bảng màu, họa tiết đồ họa & gợi ý nội dung)
    const EVENT_THEMES = {
        corporate: {
            name: "Hội nghị & Ra mắt Sản phẩm",
            bgLight: "#FAF7F0",
            bgDark: "#14243B",
            primaryLight: "#14243B",
            primaryDark: "#E6C77A",
            accent: "#B8860B",
            subLight: "#4A5568",
            subDark: "#CBD5E1",
            boxLight: "#F2ECE1",
            boxDark: "rgba(255, 255, 255, 0.07)",
            textLight: "#1A202C",
            textDark: "#FFFFFF",
            defaultTitle: "LỄ RA MẮT SẢN PHẨM & HỘI NGHỊ KHÁCH HÀNG",
            defaultSlogan: "KIẾN TẠO GIÁ TRỊ — VƯƠN TẦM ĐẲNG CẤP",
            defaultTimeline: ["08h30|Đón khách", "09h00|Khai mạc", "10h15|Tiệc trà & Giao lưu", "11h30|Kết thúc"],
            artType: "geometric"
        },
        gala: {
            name: "Tiệc Tất Niên & Tri Ân (Gala)",
            bgLight: "#FFF9F2",
            bgDark: "#7D0B19",
            primaryLight: "#7D0B19",
            primaryDark: "#FFE4A1",
            accent: "#C99A2E",
            subLight: "#6B3A2C",
            subDark: "#FBD38D",
            boxLight: "#FBEEDB",
            boxDark: "rgba(255, 255, 255, 0.08)",
            textLight: "#2D1610",
            textDark: "#FFFFFF",
            defaultTitle: "TIỆC TẤT NIÊN & TRI ÂN ĐỐI TÁC CUỐI NĂM",
            defaultSlogan: "GẮN KẾT HÀNH TRÌNH — RẠNG RỠ TƯƠNG LAI",
            defaultTimeline: ["18h00|Đón khách & Chụp ảnh", "18h30|Khai tiệc & Phát biểu", "19h30|Vinh danh & Giao lưu", "21h00|Bế mạc"],
            artType: "radial"
        },
        opening: {
            name: "Khai Trương & Khánh Thành",
            bgLight: "#FFF8F1",
            bgDark: "#8C3311",
            primaryLight: "#9C3410",
            primaryDark: "#FDE68A",
            accent: "#D97706",
            subLight: "#7C3F23",
            subDark: "#FCD34D",
            boxLight: "#FDEBD3",
            boxDark: "rgba(255, 255, 255, 0.08)",
            textLight: "#33180B",
            textDark: "#FFFFFF",
            defaultTitle: "LỄ KHAI TRƯƠNG TRỤ SỞ & SHOWROOM MỚI",
            defaultSlogan: "KHỞI ĐẦU THỊNH VƯỢNG — HỢP TÁC BỀN VỮNG",
            defaultTimeline: ["08h00|Đón tiếp quan khách", "08h45|Nghi thức cắt băng", "09h30|Tham quan & Tiệc nhẹ", "11h00|Kết thúc"],
            artType: "arch"
        },
        workshop: {
            name: "Workshop & Đào Tạo Chuyên Đề",
            bgLight: "#F4FAF8",
            bgDark: "#0B4A43",
            primaryLight: "#0B4A43",
            primaryDark: "#A7F3D0",
            accent: "#1D8A7E",
            subLight: "#2D6A63",
            subDark: "#D1FAE5",
            boxLight: "#E2F3EE",
            boxDark: "rgba(255, 255, 255, 0.08)",
            textLight: "#10332F",
            textDark: "#FFFFFF",
            defaultTitle: "WORKSHOP CHIA SẺ CHUYÊN ĐỀ & KẾT NỐI",
            defaultSlogan: "KHƠI NGUỒN SÁNG TẠO — NÂNG TẦM TƯ DUY",
            defaultTimeline: ["13h30|Check-in & Tài liệu", "14h00|Phiên chia sẻ chính", "15h15|Tea Break & Thảo luận", "16h30|Tổng kết"],
            artType: "waves"
        },
        anniversary: {
            name: "Kỷ Niệm Thành Lập & Networking",
            bgLight: "#F9F6F0",
            bgDark: "#38281D",
            primaryLight: "#4A321F",
            primaryDark: "#EAD196",
            accent: "#A67C37",
            subLight: "#6E553D",
            subDark: "#DFC898",
            boxLight: "#EFE7D6",
            boxDark: "rgba(255, 255, 255, 0.07)",
            textLight: "#261A10",
            textDark: "#FFFFFF",
            defaultTitle: "LỄ KỶ NIỆM THÀNH LẬP & GẶP GỠ ĐỐI TÁC",
            defaultSlogan: "DẤU ẤN PHÁT TRIỂN — ĐỒNG HÀNH VƯƠN XA",
            defaultTimeline: ["17h30|Đón khách mời", "18h00|Nhìn lại chặng đường", "19h00|Tiệc giao lưu thân mật", "20h30|Kết thúc"],
            artType: "rings"
        }
    };

    function getBookingsList() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    // ==========================================
    // 1. KIỂM TRA LINK QR KHI KHÁCH MỜI QUÉT MÃ MỞ THIỆP
    // ==========================================
    function checkSharedInviteFromURL() {
        const params = new URLSearchParams(window.location.search);
        if (!params.get("invite")) return;

        const inviteData = {
            themeKey: params.get("theme") || "corporate",
            tone: params.get("tone") || "light",
            host: params.get("host") || "CÔNG TY CỔ PHẦN MOMTOBEHOUSE",
            eventTitle: params.get("title") || "LỄ RA MẮT SẢN PHẨM & HỘI NGHỊ KHÁCH HÀNG",
            slogan: params.get("slogan") || "KIẾN TẠO GIÁ TRỊ — VƯƠN TẦM ĐẲNG CẤP",
            guestName: params.get("guest") || "",
            eventTime: params.get("time") || "08h30, Thứ Sáu ngày 25/12/2026",
            location: params.get("loc") || "Tầng 5, Tòa nhà Centec Tower, Quận 3, TP.HCM",
            t1: params.get("t1") || "08h30|Đón khách",
            t2: params.get("t2") || "09h00|Khai mạc",
            t3: params.get("t3") || "10h15|Tiệc trà & Giao lưu",
            t4: params.get("t4") || "11h30|Kết thúc",
            contact: params.get("contact") || "Ban Tổ Chức • 0909 123 456"
        };

        setTimeout(() => openPublicViewerModal(inviteData), 300);
    }

    function openPublicViewerModal(data) {
        let viewer = document.getElementById("teaventoPublicQrViewer");
        if (!viewer) {
            viewer = document.createElement("div");
            viewer.id = "teaventoPublicQrViewer";
            viewer.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.84);z-index:10090;display:flex;align-items:center;justify-content:center;padding:16px;";
            viewer.innerHTML = `
                <div style="background:#fff;width:100%;max-width:860px;max-height:94vh;overflow-y:auto;border-radius:16px;padding:22px;text-align:center;position:relative;">
                    <button type="button" id="closePublicQrViewer" style="position:absolute;top:10px;right:14px;border:none;background:none;font-size:26px;cursor:pointer;color:#850D1C;">&times;</button>
                    <span style="display:inline-block;background:#FFF8EC;color:#850D1C;border:1px solid #D4AF37;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;margin-bottom:10px;">THƯ MỜI ĐIỆN TỬ SỰ KIỆN</span>
                    <canvas id="publicQrCanvas" width="1120" height="760" style="width:100%;max-width:780px;height:auto;border-radius:8px;box-shadow:0 8px 25px rgba(0,0,0,0.22);margin:0 auto 14px;"></canvas>
                    <button type="button" id="downloadPublicCanvasBtn" class="btn btn-primary" style="min-width:240px;">
                        <i class="fa-solid fa-download"></i> Lưu thư mời về máy
                    </button>
                </div>
            `;
            document.body.appendChild(viewer);
            document.getElementById("closePublicQrViewer").onclick = () => {
                viewer.style.display = "none";
                window.history.replaceState({}, document.title, window.location.pathname);
            };
        }
        viewer.style.display = "flex";
        const canvas = document.getElementById("publicQrCanvas");
        drawTwoPanelInvitation(canvas, data, false);

        document.getElementById("downloadPublicCanvasBtn").onclick = () => {
            const link = document.createElement("a");
            link.download = `Thu-Moi-Su-Kien-${data.themeKey}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        };
    }

    // ==========================================
    // 2. BANNER TRÊN TRANG CHỦ + NÚT MỞ STUDIO
    // ==========================================
    function injectPromoBanner() {
        const bookingSection = document.getElementById("booking");
        if (!bookingSection || document.getElementById("teaventoStandeePromo")) return;

        if (!document.getElementById("teaventoPromoStyles")) {
            const style = document.createElement("style");
            style.id = "teaventoPromoStyles";
            style.textContent = `
                @keyframes teaventoShimmer {
                    0% { transform: translateX(-100%) skewX(-20deg); }
                    100% { transform: translateX(250%) skewX(-20deg); }
                }
                .tv-promo-card {
                    position: relative;
                    overflow: hidden;
                    max-width: 1140px;
                    margin: 0 auto 24px auto;
                    background: radial-gradient(circle at top right, #a61426 0%, #7a0a18 60%, #4d050e 100%);
                    border: 2px solid #D4AF37;
                    border-radius: 16px;
                    padding: 20px 26px;
                    color: #fff;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                    box-shadow: 0 10px 26px rgba(133, 13, 28, 0.22);
                }
                .tv-promo-card::before {
                    content: "";
                    position: absolute;
                    top: 0; left: 0; width: 40%; height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 228, 161, 0.14), transparent);
                    animation: teaventoShimmer 4.5s infinite;
                    pointer-events: none;
                }
                .tv-gold-gradient-text {
                    background: linear-gradient(90deg, #FFE4A1 0%, #FFF7D6 45%, #D4AF37 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    font-weight: 800;
                }
                .tv-highlight-pill {
                    background: rgba(255, 228, 161, 0.16);
                    border: 1px solid rgba(212, 175, 55, 0.65);
                    color: #FFE4A1;
                    padding: 1px 8px;
                    border-radius: 6px;
                    font-weight: 700;
                }
            `;
            document.head.appendChild(style);
        }

        const promoBox = document.createElement("div");
        promoBox.id = "teaventoStandeePromo";
        promoBox.className = "tv-promo-card";

        promoBox.innerHTML = `
            <div style="flex: 1; min-width: 260px; position: relative; z-index: 1;">
                <span style="display: inline-block; background: linear-gradient(90deg, #D4AF37, #FFE4A1); color: #4d050e; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 20px; margin-bottom: 8px; letter-spacing: 0.5px;">
                    TIỆN ÍCH TẶNG KÈM KHI ĐẶT TIỆC
                </span>
                <h3 class="tv-gold-gradient-text" style="font-size: 20px; margin: 0 0 6px 0; line-height: 1.3;">
                    Tự Thiết Kế Thư Mời Sự Kiện 2 Mặt &amp; Mã QR Miễn Phí
                </h3>
                <p style="color: #FFF4E6; font-size: 14px; margin: 0; line-height: 1.55;">
                    Chọn ngay <span class="tv-highlight-pill">5 chủ đề sự kiện</span>, tự điền thông tin &amp; lịch trình để xuất mẫu Thư mời gập đôi kèm mã QR gửi đối tác.
                </p>
            </div>
            <div style="position: relative; z-index: 1;">
                <button type="button" id="openDirectInviteStudioBtn" class="btn btn-gold" style="font-weight: 800; padding: 12px 20px;">
                    <i class="fa-solid fa-pen-nib"></i> Tạo Thư Mời Sự Kiện Ngay
                </button>
            </div>
        `;

        const container = bookingSection.querySelector(".container") || bookingSection;
        container.insertBefore(promoBox, container.firstChild);

        document.getElementById("openDirectInviteStudioBtn").addEventListener("click", () => {
            openStudioModal(null);
        });
    }

    // ==========================================
    // 3. NÚT MỞ STUDIO TRONG LỊCH SỬ ĐẶT TIỆC
    // ==========================================
    function enhanceHistoryCards() {
        const historyContainer = document.getElementById("bookingHistory");
        if (!historyContainer) return;

        const bookings = getBookingsList();
        const cards = historyContainer.querySelectorAll(".history-card");

        cards.forEach((card, index) => {
            const booking = bookings[index];
            if (!booking || card.dataset.standeeEnhanced === "true") return;
            card.dataset.standeeEnhanced = "true";

            const actionsBox = card.querySelector(".history-actions");
            if (!actionsBox || booking.status === "cancelled") return;

            const studioBtn = document.createElement("button");
            studioBtn.type = "button";
            studioBtn.className = "btn btn-primary";
            studioBtn.innerHTML = '<i class="fa-solid fa-envelope-open-text"></i> Tạo Thư Mời Sự Kiện QR';
            studioBtn.addEventListener("click", () => openStudioModal(booking));
            actionsBox.appendChild(studioBtn);
        });
    }

    // ==========================================
    // 4. MODAL FORM ĐIỀN THÔNG TIN & XEM TRƯỚC THIỆP 2 MẶT
    // ==========================================
    function injectStudioModal() {
        if (document.getElementById("teaventoStudioModal")) return;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <div id="teaventoStudioModal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.78);z-index:10060;align-items:center;justify-content:center;padding:16px;">
                <div style="background:#fff;width:100%;max-width:1180px;max-height:94vh;overflow-y:auto;border-radius:16px;padding:24px;position:relative;">
                    <button type="button" id="closeStudioModal" style="position:absolute;top:14px;right:18px;border:none;background:none;font-size:26px;cursor:pointer;color:#850D1C;">&times;</button>
                    <h2 style="color:#850D1C;font-size:23px;margin-bottom:4px;">Thiết Kế Thư Mời Sự Kiện 2 Mặt &amp; Mã QR</h2>
                    <p style="color:#666;font-size:13px;margin-bottom:16px;">Chọn chủ đề sự kiện bên trái — Giao diện bìa, bảng màu và mã QR ở bản xem trước 2 mặt bên phải sẽ tự động cập nhật theo thời gian thực.</p>

                    <div style="display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start;">
                        <!-- CỘT FORM NHẬP THÔNG TIN -->
                        <div style="background:#FFF8EC;border:1px solid #E8DCC8;border-radius:12px;padding:16px;">
                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">1. Chủ đề giao diện sự kiện (5 mẫu) *</label>
                            <select id="studioThemeSelect" style="width:100%;padding:9px;border:1px solid #850D1C;border-radius:8px;margin-bottom:8px;background:#fff;font-size:13px;font-weight:600;color:#850D1C;">
                                <option value="corporate">1. Hội nghị &amp; Ra mắt Sản phẩm (Navy - Vàng đồng)</option>
                                <option value="gala">2. Tiệc Tất Niên &amp; Tri Ân (Đỏ Đô - Vàng Kim)</option>
                                <option value="opening">3. Khai Trương &amp; Khánh Thành (Cam Hổ Phách)</option>
                                <option value="workshop">4. Workshop &amp; Đào Tạo (Xanh Ngọc Lục Bảo)</option>
                                <option value="anniversary">5. Kỷ Niệm Thành Lập &amp; Networking (Nâu Đồng)</option>
                            </select>

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">2. Tông nền thiệp</label>
                            <select id="studioToneSelect" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">
                                <option value="light">Nền Kem Mỹ Thuật Thanh Lịch (Chuẩn thiệp in)</option>
                                <option value="dark">Nền Màu Đậm Sang Trọng (Thiệp mời VIP)</option>
                            </select>

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">3. Đơn vị tổ chức *</label>
                            <input type="text" id="studioHostInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">4. Tên sự kiện chính *</label>
                            <input type="text" id="studioTitleInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">5. Khẩu hiệu / Slogan (Hiển thị trang bìa trái)</label>
                            <input type="text" id="studioSloganInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">6. Kính mời Ông/Bà (Để trống = dòng chấm viết tay)</label>
                            <input type="text" id="studioGuestInput" placeholder="VD: Quý Đối Tác / Anh Nguyễn Văn A" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">7. Thời gian tổ chức *</label>
                            <input type="text" id="studioTimeInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">8. Địa điểm tổ chức *</label>
                            <input type="text" id="studioLocInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:10px;background:#fff;font-size:13px;">

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">9. Nội dung chương trình (4 mốc giờ)</label>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
                                <input type="text" id="studioT1" style="padding:7px;border:1px solid #ccc;border-radius:6px;font-size:12px;background:#fff;">
                                <input type="text" id="studioT2" style="padding:7px;border:1px solid #ccc;border-radius:6px;font-size:12px;background:#fff;">
                                <input type="text" id="studioT3" style="padding:7px;border:1px solid #ccc;border-radius:6px;font-size:12px;background:#fff;">
                                <input type="text" id="studioT4" style="padding:7px;border:1px solid #ccc;border-radius:6px;font-size:12px;background:#fff;">
                            </div>

                            <label style="display:block;font-weight:700;color:#850D1C;font-size:12px;margin-bottom:4px;">10. Liên hệ Ban Tổ Chức</label>
                            <input type="text" id="studioContactInput" style="width:100%;padding:8px 10px;border:1px solid #ccc;border-radius:8px;margin-bottom:14px;background:#fff;font-size:13px;">

                            <button type="button" id="downloadStudioPng" class="btn btn-primary btn-full" style="margin-bottom:8px;">
                                <i class="fa-solid fa-download"></i> Tải ảnh Thư Mời 2 Mặt (PNG)
                            </button>
                            <button type="button" id="copyQrShareLink" class="btn btn-secondary btn-full">
                                <i class="fa-solid fa-link"></i> Copy link mở thiệp từ mã QR
                            </button>
                        </div>

                        <!-- CỘT XEM TRƯỚC THIỆP 2 MẶT NGANG -->
                        <div style="text-align:center;background:#efeae1;padding:18px;border-radius:12px;border:1px solid #e4d4b5;overflow-x:auto;">
                            <canvas id="teaventoEventCanvas" width="1120" height="760" style="width:100%;max-width:760px;height:auto;border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,0.2);margin:0 auto;"></canvas>
                            <div style="font-size:12px;color:#555;margin-top:10px;">
                                Mặt trái: <strong>Trang bìa Thư mời</strong> &nbsp;|&nbsp; Mặt phải: <strong>Thông tin chi tiết, Timeline chương trình &amp; Mã QR</strong>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper);

        document.getElementById("closeStudioModal").onclick = () => {
            document.getElementById("teaventoStudioModal").style.display = "none";
        };
    }

    // ==========================================
    // 5. VẼ THƯ MỜI 2 MẶT NGANG CHUẨN MẪU & MÃ QR ĐỘNG
    // ==========================================
    function buildInviteShareURL(data) {
        const baseUrl = window.location.origin + window.location.pathname;
        const q = new URLSearchParams({
            invite: "1",
            theme: data.themeKey,
            tone: data.tone,
            host: data.host,
            title: data.eventTitle,
            slogan: data.slogan,
            guest: data.guestName,
            time: data.eventTime,
            loc: data.location,
            t1: data.t1,
            t2: data.t2,
            t3: data.t3,
            t4: data.t4,
            contact: data.contact
        });
        return `${baseUrl}?${q.toString()}`;
    }

    function openStudioModal(booking) {
        const modal = document.getElementById("teaventoStudioModal");
        modal.style.display = "flex";

        const themeSelect = document.getElementById("studioThemeSelect");
        const toneSelect = document.getElementById("studioToneSelect");
        const hostInput = document.getElementById("studioHostInput");
        const titleInput = document.getElementById("studioTitleInput");
        const sloganInput = document.getElementById("studioSloganInput");
        const guestInput = document.getElementById("studioGuestInput");
        const timeInput = document.getElementById("studioTimeInput");
        const locInput = document.getElementById("studioLocInput");
        const t1Input = document.getElementById("studioT1");
        const t2Input = document.getElementById("studioT2");
        const t3Input = document.getElementById("studioT3");
        const t4Input = document.getElementById("studioT4");
        const contactInput = document.getElementById("studioContactInput");

        const applyThemeDefaults = (themeKey) => {
            const t = EVENT_THEMES[themeKey] || EVENT_THEMES.corporate;
            titleInput.value = t.defaultTitle;
            sloganInput.value = t.defaultSlogan;
            t1Input.value = t.defaultTimeline[0];
            t2Input.value = t.defaultTimeline[1];
            t3Input.value = t.defaultTimeline[2];
            t4Input.value = t.defaultTimeline[3];
        };

        themeSelect.value = "corporate";
        applyThemeDefaults("corporate");

        if (booking) {
            const dateParts = (booking.eventDate || "").split("-");
            const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : (booking.eventDate || "");
            hostInput.value = (booking.company || `CÔNG TY ${booking.fullName || ""}`).toUpperCase();
            guestInput.value = "";
            timeInput.value = `${booking.eventTime || "08h30"}, Ngày ${formattedDate}`;
            locInput.value = booking.location || "TP. Hồ Chí Minh";
            contactInput.value = `${booking.fullName || "Ban Tổ Chức"} • ${booking.phone || ""}`;
        } else {
            hostInput.value = "CÔNG TY CỔ PHẦN ĐẦU TƯ MOMTOBEHOUSE";
            guestInput.value = "";
            timeInput.value = "08h30, Thứ Sáu ngày 25/12/2026";
            locInput.value = "Tầng 5, Tòa nhà Centec Tower, Quận 3, TP.HCM";
            contactInput.value = "Ban Tổ Chức • 0909 123 456";
        }

        const getFormData = () => ({
            themeKey: themeSelect.value,
            tone: toneSelect.value,
            host: hostInput.value.trim() || "ĐƠN VỊ TỔ CHỨC SỰ KIỆN",
            eventTitle: titleInput.value.trim() || "CHƯƠNG TRÌNH HỘI NGHỊ & GIAO LƯU",
            slogan: sloganInput.value.trim() || "KIẾN TẠO GIÁ TRỊ — ĐỒNG HÀNH PHÁT TRIỂN",
            guestName: guestInput.value.trim(),
            eventTime: timeInput.value.trim() || "08h30, Ngày 25/12/2026",
            location: locInput.value.trim() || "TP. Hồ Chí Minh",
            t1: t1Input.value.trim(),
            t2: t2Input.value.trim(),
            t3: t3Input.value.trim(),
            t4: t4Input.value.trim(),
            contact: contactInput.value.trim()
        });

        const redraw = () => {
            const canvas = document.getElementById("teaventoEventCanvas");
            drawTwoPanelInvitation(canvas, getFormData(), true);
        };

        themeSelect.onchange = () => {
            applyThemeDefaults(themeSelect.value);
            redraw();
        };

        [toneSelect, hostInput, titleInput, sloganInput, guestInput, timeInput, locInput, t1Input, t2Input, t3Input, t4Input, contactInput].forEach((el) => {
            el.oninput = redraw;
            el.onchange = redraw;
        });

        document.getElementById("downloadStudioPng").onclick = () => {
            const canvas = document.getElementById("teaventoEventCanvas");
            const link = document.createElement("a");
            link.download = `Thu-Moi-2-Mat-${themeSelect.value}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        };

        document.getElementById("copyQrShareLink").onclick = () => {
            const shareUrl = buildInviteShareURL(getFormData());
            navigator.clipboard.writeText(shareUrl).then(() => {
                if (typeof showToast === "function") showToast("Đã copy link thư mời! Dán lên tab mới để xem kết quả quét mã QR.");
                else alert("Đã copy link: " + shareUrl);
            });
        };

        redraw();
    }

    function drawTwoPanelInvitation(canvas, data, includeQr) {
        if (!canvas || !data) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.width;   // 1120
        const H = canvas.height;  // 760
        const halfW = W / 2;      // 560 mỗi mặt
        const theme = EVENT_THEMES[data.themeKey] || EVENT_THEMES.corporate;
        const isLight = data.tone === "light";

        const bg = isLight ? theme.bgLight : theme.bgDark;
        const primary = isLight ? theme.primaryLight : theme.primaryDark;
        const subText = isLight ? theme.subLight : theme.subDark;
        const textMain = isLight ? theme.textLight : theme.textDark;
        const boxFill = isLight ? theme.boxLight : theme.boxDark;

        // Nền chung toàn bộ thiệp 2 mặt
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Đường gấp giữa 2 mặt thiệp
        ctx.beginPath();
        ctx.moveTo(halfW, 0);
        ctx.lineTo(halfW, H);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.stroke();

        // ==========================================================
        // MẶT TRÁI: TRANG BÌA THƯ MỜI (x: 0 -> 560)
        // ==========================================================
        const leftCX = halfW / 2;

        // Khung viền kép mặt trái
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(22, 22, halfW - 44, H - 44);
        ctx.lineWidth = 1;
        ctx.strokeRect(30, 30, halfW - 60, H - 60);

        // Biểu tượng monogram vuông phía trên đơn vị tổ chức
        ctx.fillStyle = primary;
        ctx.fillRect(leftCX - 28, 56, 56, 56);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(leftCX - 24, 60, 48, 48);

        const firstLetter = (data.host || "T").trim().charAt(0).toUpperCase();
        ctx.textAlign = "center";
        ctx.fillStyle = isLight ? "#FFFFFF" : theme.bgDark;
        ctx.font = "italic bold 28px Georgia, serif";
        ctx.fillText(firstLetter, leftCX, 94);

        // Tên đơn vị tổ chức
        ctx.fillStyle = primary;
        ctx.font = "bold 14px Arial, sans-serif";
        wrapText(ctx, data.host.toUpperCase(), leftCX, 140, halfW - 100, 20);

        // Chữ THƯ MỜI cỡ đại
        ctx.fillStyle = primary;
        ctx.font = "bold 46px Georgia, serif";
        ctx.fillText("THƯ MỜI", leftCX, 212);

        // Tên sự kiện chính trên bìa
        ctx.fillStyle = textMain;
        ctx.font = "bold 17px Arial, sans-serif";
        wrapText(ctx, data.eventTitle.toUpperCase(), leftCX, 256, halfW - 100, 24);

        // Đường phân cách & Slogan
        ctx.beginPath();
        ctx.moveTo(leftCX - 80, 322);
        ctx.lineTo(leftCX + 80, 322);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = theme.accent;
        ctx.font = "bold 13px Arial, sans-serif";
        wrapText(ctx, data.slogan.toUpperCase(), leftCX, 350, halfW - 110, 20);

        // Họa tiết đồ họa kiến trúc/nghệ thuật ở nửa dưới trang bìa (tùy theo 5 chủ đề)
        drawCoverArt(ctx, leftCX, 540, theme.artType, primary, theme.accent, isLight);

        // ==========================================================
        // MẶT PHẢI: NỘI DUNG CHI TIẾT & TIMELINE (x: 560 -> 1120)
        // ==========================================================
        const rightCX = halfW + halfW / 2;

        // Khung viền kép mặt phải
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(halfW + 22, 22, halfW - 44, H - 44);
        ctx.lineWidth = 1;
        ctx.strokeRect(halfW + 30, 30, halfW - 60, H - 60);

        // Đơn vị tổ chức
        ctx.fillStyle = primary;
        ctx.font = "bold 14px Arial, sans-serif";
        wrapText(ctx, data.host, rightCX, 66, halfW - 100, 20);

        // Trân trọng kính mời Ông/Bà
        ctx.fillStyle = subText;
        ctx.font = "italic 15px Georgia, serif";
        ctx.fillText("Trân trọng kính mời", rightCX, 102);

        ctx.fillStyle = textMain;
        ctx.font = "bold 16px Georgia, serif";
        const guestText = data.guestName
            ? `Ông/Bà: ${data.guestName}`
            : "Ông/Bà: ....................................................";
        ctx.fillText(guestText, rightCX, 130);

        ctx.fillStyle = subText;
        ctx.font = "14px Arial, sans-serif";
        ctx.fillText("Đến tham dự", rightCX, 158);

        // Tên sự kiện
        ctx.fillStyle = primary;
        ctx.font = "bold 19px Georgia, serif";
        wrapText(ctx, data.eventTitle.toUpperCase(), rightCX, 190, halfW - 96, 25);

        // Khung Thời gian & Địa điểm
        const boxX = halfW + 52;
        const boxY = 252;
        const boxW = halfW - 104;
        const boxH = 176;

        ctx.fillStyle = boxFill;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        ctx.fillStyle = primary;
        ctx.font = "bold 14px Arial, sans-serif";
        ctx.fillText("THỜI GIAN", rightCX, boxY + 30);

        ctx.fillStyle = textMain;
        ctx.font = "bold 15px Arial, sans-serif";
        ctx.fillText(data.eventTime, rightCX, boxY + 55);

        ctx.fillStyle = primary;
        ctx.font = "bold 14px Arial, sans-serif";
        ctx.fillText("ĐỊA ĐIỂM", rightCX, boxY + 96);

        ctx.fillStyle = textMain;
        ctx.font = "14px Arial, sans-serif";
        wrapText(ctx, data.location, rightCX, boxY + 120, boxW - 36, 21);

        // NỘI DUNG CHƯƠNG TRÌNH (Timeline ngang 4 mốc)
        const tlTitleY = 466;
        ctx.fillStyle = primary;
        ctx.font = "bold 14px Arial, sans-serif";
        ctx.fillText("NỘI DUNG CHƯƠNG TRÌNH", rightCX, tlTitleY);

        const milestones = [data.t1, data.t2, data.t3, data.t4].map((item) => {
            const parts = String(item || "").split("|");
            return { time: (parts[0] || "").trim(), label: (parts[1] || "").trim() };
        });

        const lineY = tlTitleY + 38;
        const startX = halfW + 84;
        const endX = W - 84;
        const stepX = (endX - startX) / 3;

        ctx.beginPath();
        ctx.moveTo(startX, lineY);
        ctx.lineTo(endX, lineY);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.stroke();

        milestones.forEach((m, idx) => {
            const cx = startX + idx * stepX;

            ctx.fillStyle = primary;
            ctx.font = "bold 12px Arial, sans-serif";
            ctx.fillText(m.time, cx, lineY - 12);

            ctx.beginPath();
            ctx.arc(cx, lineY, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = primary;
            ctx.fill();
            ctx.strokeStyle = bg;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = textMain;
            ctx.font = "11.5px Arial, sans-serif";
            wrapText(ctx, m.label, cx, lineY + 20, 102, 15);
        });

        // Chân trang mặt phải: Trân trọng, Liên hệ & Mã QR
        const footerY = 582;
        if (includeQr) {
            ctx.textAlign = "left";
            ctx.fillStyle = primary;
            ctx.font = "italic bold 15px Georgia, serif";
            ctx.fillText("Trân trọng,", halfW + 56, footerY + 20);

            ctx.fillStyle = textMain;
            ctx.font = "bold 12.5px Arial, sans-serif";
            ctx.fillText(`Liên hệ: ${data.contact}`, halfW + 56, footerY + 50);

            ctx.fillStyle = subText;
            ctx.font = "11px Arial, sans-serif";
            ctx.fillText("Quét mã QR để xem thiệp điện tử", halfW + 56, footerY + 76);

            const qrSize = 96;
            const qrX = W - 56 - qrSize;
            const qrY = footerY;
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8);

            const shareUrl = buildInviteShareURL(data);
            const qrImg = new Image();
            qrImg.crossOrigin = "anonymous";
            qrImg.onload = function () {
                ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            };
            qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(shareUrl)}`;
        } else {
            ctx.textAlign = "center";
            ctx.fillStyle = primary;
            ctx.font = "italic bold 15px Georgia, serif";
            ctx.fillText("Trân trọng đón tiếp!", rightCX, footerY + 24);

            ctx.fillStyle = textMain;
            ctx.font = "bold 12.5px Arial, sans-serif";
            ctx.fillText(`Liên hệ: ${data.contact}`, rightCX, footerY + 54);
        }

        // ==========================================================
        // DÒNG NHẬN DIỆN THƯƠNG HIỆU NHỎ Ở ĐÁY THIỆP (CẢ 2 MẶT)
        // ==========================================================
        ctx.textAlign = "center";
        ctx.fillStyle = subText;
        ctx.globalAlpha = 0.72;
        ctx.font = "600 10px Arial, sans-serif";
        ctx.fillText("TEAVENTO  •  ELEVATE EVERY EVENT", leftCX, H - 38);
        ctx.fillText("TEAVENTO  •  ELEVATE EVERY EVENT", rightCX, H - 38);
        ctx.globalAlpha = 1;
    }

    // Vẽ họa tiết đồ họa tối giản cho trang bìa (Mặt trái) theo 5 chủ đề
    function drawCoverArt(ctx, cx, cy, artType, primary, accent, isLight) {
        ctx.save();
        ctx.globalAlpha = isLight ? 0.16 : 0.22;
        ctx.strokeStyle = primary;
        ctx.fillStyle = accent;

        if (artType === "geometric") {
            // Khối kiến trúc hiện đại (Hội nghị / Ra mắt)
            ctx.fillRect(cx - 90, cy - 30, 42, 110);
            ctx.fillRect(cx - 35, cy - 65, 52, 145);
            ctx.fillRect(cx + 30, cy - 15, 45, 95);
            ctx.lineWidth = 2;
            ctx.strokeRect(cx - 110, cy - 80, 220, 160);
        } else if (artType === "radial") {
            // Tia sáng giao thoa (Tiệc tất niên / Gala)
            for (let r = 25; r <= 95; r += 22) {
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        } else if (artType === "arch") {
            // Cổng vòm khải hoàn (Khai trương)
            for (let i = 0; i < 3; i++) {
                const w = 160 - i * 32;
                const h = 130 - i * 20;
                ctx.beginPath();
                ctx.arc(cx, cy + 10, w / 2, Math.PI, 0);
                ctx.lineTo(cx + w / 2, cy + h / 2);
                ctx.lineTo(cx - w / 2, cy + h / 2);
                ctx.closePath();
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        } else if (artType === "waves") {
            // Đường sóng sáng tạo (Workshop)
            for (let row = -45; row <= 45; row += 22) {
                ctx.beginPath();
                for (let x = -110; x <= 110; x += 10) {
                    const y = cy + row + Math.sin(x * 0.05) * 12;
                    if (x === -110) ctx.moveTo(cx + x, y);
                    else ctx.lineTo(cx + x, y);
                }
                ctx.lineWidth = 2.2;
                ctx.stroke();
            }
        } else {
            // Hai vòng tròn giao thoa (Kỷ niệm & Networking)
            ctx.beginPath();
            ctx.arc(cx - 32, cy, 58, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + 32, cy, 58, 0, Math.PI * 2);
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        ctx.restore();
    }

    function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
        const words = String(text || "").split(" ");
        let line = "";
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + " ";
            if (ctx.measureText(testLine).width > maxWidth && n > 0) {
                ctx.fillText(line.trim(), x, y);
                line = words[n] + " ";
                y += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line.trim(), x, y);
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectPromoBanner();
        injectStudioModal();
        enhanceHistoryCards();
        checkSharedInviteFromURL();

        const historyContainer = document.getElementById("bookingHistory");
        if (historyContainer) {
            const observer = new MutationObserver(() => enhanceHistoryCards());
            observer.observe(historyContainer, { childList: true, subtree: true });
        }
    });
})();