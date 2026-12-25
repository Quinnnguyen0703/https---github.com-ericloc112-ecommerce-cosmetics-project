// ==========================================
// TEAVENTO - JAVASCRIPT
// ==========================================
"use strict";

// ==========================================
// 01. SERVICE DATABASE
// ==========================================

const services = [
    {
        
                id: "tea-break",
        name: "Tea Break ngày Tết",
        image: "images/tet-tea-break.jpg",
        description: "Tiệc trà đầu xuân với bánh ngọt, trái cây và thức uống được trình bày sang trọng.",
        minimum: 20,
        leadTime: "48 giờ",
        unit: "khách",
        menu: [
            "Bánh tart trái cây",
            "Bánh croissant",
            "Mini sandwich",
            "Macaron",
            "Trái cây theo mùa",
            "Trà hoa và cà phê",
            "Nước ép trái cây"
        ],
        packages: [
            { name: "Basic", price: 149000 },
            { name: "Premium", price: 199000 },
            { name: "Luxury", price: 249000 }
        ]
    },
    {
        id: "buffet",
        name: "Buffet tất niên",
        image: "images/tet-buffet.jpg",
        description: "Tiệc buffet cuối năm với thực đơn Á - Âu đa dạng, phù hợp cho doanh nghiệp.",
        minimum: 30,
        leadTime: "72 giờ",
        unit: "khách",
        menu: [
            "Gỏi tôm thịt",
            "Salad khai vị",
            "Súp hải sản",
            "Bò sốt tiêu đen",
            "Tôm nướng bơ tỏi",
            "Gà quay mật ong",
            "Cơm chiên hải sản",
            "Bánh ngọt và trái cây",
            "Nước uống"
        ],
        packages: [
            { name: "Basic", price: 379000 },
            { name: "Premium", price: 499000 },
            { name: "Luxury", price: 599000 }
        ]
    },
    {
        id: "canape",
        name: "Finger Food cao cấp",
        image: "images/tet-finger-food.jpg",
        description: "Tiệc nhẹ sang trọng dành cho các buổi gặp gỡ, giao lưu và tổng kết cuối năm.",
        minimum: 30,
        leadTime: "48 giờ",
        unit: "khách",
        menu: [
            "Mini burger bò",
            "Canapé cá hồi",
            "Tart tôm sốt kem",
            "Bánh mì nướng phô mai",
            "Xiên gà nướng",
            "Trái cây tươi",
            "Mocktail trái cây"
        ],
        packages: [
            { name: "Basic", price: 199000 },
            { name: "Premium", price: 269000 },
            { name: "Luxury", price: 359000 }
        ]
    },
    {
        id: "fine-dining",
        name: "Gala Dinner",
        image: "images/tet-gala-dinner.jpg",
        description: "Tiệc tối cao cấp dành cho lễ vinh danh, tri ân đối tác và sự kiện cuối năm.",
        minimum: 30,
        leadTime: "5 ngày",
        unit: "khách",
        menu: [
            "Salad cá hồi",
            "Súp kem nấm",
            "Bò bít tết sốt vang",
            "Tôm nướng phô mai",
            "Cá hồi áp chảo",
            "Rau củ nướng",
            "Bánh mousse",
            "Thức uống"
        ],
        packages: [
            { name: "Basic", price: 599000 },
            { name: "Premium", price: 799000 },
            { name: "Luxury", price: 999000 }
        ]
    },
    {
        id: "table-service",
        name: "Tiệc khai xuân",
        image: "images/tet-khai-xuan.jpg",
        description: "Bữa tiệc đầu năm mang hương vị Tết truyền thống, cầu chúc một năm mới thịnh vượng.",
        minimum: 30,
        leadTime: "72 giờ",
        unit: "khách",
        menu: [
            "Bánh chưng và bánh tét",
            "Gỏi ngó sen tôm thịt",
            "Chả giò vàng giòn",
            "Thịt kho trứng",
            "Gà hấp lá chanh",
            "Canh khổ qua",
            "Dưa món",
            "Mứt Tết và trái cây",
            "Trà và nước uống"
        ],
        packages: [
            { name: "Basic", price: 249000 },
            { name: "Premium", price: 399000 },
            { name: "Luxury", price: 549000 }
        ]
    },
    {
        id: "lunch-box",
        name: "Hộp quà Tết doanh nghiệp",
        image: "images/tet-gift-box.jpg",
        description: "Hộp quà Tết sang trọng dành tặng nhân viên, khách hàng và đối tác.",
        minimum: 10,
        leadTime: "5 ngày",
        unit: "hộp",
        menu: [
            "Trà cao cấp",
            "Hạt điều rang",
            "Hạt hạnh nhân",
            "Bánh quy bơ",
            "Mứt trái cây",
            "Thiệp chúc Tết",
            "Hộp quà cao cấp"
        ],
        packages: [
            { name: "Basic", price: 299000 },
            { name: "Premium", price: 499000 },
            { name: "Luxury", price: 799000 }
        ]
    },
    {
               id: "corporate-event",
        name: "Year End Party",
        image: "images/tet-year-end-party.jpg",
        description: "Giải pháp tiệc tất niên trọn gói giúp doanh nghiệp tổng kết năm và gắn kết đội ngũ.",
        minimum: 50,
        leadTime: "7 ngày",
        unit: "khách",
        menu: [
            "Tiệc chào đón",
            "Welcome Drink",
            "Finger Food",
            "Buffet Á - Âu",
            "Hải sản và món nướng",
            "Bánh ngọt tráng miệng",
            "Thức uống",
            "Trang trí khu vực tiệc theo concept Tết"
        ],
        packages: [
            { name: "Basic", price: 399000 },
            { name: "Premium", price: 599000 },
            { name: "Luxury", price: 899000 }
        ]
    }
];

