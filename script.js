/* ============================================================
   CARA ECOMMERCE — script.js
   Adds animations/effects + working cart, without touching
   index.html or style.css. All extra CSS is injected at runtime.
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     0. INJECT EXTRA CSS (animations, cart drawer, toast, etc.)
     ---------------------------------------------------------- */
  const style = document.createElement("style");
  style.textContent = `
    /* smooth base transitions */
    #header { transition: box-shadow 0.3s ease, padding 0.3s ease; }
    #header.scrolled { box-shadow: 0 8px 20px rgba(0,0,0,0.12); padding: 12px 80px; }

    .pro { transition: transform 0.35s ease, box-shadow 0.35s ease; }
    .pro:hover { transform: translateY(-8px) scale(1.02); }
    .pro img { transition: transform 0.5s ease; }
    .pro:hover img { transform: scale(1.05); }

    .pro .cart { transition: transform 0.25s ease, background-color 0.25s ease; }
    .pro .cart:hover { transform: scale(1.15) rotate(8deg); background-color: #088178; color: #fff; }
    .pro .cart.bounce { animation: cartBounce 0.5s ease; }
    @keyframes cartBounce {
      0% { transform: scale(1); }
      30% { transform: scale(1.5) rotate(-10deg); }
      60% { transform: scale(0.9) rotate(5deg); }
      100% { transform: scale(1) rotate(0); }
    }

    #feature .box, #banner-box, .banner-box { transition: transform 0.3s ease, box-shadow 0.3s ease; }
    #feature .box:hover { transform: translateY(-6px); }

    /* reveal-on-scroll */
    .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
    .reveal.in-view { opacity: 1; transform: translateY(0); }

    /* hero entrance */
    #hero-section h4, #hero-section h2, #hero-section h1, #hero-section p, #hero-section button {
      opacity: 0; transform: translateY(20px);
      animation: heroIn 0.8s ease forwards;
    }
    #hero-section h4 { animation-delay: 0.1s; }
    #hero-section h2 { animation-delay: 0.25s; }
    #hero-section h1 { animation-delay: 0.4s; }
    #hero-section p { animation-delay: 0.55s; }
    #hero-section button { animation-delay: 0.7s; }
    @keyframes heroIn { to { opacity: 1; transform: translateY(0); } }

    /* buttons: ripple */
    button, .pro .cart, #navbar li a {
      position: relative;
      overflow: hidden;
    }
    .ripple-span {
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.6);
      transform: scale(0);
      animation: rippleAnim 0.6s linear;
      pointer-events: none;
    }
    @keyframes rippleAnim { to { transform: scale(3); opacity: 0; } }

    button.normal:hover, button.white:hover { transform: translateY(-2px); box-shadow: 0 6px 14px rgba(0,0,0,0.15); }

    /* cart badge on header bag icon */
    #header .cart-badge {
      position: absolute;
      top: -8px;
      right: -10px;
      background: #ef3636;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      min-width: 17px;
      height: 17px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 3px;
      transform: scale(0);
      transition: transform 0.25s ease;
    }
    #header .cart-badge.show { transform: scale(1); }
    #navbar li a[href="cart.html"] { position: relative; }

    /* toast notifications */
    #toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10001;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .toast {
      background: #088178;
      color: #fff;
      padding: 14px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      box-shadow: 0 8px 20px rgba(0,0,0,0.15);
      opacity: 0;
      transform: translateX(40px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .toast.error { background: #ef3636; }
    .toast.show { opacity: 1; transform: translateX(0); }

    /* cart drawer */
    #cart-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.4);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
      z-index: 10000;
    }
    #cart-overlay.open { opacity: 1; pointer-events: auto; }

    #cart-drawer {
      position: fixed;
      top: 0;
      right: 0;
      width: 380px;
      max-width: 90vw;
      height: 100%;
      background: #fff;
      box-shadow: -10px 0 30px rgba(0,0,0,0.15);
      transform: translateX(100%);
      transition: transform 0.35s ease;
      z-index: 10001;
      display: flex;
      flex-direction: column;
    }
    #cart-drawer.open { transform: translateX(0); }

    #cart-drawer-header {
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #eee;
    }
    #cart-drawer-header h3 { font-size: 18px; color: #222; }
    #cart-drawer-close {
      background: none; border: none; font-size: 22px; cursor: pointer; color: #465b52;
    }
    #cart-items {
      flex: 1;
      overflow-y: auto;
      padding: 10px 20px;
    }
    .cart-item {
      display: flex;
      gap: 12px;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f1f1f1;
      animation: fadeInUp 0.3s ease;
    }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px);} to { opacity: 1; transform: translateY(0);} }
    .cart-item img { width: 56px; height: 56px; object-fit: cover; border-radius: 8px; }
    .cart-item-info { flex: 1; }
    .cart-item-info h5 { font-size: 13px; color: #1a1a1a; margin-bottom: 4px; }
    .cart-item-info span { font-size: 12px; color: #088178; font-weight: 700; }
    .cart-item-qty {
      display: flex; align-items: center; gap: 6px; margin-top: 6px;
    }
    .cart-item-qty button {
      width: 22px; height: 22px; border-radius: 4px; border: 1px solid #cce7d0;
      background: #fff; cursor: pointer; font-size: 13px; line-height: 1;
    }
    .cart-item-remove {
      background: none; border: none; color: #ef3636; cursor: pointer; font-size: 16px;
    }
    #cart-empty { text-align: center; padding: 40px 10px; color: #465b52; font-size: 14px; }
    #cart-drawer-footer {
      padding: 18px 20px;
      border-top: 1px solid #eee;
    }
    #cart-total-row {
      display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 12px; color: #1a1a1a;
    }
    #cart-checkout-btn {
      width: 100%; padding: 13px; background: #088178; color: #fff; border: none;
      border-radius: 4px; cursor: pointer; font-weight: 700; font-size: 14px; transition: background 0.2s ease;
    }
    #cart-checkout-btn:hover { background: #066b63; }

    /* back to top */
    #back-to-top {
      position: fixed;
      bottom: 25px;
      right: 25px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #088178;
      color: #fff;
      border: none;
      cursor: pointer;
      font-size: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transform: translateY(15px);
      pointer-events: none;
      transition: opacity 0.3s ease, transform 0.3s ease, background 0.2s ease;
      z-index: 9999;
      box-shadow: 0 6px 16px rgba(0,0,0,0.2);
    }
    #back-to-top.show { opacity: 1; transform: translateY(0); pointer-events: auto; }
    #back-to-top:hover { background: #066b63; }

    /* newsletter form feedback */
    #new-letter input.input-error { box-shadow: 0 0 0 2px #ef3636 inset; }
    #new-letter .form-msg {
      font-size: 12px; margin-top: 6px; color: #ffbd27; width: 100%;
    }

    @media (max-width: 480px) {
      #cart-drawer { width: 100vw; }
    }

    /* ---- page-load fade ---- */
    body { opacity: 0; }
    body.page-loaded { opacity: 1; transition: opacity 0.4s ease; }

    /* ---- scroll progress bar ---- */
    #scroll-progress {
      position: fixed;
      top: 0; left: 0;
      height: 3px;
      width: 0%;
      background: linear-gradient(90deg, #088178, #ffbd27);
      z-index: 10002;
      transition: width 0.1s linear;
    }

    /* ---- magnetic / tilt on primary buttons ---- */
    button.normal, button.white, .pro .cart {
      will-change: transform;
    }

    /* ---- image lazy fade-in ---- */
    img.img-fade { opacity: 0; transition: opacity 0.6s ease; }
    img.img-fade.loaded { opacity: 1; }

    /* ---- reduced motion respect ---- */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.001ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.001ms !important;
        scroll-behavior: auto !important;
      }
    }
  `;
  document.head.appendChild(style);

  /* ----------------------------------------------------------
     1. STICKY HEADER SHADOW ON SCROLL
     ---------------------------------------------------------- */
  const header = document.getElementById("header");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  });

  /* ----------------------------------------------------------
     2. REVEAL-ON-SCROLL ANIMATIONS
     ---------------------------------------------------------- */
  const revealTargets = document.querySelectorAll(
    "#feature .box, .pro, #banner, .banner-box, #new-letter, footer .col"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => observer.observe(el));

  /* ----------------------------------------------------------
     3. RIPPLE EFFECT ON BUTTONS
     ---------------------------------------------------------- */
  function addRipple(e) {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    ripple.className = "ripple-span";
    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = e.clientX - rect.left - size / 2 + "px";
    ripple.style.top = e.clientY - rect.top - size / 2 + "px";
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }
  document.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", addRipple);
  });

  /* ----------------------------------------------------------
     4. SMOOTH SCROLL FOR "Shop Now" / in-page buttons
     ---------------------------------------------------------- */
  const heroShopBtn = document.querySelector("#hero-section button");
  if (heroShopBtn) {
    heroShopBtn.addEventListener("click", () => {
      const target = document.querySelector("#product1");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.querySelectorAll('#navbar li a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ----------------------------------------------------------
     5. TOAST NOTIFICATIONS
     ---------------------------------------------------------- */
  const toastContainer = document.createElement("div");
  toastContainer.id = "toast-container";
  document.body.appendChild(toastContainer);

  function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast" + (type === "error" ? " error" : "");
    toast.textContent = message;
    toastContainer.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 2200);
  }

  /* ----------------------------------------------------------
     6. CART LOGIC (localStorage backed)
     ---------------------------------------------------------- */
  const CART_KEY = "cara_cart";

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
      return [];
    }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("caraCartUpdated", { detail: { cart } }));
  }

  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find((i) => i.name === item.name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart(cart);
    renderCart();
    updateBadge();
  }

  function updateQty(name, delta) {
    const cart = getCart();
    const item = cart.find((i) => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeFromCart(name);
      return;
    }
    saveCart(cart);
    renderCart();
    updateBadge();
  }

  function removeFromCart(name) {
    let cart = getCart();
    cart = cart.filter((i) => i.name !== name);
    saveCart(cart);
    renderCart();
    updateBadge();
  }

  function cartCount() {
    return getCart().reduce((sum, i) => sum + i.qty, 0);
  }
  function cartTotal() {
    return getCart().reduce((sum, i) => sum + i.qty * i.price, 0);
  }

  /* ----- cart badge on header bag icon ----- */
  const bagLink = document.querySelector('#navbar li a[href="cart.html"]');
  const badge = document.createElement("span");
  badge.className = "cart-badge";
  badge.textContent = "0";
  if (bagLink) bagLink.appendChild(badge);

  function updateBadge() {
    const count = cartCount();
    badge.textContent = count;
    badge.classList.toggle("show", count > 0);
  }

  /* ----------------------------------------------------------
     7. CART DRAWER (built dynamically)
     ---------------------------------------------------------- */
  const overlay = document.createElement("div");
  overlay.id = "cart-overlay";
  document.body.appendChild(overlay);

  const drawer = document.createElement("div");
  drawer.id = "cart-drawer";
  drawer.innerHTML = `
    <div id="cart-drawer-header">
      <h3>Your Cart</h3>
      <button id="cart-drawer-close" aria-label="Close cart">&times;</button>
    </div>
    <div id="cart-items"></div>
    <div id="cart-drawer-footer">
      <div id="cart-total-row"><span>Total</span><span id="cart-total-value">$0</span></div>
      <button id="cart-checkout-btn">Checkout</button>
    </div>
  `;
  document.body.appendChild(drawer);

  function openDrawer() {
    overlay.classList.add("open");
    drawer.classList.add("open");
  }
  function closeDrawer() {
    overlay.classList.remove("open");
    drawer.classList.remove("open");
  }
  overlay.addEventListener("click", closeDrawer);
  drawer.querySelector("#cart-drawer-close").addEventListener("click", closeDrawer);

  if (bagLink) {
    bagLink.addEventListener("click", (e) => {
      e.preventDefault();
      renderCart();
      openDrawer();
    });
  }

  function renderCart() {
    const cart = getCart();
    const itemsEl = drawer.querySelector("#cart-items");
    const totalEl = drawer.querySelector("#cart-total-value");

    if (cart.length === 0) {
      itemsEl.innerHTML = `<div id="cart-empty">Your cart is empty.</div>`;
    } else {
      itemsEl.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item" data-name="${escapeHtml(item.name)}">
          <img src="${item.img}" alt="${escapeHtml(item.name)}">
          <div class="cart-item-info">
            <h5>${escapeHtml(item.name)}</h5>
            <span>$${item.price}</span>
            <div class="cart-item-qty">
              <button class="qty-minus" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button class="qty-plus" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="cart-item-remove" aria-label="Remove item"><i class="fa fa-trash"></i></button>
        </div>
      `
        )
        .join("");
    }
    totalEl.textContent = "$" + cartTotal();

    itemsEl.querySelectorAll(".cart-item").forEach((row) => {
      const name = row.getAttribute("data-name");
      row.querySelector(".qty-plus").addEventListener("click", () => updateQty(name, 1));
      row.querySelector(".qty-minus").addEventListener("click", () => updateQty(name, -1));
      row.querySelector(".cart-item-remove").addEventListener("click", () => {
        removeFromCart(name);
        showToast(`Removed "${name}" from cart`, "error");
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  drawer.querySelector("#cart-checkout-btn").addEventListener("click", () => {
    if (cartCount() === 0) {
      showToast("Your cart is empty", "error");
      return;
    }
    showToast("Proceeding to checkout...");
    closeDrawer();
  });

  /* ----------------------------------------------------------
     8. WIRE UP "ADD TO CART" ICONS ON EVERY PRODUCT CARD
     ---------------------------------------------------------- */
  document.querySelectorAll(".pro").forEach((proEl) => {
    const cartIcon = proEl.querySelector("a .cart, .cart");
    const cartLink = proEl.querySelector(".cart")?.closest("a");
    if (!cartLink) return;

    cartLink.addEventListener("click", (e) => {
      e.preventDefault();
      const name = proEl.querySelector(".descrption h5")?.textContent.trim() || "Product";
      const priceText = proEl.querySelector(".descrption h4")?.textContent.trim() || "$0";
      const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;
      const img = proEl.querySelector("img")?.getAttribute("src") || "";

      addToCart({ name, price, img });

      const iconEl = proEl.querySelector(".cart");
      iconEl.classList.remove("bounce");
      void iconEl.offsetWidth; // restart animation
      iconEl.classList.add("bounce");

      showToast(`Added "${name}" to cart`);
    });
  });

  /* ----------------------------------------------------------
     9. BACK TO TOP BUTTON
     ---------------------------------------------------------- */
  const backToTop = document.createElement("button");
  backToTop.id = "back-to-top";
  backToTop.innerHTML = '<i class="fa fa-arrow-up"></i>';
  backToTop.setAttribute("aria-label", "Back to top");
  document.body.appendChild(backToTop);

  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) backToTop.classList.add("show");
    else backToTop.classList.remove("show");
  });
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ----------------------------------------------------------
     10. NEWSLETTER FORM VALIDATION
     ---------------------------------------------------------- */
  const newsletterForm = document.querySelector("#new-letter .form");
  if (newsletterForm) {
    const emailInput = newsletterForm.querySelector("input[type='email']");
    const signupBtn = newsletterForm.querySelector("button");

    signupBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        emailInput.classList.add("input-error");
        showToast("Please enter a valid email address", "error");
        emailInput.focus();
        return;
      }

      emailInput.classList.remove("input-error");
      showToast("Thanks for subscribing!");
      emailInput.value = "";
    });

    emailInput.addEventListener("input", () => {
      emailInput.classList.remove("input-error");
    });
  }

  /* ----------------------------------------------------------
     11. GENERIC BUTTONS (Explore More / Collection / Learn More)
     ---------------------------------------------------------- */
  document.querySelectorAll("#banner button, #sm-banner button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.querySelector("#product1");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ----------------------------------------------------------
     12. SCROLL PROGRESS BAR
     ---------------------------------------------------------- */
  const progressBar = document.createElement("div");
  progressBar.id = "scroll-progress";
  document.body.appendChild(progressBar);
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + "%";
  });

  /* ----------------------------------------------------------
     13. MAGNETIC HOVER ON PRIMARY BUTTONS
     ---------------------------------------------------------- */
  document.querySelectorAll("button.normal, button.white").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.35}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  /* ----------------------------------------------------------
     14. IMAGE LAZY FADE-IN
     ---------------------------------------------------------- */
  document.querySelectorAll("img").forEach((img) => {
    img.classList.add("img-fade");
    if (img.complete) {
      img.classList.add("loaded");
    } else {
      img.addEventListener("load", () => img.classList.add("loaded"));
      img.addEventListener("error", () => img.classList.add("loaded"));
    }
  });

  /* ----------------------------------------------------------
     15. PAGE-LOAD FADE-IN
     ---------------------------------------------------------- */
  window.addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(() => document.body.classList.add("page-loaded"));
  });
  // fallback in case DOMContentLoaded already fired before script executed
  if (document.readyState !== "loading") {
    requestAnimationFrame(() => document.body.classList.add("page-loaded"));
  }

  /* ----------------------------------------------------------
     16. EXPOSE PUBLIC API for pages.js / other pages
     ---------------------------------------------------------- */
  window.CaraToast = showToast;
  window.CaraCart = {
    getCart,
    addToCart,
    updateQty,
    removeFromCart,
    cartCount,
    cartTotal,
  };

  /* ----------------------------------------------------------
     17. INIT
     ---------------------------------------------------------- */
  updateBadge();
  renderCart();
})();
