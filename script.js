// =========================================
// CUP CULTURE JAVASCRIPT
// =========================================

// =========================================
// TOAST MESSAGE
// =========================================
function showToast(message) {
    let toast = document.querySelector(".toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add("show"));

    clearTimeout(toast._hideTimeout);
    toast._hideTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}

// =========================================
// MOBILE NAV TOGGLE
// =========================================
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// =========================================
// FOOTER YEAR
// =========================================
const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

// =========================================
// SHOPPING CART — ONE system, persisted in localStorage,
// shared by every page (menu, index, order).
// =========================================
const CART_KEY = "brewhaven_cart";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateFloatingCartBadge();
    renderCart();
    renderProductQuantities();
}

function addToCart(name, price) {
    const cart = getCart();
    const existing = cart.find((item) => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    saveCart(cart);
}

// Elements that only exist on order.html (cart summary panel)
const cartItemsEl = document.getElementById("cart-items");
const cartCountLabelEl = document.getElementById("cart-count");       // "YOUR CART (x ITEMS)"
const cartSubtotalEl = document.getElementById("cart-subtotal-amount");
const cartTaxEl = document.getElementById("cart-tax-amount");
const cartTotalEl = document.getElementById("cart-total-amount");
const cartInputEl = document.getElementById("cart-summary-input");

// Elements that exist on every page (floating cart button)
const floatingCart = document.getElementById("floatingCart");
const floatingCartCountEl = document.getElementById("cartCount");     // badge on the floating button

const TAX_RATE = 0.05; // 5%

function calcTotals(cart) {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = Math.round(subtotal * TAX_RATE);
    return { subtotal, tax, total: subtotal + tax };
}

function updateFloatingCartBadge() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);

    if (floatingCartCountEl) floatingCartCountEl.textContent = count;
    if (floatingCart) floatingCart.classList.add("show");
}

function renderCart() {
    if (!cartItemsEl) return; // only runs on order.html

    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountLabelEl) cartCountLabelEl.textContent = count;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `<div class="empty-cart-state"><div class="empty-cup">☕</div><h3>Nothing brewing here yet!</h3><p>Your next favourite is just a sip away.</p><a class="button" href="menu.html">Explore our menu</a></div>`;
    } else {
        cartItemsEl.innerHTML = cart
            .map(
                (item, index) => `
            <div class="cart-item-row">
                <span class="cart-item-name">${item.name}</span>
                <div class="cart-qty-control">
                    <button type="button" class="cart-qty-btn" data-action="decrease" data-index="${index}">−</button>
                    <span>${item.qty}</span>
                    <button type="button" class="cart-qty-btn" data-action="increase" data-index="${index}">+</button>
                </div>
                <span class="cart-item-price">₹${item.price * item.qty}</span>
                <button type="button" class="cart-remove-btn" data-action="remove" data-index="${index}">✕</button>
            </div>
        `
            )
            .join("");
    }

    const checkoutDetails = document.getElementById("checkoutDetails");
    if (checkoutDetails) checkoutDetails.hidden = cart.length === 0;
    const { subtotal, tax, total } = calcTotals(cart);
    if (cartSubtotalEl) cartSubtotalEl.textContent = "₹" + subtotal;
    if (cartTaxEl) cartTaxEl.textContent = "₹" + tax;
    if (cartTotalEl) cartTotalEl.textContent = "₹" + total;

    if (cartInputEl) {
        cartInputEl.value =
            cart.map((item) => `${item.name} x${item.qty} = ₹${item.price * item.qty}`).join(", ") +
            ` | Subtotal: ₹${subtotal} | Tax: ₹${tax} | Total: ₹${total}`;
    }
}

