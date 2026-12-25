
/**
 * TEAVENTO - Shopping Cart Module
 * File: js/cart.js
 * Version: 3.0
 * Developer: Thảo
 */

const CART_STORAGE_KEY = 'teavento_cart';
const DEFAULT_MIN_PAX = 15;

// ======================================
// 1. LẤY DỮ LIỆU GIỎ HÀNG
// ======================================

function getCart() {
    try {
        const data = localStorage.getItem(CART_STORAGE_KEY);

        if (!data) return [];

        const cart = JSON.parse(data);

        return Array.isArray(cart) ? cart : [];

    } catch (error) {
        console.error('Lỗi đọc giỏ hàng:', error);
        return [];
    }
}

// ======================================
// 2. LƯU DỮ LIỆU GIỎ HÀNG
// ======================================

function saveCart(cart) {
    if (!Array.isArray(cart)) return false;

    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

        dispatchCartEvent();
        return true;

    } catch (error) {
        console.error('Lỗi lưu giỏ hàng:', error);
        alert('Không thể lưu giỏ hàng. Vui lòng thử lại.');
        return false;
    }
}

// ======================================
// 3. PHÁT SỰ KIỆN CẬP NHẬT
// ======================================

function dispatchCartEvent() {
    window.dispatchEvent(
        new CustomEvent('cartUpdated', {
            detail: getCart()
        })
    );
}


// ======================================
// 4. THÊM GÓI TIỆC VÀO GIỎ
// [DEV: Thảo]
// ======================================

function addToCart(packageData) {
    if (
        !packageData ||
        packageData.id === undefined ||
        packageData.id === null ||
        !packageData.name
    ) {
        alert('Thông tin gói tiệc không hợp lệ.');
        return false;
    }

    const price = Number(packageData.pricePerPax);

    if (!Number.isFinite(price) || price < 0) {
        alert('Giá gói tiệc không hợp lệ.');
        return false;
    }

    const cart = getCart();

    const minPax = Math.max(
        1,
        Math.floor(Number(packageData.minPax) || DEFAULT_MIN_PAX)
    );

    const requestedPax = Number(packageData.pax);

    const initialPax = Math.max(
        minPax,
        Number.isFinite(requestedPax) && requestedPax > 0
            ? Math.floor(requestedPax)
            : minPax
    );

    const existingItem = cart.find(
        item => String(item.id) === String(packageData.id)
    );

    if (existingItem) {
        existingItem.pax = Number(existingItem.pax) + initialPax;

        // Giữ nguyên trạng thái chọn thanh toán hiện tại.
        if (typeof existingItem.selected !== 'boolean') {
            existingItem.selected = true;
        }

    } else {
        cart.push({
            id: packageData.id,
            name: packageData.name,
            pricePerPax: price,
            pax: initialPax,
            minPax: minPax,
            category: packageData.category || 'Tea Break',
            image: packageData.image || '',
            selected: true
        });
    }

    if (!saveCart(cart)) return false;

    showCartToast(`Đã thêm "${packageData.name}" vào giỏ hàng!`);

    return true;
}

// ======================================
// 5. CẬP NHẬT SỐ LƯỢNG KHÁCH
// ======================================

function updateCartItemPax(id, newPax) {
    const cart = getCart();

    const item = cart.find(
        i => String(i.id) === String(id)
    );

    if (!item) return false;

    const pax = Number(newPax);

    if (!Number.isFinite(pax) || pax <= 0) {
        alert('Số lượng khách không hợp lệ.');
        return false;
    }

    const minPax = Number(item.minPax) || DEFAULT_MIN_PAX;

    if (pax < minPax) {
        alert(`Gói tiệc yêu cầu tối thiểu ${minPax} khách.`);
        item.pax = minPax;
    } else {
        item.pax = Math.floor(pax);
    }

    return saveCart(cart);
}

// ======================================
// 6. TĂNG SỐ LƯỢNG KHÁCH
// ======================================

function increaseCartItemPax(id, amount = 1) {
    const item = getCart().find(
        i => String(i.id) === String(id)
    );

    if (!item) return false;

    return updateCartItemPax(
        id,
        Number(item.pax) + Math.max(1, Math.floor(Number(amount) || 1))
    );
}

// ======================================
// 7. GIẢM SỐ LƯỢNG KHÁCH
// ======================================

function decreaseCartItemPax(id, amount = 1) {
    const item = getCart().find(
        i => String(i.id) === String(id)
    );

    if (!item) return false;

    const minPax = Number(item.minPax) || DEFAULT_MIN_PAX;

    return updateCartItemPax(
        id,
        Math.max(
            minPax,
            Number(item.pax) - Math.max(1, Math.floor(Number(amount) || 1))
        )
    );
}

 /* ======================================
 * [DEV: Thảo] 8A. CHỌN / BỎ CHỌN GÓI THANH TOÁN
 * ======================================
 */

