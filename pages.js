/* ============================================================
   pages.js — interactivity for shop / blog / about / contact / cart
   Depends on script.js being loaded first (uses window.CaraCart
   and window.CaraToast, exposed by script.js).
   ============================================================ */

(function () {
  "use strict";

  const toast = window.CaraToast || function (msg) { console.log(msg); };
  const Cart = window.CaraCart || null;

  /* ----------------------------------------------------------
     SHOP: category filter + sort
     ---------------------------------------------------------- */
  const filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const sortSelect = document.querySelector(".sort-select");
    const grid = document.querySelector("#shop-grid");
    const resultsCount = document.querySelector(".results-count");

    function applyFilterSort() {
      const activeBtn = document.querySelector(".filter-btn.active");
      const category = activeBtn ? activeBtn.dataset.category : "all";
      const cards = Array.from(grid.querySelectorAll(".pro"));

      let visibleCount = 0;
      cards.forEach((card) => {
        const match = category === "all" || card.dataset.category === category;
        card.style.display = match ? "" : "none";
        if (match) visibleCount++;
      });

      if (sortSelect) {
        const sortVal = sortSelect.value;
        const visible = cards.filter((c) => c.style.display !== "none");
        visible.sort((a, b) => {
          const pa = parseFloat(a.dataset.price);
          const pb = parseFloat(b.dataset.price);
          if (sortVal === "price-asc") return pa - pb;
          if (sortVal === "price-desc") return pb - pa;
          return 0;
        });
        visible.forEach((c) => grid.appendChild(c));
      }

      if (resultsCount) resultsCount.textContent = `Showing ${visibleCount} products`;
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilterSort();
      });
    });
    if (sortSelect) sortSelect.addEventListener("change", applyFilterSort);
    applyFilterSort();
  }

  /* ----------------------------------------------------------
     BLOG: search + tag filter
     ---------------------------------------------------------- */
  const blogSearchInput = document.querySelector(".blog-search input");
  const blogTags = document.querySelectorAll(".filter-btn[data-tag]");
  const blogCards = document.querySelectorAll(".blog-card");

  function applyBlogFilter() {
    const query = (blogSearchInput?.value || "").toLowerCase().trim();
    const activeTagBtn = document.querySelector(".filter-btn[data-tag].active");
    const tag = activeTagBtn ? activeTagBtn.dataset.tag : "all";

    let shown = 0;
    blogCards.forEach((card) => {
      const title = card.querySelector("h3")?.textContent.toLowerCase() || "";
      const cardTag = card.dataset.tag;
      const matchesTag = tag === "all" || cardTag === tag;
      const matchesQuery = !query || title.includes(query);
      const visible = matchesTag && matchesQuery;
      card.classList.toggle("hidden", !visible);
      if (visible) shown++;
    });

    const resultsCount = document.querySelector(".results-count");
    if (resultsCount) resultsCount.textContent = shown ? `${shown} articles found` : "No articles found";
  }

  if (blogSearchInput) blogSearchInput.addEventListener("input", applyBlogFilter);
  blogTags.forEach((btn) => {
    btn.addEventListener("click", () => {
      blogTags.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyBlogFilter();
    });
  });
  if (blogCards.length) applyBlogFilter();

  /* ----------------------------------------------------------
     ABOUT: animated stat counters
     ---------------------------------------------------------- */
  const statNumbers = document.querySelectorAll(".stat-number");
  if (statNumbers.length) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10) || 0;
          const suffix = el.dataset.suffix || "";
          const duration = 1400;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          statObserver.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    statNumbers.forEach((el) => statObserver.observe(el));
  }

  /* ----------------------------------------------------------
     CONTACT: form validation
     ---------------------------------------------------------- */
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const fields = [
        { id: "cf-name", check: (v) => v.trim().length >= 2, msg: "Please enter your name" },
        { id: "cf-email", check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: "Enter a valid email" },
        { id: "cf-subject", check: (v) => v.trim().length >= 3, msg: "Please add a subject" },
        { id: "cf-message", check: (v) => v.trim().length >= 10, msg: "Message should be at least 10 characters" },
      ];

      fields.forEach(({ id, check, msg }) => {
        const input = document.getElementById(id);
        const errorEl = input?.closest(".form-group")?.querySelector(".error-text");
        if (!input) return;
        if (!check(input.value)) {
          valid = false;
          input.classList.add("input-error");
          if (errorEl) errorEl.textContent = msg;
        } else {
          input.classList.remove("input-error");
          if (errorEl) errorEl.textContent = "";
        }
      });

      if (!valid) {
        toast("Please fix the highlighted fields", "error");
        return;
      }

      toast("Message sent — we'll get back to you soon!");
      contactForm.reset();
    });

    contactForm.querySelectorAll("input, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        el.classList.remove("input-error");
        const errorEl = el.closest(".form-group")?.querySelector(".error-text");
        if (errorEl) errorEl.textContent = "";
      });
    });
  }

  /* ----------------------------------------------------------
     FAQ accordion
     ---------------------------------------------------------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const question = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((openItem) => {
        openItem.classList.remove("open");
        openItem.querySelector(".faq-answer").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  /* ----------------------------------------------------------
     CART PAGE: full table render
     ---------------------------------------------------------- */
  const cartPageWrap = document.querySelector("#cart-page-content");
  if (cartPageWrap && Cart) {
    const tableBody = cartPageWrap.querySelector("#cart-table-body");
    const emptyState = cartPageWrap.querySelector("#cart-empty-state");
    const tableWrap = cartPageWrap.querySelector(".cart-table-wrap");
    const summaryEl = cartPageWrap.querySelector(".cart-summary");
    const subtotalEl = document.querySelector("#summary-subtotal");
    const shippingEl = document.querySelector("#summary-shipping");
    const totalEl = document.querySelector("#summary-total");
    const checkoutBtn = document.querySelector("#cart-page-checkout");
    const promoBtn = document.querySelector("#promo-apply");
    const promoInput = document.querySelector("#promo-input");

    function renderCartPage() {
      const items = Cart.getCart();

      if (!items.length) {
        tableWrap.style.display = "none";
        summaryEl.style.display = "none";
        emptyState.style.display = "block";
        return;
      }
      tableWrap.style.display = "block";
      summaryEl.style.display = "block";
      emptyState.style.display = "none";

      tableBody.innerHTML = items
        .map(
          (item) => `
        <tr data-name="${escapeHtml(item.name)}">
          <td>
            <div class="cart-row-product">
              <img src="${item.img}" alt="${escapeHtml(item.name)}">
              <h5>${escapeHtml(item.name)}</h5>
            </div>
          </td>
          <td>$${item.price}</td>
          <td>
            <div class="qty-stepper">
              <button class="q-minus" aria-label="Decrease">-</button>
              <span>${item.qty}</span>
              <button class="q-plus" aria-label="Increase">+</button>
            </div>
          </td>
          <td>$${(item.price * item.qty).toFixed(2)}</td>
          <td><button class="remove-btn" aria-label="Remove"><i class="fa fa-trash"></i></button></td>
        </tr>
      `
        )
        .join("");

      tableBody.querySelectorAll("tr").forEach((row) => {
        const name = row.dataset.name;
        row.querySelector(".q-plus").addEventListener("click", () => Cart.updateQty(name, 1));
        row.querySelector(".q-minus").addEventListener("click", () => Cart.updateQty(name, -1));
        row.querySelector(".remove-btn").addEventListener("click", () => {
          Cart.removeFromCart(name);
          toast(`Removed "${name}" from cart`, "error");
        });
      });

      const subtotal = Cart.cartTotal();
      const shipping = subtotal > 0 ? 6 : 0;
      subtotalEl.textContent = "$" + subtotal.toFixed(2);
      shippingEl.textContent = "$" + shipping.toFixed(2);
      totalEl.textContent = "$" + (subtotal + shipping).toFixed(2);
    }

    function escapeHtml(str) {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        if (!Cart.getCart().length) {
          toast("Your cart is empty", "error");
          return;
        }
        toast("Order placed! Thank you for shopping with Cara.");
      });
    }
    if (promoBtn) {
      promoBtn.addEventListener("click", () => {
        if (!promoInput.value.trim()) {
          toast("Enter a promo code first", "error");
          return;
        }
        toast(`Promo code "${promoInput.value.trim()}" applied`);
      });
    }

    renderCartPage();
    window.addEventListener("caraCartUpdated", renderCartPage);
  }

  /* ----------------------------------------------------------
     PAGE-LOAD FADE for main content
     ---------------------------------------------------------- */
  document.body.classList.add("page-loaded");
})();