// ==========================================
// 02. DOM ELEMENTS
// ==========================================

const $ = id => document.getElementById(id);

const serviceGrid = $("serviceGrid");
const searchInput = $("searchInput");
const categoryFilter = $("categoryFilter");
const priceFilter = $("priceFilter");
const noResults = $("noResults");

const bookingForm = $("bookingForm");
const serviceSelect = $("serviceSelect");
const packageSelect = $("packageSelect");
const guestCount = $("guestCount");
const eventDate = $("eventDate");

const serviceModal = $("serviceModal");
const confirmationModal = $("confirmationModal");
const historyModal = $("historyModal");

const STORAGE_KEY = "teavento_bookings_v1";

let pendingBooking = null;
let currentLanguage = "vi";
let toastTimer;

// ==========================================
// 03. UTILITY FUNCTIONS
// ==========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(amount);
}

function formatDate(date) {
    if (!date) return "";

    const parts = date.split("-");

    if (parts.length !== 3) return date;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1)
        .padStart(2, "0");
    const day = String(today.getDate())
        .padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Ngăn dữ liệu người dùng trở thành mã HTML
function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function normalizeText(text) {
    return String(text)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
}

function showToast(message, type = "success") {
    const toast = $("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `toast show ${type}`;

    toastTimer = setTimeout(() => {
        toast.className = "toast";
    }, 3500);
}

function getService(id) {
    return services.find(service => service.id === id);
}

function getSelectedPackage() {
    const service = getService(serviceSelect.value);

    if (!service) return null;

    return service.packages.find(
        item => item.name === packageSelect.value
    ) || null;
}

// ==========================================
// 04. DISPLAY SERVICES
// ==========================================

function renderServices(data = services) {

    serviceGrid.innerHTML = "";

    noResults.hidden = data.length !== 0;

    data.forEach(service => {

        const card = document.createElement("article");

                card.className = "service-card";

        card.innerHTML = `
            <div class="service-image">

                <img
                    src="${service.image}"
                    alt="${service.name}"
                    loading="lazy"
                >

                <span class="service-badge">
                    TẾT 2027
                </span>

            </div>

            <div class="service-content">

                <h3>${service.name}</h3>

                <p class="service-description">
                    ${service.description}
                </p>

                <div class="service-minimum">
                    <i class="fa-solid fa-users"></i>
                    Tối thiểu ${service.minimum} ${service.unit || "khách"}
                </div>

                <div class="service-leadtime">
                    <i class="fa-solid fa-clock"></i>
                    Đặt trước ${service.leadTime || "48 giờ"}
                </div>

                <div class="service-price">
                    Từ ${formatCurrency(service.packages[0].price)}/${service.unit || "khách"}
                </div>

                <div class="service-actions">

                    <button
                        type="button"
                        class="btn btn-secondary"
                        data-action="detail"
                        data-id="${service.id}"
                    >
                        Xem thực đơn
                    </button>

                    <button
                        type="button"
                        class="btn btn-primary"
                        data-action="book"
                        data-id="${service.id}"
                    >
                        ${service.unit === "hộp" ? "Đặt quà ngay" : "Đặt tiệc ngay"}
                    </button>

                </div>

            </div>
        `;

        serviceGrid.appendChild(card);
    });
}

// ==========================================
// 05. SEARCH AND FILTER
// ==========================================

function filterServices() {

    const keyword = normalizeText(searchInput.value);
    const category = categoryFilter.value;
    const priceRange = priceFilter.value;

    const filtered = services.filter(service => {

        const searchableText = normalizeText(
            service.name + " " + service.description
        );

        const matchesSearch = searchableText.includes(keyword);

        const matchesCategory =
            category === "all" || service.id === category;

        const price = service.packages[0].price;

        let matchesPrice = true;

        switch (priceRange) {

            case "under100":
                matchesPrice = price < 100000;
                break;

            case "100to200":
                matchesPrice =
                    price >= 100000 && price < 200000;
                break;

            case "200to500":
                matchesPrice =
                    price >= 200000 && price <= 500000;
                break;

            case "over500":
                matchesPrice = price > 500000;
                break;
        }

        return matchesSearch &&
            matchesCategory &&
            matchesPrice;
    });

    renderServices(filtered);
}

searchInput.addEventListener("input", filterServices);

categoryFilter.addEventListener("change", filterServices);

priceFilter.addEventListener("change", filterServices);

// ==========================================
// 06. SERVICE DETAIL
// ==========================================

function openServiceDetail(id) {

    const service = getService(id);

    if (!service) return;

    $("serviceDetail").innerHTML = `

        <div class="tet-detail-image">
            <img
                src="${service.image}"
                alt="${service.name}"
            >

            <span class="tet-detail-badge">
                TẾT COLLECTION 2027
            </span>
        </div>

        <div class="tet-detail-intro">

            <h2>${service.name}</h2>

            <p>${service.description}</p>

        </div>

        <div class="tet-detail-info">

            <div class="tet-info-item">

                <i class="fa-solid fa-users"></i>

                <strong>
                    ${service.minimum} ${service.unit || "khách"}
                </strong>

                <span>Số lượng tối thiểu</span>

            </div>

            <div class="tet-info-item">

                <i class="fa-solid fa-clock"></i>

                <strong>
                    ${service.leadTime || "48 giờ"}
                </strong>

                <span>Thời gian đặt trước</span>

            </div>

            <div class="tet-info-item">

                <i class="fa-solid fa-wallet"></i>

                <strong>
                    ${formatCurrency(service.packages[0].price)}
                </strong>

                <span>Giá từ mỗi ${service.unit || "khách"}</span>

            </div>

        </div>
        <h3 class="tet-detail-heading">
    <i class="fa-solid fa-utensils"></i>
    Thực đơn tham khảo
</h3>

<ul class="tet-menu-list">
    ${service.menu.map(item => `
        <li>
            <i class="fa-solid fa-circle-check"></i>
            <span>${item}</span>
        </li>
    `).join("")}
</ul>

<h3 class="tet-detail-heading">
    <i class="fa-solid fa-gift"></i>
    Lựa chọn gói dịch vụ
</h3>

<div class="package-grid tet-package-grid">

    ${service.packages.map(item => `

        <article class="package-card ${item.name === "Premium" ? "featured-package" : ""}">

            ${item.name === "Premium" ? `
                <span class="package-badge">
                    GÓI ĐỀ XUẤT
                </span>
            ` : ""}

            <h4>${item.name}</h4>

            <p class="package-price">
                ${formatCurrency(item.price)}
            </p>

            <p class="package-unit">
                /${service.unit || "khách"}
            </p>

            <p class="package-description">
                ${item.name === "Basic"
                    ? "Tiết kiệm và tinh tế"
                    : item.name === "Premium"
                    ? "Cân bằng chi phí và trải nghiệm"
                    : "Trải nghiệm ẩm thực cao cấp"}
            </p>

                    <!-- [DEV: Thảo] Chọn gói để đặt tiệc -->
<button
    type="button"
    class="btn btn-primary btn-full"
    data-service="${service.id}"
    data-package="${item.name}"
>
    Chọn gói
</button>

<!-- [DEV: Thảo] Thêm gói dịch vụ vào giỏ hàng -->
<button
    type="button"
    class="btn btn-secondary btn-full"
    data-cart-add="${service.id}"
    data-package="${item.name}"
>
    <i class="fa-solid fa-cart-plus"></i>
    Thêm vào giỏ hàng
</button>

        </article>

    `).join("")}

</div>

        <p style="margin-top:20px">
            Giá và thực đơn mang tính minh họa
            cho dự án học tập.
        </p>
    `;

    serviceModal.showModal();
}

serviceGrid.addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "detail") {
        openServiceDetail(id);
    }

    if (button.dataset.action === "book") {
        selectService(id, "Basic");
    }
});
// ==========================================
// [DEV: Thảo] XỬ LÝ CHỌN GÓI VÀ THÊM VÀO GIỎ
// ==========================================