function toggleCartItemSelection(id, selected) {
    const cart = getCart();

    const item = cart.find(
        item => String(item.id) === String(id)
    );

    if (!item) return false;

    item.selected = Boolean(selected);

    return saveCart(cart);
}

// ======================================
// [DEV: Thảo] 8B. CHỌN / BỎ CHỌN TẤT CẢ
// ======================================

function selectAllCartItems(selected) {
    const cart = getCart();

    cart.forEach(item => {
        item.selected = Boolean(selected);
    });

    return saveCart(cart);
}

// ======================================
// 9. XÓA TOÀN BỘ GIỎ HÀNG
// ======================================

function clearCart() {
    try {
        localStorage.removeItem(CART_STORAGE_KEY);
        dispatchCartEvent();
        return true;

    } catch (error) {
        console.error('Lỗi xóa giỏ hàng:', error);
        return false;
    }
}

// ======================================
// 10. TÍNH TỔNG SỐ KHÁCH
// ======================================

function calculateCartTotalPax() {
    return getCart().reduce(
        (total, item) => total + Number(item.pax || 0),
        0
    );
}

// ======================================
// [DEV: Thảo] 11A. TÍNH TỔNG TIỀN CÁC GÓI ĐƯỢC CHỌN
// ======================================

function calculateSelectedCartSubtotal() {
    return getCart()
        .filter(item => item.selected !== false)
        .reduce((total, item) => {
            return total +
                Number(item.pricePerPax) * Number(item.pax);
        }, 0);
}

// ======================================
// 12. ĐẾM SỐ GÓI TIỆC
// ======================================

function getCartItemCount() {
    return getCart().length;
}

// ======================================
// 13. ĐỊNH DẠNG GIÁ TIỀN
// ======================================

function formatCartPrice(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(Number(amount) || 0);
}

// ======================================
// 14. CHỐNG CHÈN HTML KHÔNG AN TOÀN
// ======================================

function escapeCartHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}


/**
 * ======================================
 * 15. HIỂN THỊ BADGE VÀ DRAWER
 * [DEV: Thảo]
 * ======================================
 */

function renderCartUI() {
    const cart = getCart();

    const cartBadge = document.getElementById('cartCount');
    const cartContainer = document.getElementById('cartItems');
    const cartSubtotalEl = document.getElementById('cartSubtotal');
    const cartEmptyState = document.getElementById('cartEmpty');

    // Cập nhật badge số gói tiệc
    if (cartBadge) {
        cartBadge.textContent = getCartItemCount();
        cartBadge.style.display = cart.length > 0 ? 'flex' : 'none';
    }

    // Giỏ hàng trống
    if (cart.length === 0) {
        if (cartContainer) cartContainer.innerHTML = '';

        if (cartSubtotalEl) {
            cartSubtotalEl.textContent = formatCartPrice(0);
        }

        if (cartEmptyState) {
            cartEmptyState.style.display = 'block';
        }

        return;
    }

    if (!cartContainer) return;

    if (cartEmptyState) {
        cartEmptyState.style.display = 'none';
    }

    const allSelected = cart.every(
        item => item.selected !== false
    );

    // Thanh chọn tất cả
    const selectAllHTML = `
        <div class="cart-select-all">
            <label>
                <input
                    type="checkbox"
                    data-cart-action="select-all"
                    ${allSelected ? 'checked' : ''}
                >
                <span>Chọn tất cả (${cart.length} gói)</span>
            </label>
        </div>
    `;

    // Danh sách gói tiệc
    const itemsHTML = cart.map(item => {
        const id = escapeCartHTML(item.id);
        const name = escapeCartHTML(item.name);
        const category = escapeCartHTML(item.category || '');
        const pax = Number(item.pax) || 0;
        const minPax = Number(item.minPax) || DEFAULT_MIN_PAX;
        const price = Number(item.pricePerPax) || 0;
        const itemTotal = pax * price;
        const isSelected = item.selected !== false;

        return `
            <div class="cart-item" data-cart-id="${id}">

                <div class="cart-item-info">

                    <label class="cart-item-selection">
                        <input
                            type="checkbox"
                            data-cart-action="toggle-selection"
                            data-cart-id="${id}"
                            ${isSelected ? 'checked' : ''}
                        >
                        <span>Chọn thanh toán</span>
                    </label>

                    <h4>${name}</h4>
                    <p class="cart-item-category">${category}</p>
                    <p>${formatCartPrice(price)} / khách</p>
                    <p>Tối thiểu: ${minPax} khách</p>

                </div>

                <div class="cart-item-controls">

                    <div class="cart-quantity">
                        <button type="button"
                            data-cart-action="decrease"
                            data-cart-id="${id}"
                            aria-label="Giảm số khách">
                            −
                        </button>

                        <span>${pax} khách</span>

                        <button type="button"
                            data-cart-action="increase"
                            data-cart-id="${id}"
                            aria-label="Tăng số khách">
                            +
                        </button>
                    </div>

                    <strong class="cart-item-total">
                        ${formatCartPrice(itemTotal)}
                    </strong>

                    <button type="button"
                        class="cart-remove-btn"
                        data-cart-action="remove"
                        data-cart-id="${id}">
                        <i class="fa-solid fa-trash"></i>
                        Xóa
                    </button>

                </div>
            </div>
        `;
    }).join('');

    cartContainer.innerHTML = selectAllHTML + itemsHTML;

    // Tổng tiền chỉ tính các gói được chọn
    if (cartSubtotalEl) {
        cartSubtotalEl.textContent = formatCartPrice(
            calculateSelectedCartSubtotal()
        );
    }
}