// Product quantity controls shared across Home and Menu pages.
function renderProductQuantities() {
    const cart = getCart();
    document.querySelectorAll(".add-cart-btn, .add-to-cart").forEach((btn) => {
        const name = btn.dataset.name;
        const item = cart.find((entry) => entry.name === name);
        let control = btn.nextElementSibling;
        if (!control || !control.classList.contains("product-quantity")) {
            control = document.createElement("div");
            control.className = "product-quantity";
            btn.insertAdjacentElement("afterend", control);
        }
        btn.hidden = Boolean(item);
        control.hidden = !item;
        if (item) {
            control.innerHTML = `<button type="button" data-step="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-step="1" aria-label="Increase quantity">+</button>`;
        }
    });
}

document.addEventListener("click", (event) => {
    const btn = event.target.closest(".add-cart-btn, .add-to-cart");
    if (btn) {
        event.preventDefault();
        addToCart(btn.dataset.name, Number(btn.dataset.price));
        return;
    }
    const stepButton = event.target.closest(".product-quantity button[data-step]");
    if (stepButton) {
        const productButton = stepButton.parentElement.previousElementSibling;
        const cart = getCart();
        const item = cart.find((entry) => entry.name === productButton.dataset.name);
        if (!item) return;
        item.qty += Number(stepButton.dataset.step);
        if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
        saveCart(cart);
    }
});

// Quantity +/- and remove, inside the cart panel (order.html)
if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (event) => {
        const action = event.target.dataset.action;
        if (!action) return;

        const index = Number(event.target.dataset.index);
        const cart = getCart();

        if (action === "increase") cart[index].qty += 1;
        if (action === "decrease") {
            cart[index].qty -= 1;
            if (cart[index].qty <= 0) cart.splice(index, 1);
        }
        if (action === "remove") cart.splice(index, 1);

        saveCart(cart);
    });
}

// Initial render on every page load
updateFloatingCartBadge();
renderCart();
renderProductQuantities();

// =========================================
// CHECKOUT: order type + payment method + bill (order.html only)
// =========================================
const placeOrderBtn = document.getElementById("placeOrderBtn");
const billSection = document.getElementById("billSection");
const billContent = document.getElementById("billContent");
const newOrderBtn = document.getElementById("newOrderBtn");

function generateBill() {
    const cart = getCart();

    if (cart.length === 0) {
        showToast("Your cart is empty. Add something first.");
        return false;
    }

    const orderType = document.querySelector('input[name="orderType"]:checked');
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');

    if (!orderType) {
        showToast("Please select Dine In or Takeaway.");
        return false;
    }
    if (!paymentMethod) {
        showToast("Please select a payment method.");
        return false;
    }

    const { subtotal, tax, total } = calcTotals(cart);
    const orderId = "BH" + Date.now().toString().slice(-6);
    const dateStr = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

    const itemsHTML = cart
        .map(
            (item) => `<div class="bill-row"><span>${item.name} x${item.qty}</span><span>₹${item.price * item.qty}</span></div>`
        )
        .join("");

    if (billContent) {
        billContent.innerHTML = `
            <h3>Cup Culture</h3>
            <div class="bill-meta">
                Order ID: ${orderId}<br>
                Date: ${dateStr}<br>
                Type: ${orderType.value}<br>
                Payment: ${paymentMethod.value}
            </div>
            <hr>
            ${itemsHTML}
            <hr>
            <div class="bill-row"><span>Subtotal</span><span>₹${subtotal}</span></div>
            <div class="bill-row"><span>Tax (5%)</span><span>₹${tax}</span></div>
            <div class="bill-row"><strong>Total</strong><strong>₹${total}</strong></div>
            <hr>
            <p style="text-align:center;">Thanks for choosing Cup Culture! Keep this bill for your reference.</p>
        `;
    }

    if (billSection) {
        billSection.style.display = "block";
        billSection.scrollIntoView({ behavior: "smooth" });
    }

    // Clear the cart once the bill is generated
    localStorage.removeItem(CART_KEY);
    updateFloatingCartBadge();
    renderCart();

    return true;
}

if (placeOrderBtn) {
    placeOrderBtn.addEventListener("click", (e) => {
        // If the button is also a form submit button, this runs before the
        // form's own submit handler below, which will stop early if invalid.
        generateBill();
    });
}