$("serviceDetail").addEventListener("click", event => {

    // 1. Xử lý nút Thêm vào giỏ hàng
    const cartButton = event.target.closest("button[data-cart-add]");

    if (cartButton) {

        const serviceId = cartButton.dataset.cartAdd;
        const packageName = cartButton.dataset.package;

        const service = getService(serviceId);

        if (!service) {
            alert("Không tìm thấy dịch vụ.");
            return;
        }

        const selectedPackage = service.packages.find(
            item => item.name === packageName
        );

        if (!selectedPackage) {
            alert("Không tìm thấy gói dịch vụ.");
            return;
        }

        const packageData = {
            id: `${service.id}-${packageName.toLowerCase()}`,
            name: `${service.name} - ${packageName}`,
            pricePerPax: selectedPackage.price,
            minPax: service.minimum,
            pax: service.minimum,
            category: service.name,
            image: service.image
        };

        if (addToCart(packageData)) {
            renderCartUI();
        }

        return;
    }

    // 2. Xử lý nút Chọn gói để đặt tiệc
    const bookingButton = event.target.closest("button[data-service]");

    if (!bookingButton) return;

    serviceModal.close();

    selectService(
        bookingButton.dataset.service,
        bookingButton.dataset.package
    );
});
// ==========================================
// 07. BOOKING OPTIONS
// ==========================================

function populateServices() {

    serviceSelect.innerHTML = `
        <option value="">
            -- Chọn dịch vụ --
        </option>
    `;

    services.forEach(service => {

        const option = document.createElement("option");

        option.value = service.id;
        option.textContent = service.name;

        serviceSelect.appendChild(option);
    });
}

function populatePackages() {

    const service = getService(serviceSelect.value);

    packageSelect.innerHTML = `
        <option value="">
            -- Chọn gói tiệc --
        </option>
    `;

    if (!service) {

    guestCount.min = 1;

    $("quantityLabel").textContent =
        "Số lượng khách *";

    guestCount.placeholder =
        "Nhập số lượng khách";

    $("minimumGuest").textContent =
        "Vui lòng chọn gói dịch vụ.";

    updateSummary();

    return;
}

const quantityUnit = service.unit || "khách";

$("quantityLabel").textContent =
    quantityUnit === "hộp"
        ? "Số lượng hộp quà *"
        : "Số lượng khách *";

guestCount.placeholder =
    quantityUnit === "hộp"
        ? "Nhập số lượng hộp quà"
        : "Nhập số lượng khách";

    service.packages.forEach(item => {

        const option = document.createElement("option");

        option.value = item.name;

        option.textContent =
            `${item.name} - ${formatCurrency(item.price)}/${quantityUnit}`;

        packageSelect.appendChild(option);
    });

    guestCount.min = service.minimum;

$("minimumGuest").textContent =
    `Tối thiểu ${service.minimum} ${quantityUnit}.`;

updateSummary();
}