// ======================================
// 16. MỞ DRAWER GIỎ HÀNG
// ======================================

function openCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');

    if (!drawer || !overlay) return;

    renderCartUI();

    drawer.classList.add('is-open');
    overlay.classList.add('is-open');

    document.body.classList.add('cart-open');
}

// ======================================
// 17. ĐÓNG DRAWER GIỎ HÀNG
// ======================================

function closeCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');

    if (drawer) drawer.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');

    document.body.classList.remove('cart-open');
}

// ======================================

// ======================================
// 18. THÔNG BÁO THÊM VÀO GIỎ
// [DEV: Thảo]
// ======================================

function showCartToast(message) {
    let toastDialog = document.getElementById('teavento-toast-dialog');

    if (!toastDialog) {
        toastDialog = document.createElement('dialog');
        toastDialog.id = 'teavento-toast-dialog';

        Object.assign(toastDialog.style, {
            position: 'fixed',
            top: '24px',
            left: '50%',
            transform: 'none',
            margin: '0',
            padding: '16px 26px',
            border: 'none',
            borderRadius: '12px',
            backgroundColor: '#065f46',
            color: '#ffffff',
            boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
            fontSize: '15px',
            fontWeight: '600',
            fontFamily: 'Arial, sans-serif',
            maxWidth: 'calc(100vw - 32px)',
            textAlign: 'center',
            zIndex: '2147483647'
        });

        document.body.appendChild(toastDialog);
    }

    if (toastDialog.open) {
        toastDialog.close();
    }

    toastDialog.textContent = '✓ ' + message;

    toastDialog.showModal();

    setTimeout(() => {
        if (toastDialog.open) {
            toastDialog.close();
        }
    }, 2500);
}


// ======================================
// 19. GẮN SỰ KIỆN CHO DRAWER
// [DEV: Thảo]
// ======================================

function initializeCartEvents() {
    const cartButton = document.getElementById('cartBtn');
    const closeButton = document.getElementById('closeCartBtn');
    const overlay = document.getElementById('cartOverlay');
    const cartContainer = document.getElementById('cartItems');

    // Mở giỏ hàng
    if (cartButton) {
        cartButton.addEventListener('click', function(event) {
            event.preventDefault();
            openCartDrawer();
        });
    }

    // Đóng bằng nút X
    if (closeButton) {
        closeButton.addEventListener('click', closeCartDrawer);
    }

    // Đóng khi bấm nền tối
    if (overlay) {
        overlay.addEventListener('click', closeCartDrawer);
    }

    // Đóng bằng phím ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeCartDrawer();
        }
    });

    // [DEV: Thảo] Xử lý chọn/bỏ chọn gói thanh toán
    if (cartContainer) {
        cartContainer.addEventListener('change', function(event) {
            const checkbox = event.target;

            if (checkbox.type !== 'checkbox') return;

            const action = checkbox.dataset.cartAction;

            // Chọn hoặc bỏ chọn tất cả
            if (action === 'select-all') {
                selectAllCartItems(checkbox.checked);
                renderCartUI();
                return;
            }

            // Chọn hoặc bỏ chọn từng gói
            if (action === 'toggle-selection') {
                const id = checkbox.dataset.cartId;

                toggleCartItemSelection(id, checkbox.checked);
                renderCartUI();
            }
        });

        // Xử lý nút tăng, giảm và xóa
        cartContainer.addEventListener('click', function(event) {
            const button = event.target.closest('button[data-cart-action]');

            if (!button) return;

            const id = button.dataset.cartId;
            const action = button.dataset.cartAction;

            if (action === 'increase') {
                increaseCartItemPax(id);
            }

            if (action === 'decrease') {
                decreaseCartItemPax(id);
            }

            if (action === 'remove') {
                removeFromCart(id);
            }
        });
    }
}


// ======================================
// 20. ĐỒNG BỘ GIỎ HÀNG
// ======================================

// Cập nhật giao diện khi có thay đổi
window.addEventListener('cartUpdated', renderCartUI);

// Đồng bộ giữa các tab cùng trình duyệt
window.addEventListener('storage', function(event) {
    if (event.key === CART_STORAGE_KEY) {
        dispatchCartEvent();
    }
});

// Khởi tạo khi trang tải xong
document.addEventListener('DOMContentLoaded', function() {
    initializeCartEvents();
    renderCartUI();
});
