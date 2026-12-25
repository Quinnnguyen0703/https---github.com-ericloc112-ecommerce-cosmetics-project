function formatVND(amount) {
  return Number(amount).toLocaleString("vi-VN") + "đ";
}

function getSafeImageUrl(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) return null;

  try {
    const url = new URL(imageUrl.trim(), window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function setServiceImage(image, placeholder, imageUrl, alt) {
  const safeUrl = getSafeImageUrl(imageUrl);
  image.hidden = !safeUrl;
  image.style.display = safeUrl ? "block" : "none";
  placeholder.hidden = Boolean(safeUrl);
  placeholder.style.display = safeUrl ? "none" : "flex";
  image.alt = alt;

  if (safeUrl) image.src = safeUrl;
}

function renderServiceDetail(service) {
  document.getElementById("detail-category").textContent = service.category_name;
  document.getElementById("detail-title").textContent = service.name;
  document.getElementById("detail-desc").textContent = service.description || "Chưa có mô tả cho dịch vụ này.";
  document.getElementById("detail-unit-price").textContent = `${formatVND(service.price_per_guest)} / khách`;
  document.getElementById("detail-min-guests").textContent = service.min_guests !== null && service.min_guests !== undefined
    ? `Số khách tối thiểu: ${Number(service.min_guests).toLocaleString("vi-VN")}`
    : "Số khách tối thiểu chưa được cập nhật";

  const mainImage = document.getElementById("main-gallery-img");
  const imagePlaceholder = document.getElementById("main-gallery-placeholder");
  setServiceImage(mainImage, imagePlaceholder, service.image_url, service.name);

  const featuredLabel = document.getElementById("detail-featured");
  featuredLabel.hidden = !service.is_featured;

  const bookButton = document.getElementById("btn-book-now");
  bookButton.addEventListener("click", () => {
    localStorage.setItem("teavento_selected_package", JSON.stringify({
      serviceId: service.id,
      serviceName: service.name,
      unitPrice: Number(service.price_per_guest),
      minGuests: service.min_guests
    }));
    window.location.href = new URL("pages/booking/index.html", document.baseURI).href;
  });
}

function renderRelatedServices(services, currentServiceId) {
  const relatedSection = document.getElementById("related-services-section");
  const grid = document.getElementById("related-services-grid");
  const relatedServices = services.filter((service) => String(service.id) !== String(currentServiceId)).slice(0, 3);

  grid.replaceChildren();
  relatedSection.hidden = relatedServices.length === 0;

  relatedServices.forEach((service) => {
    const card = document.createElement("article");
    card.className = "service-card";
    card.style.cssText = "padding:16px;border:1px solid #eee;border-radius:12px;background:#fff;";

    const imageBox = document.createElement("div");
    imageBox.className = "service-image";
    imageBox.style.cssText = "height:180px;overflow:hidden;border-radius:8px;margin-bottom:12px;background:#fdf8f6;";
    const image = document.createElement("img");
    image.style.cssText = "width:100%;height:100%;object-fit:cover;";
    const imagePlaceholder = document.createElement("div");
    imagePlaceholder.style.cssText = "height:100%;display:flex;align-items:center;justify-content:center;color:#6b7280;";
    imagePlaceholder.textContent = "Chưa có hình ảnh";
    imageBox.append(image, imagePlaceholder);

    const category = document.createElement("span");
    category.style.cssText = "font-size:12px;color:#8b1e24;font-weight:600;";
    category.textContent = service.category_name;

    const name = document.createElement("h3");
    name.style.cssText = "margin:6px 0;font-size:18px;";
    name.textContent = service.name;

    const price = document.createElement("p");
    price.style.cssText = "font-weight:700;color:#b45309;margin-bottom:12px;";
    price.textContent = `Từ ${formatVND(service.price_per_guest)} / khách`;

    const link = document.createElement("a");
    link.className = "btn btn-outline";
    link.style.cssText = "width:100%;text-align:center;";
    link.href = `/pages/service-detail/index.html?id=${encodeURIComponent(service.id)}`;
    link.textContent = "Xem chi tiết";

    setServiceImage(image, imagePlaceholder, service.image_url, service.name);
    card.append(imageBox, category, name, price, link);
    grid.append(card);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const status = document.getElementById("service-detail-status");
  const content = document.getElementById("service-detail-content");
  if (!status || !content) return;

  try {
    const response = await fetch("/api/services");
    if (!response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("API dịch vụ chưa được tải. Hãy khởi động lại server bằng `npm start`.");
    }
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Không thể tải dịch vụ.");
    if (!Array.isArray(result.services) || result.services.length === 0) {
      status.textContent = "Chưa có dịch vụ nào trong hệ thống.";
      return;
    }

    const requestedId = new URLSearchParams(window.location.search).get("id");
    const services = result.services;
    const currentService = requestedId
      ? services.find((service) => String(service.id) === requestedId)
      : services[0];

    if (!currentService) {
      status.textContent = "Không tìm thấy dịch vụ bạn đã chọn.";
      return;
    }

    renderServiceDetail(currentService);
    renderRelatedServices(services, currentService.id);
    content.hidden = false;
    status.hidden = true;
  } catch (error) {
    status.textContent = error instanceof TypeError
      ? "Không thể kết nối máy chủ. Hãy chạy `npm start` rồi mở http://localhost:3000."
      : error.message;
  }
});