function selectService(id, packageName) {

    const service = getService(id);

    if (!service) return;

    serviceSelect.value = id;

    populatePackages();

    packageSelect.value = packageName;

    guestCount.value = Math.max(
        Number(guestCount.value) || 0,
        service.minimum
    );

    updateSummary();

    $("booking").scrollIntoView({
        behavior: "smooth"
    });
}

serviceSelect.addEventListener(
    "change",
    populatePackages
);

packageSelect.addEventListener(
    "change",
    updateSummary
);

guestCount.addEventListener(
    "input",
    updateSummary
);

// ==========================================
// 08. PRICE CALCULATION
// ==========================================

function updateSummary() {

    const service = getService(serviceSelect.value);

    const selectedPackage = getSelectedPackage();

    const quantityUnit = service
        ? service.unit || "khách"
        : "khách";

    const inputGuests = Number(guestCount.value);

    const guests =
        Number.isInteger(inputGuests) && inputGuests > 0
            ? inputGuests
            : 0;

    const price = selectedPackage
        ? selectedPackage.price
        : 0;

    const total = price * guests;

    $("summaryService").textContent =
        service ? service.name : "Chưa chọn";

    $("summaryPackage").textContent =
        selectedPackage
            ? selectedPackage.name
            : "Chưa chọn";

    $("summaryPrice").textContent =
        `${formatCurrency(price)}/${quantityUnit}`;

    $("summaryGuests").textContent =
        `${guests} ${quantityUnit}`;

    $("totalPrice").textContent =
        formatCurrency(total);

    // Kiểm tra số lượng tối thiểu

    const minimumGuest = $("minimumGuest");

    if (service && guests < service.minimum) {

        minimumGuest.textContent =
            `Vui lòng nhập tối thiểu ${service.minimum} ${quantityUnit}.`;

        minimumGuest.style.color = "#c62828";

    } else if (service) {

        minimumGuest.textContent =
            `Tối thiểu ${service.minimum} ${quantityUnit}. Số lượng hợp lệ.`;

        minimumGuest.style.color = "#2e7d32";

    } else {

        minimumGuest.textContent =
            "Vui lòng chọn gói dịch vụ.";

        minimumGuest.style.color = "#777777";

    }
}
// ==========================================
// 09. BOOKING VALIDATION
// ==========================================

eventDate.min = getToday();

bookingForm.addEventListener("submit", event => {

    event.preventDefault();

    const service = getService(serviceSelect.value);

    const selectedPackage = getSelectedPackage();

    const guests = Number(guestCount.value);

    const fullName = $("fullName").value.trim();

    const phone = $("phone").value.trim();

    const email = $("email").value.trim();

    const location = $("location").value.trim();
    // Kiem tra dich vu va goi dat tiec

if (!service || !selectedPackage) {

    showToast(
        "Vui lòng chọn dịch vụ và gói đặt tiệc.",
        "error"
    );

    return;
}

const quantityUnit = service.unit || "khách";

// Kiem tra so luong hop le

if (!Number.isInteger(guests) || guests <= 0) {

    showToast(
        `Vui lòng nhập số lượng ${quantityUnit} hợp lệ.`,
        "error"
    );

    return;
}

// Kiem tra so luong toi thieu

if (guests < service.minimum) {

    showToast(
        `Dịch vụ yêu cầu tối thiểu ${service.minimum} ${quantityUnit}.`,
        "error"
    );

    return;
}

    if (!fullName || !location) {

        showToast(
            "Vui lòng nhập đầy đủ họ tên và địa điểm.",
            "error"
        );

        return;
    }

    if (!/^0\d{9}$/.test(phone)) {

        showToast(
            "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.",
            "error"
        );

        return;
    }

    const selectedDateTime = new Date(
        `${eventDate.value}T${$("eventTime").value}`
    );

    if (!eventDate.value ||
        eventDate.value < getToday() ||
        !Number.isFinite(selectedDateTime.getTime()) ||
        selectedDateTime < new Date()) {

        showToast(
            "Ngày và giờ tổ chức không hợp lệ.",
            "error"
        );

        return;
    }

    pendingBooking = {

        id: "TV-" + Date.now().toString(36).toUpperCase()
            + "-" + Math.random().toString(36)
                .slice(2, 6).toUpperCase(),

        fullName: fullName,

        company: $("company").value.trim(),

        phone: phone,

        email: email,

        serviceId: service.id,

        serviceName: service.name,

        packageName: selectedPackage.name,

        price: selectedPackage.price,

        guests: guests,

        unit: quantityUnit,

        total: selectedPackage.price * guests,

        eventDate: eventDate.value,

        eventTime: $("eventTime").value,

        location: location,

        notes: $("notes").value.trim(),

        status: "saved",

        createdAt: new Date().toISOString()
    };

    renderConfirmation(pendingBooking);

    confirmationModal.showModal();
});

// ==========================================
// 10. BOOKING CONFIRMATION
// ==========================================

