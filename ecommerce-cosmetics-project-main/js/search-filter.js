// ==========================================
// TEAVENTO - MENU-FIRST + 18 MENU + BỘ LỌC KHÔNG GIỚI HẠN TRẦN TỐI ĐA
// ==========================================
"use strict";

(function () {
    const customMenus = [
        // 1. MINI SET TỰ SET UP
        {
            id: "mini-set-setup",
            name: "Mini Set Tự Set Up (Tiệc Nhẹ Văn Phòng)",
            badge: "MINI SET",
            description: "Bao gồm bánh + trái cây theo mùa + dụng cụ dùng 1 lần. Gọn nhẹ cho họp nhóm, workshop, sinh nhật văn phòng (chưa gồm set up & nước).",
            minimum: 15,
            unit: "set (20-25 khách)",
            leadTime: "Đặt trước 24 giờ",
            image: "images/mini-set.jpg",
            packages: [
                { name: "Mini Set 1 (70-80 bánh + 2kg trái cây)", price: 1200000 },
                { name: "Mini Set 2 (100-105 bánh + 2kg trái cây)", price: 1600000 },
                { name: "Mini Set 3 (120 bánh + 2kg trái cây)", price: 2400000 }
            ],
            menu: [
                "Mini Set 1 (1.200k): Bông lan trứng muối, Su kem dài, Muffin mix vị, Rau câu hỗn hợp, Patechaud mini, Cua phô mai, Mini cupcake + 2kg trái cây 4 loại",
                "Mini Set 2 (1.600k): Ngàn lớp cuộn xúc xích, Bánh mì chà bông nhân phô mai, Su kem dài, Bông lan bốn mùa, Rau câu, Pen thịt/gà nướng, Tart thơm + 2kg trái cây 5 loại",
                "Mini Set 3 (2.400k): Pen gà/thịt nướng, Tart mặn (Jambon, tôm, bacon), Bông lan trứng muối, Tart trái cây mini, Patechaud, Panna Cotta + 2kg trái cây 6 loại"
            ]
        },

        // 2. TEA BREAK 4 MÙA (6 MỨC GIÁ: 59K - 69K - 79K - 99K - 119K - 149K)
        {
            id: "teabreak-4-mua-59k",
            name: "Tea Break 4 Mùa — Gói S1 (59K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Gói tiết kiệm 3 loại bánh (2-3 bánh/khách) kèm trà trái cây và 4 loại trái cây theo mùa. Đã bao gồm khăn bàn, bình hoa trang trí, set up & dọn tiệc.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-s1.jpg",
            packages: [
                { name: "Menu S1 - 1 (59k/khách)", price: 59000 },
                { name: "Menu S1 - 2 (59k/khách)", price: 59000 },
                { name: "Menu S1 - 3 (59k/khách)", price: 59000 }
            ],
            menu: [
                "S1-1: Patechaud mini, Muffin nhiều vị, Su kem mini",
                "S1-2: Bông lan trứng muối, Cua phô mai, Cupcake mini",
                "S1-3: Pen nướng nhân gà mini, Cua bơ đường, Rau câu mini",
                "Đồ uống & Tráng miệng: Trà trái cây (đào / xoài) & Trái cây theo mùa 4 loại"
            ]
        },
        {
            id: "teabreak-4-mua",
            name: "Tea Break 4 Mùa — Gói S2 (69K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Thực đơn 3 loại bánh (2-3 bánh/khách) kèm trà trái cây và 4 loại trái cây theo mùa. Đã bao gồm khăn bàn, bình hoa trang trí, set up & dọn tiệc.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-s2.jpg",
            packages: [
                { name: "Menu S2 - 1 (69k/khách)", price: 69000 },
                { name: "Menu S2 - 2 (69k/khách)", price: 69000 },
                { name: "Menu S2 - 3 (69k/khách)", price: 69000 }
            ],
            menu: [
                "S2-1: Hotdog xúc xích phô mai, Tart trái cây mini / Gato flan, Su kem tròn / Rau câu flancheese",
                "S2-2: Chà bông cuộn xúc xích hành, Su kem choco / vani dài, Rau câu flan / phô mai",
                "S2-3: Sandwich vuông mini hamcheese, Tart trái cây mini / Gato flan, Rau câu hoa / Rau câu flancheese",
                "Đồ uống & Tráng miệng: Trà trái cây (đào / xoài) & Trái cây theo mùa 4 loại"
            ]
        },
        {
            id: "teabreak-4-mua-79k",
            name: "Tea Break 4 Mùa — Gói M1 (79K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Thực đơn 5 loại bánh (3-4 bánh/khách) đa dạng mặn ngọt, kèm cà phê, sữa, nước ép, trà trái cây và 4 loại trái cây theo mùa. Đã bao gồm set up trọn gói.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-m1.jpg",
            packages: [
                { name: "Menu M1 - 1 (79k/khách)", price: 79000 },
                { name: "Menu M1 - 2 (79k/khách)", price: 79000 },
                { name: "Menu M1 - 3 (79k/khách)", price: 79000 }
            ],
            menu: [
                "M1-1: Bánh cuộn xúc xích, Pen nướng nhân thịt, Mom's pie việt quất ngàn lớp, Bông lan bốn mùa / Rau câu flancheese, Rau câu hỗn hợp",
                "M1-2: Pen nướng nhân gà, Tart mặn (Jambon/Tôm/Bacon), Bông lan cuộn kem, Tart trái cây mini / Rau câu flancheese, Su kem mini",
                "M1-3: Patechaud mini, Bánh ngàn lớp cuộn xúc xích, Su kem dài vani/choco, Pen thơm/dừa / Rau câu flancheese, Cupcake mini",
                "Đồ uống & Tráng miệng: Cà phê | Sữa | Nước ép trái cây, Trà trái cây (đào/xoài) & Trái cây theo mùa 4 loại"
            ]
        },
        {
            id: "teabreak-4-mua-99k",
            name: "Tea Break 4 Mùa — Gói M2 (99K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Thực đơn 5 loại bánh (3-4 bánh/khách) gồm Croissant trứng muối, Mousse, Mochi ổi, kèm cà phê, sữa, nước ép, trà trái cây và 5 loại trái cây theo mùa.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-m2.jpg",
            packages: [
                { name: "Menu M2 - 1 (99k/khách)", price: 99000 },
                { name: "Menu M2 - 2 (99k/khách)", price: 99000 },
                { name: "Menu M2 - 3 (99k/khách)", price: 99000 }
            ],
            menu: [
                "M2-1: Croissant trứng muối, Ngàn lớp cuộn xúc xích, Gato flan / Mochi ổi, Muffin nhiều vị (choco/matcha/dâu), Su kem mini",
                "M2-2: Sandwich vuông mini hamcheese, Bông lan trứng muối, Mousse (choco/matcha/vani/tiramisu), Bánh cua phô mai, Rau câu hỗn hợp",
                "M2-3: Hotdog xúc xích phô mai, Pen nướng nhân thịt, Mè đen Hàn Quốc / Gato flan, Bánh flan, Cupcake mini",
                "Đồ uống & Tráng miệng: Cà phê | Sữa | Nước ép trái cây, Trà trái cây (đào/xoài) & Trái cây theo mùa 5 loại"
            ]
        },
        {
            id: "teabreak-4-mua-119k",
            name: "Tea Break 4 Mùa — Gói L1 (119K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Thực đơn 6 loại bánh (4-5 bánh/khách) phong phú bánh Âu - Á, kèm cà phê, sữa, nước ép, trà trái cây và 6 loại trái cây theo mùa. Đã bao gồm set up trọn gói.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-l1.jpg",
            packages: [
                { name: "Menu L1 - 1 (119k/khách)", price: 119000 },
                { name: "Menu L1 - 2 (119k/khách)", price: 119000 },
                { name: "Menu L1 - 3 (119k/khách)", price: 119000 }
            ],
            menu: [
                "L1-1: Chà bông cuộn xúc xích hành, Croissant bơ mini, Danish bacon cheese, Tart trứng, Panna Cotta, Bánh bò thốt nốt hoa / Rau câu flancheese",
                "L1-2: Bánh cuộn xúc xích, Cua phô mai trứng muối, Bánh bao nướng mini, Bông lan cuộn thơm, Bánh da lợn, Rau câu flancheese/dừa",
                "L1-3: Danish cream cheese, Jambong phô mai que, Bánh cuộn chà bông gà, Tart trái cây mini, Panna cotta, Cupcake mini",
                "Đồ uống & Tráng miệng: Cà phê | Sữa | Nước ép trái cây, Trà trái cây (đào/xoài) & Trái cây theo mùa 6 loại"
            ]
        },
        {
            id: "teabreak-4-mua-149k",
            name: "Tea Break 4 Mùa — Gói L2 (149K/khách)",
            badge: "TEA BREAK 4 MÙA",
            description: "Thực đơn Tea Break cao cấp 6 loại bánh (4-5 bánh/khách) với Bánh mì phô mai tan chảy, Hamburger mini, Panna Cotta hũ lớn, kèm 6 loại trái cây theo mùa.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 24 giờ",
            image: "images/teabreak-l2.jpg",
            packages: [
                { name: "Menu L2 - 1 (149k/khách)", price: 149000 },
                { name: "Menu L2 - 2 (149k/khách)", price: 149000 },
                { name: "Menu L2 - 3 (149k/khách)", price: 149000 }
            ],
            menu: [
                "L2-1: Bánh mì phô mai tan chảy, Hamburger mini, Croissant mặn, Gato flan, Bánh chuối hấp, Tàu hủ Singapore",
                "L2-2: Bánh mì chà bông gà cay, Sandwich vuông mini, Bánh cuộn xúc xích bơ tỏi, Mousse mini (matcha/choco/tira), Bánh cua phô mai bơ, Bánh flan",
                "L2-3: Mayonnaise pate (Jambon) puff, Bánh Bacon cuốn, Hotdog xúc xích phô mai, Bánh bướm, Tart thơm lưới, Panna Cotta hũ size lớn",
                "Đồ uống & Tráng miệng: Cà phê | Sữa | Nước ép trái cây, Trà trái cây (đào/xoài) & Trái cây theo mùa 6 loại"
            ]
        },

        // 3. FINGER FOOD 4 MÙA (4 MỨC GIÁ: 200K - 230K - 250K - 280K)
        {
            id: "fingerfood-4-mua-200k",
            name: "Finger Food 4 Mùa — Gói 200K",
            badge: "FINGER FOOD 4 MÙA",
            description: "Tiệc đứng nhẹ nhàng 10 món khai vị, món chính, tráng miệng và đồ uống. Đã bao gồm dụng cụ ăn uống, khăn bàn, hoa trang trí, set up & dọn tiệc.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 48 giờ",
            image: "images/fingerfood-200k.jpg",
            packages: [
                { name: "Set 1 (200k/khách)", price: 200000 },
                { name: "Set 2 (200k/khách)", price: 200000 }
            ],
            menu: [
                "Set 1: Bacon cuộn rau củ, Salad dầu giấm cá ngừ, Croissant ham cheese, Tomato Beef, Spaghetti tôm/bò, Xiên tôm nướng thơm, Xiên bò lúc lắc rau củ",
                "Set 2: Salad thịt xông khói mayo, Salad dầu giấm cá ngừ, Sandwich hamcheese/gà mayo, Pizza mini, Lườn ngỗng xông khói bánh mì đen, Cơm chiên hải sản, Xiên bò lúc lắc",
                "Tráng miệng & Đồ uống: Red Velvet, Tàu hủ Singapore / Rau câu hoa, Trái cây (2-3 loại), Trà trái cây / Cà phê / Nước ép"
            ]
        },
        {
            id: "fingerfood-4-mua-230k",
            name: "Finger Food 4 Mùa — Gói 230K",
            badge: "FINGER FOOD 4 MÙA",
            description: "Thực đơn Finger Food nâng cao với 11 món đa dạng hương vị Á - Âu, bày trí sang trọng cho lễ khai trương, hội thảo và tiệc công ty.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 48 giờ",
            image: "images/fingerfood-230k.jpg",
            packages: [
                { name: "Set 1 (230k/khách)", price: 230000 },
                { name: "Set 2 (230k/khách)", price: 230000 }
            ],
            menu: [
                "Set 1: Bacon cuộn rau củ, Salad ngũ sắc, Bruschetta cá ngừ, Tomato Beef, Miến trộn HQ bò, Bánh mì ngũ cốc gà, Càng cua bách hoa, Xiên bò lúc lắc rau củ",
                "Set 2: Gà Nugget, Salad ngũ sắc, Bruschetta cá ngừ, Garlic Ham, Miến trộn HQ bò, Pizza mini, Càng cua bách hoa, Sandwich vàng tôm nướng",
                "Tráng miệng & Đồ uống: Red Velvet, Panna Cotta / Tart trái cây, Trái cây nhiều loại, Trà trái cây / Cà phê / Nước ép"
            ]
        },
        {
            id: "fingerfood-4-mua-250k",
            name: "Finger Food 4 Mùa — Gói 250K",
            badge: "FINGER FOOD 4 MÙA",
            description: "Set Finger Food cao cấp gồm 12 món kết hợp hải sản, thịt nguội kiểu Âu và bánh ngọt tinh tế, phù hợp tiếp khách đối tác & sự kiện.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 48 giờ",
            image: "images/fingerfood-250k.jpg",
            packages: [
                { name: "Set 1 (250k/khách)", price: 250000 },
                { name: "Set 2 (250k/khách)", price: 250000 }
            ],
            menu: [
                "Set 1: Salad Nga trái cây, Salad thanh cua xé sợi, Tôm cuộn khoai tây, Hamburger (gà/bò/ham cheese), Lườn ngỗng xông khói bánh mì đen, Garlic Ham, Spaghetti xúc xích bò bằm, Bánh mì tôm nướng sốt bơ xanh, Tart gà",
                "Set 2: Salad ngũ sắc, Gà Nugget, Croissant Hamcheese, Bruschetta Cá ngừ, Mai cua Farci, Lườn ngỗng xông khói bánh mì đen, Bò lúc lắc khoai tây, Xiên bò rau củ, Bacon cuộn măng tây mini",
                "Tráng miệng & Đồ uống: Tart trái cây, Tàu hủ Sing / Chè dưỡng nhan, Trái cây nhiều loại, Trà trái cây / Cà phê / Nước ép"
            ]
        },
        {
            id: "fingerfood-4-mua-280k",
            name: "Finger Food 4 Mùa — Gói VIP 280K",
            badge: "FINGER FOOD 4 MÙA",
            description: "Thực đơn Finger Food thượng hạng 12 món đặc sắc (Mai cua Farci, Bò lúc lắc, Càng cua bách hoa, Salad tôm rong nho) cho sự kiện trọng đại.",
            minimum: 15,
            unit: "khách",
            leadTime: "Đặt trước 48 giờ",
            image: "images/fingerfood-280k.jpg",
            packages: [
                { name: "Set 1 (280k/khách)", price: 280000 },
                { name: "Set 2 (280k/khách)", price: 280000 }
            ],
            menu: [
                "Set 1: Salad tôm rau mắm rong nho, Bánh mì kẹp bacon rau củ, Bánh mì Bruschetta, Mandu chiên sốt tương HQ, Burger bò phô mai, Mai cua Farci, Xiên bò lúc lắc rau củ (2 bò), Khoai tây nướng xúc xích sốt Teriyaki, Gà chiên xù xiên bắp mỹ",
                "Set 2: Salad tôm sốt mè rang, Salad ngũ sắc, Bacon cuộn măng tây mini, Bruschetta cá ngừ, Pizza mini, Tomato beef, Càng cua bách hoa, Xiên gà nướng rau củ, Xúc xích thơm cháy tỏi",
                "Tráng miệng & Đồ uống: Red Velvet, Panna Cotta, Trái cây nhiều loại, Trà trái cây / Cà phê / Nước ép"
            ]
        }
    ];

    const serviceMeta = {
        "tea-break": { minGuests: 15, leadHours: 48, eventType: "meeting", group: "tet" },
        "buffet": { minGuests: 30, leadHours: 72, eventType: "year-end", group: "tet" },
        "canape": { minGuests: 30, leadHours: 48, eventType: "meeting", group: "tet" },
        "fine-dining": { minGuests: 30, leadHours: 120, eventType: "year-end", group: "tet" },
        "table-service": { minGuests: 30, leadHours: 72, eventType: "new-year", group: "tet" },
        "lunch-box": { minGuests: 15, leadHours: 120, eventType: "gift", group: "tet" },
        "corporate-event": { minGuests: 50, leadHours: 168, eventType: "year-end", group: "tet" },

        "mini-set-setup": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "miniset" },
        "teabreak-4-mua-59k": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },
        "teabreak-4-mua": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },
        "teabreak-4-mua-79k": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },
        "teabreak-4-mua-99k": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },
        "teabreak-4-mua-119k": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },
        "teabreak-4-mua-149k": { minGuests: 15, leadHours: 24, eventType: "meeting", group: "teabreak4mua" },

        "fingerfood-4-mua-200k": { minGuests: 15, leadHours: 48, eventType: "opening", group: "fingerfood4mua" },
        "fingerfood-4-mua-230k": { minGuests: 15, leadHours: 48, eventType: "opening", group: "fingerfood4mua" },
        "fingerfood-4-mua-250k": { minGuests: 15, leadHours: 48, eventType: "party", group: "fingerfood4mua" },
        "fingerfood-4-mua-280k": { minGuests: 15, leadHours: 48, eventType: "party", group: "fingerfood4mua" }
    };

    const quickKeywords = [
        { label: "Mini Set tự set up", value: "Mini Set" },
        { label: "Tea Break 4 mùa (59k - 149k)", value: "Tea Break 4 Mùa" },
        { label: "Tea Break S1 (59k)", value: "59K" },
        { label: "Tea Break M2 (99k)", value: "99K" },
        { label: "Tea Break L2 (149k)", value: "149K" },
        { label: "Finger Food 4 mùa (200k - 280k)", value: "Finger Food 4 Mùa" },
        { label: "Croissant trứng muối & Mochi", value: "trứng muối" },
        { label: "Mai cua Farci & Bò lúc lắc", value: "Mai cua" }
    ];

    function initTeaventoFilterUI() {
        if (typeof services === "undefined" || typeof renderServices !== "function") return;

        const serviceSelectEl = document.getElementById("serviceSelect");
        customMenus.forEach(item => {
            if (!services.some(s => s.id === item.id)) {
                services.push(item);
                if (serviceSelectEl && !serviceSelectEl.querySelector(`option[value="${item.id}"]`)) {
                    const opt = document.createElement("option");
                    opt.value = item.id;
                    opt.textContent = item.name;
                    serviceSelectEl.appendChild(opt);
                }
            }
        });

        const servicesSection = document.getElementById("services");
        const categoryTabs = document.getElementById("categoryTabs");
        const oldFilters = servicesSection?.querySelector(".service-filters");
        const oldCategorySelect = document.getElementById("categoryFilter");
        const oldSearchInput = document.getElementById("searchInput");

        if (!servicesSection || !oldFilters) return;

        if (categoryTabs && !categoryTabs.querySelector('[data-category="miniset"]')) {
            const extraTabs = [
                { cat: "miniset", label: "Mini Set Tự Set Up" },
                { cat: "teabreak4mua", label: "Tea Break 4 Mùa (6)" },
                { cat: "fingerfood4mua", label: "Finger Food 4 Mùa (4)" }
            ];

            const allTab = categoryTabs.querySelector('[data-category="all"]');
            if (allTab) {
                allTab.textContent = `Tất cả (${services.length})`;
                extraTabs.reverse().forEach(t => {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "category-tab";
                    btn.dataset.category = t.cat;
                    btn.textContent = t.label;
                    allTab.insertAdjacentElement("afterend", btn);
                });
            }
        }

        const state = {
            keyword: "",
            category: "all",
            guests: "all",
            budget: "all",
            leadTime: "all",
            eventType: "all",
            sort: "default"
        };

        const toolbarWrapper = document.createElement("div");
        toolbarWrapper.className = "tv-toolbar-wrapper";
        toolbarWrapper.innerHTML = `
            <div class="tv-search-action-bar" id="tvSearchBarContainer">
                <div class="tv-search-input-group">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <input type="text" id="tvCustomSearchInput"
                        placeholder="Tìm Mini Set, Tea Break 59k-149k, Finger Food 200k-280k, tên bánh..."
                        autocomplete="off">
                    <button type="button" class="tv-clear-keyword" id="tvClearKeywordBtn" title="Xóa từ khóa">
                        <i class="fa-solid fa-circle-xmark"></i>
                    </button>
                </div>

                <div class="tv-toolbar-buttons">
                    <button type="button" class="tv-open-filter-btn" id="tvOpenFilterModal">
                        <i class="fa-solid fa-sliders"></i>
                        <span>Điều kiện tìm menu</span>
                        <span class="tv-filter-badge" id="tvActiveFilterCount">0</span>
                    </button>
                </div>

                <div class="tv-suggest-dropdown" id="tvSuggestDropdown" hidden>
                    <div class="tv-suggest-section-title">
                        <i class="fa-solid fa-wand-magic-sparkles"></i>
                        <span>Gợi ý tìm kiếm nhanh & thực đơn nổi bật</span>
                    </div>
                    <div class="tv-suggest-list">
                        ${quickKeywords.map(k => `
                            <button type="button" class="tv-suggest-pill" data-kw="${k.value}">
                                ${k.label}
                            </button>
                        `).join("")}
                    </div>
                </div>
            </div>

            <div class="tv-active-bar">
                <div class="tv-active-tags" id="tvActiveTagsContainer">
                    <span class="tv-result-label">Hiển thị <strong>${services.length}</strong> menu phù hợp</span>
                </div>

                <div class="tv-quick-sort">
                    <label for="tvSortSelect">Sắp xếp:</label>
                    <select id="tvSortSelect">
                        <option value="default">Nổi bật nhất</option>
                        <option value="price-asc">Giá: Thấp → Cao</option>
                        <option value="price-desc">Giá: Cao → Thấp</option>
                        <option value="guest-asc">Số khách tối thiểu: Ít nhất</option>
                    </select>
                </div>
            </div>
        `;

        if (categoryTabs) {
            categoryTabs.insertAdjacentElement("afterend", toolbarWrapper);
        } else {
            oldFilters.insertAdjacentElement("beforebegin", toolbarWrapper);
        }

        const modalBackdrop = document.createElement("div");
        modalBackdrop.className = "tv-filter-modal-backdrop";
        modalBackdrop.id = "tvFilterModalBackdrop";
        modalBackdrop.hidden = true;
        modalBackdrop.innerHTML = `
            <div class="tv-filter-modal" role="dialog" aria-modal="true" aria-labelledby="tvModalTitle">
                <div class="tv-modal-header">
                    <div>
                        <h3 id="tvModalTitle">Điều kiện tìm menu</h3>
                        <p>Tối thiểu 15 khách — Không giới hạn số lượng tối đa</p>
                    </div>
                    <button type="button" class="tv-modal-close-btn" id="tvCloseFilterModal" aria-label="Đóng">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>

                <div class="tv-modal-body">
                    <div class="tv-filter-group">
                        <div class="tv-group-top">
                            <h4>1. Quy mô số khách dự kiến</h4>
                            <span>Tối thiểu 15 khách, không giới hạn tối đa</span>
                        </div>
                        <div class="tv-pill-options" data-filter-key="guests">
                            <button type="button" class="tv-option-pill active" data-val="all">Tất cả (Từ 15 khách)</button>
                            <button type="button" class="tv-option-pill" data-val="15+">Nhận từ 15 khách trở lên</button>
                            <button type="button" class="tv-option-pill" data-val="30+">Đáp ứng tiệc 30+ khách</button>
                            <button type="button" class="tv-option-pill" data-val="50+">Đáp ứng tiệc 50+ khách</button>
                        </div>
                    </div>

                    <div class="tv-filter-group">
                        <div class="tv-group-top">
                            <h4>2. Ngân sách mỗi khách</h4>
                            <span>Chưa gồm VAT 8%, phí ship</span>
                        </div>
                        <div class="tv-pill-options" data-filter-key="budget">
                            <button type="button" class="tv-option-pill active" data-val="all">Tất cả</button>
                            <button type="button" class="tv-option-pill" data-val="under100">Dưới 100k (59k - 99k)</button>
                            <button type="button" class="tv-option-pill" data-val="100to200">100k – 200k</button>
                            <button type="button" class="tv-option-pill" data-val="200to300">200k – 300k</button>
                            <button type="button" class="tv-option-pill" data-val="over300">Trên 300k / Trọn Set</button>
                        </div>
                    </div>

                    <div class="tv-filter-group">
                        <div class="tv-group-top">
                            <h4>3. Dòng thực đơn</h4>
                            <span>Mini Set, 4 Mùa & Tiệc Tết</span>
                        </div>
                        <div class="tv-pill-options" data-filter-key="category">
                            <button type="button" class="tv-option-pill active" data-val="all">Tất cả (${services.length})</button>
                            <button type="button" class="tv-option-pill" data-val="miniset">Mini Set Tự Set Up</button>
                            <button type="button" class="tv-option-pill" data-val="teabreak4mua">Tea Break 4 Mùa (6 gói)</button>
                            <button type="button" class="tv-option-pill" data-val="fingerfood4mua">Finger Food 4 Mùa (4 gói)</button>
                            <button type="button" class="tv-option-pill" data-val="tet">Tiệc Tết & Tất Niên</button>
                        </div>
                    </div>

                    <div class="tv-filter-group">
                        <div class="tv-group-top">
                            <h4>4. Thời gian đặt trước</h4>
                            <span>Tính trước giờ sự kiện</span>
                        </div>
                        <div class="tv-pill-options" data-filter-key="leadTime">
                            <button type="button" class="tv-option-pill active" data-val="all">Tất cả</button>
                            <button type="button" class="tv-option-pill" data-val="24">Đặt nhanh trong ngày (24h)</button>
                            <button type="button" class="tv-option-pill" data-val="48">Đặt trước 48 giờ</button>
                            <button type="button" class="tv-option-pill" data-val="72+">Đặt trước 3 – 7 ngày</button>
                        </div>
                    </div>

                    <div class="tv-filter-group">
                        <div class="tv-group-top">
                            <h4>5. Mục đích sự kiện</h4>
                            <span>Gợi ý theo nhu cầu thực tế</span>
                        </div>
                        <div class="tv-pill-options" data-filter-key="eventType">
                            <button type="button" class="tv-option-pill active" data-val="all">Tất cả</button>
                            <button type="button" class="tv-option-pill" data-val="meeting">Họp, Workshop & Tự set up</button>
                            <button type="button" class="tv-option-pill" data-val="opening">Khai trương & Ra mắt</button>
                            <button type="button" class="tv-option-pill" data-val="party">Liên hoan & Tiếp khách VIP</button>
                            <button type="button" class="tv-option-pill" data-val="year-end">Tất niên / Gala Tết</button>
                            <button type="button" class="tv-option-pill" data-val="gift">Quà tặng đối tác</button>
                        </div>
                    </div>
                </div>

                <div class="tv-modal-footer">
                    <button type="button" class="tv-modal-reset" id="tvModalResetBtn">
                        <i class="fa-solid fa-rotate-left"></i>
                        <span>Xoá bộ lọc</span>
                    </button>
                    <button type="button" class="tv-modal-apply" id="tvModalApplyBtn">
                        Xem ${services.length} menu
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modalBackdrop);

        const customSearchInput = document.getElementById("tvCustomSearchInput");
        const clearKeywordBtn = document.getElementById("tvClearKeywordBtn");
        const suggestDropdown = document.getElementById("tvSuggestDropdown");
        const openModalBtn = document.getElementById("tvOpenFilterModal");
        const closeModalBtn = document.getElementById("tvCloseFilterModal");
        const modalResetBtn = document.getElementById("tvModalResetBtn");
        const modalApplyBtn = document.getElementById("tvModalApplyBtn");
        const activeFilterCount = document.getElementById("tvActiveFilterCount");
        const activeTagsContainer = document.getElementById("tvActiveTagsContainer");
        const sortSelect = document.getElementById("tvSortSelect");

        function normalizeStr(str) {
            return String(str || "")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/đ/g, "d");
        }

        function getFilteredServices() {
            const kw = normalizeStr(state.keyword.trim());

            let list = services.filter(service => {
                const meta = serviceMeta[service.id] || {};
                const basePrice = service.packages[0]?.price || 0;

                const menuStr = Array.isArray(service.menu) ? service.menu.join(" ") : "";
                const pkgStr = Array.isArray(service.packages) ? service.packages.map(p => p.name).join(" ") : "";
                const haystack = normalizeStr(`${service.name} ${service.badge} ${service.description} ${pkgStr} ${menuStr}`);
                const matchKw = !kw || haystack.includes(kw);

                let matchCat = true;
                if (state.category === "miniset") matchCat = meta.group === "miniset";
                else if (state.category === "teabreak4mua") matchCat = meta.group === "teabreak4mua";
                else if (state.category === "fingerfood4mua") matchCat = meta.group === "fingerfood4mua";
                else if (state.category === "tet") matchCat = meta.group === "tet";
                else if (state.category !== "all") matchCat = service.id === state.category;

                // Lọc theo quy mô: Không giới hạn tối đa (chỉ kiểm tra gói có nhận được số khách đó không)
                const minG = meta.minGuests || service.minimum;
                let matchGuests = true;
                if (state.guests === "15+") matchGuests = minG <= 15;
                else if (state.guests === "30+") matchGuests = minG <= 30;
                else if (state.guests === "50+") matchGuests = minG <= 50;

                let matchBudget = true;
                if (state.budget === "under100") matchBudget = basePrice < 100000;
                else if (state.budget === "100to200") matchBudget = basePrice >= 100000 && basePrice <= 200000;
                else if (state.budget === "200to300") matchBudget = basePrice > 200000 && basePrice <= 300000;
                else if (state.budget === "over300") matchBudget = basePrice > 300000;

                const hours = meta.leadHours || 48;
                let matchLead = true;
                if (state.leadTime === "24") matchLead = hours <= 24;
                else if (state.leadTime === "48") matchLead = hours === 48;
                else if (state.leadTime === "72+") matchLead = hours >= 72;

                const matchEvent = state.eventType === "all" || meta.eventType === state.eventType;

                return matchKw && matchCat && matchGuests && matchBudget && matchLead && matchEvent;
            });

            if (state.sort === "price-asc") {
                list = [...list].sort((a, b) => a.packages[0].price - b.packages[0].price);
            } else if (state.sort === "price-desc") {
                list = [...list].sort((a, b) => b.packages[0].price - a.packages[0].price);
            } else if (state.sort === "guest-asc") {
                list = [...list].sort((a, b) => a.minimum - b.minimum);
            }

            return list;
        }

        function syncAllUI() {
            const filtered = getFilteredServices();
            renderServices(filtered);
            // Ẩn nhãn "TẾT 2027" mặc định của nhóm trên 11 menu ngày thường / 4 mùa / Mini Set mới thêm
            const customIds = new Set(customMenus.map(m => m.id));
            document.querySelectorAll("#serviceGrid > *").forEach((card, index) => {
                const item = filtered[index];
                if (item && customIds.has(item.id)) {
                    card.querySelectorAll("*").forEach(el => {
                        if (el.children.length === 0 && /tết\s*2027/i.test(el.textContent.trim())) {
                            el.style.display = "none";
                        }
                    });
                }
            });

            // Tự động thử lần lượt các đuôi ảnh nếu file có đuôi khác nhau
            document.querySelectorAll("#serviceGrid img").forEach(img => {
                const rawSrc = img.getAttribute("src") || "";
                const basePath = rawSrc.replace(/\.(jpg|jpeg|png|webp)$/i, "");
                const exts = [".jpg", ".png", ".jpeg", ".webp"];
                let attempt = 0;

                img.onerror = function () {
                    attempt++;
                    if (attempt < exts.length) {
                        this.src = basePath + exts[attempt];
                    } else {
                        this.onerror = null;
                        this.src = "images/tea-break.jpg";
                    }
                };
            });

            modalApplyBtn.textContent = `Xem ${filtered.length} menu`;

            modalBackdrop.querySelectorAll(".tv-pill-options").forEach(group => {
                const key = group.dataset.filterKey;
                group.querySelectorAll(".tv-option-pill").forEach(pill => {
                    pill.classList.toggle("active", pill.dataset.val === state[key]);
                });
            });

            document.querySelectorAll(".category-tab").forEach(tab => {
                tab.classList.toggle("active", tab.dataset.category === state.category);
            });

            if (oldCategorySelect) oldCategorySelect.value = state.category;
            if (oldSearchInput) oldSearchInput.value = state.keyword;

            const activeKeys = ["guests", "budget", "category", "leadTime", "eventType"].filter(
                k => state[k] !== "all"
            );
            activeFilterCount.textContent = activeKeys.length;
            activeFilterCount.classList.toggle("visible", activeKeys.length > 0);
            clearKeywordBtn.classList.toggle("visible", state.keyword.trim().length > 0);

            const labelsMap = {
                guests: { "15+": "Nhận từ 15 khách", "30+": "Tiệc 30+ khách", "50+": "Tiệc 50+ khách" },
                budget: {
                    "under100": "Dưới 100k",
                    "100to200": "100k - 200k",
                    "200to300": "200k - 300k",
                    "over300": "Trên 300k / Trọn Set"
                },
                category: {
                    "miniset": "Mini Set Tự Set Up",
                    "teabreak4mua": "Tea Break 4 Mùa",
                    "fingerfood4mua": "Finger Food 4 Mùa",
                    "tet": "Tiệc Tết & Tất Niên"
                },
                leadTime: { "24": "Đặt nhanh 24h", "48": "Đặt trước 48h", "72+": "Đặt trước 3-7 ngày" },
                eventType: {
                    "meeting": "Họp & Tự set up",
                    "opening": "Khai trương",
                    "party": "Liên hoan & VIP",
                    "year-end": "Tất niên / Gala",
                    "gift": "Quà tặng đối tác"
                }
            };

            const chipsHTML = activeKeys.map(key => `
                <span class="tv-tag-chip">
                    ${labelsMap[key]?.[state[key]] || state[key]}
                    <button type="button" data-remove-key="${key}" title="Bỏ điều kiện này">&times;</button>
                </span>
            `).join("");

            activeTagsContainer.innerHTML = `
                <span class="tv-result-label">Hiển thị <strong>${filtered.length}</strong> / ${services.length} menu phù hợp</span>
                ${chipsHTML}
            `;
        }

        modalBackdrop.addEventListener("click", event => {
            const pill = event.target.closest(".tv-option-pill");
            if (pill) {
                const group = pill.closest(".tv-pill-options");
                const key = group.dataset.filterKey;
                state[key] = pill.dataset.val;
                syncAllUI();
                return;
            }
            if (event.target === modalBackdrop) {
                modalBackdrop.hidden = true;
            }
        });

        openModalBtn.addEventListener("click", () => {
            syncAllUI();
            modalBackdrop.hidden = false;
        });

        closeModalBtn.addEventListener("click", () => {
            modalBackdrop.hidden = true;
        });

        modalApplyBtn.addEventListener("click", () => {
            modalBackdrop.hidden = true;
            document.getElementById("serviceGrid")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });

        modalResetBtn.addEventListener("click", () => {
            state.keyword = "";
            state.category = "all";
            state.guests = "all";
            state.budget = "all";
            state.leadTime = "all";
            state.eventType = "all";
            state.sort = "default";
            customSearchInput.value = "";
            sortSelect.value = "default";
            syncAllUI();
        });

        activeTagsContainer.addEventListener("click", event => {
            const btn = event.target.closest("button[data-remove-key]");
            if (!btn) return;
            state[btn.dataset.removeKey] = "all";
            syncAllUI();
        });

        customSearchInput.addEventListener("focus", () => {
            suggestDropdown.hidden = false;
        });

        customSearchInput.addEventListener("input", () => {
            state.keyword = customSearchInput.value;
            syncAllUI();
        });

        clearKeywordBtn.addEventListener("click", () => {
            state.keyword = "";
            customSearchInput.value = "";
            customSearchInput.focus();
            syncAllUI();
        });

        suggestDropdown.addEventListener("click", event => {
            const chip = event.target.closest(".tv-suggest-pill");
            if (!chip) return;
            state.keyword = chip.dataset.kw;
            customSearchInput.value = state.keyword;
            suggestDropdown.hidden = true;
            syncAllUI();
        });

        document.addEventListener("click", event => {
            const bar = document.getElementById("tvSearchBarContainer");
            if (bar && !bar.contains(event.target)) {
                suggestDropdown.hidden = true;
            }
        });

        sortSelect.addEventListener("change", () => {
            state.sort = sortSelect.value;
            syncAllUI();
        });

        document.querySelectorAll(".category-tab").forEach(tab => {
            tab.addEventListener("click", () => {
                state.category = tab.dataset.category;
                setTimeout(syncAllUI, 0);
            });
        });

        syncAllUI();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initTeaventoFilterUI);
    } else {
        initTeaventoFilterUI();
    }
})();