if (newOrderBtn) {
    newOrderBtn.addEventListener("click", () => {
        if (billSection) billSection.style.display = "none";
        const checkoutCard = document.getElementById("checkoutCard");
        if (checkoutCard) checkoutCard.style.display = "block";
        renderCart();
    });
}

// =========================================
// CONTACT / ORDER FORMS
// =========================================
const forms = document.querySelectorAll("form");

forms.forEach((form) => {
    const submitBtn = form.querySelector("button[type='submit']");
    const originalText = submitBtn ? submitBtn.textContent : "";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (form.id === "order-form") {
            const cart = getCart();
            if (cart.length === 0) {
                showToast("Please add at least one item to your cart first.");
                return;
            }
            const orderType = document.querySelector('input[name="orderType"]:checked');
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
            if (!orderType) {
                showToast("Please select Dine In or Takeaway.");
                return;
            }
            if (!paymentMethod) {
                showToast("Please select a payment method.");
                return;
            }
        }

        const hasRealAction = form.action && !form.action.includes("YOUR_FORM_ID");

        if (!hasRealAction) {
            showToast(form.id === "order-form" ? "Bill generated! Online order sending is not configured yet." : "Message prepared. Configure the form service to send it.");
            if (form.id === "order-form") generateBill();
            form.reset();
            return;
        }

        const data = new FormData(form);

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
        }

        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: data,
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                showToast(form.dataset.successMessage || "Thank you! Your request has been received.");
                if (form.id === "order-form") generateBill();
                form.reset();
            } else {
                showToast("Something went wrong. Please try again.");
            }
        } catch (error) {
            showToast("Network error. Please check your connection.");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
});

// =========================================
// MENU FILTERS (menu.html only)
// =========================================
const filterButtons = document.querySelectorAll(".filter-btn");
const filterCards = document.querySelectorAll("[data-category]");

if (filterButtons.length && filterCards.length) {
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.dataset.filter;

            filterCards.forEach((card) => {
                const show = filter === "all" || card.dataset.category === filter;
                card.style.display = show ? "" : "none";
            });
        });
    });
}

// =========================================
// SCROLL REVEAL ANIMATION
// =========================================
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll(".reveal");

if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add("visible"));
} else {
    revealElements.forEach((element, index) => {
        element.style.transitionDelay = (index % 3) * 0.05 + "s";
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                entry.target.classList.toggle("visible", entry.isIntersecting);
            });
        },
        { threshold: 0.1, rootMargin: "0px 0px -15px 0px" }
    );

    revealElements.forEach((el) => observer.observe(el));
}

// =========================================
// HERO BLOB PARALLAX
// =========================================
const hero = document.querySelector(".hero");
const blob1 = document.querySelector(".blob-1");
const blob2 = document.querySelector(".blob-2");

if (hero && blob1 && blob2) {
    let rafId = null;
    let mouseX = 0;
    let mouseY = 0;

    hero.addEventListener("mousemove", (e) => {
        const rect = hero.getBoundingClientRect();
        mouseX = e.clientX - rect.left - rect.width / 2;
        mouseY = e.clientY - rect.top - rect.height / 2;

        if (rafId) return; // throttle to one update per frame
        rafId = requestAnimationFrame(() => {
            blob1.style.setProperty("--mx", `${mouseX * 0.35}px`);
            blob1.style.setProperty("--my", `${mouseY * 0.15}px`);
            blob2.style.setProperty("--mx", `${mouseX * -0.25}px`);
            blob2.style.setProperty("--my", `${mouseY * -0.1}px`);
            rafId = null;
        });
    });

    hero.addEventListener("mouseleave", () => {
        blob1.style.setProperty("--mx", "0px");
        blob1.style.setProperty("--my", "0px");
        blob2.style.setProperty("--mx", "0px");
        blob2.style.setProperty("--my", "0px");
    });
}