function detailRow(label, value) {

    return `
        <div class="detail-row">
            <span>${escapeHTML(label)}</span>
            <strong>${escapeHTML(value)}</strong>
        </div>
    `;
}

function bookingUnit(booking) {
    return booking.unit || (booking.serviceId === "lunch-box" && booking.serviceName === "Hộp quà Tết doanh nghiệp" ? "hộp" : "khách");
}

function bookingDetails(booking) {

    return `

        ${detailRow("Mã yêu cầu", booking.id)}

        ${detailRow("Khách hàng", booking.fullName)}

        ${detailRow(
            "Doanh nghiệp",
            booking.company || "Không có"
        )}

        ${detailRow("Điện thoại", booking.phone)}

        ${detailRow("Email", booking.email)}

        ${detailRow("Dịch vụ", booking.serviceName)}

        ${detailRow("Gói tiệc", booking.packageName)}

        ${detailRow("Số lượng", `${booking.guests} ${bookingUnit(booking)}`)}

        ${detailRow(
            "Đơn giá",
            `${formatCurrency(booking.price)}/${bookingUnit(booking)}`
        )}

        ${detailRow(
            "Ngày tổ chức",
            formatDate(booking.eventDate)
        )}

        ${detailRow("Giờ tổ chức", booking.eventTime)}

        ${detailRow("Địa điểm", booking.location)}

        ${detailRow(
            "Ghi chú",
            booking.notes || "Không có"
        )}

        ${detailRow(
            "Tổng chi phí",
            formatCurrency(booking.total)
        )}

    `;
}

function renderConfirmation(booking) {

    $("confirmationDetails").innerHTML =
        bookingDetails(booking);
}

$("editBooking").addEventListener("click", () => {

    confirmationModal.close();

    pendingBooking = null;
});

$("confirmBooking").addEventListener("click", () => {

    if (!pendingBooking) return;

    try {

        const bookings = getBookings();

        bookings.unshift(pendingBooking);

        saveBookings(bookings);

    } catch (error) {

        showToast(
            "Không thể lưu dữ liệu trên trình duyệt.",
            "error"
        );

        return;
    }

    confirmationModal.close();

    pendingBooking = null;

    bookingForm.reset();

    populatePackages();

    updateSummary();

    renderBookingHistory();

    showToast(
        "Đã lưu yêu cầu đặt tiệc mô phỏng thành công!"
    );

    $("history").scrollIntoView({
        behavior: "smooth"
    });
});

// ==========================================
// 11. LOCAL STORAGE
// ==========================================

function getBookings() {

    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {

        throw new Error("Dữ liệu không hợp lệ.");
    }

    return parsed;
}

function saveBookings(bookings) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
    );
}

// ==========================================
// 12. BOOKING HISTORY
// ==========================================

function renderBookingHistory() {

    const container = $("bookingHistory");

    let bookings;

    try {

        bookings = getBookings();

    } catch (error) {

        container.textContent =
            "Không thể đọc dữ liệu lịch sử đặt tiệc.";

        return;
    }

    if (bookings.length === 0) {

        container.innerHTML = `

            <div class="empty-history">

                <i class="fa-solid fa-calendar-xmark"></i>

                <p>Bạn chưa có yêu cầu đặt tiệc nào.</p>

                <a href="#booking" class="btn btn-primary">
                    Đặt tiệc ngay
                </a>

            </div>
        `;

        return;
    }

    container.innerHTML = bookings.map(booking => {

        const cancelled =
            booking.status === "cancelled";

        const statusText = cancelled
            ? "Đã hủy"
            : "Đã lưu yêu cầu";

        const statusClass = cancelled
            ? "status-cancelled"
            : "status-saved";

        return `

            <article class="history-card">

                <h3>
                    ${escapeHTML(booking.serviceName)}
                    -
                    ${escapeHTML(booking.packageName)}
                </h3>

                <span class="status-badge ${statusClass}">
                    ${statusText}
                </span>

                <p>
                    <strong>Mã yêu cầu:</strong>
                    ${escapeHTML(booking.id)}
                </p>

                <p>
                    <strong>Khách hàng:</strong>
                    ${escapeHTML(booking.fullName)}
                </p>

                <p>
                    <strong>Ngày tổ chức:</strong>
                    ${escapeHTML(formatDate(booking.eventDate))}
                </p>

                <p>
                    <strong>Số lượng:</strong>
                    ${escapeHTML(booking.guests)} ${escapeHTML(bookingUnit(booking))}
                </p>

                <p>
                    <strong>Tổng chi phí:</strong>
                    ${formatCurrency(booking.total)}
                </p>

                <div class="history-actions">

                    <button
                        type="button"
                        class="btn btn-secondary"
                        data-action="view"
                        data-id="${escapeHTML(booking.id)}"
                    >
                        Xem chi tiết
                    </button>

                    ${cancelled ? "" : `

                        <button
                            type="button"
                            class="btn btn-danger"
                            data-action="cancel"
                            data-id="${escapeHTML(booking.id)}"
                        >
                            Hủy yêu cầu
                        </button>

                    `}

                </div>

            </article>

        `;
    }).join("");
}

function viewBooking(id) {

    try {

        const booking = getBookings().find(
            item => item.id === id
        );

        if (!booking) return;

        $("historyDetail").innerHTML =
            bookingDetails(booking) +
            detailRow(
                "Trạng thái",
                booking.status === "cancelled"
                    ? "Đã hủy"
                    : "Đã lưu yêu cầu"
            );

        historyModal.showModal();

    } catch (error) {

        showToast(
            "Không thể đọc thông tin đặt tiệc.",
            "error"
        );
    }
}

function cancelBooking(id) {

    const confirmed = window.confirm(
        "Bạn có chắc chắn muốn hủy yêu cầu đặt tiệc này?"
    );

    if (!confirmed) return;

    try {

        const bookings = getBookings();

        const booking = bookings.find(
            item => item.id === id
        );

        if (!booking) return;

        booking.status = "cancelled";

        saveBookings(bookings);

        renderBookingHistory();

        showToast("Đã hủy yêu cầu đặt tiệc.");

    } catch (error) {

        showToast(
            "Không thể cập nhật yêu cầu.",
            "error"
        );
    }
}

$("bookingHistory").addEventListener("click", event => {

    const button = event.target.closest(
        "button[data-action]"
    );

    if (!button) return;

    if (button.dataset.action === "view") {

        viewBooking(button.dataset.id);
    }

    if (button.dataset.action === "cancel") {

        cancelBooking(button.dataset.id);
    }
});

// ==========================================
// 13. CONTACT FORM
// ==========================================

$("contactForm").addEventListener("submit", event => {

    event.preventDefault();

    const name = $("contactName").value.trim();

    const message = $("contactMessage").value.trim();

    if (!name || !message) {

        showToast(
            "Vui lòng nhập đầy đủ nội dung.",
            "error"
        );

        return;
    }

    $("contactStatus").textContent =
        "Đã ghi nhận thao tác gửi yêu cầu mô phỏng. "
        + "Không có email thực tế được gửi đi.";

    showToast("Hoàn thành yêu cầu tư vấn mô phỏng!");

    event.target.reset();
});

// ==========================================
// 15. LANGUAGE SWITCH
// ==========================================

const translations = {

    vi: {

        navHome: "Trang chủ",
        navAbout: "Giới thiệu",
        navServices: "Dịch vụ",
        navProducts: "Danh mục sản phẩm",
        navBooking: "Đặt tiệc",
        navHistory: "Lịch sử đặt tiệc",
        navContact: "Liên hệ",
        bookNow: "Đặt tiệc ngay",
        heroTitle: "Tất niên trọn vị – Khai xuân thịnh vượng",
        heroDescription:
            "Giải pháp tiệc và ẩm thực trọn gói cho doanh nghiệp: Tiệc tất niên, Tea Break, Buffet, Finger Food và Hộp quà Tết.",
        exploreServices: "Xem menu Tết",
        servicesTitle: "Thực đơn tiệc Tết 2027",
        bookingTitle: "Đặt tiệc trực tuyến"
    },

    en: {

        navHome: "Home",
        navAbout: "About",
        navServices: "Services",
        navProducts: "Products",
        navBooking: "Booking",
        navHistory: "Booking History",
        navContact: "Contact",
        bookNow: "Book Now",
        heroTitle: "Elegance in Every Event",
        heroDescription:
            "Professional catering solutions for tea breaks, conferences and corporate events.",
        exploreServices: "Explore Services",
        servicesTitle: "Our Services",
        bookingTitle: "Book Your Event"
    }
};

function changeLanguage(language) {

    currentLanguage = language;

    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key = element.dataset.i18n;

            const translated =
                translations[language][key];

            if (translated) {

                element.textContent = translated;
            }
        });

    $("langVI").classList.toggle(
        "active",
        language === "vi"
    );

    $("langEN").classList.toggle(
        "active",
        language === "en"
    );

    searchInput.placeholder = language === "en"
        ? "Search services..."
        : "Tìm kiếm dịch vụ...";
}

$("langVI").addEventListener("click", () => {

    changeLanguage("vi");
});

$("langEN").addEventListener("click", () => {

    changeLanguage("en");
});

// ==========================================
// 16. CLOSE MODALS
// ==========================================

$("closeServiceModal").addEventListener("click", () => {

    serviceModal.close();
});

$("closeConfirmationModal").addEventListener("click", () => {

    confirmationModal.close();
});

$("closeHistoryModal").addEventListener("click", () => {

    historyModal.close();
});

confirmationModal.addEventListener("close", () => {

    pendingBooking = null;
});

[serviceModal, confirmationModal, historyModal]
    .forEach(modal => {

        modal.addEventListener("click", event => {

            if (event.target === modal) {

                modal.close();
            }
        });
    });

// ==========================================
// 17. BACK TO TOP
// ==========================================

const backToTop = $("backToTop");

window.addEventListener("scroll", () => {

    backToTop.classList.toggle(
        "show",
        window.scrollY > 400
    );
});

backToTop.addEventListener("click", () => {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// ==========================================
// 18. INITIALIZE WEBSITE
// ==========================================

function initializeWebsite() {

    renderServices();

    populateServices();

    populatePackages();

    updateSummary();

    renderBookingHistory();

    changeLanguage("vi");

    console.log(
        "TEAVENTO website initialized successfully."
    );
}

initializeWebsite();

// 19. ACCOUNT LOGIN
async function initializeAccount() {
    const btn = document.getElementById("loginBtn") || document.querySelector(".btn-login");
    const text = document.getElementById("loginText");
    const login = $("loginModal");
    const lf = $("loginForm");
    const message = $("loginMessage");
    if (!btn || !text || !login || !lf || !message) {
        console.error("TEAVENTO: missing account HTML elements"); return;
    }
    let user = null;
    window.teaventoCurrentUser = null;
    function update() {
        window.teaventoCurrentUser = user;
        const name = user && (user.full_name || user.username);
        text.textContent = name ? name.trim().split(/\s+/).slice(-2).join(" ") : "Đăng nhập";
        btn.title = user ? "Bấm để đăng xuất" : "Đăng nhập tài khoản";
    }
    function showMessage(textContent, isError = true) {
        message.textContent = textContent;
        message.style.color = isError ? "#b91c1c" : "#166534";
        message.hidden = !textContent;
    }
    function getServerError(error) {
        if (window.location.protocol === "file:" || error instanceof TypeError) {
            return "Không kết nối được máy chủ. Hãy chạy `npm start` trong thư mục dự án rồi mở http://localhost:3000.";
        }
        return error.message || "Đăng nhập không thành công.";
    }
    btn.addEventListener("click", () => {
        if (!user) {
            login.hidden = false;
            showMessage(window.location.protocol === "file:"
                ? "Bạn đang mở file trực tiếp. Hãy chạy `npm start`, sau đó mở http://localhost:3000."
                : "");
            return;
        }
        window.location.assign("/pages/profile/index.html");
    });
    $("closeLogin").addEventListener("click", () => { login.hidden = true; });
    login.addEventListener("click", (event) => {
        if (event.target === login) login.hidden = true;
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") login.hidden = true;
    });
    lf.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (window.location.protocol === "file:") {
            showMessage("Bạn đang mở file trực tiếp. Hãy chạy `npm start`, sau đó mở http://localhost:3000.");
            return;
        }

        const submitButton = lf.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        showMessage("Đang kiểm tra tài khoản...", false);

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: $("loginEmail").value.trim(),
                    password: $("loginPassword").value
                })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Đăng nhập không thành công.");

            user = result.user;
            update();
            lf.reset();
            if (
                user.role === "admin" &&
                typeof user.username === "string" &&
                user.username.toLowerCase().startsWith("admin")
            ) {
                window.location.assign("/pages/admin/index.html");
                return;
            }
            if (new URLSearchParams(window.location.search).get("login") === "required") {
                const next = new URLSearchParams(window.location.search).get("next");
                if (next === "profile" && user.role === "customer") {
                    window.location.assign("/pages/profile/index.html");
                    return;
                }
                if ((next === "admin" || !next) && user.role === "admin") {
                    window.location.assign("/pages/admin/index.html");
                    return;
                }
                showMessage("Tài khoản này không có quyền truy cập trang được yêu cầu.");
                return;
            }
            showMessage("");
            login.hidden = true;
        } catch (error) {
            showMessage(getServerError(error));
        } finally {
            submitButton.disabled = false;
        }
    });

    if (window.location.protocol !== "file:") {
        try {
            const response = await fetch("/api/auth/session");
            if (response.ok) {
                const result = await response.json();
                user = result.user;
            }
        } catch (error) {
            console.error("Could not check the current login session:", getServerError(error));
        }
    }
    update();
    if (new URLSearchParams(window.location.search).get("login") === "required") {
        login.hidden = false;
        showMessage("Vui lòng đăng nhập để tiếp tục.");
    }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializeAccount);
else initializeAccount();

/* =================================
   CUSTOMER FEEDBACK SLIDER
================================= */

document.addEventListener("DOMContentLoaded", function () {

    const slider = document.getElementById("feedbackSlider");
    const prevBtn = document.getElementById("feedbackPrev");
    const nextBtn = document.getElementById("feedbackNext");

    if (!slider || !prevBtn || !nextBtn) return;

    function getScrollAmount() {
        const card = slider.querySelector(".feedback-card");
        return card ? card.offsetWidth + 24 : 0;
    }

    function nextFeedback() {

        const maxScroll = slider.scrollWidth - slider.clientWidth;

        if (slider.scrollLeft >= maxScroll - 5) {
            slider.scrollTo({
                left: 0,
                behavior: "smooth"
            });
        } else {
            slider.scrollBy({
                left: getScrollAmount(),
                behavior: "smooth"
            });
        }
    }

    function prevFeedback() {

        if (slider.scrollLeft <= 5) {
            slider.scrollTo({
                left: slider.scrollWidth - slider.clientWidth,
                behavior: "smooth"
            });
        } else {
            slider.scrollBy({
                left: -getScrollAmount(),
                behavior: "smooth"
            });
        }
    }

    nextBtn.addEventListener("click", nextFeedback);
    prevBtn.addEventListener("click", prevFeedback);

    // Tự động chuyển feedback sau mỗi 4 giây

    let autoSlide;

    function startAutoSlide() {
        clearInterval(autoSlide);

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            autoSlide = setInterval(nextFeedback, 4000);
        }
    }

    function stopAutoSlide() {
        clearInterval(autoSlide);
    }

    slider.addEventListener("mouseenter", stopAutoSlide);
    slider.addEventListener("mouseleave", startAutoSlide);

    slider.addEventListener("touchstart", stopAutoSlide);
    slider.addEventListener("touchend", startAutoSlide);

    startAutoSlide();

});
document.addEventListener("DOMContentLoaded", function () {

    const feedbackBtn = document.getElementById("openFeedbackModal");
    const feedbackModal = document.getElementById("feedbackModal");

    if (feedbackBtn && feedbackModal) {

        feedbackBtn.addEventListener("click", function () {
            feedbackModal.hidden = false;
        });

    }

});
// Chức năng chọn sao đánh giá

document.addEventListener("DOMContentLoaded", function () {

    const stars = document.querySelectorAll(
        "#feedbackRating button"
    );

    const selectedRating = document.getElementById("selectedRating");
    const ratingText = document.getElementById("ratingText");

    if (!stars.length || !selectedRating || !ratingText) return;

    const ratingLabels = {
        1: "Rất không hài lòng",
        2: "Không hài lòng",
        3: "Bình thường",
        4: "Hài lòng",
        5: "Rất hài lòng"
    };

    function updateRating(rating) {

        selectedRating.value = rating;

        stars.forEach(function (star) {

            const isActive = Number(star.dataset.rating) <= rating;

            star.classList.toggle("active", isActive);
            star.setAttribute("aria-pressed", String(isActive));

        });

        ratingText.textContent = ratingLabels[rating];
    }

    stars.forEach(function (star) {

        star.addEventListener("click", function () {

            updateRating(Number(star.dataset.rating));

        });

    });

    updateRating(5);

});
// Tự động điền tên khách hàng đã đăng nhập

document.addEventListener("DOMContentLoaded", function () {

    const feedbackBtn = document.getElementById("openFeedbackModal");
    const feedbackName = document.getElementById("feedbackName");

    if (!feedbackBtn || !feedbackName) return;

    feedbackBtn.addEventListener("click", function () {

        const user = window.teaventoCurrentUser;

        if (user && user.name) {

            feedbackName.value = user.name;
            feedbackName.readOnly = true;

        } else {

            feedbackName.value = "";
            feedbackName.readOnly = false;

        }

    });

});
// Lưu và hiển thị đánh giá khách hàng

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("feedbackForm");
    const modal = document.getElementById("feedbackModal");
    const firstCard = document.querySelector(".feedback-card");

    if (!form || !modal || !firstCard) return;

    const container = firstCard.parentElement;
    const feedbackKey = "teaventoFeedbacks";

    let feedbacks = JSON.parse(
        localStorage.getItem(feedbackKey) || "[]"
    );

    function renderFeedbacks() {

        container.querySelectorAll(".customer-feedback")
            .forEach(card => card.remove());

        feedbacks.forEach(function (feedback) {

            const card = document.createElement("div");

            card.className = "feedback-card customer-feedback";

            const initials = feedback.name
                .trim()
                .split(/\s+/)
                .slice(-2)
                .map(word => word.charAt(0))
                .join("")
                .toUpperCase();

            card.innerHTML = `
                <div class="feedback-stars"></div>

                <p class="feedback-content"></p>

                <div class="feedback-user">
                    <div class="feedback-avatar"></div>

                    <div>
                        <h4></h4>
                        <span></span>
                    </div>
                </div>
            `;

            card.querySelector(".feedback-stars").textContent =
                "★".repeat(feedback.rating) +
                "☆".repeat(5 - feedback.rating);

            card.querySelector(".feedback-content").textContent =
                feedback.message;

            card.querySelector(".feedback-avatar").textContent =
                initials;

            card.querySelector("h4").textContent =
                feedback.name;

            card.querySelector(".feedback-user span").textContent =
                feedback.company || "Khách hàng TEAVENTO";

            container.prepend(card);

        });

    }

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = document
            .getElementById("feedbackName").value.trim();

        const company = document
            .getElementById("feedbackCompany").value.trim();

        const rating = Number(document
            .getElementById("selectedRating").value);

        const message = document
            .getElementById("feedbackMessage").value.trim();

        if (!name || !message) {
            alert("Vui lòng nhập đầy đủ thông tin!");
            return;
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            alert("Vui lòng chọn số sao hợp lệ!");
            return;
        }

        const newFeedback = {
            name: name,
            company: company,
            rating: rating,
            message: message,
            date: new Date().toISOString()
        };

        feedbacks.push(newFeedback);

        localStorage.setItem(
            feedbackKey,
            JSON.stringify(feedbacks)
        );

        renderFeedbacks();

        form.reset();

        document.querySelector(
            '#feedbackRating button[data-rating="5"]'
        )?.click();

        modal.hidden = true;

        alert("Cảm ơn bạn đã đánh giá dịch vụ TEAVENTO!");

    });

    renderFeedbacks();

});
// TET 2027 - FALLING FLOWERS

(function () {
    function createTetFlowers() {
        const hero = document.querySelector(".hero");

        if (!hero || hero.querySelector(".tet-flowers")) return;

        const container = document.createElement("div");

        container.className = "tet-flowers";
        container.setAttribute("aria-hidden", "true");

        hero.appendChild(container);

        for (let i = 0; i < 18; i++) {
            const flower = document.createElement("span");

            flower.className = "tet-flower";
            flower.textContent = "✿";

            flower.style.left = Math.random() * 100 + "%";

            flower.style.fontSize =
                12 + Math.random() * 14 + "px";

            flower.style.animationDuration =
                7 + Math.random() * 8 + "s";

            flower.style.animationDelay =
                -Math.random() * 15 + "s";

            container.appendChild(flower);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            createTetFlowers
        );
    } else {
        createTetFlowers();
    }
})();
/* ==============================
   TET 2027 - CATEGORY FILTER
================================ */

document.querySelectorAll(".category-tab").forEach(tab => {

    tab.addEventListener("click", function () {

        document.querySelectorAll(".category-tab").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        categoryFilter.value = this.dataset.category;

        filterServices();

    });

});