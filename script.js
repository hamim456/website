// ── CONFIG ──
const WA_NUMBER = "8801700000000";
const STORE_NAME = "Torento";

// ── PRODUCTS DATA ──
const DEFAULT_PRODUCTS = [
  {
    id: 1, name: "Minimalist Ceramic Vase",
    category: "home-decor", price: 1200, oldPrice: 1500,
    desc: "Handcrafted matte finish ceramic vase. Perfect for modern living rooms and minimalist aesthetics.",
    images: ["images/product_vase.png"], emoji: "🏺",
    badge: "hot", rating: 4.8, reviews: 124, status: "in-stock",
    storeName: "TORENTO HOME"
  },
  {
    id: 2, name: "Wireless Noise Cancelling Headphones",
    category: "electronics", price: 4500, oldPrice: 5200,
    desc: "Premium sound quality with active noise cancellation. 40-hour battery life and ergonomic design.",
    images: ["images/product_headphones.png"], emoji: "🎧",
    badge: "sale", rating: 4.9, reviews: 98, status: "in-stock",
    storeName: "TORENTO TECH"
  },
  {
    id: 3, name: "Premium Cotton Oversized Tee",
    category: "fashion", price: 850, oldPrice: null,
    desc: "100% organic cotton oversized t-shirt. Breathable, durable, and stylish for everyday wear.",
    images: ["images/product_shirt.png"], emoji: "👕",
    badge: "new", rating: 4.7, reviews: 76, status: "in-stock",
    storeName: "TORENTO WEAR"
  },
  {
    id: 4, name: "Smart LED Desk Lamp",
    category: "electronics", price: 1800, oldPrice: 2100,
    desc: "Adjustable brightness and color temperature. Includes wireless charging base for smartphones.",
    images: [], emoji: "💡",
    badge: null, rating: 4.5, reviews: 45, status: "in-stock",
    storeName: "TORENTO TECH"
  },
  {
    id: 5, name: "Boho Woven Wall Hanging",
    category: "home-decor", price: 950, oldPrice: null,
    desc: "Large macrame wall hanging. Hand-woven with sustainable cotton cord. Adds texture to any room.",
    images: [], emoji: "🖼️",
    badge: "new", rating: 4.6, reviews: 88, status: "in-stock",
    storeName: "TORENTO HOME"
  },
  {
    id: 6, name: "Linen Blend Summer Dress",
    category: "fashion", price: 2200, oldPrice: 2800,
    desc: "Lightweight linen blend dress. Elegant silhouette, perfect for summer outings and casual events.",
    images: [], emoji: "👗",
    badge: null, rating: 4.4, reviews: 62, status: "in-stock",
    storeName: "TORENTO WEAR"
  }
];

let products = JSON.parse(localStorage.getItem("torento_products")) || DEFAULT_PRODUCTS;


// ── CART STATE ──
let cart = JSON.parse(localStorage.getItem("torento_cart") || "[]");

function saveCart() {
  localStorage.setItem("torento_cart", JSON.stringify(cart));
}

function addToCart(productId, qty = 1) {
  const p = products.find(x => x.id === productId);
  if (!p || p.status === 'out-of-stock') return;
  const existing = cart.find(c => c.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }
  saveCart();
  updateCartUI();
  showToast(`🛒 ${p.name} added to cart!`);
  animateCartBadge();

  // Professional Button Feedback
  const btn = document.querySelector(`.product-card[data-id="${productId}"] .btn-cart`);
  if (btn) {
    const originalContent = btn.innerHTML;
    btn.innerHTML = "Added! ✨";
    btn.style.background = "var(--primary-dark)";
    setTimeout(() => {
      btn.innerHTML = originalContent;
      btn.style.background = "";
    }, 1500);
  }
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.id !== productId);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function updateCartQty(productId, delta) {
  const item = cart.find(c => c.id === productId);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function getCartTotal() {
  return cart.reduce((sum, c) => {
    const p = products.find(x => x.id === c.id);
    return sum + (p ? p.price * c.qty : 0);
  }, 0);
}

function getCartCount() {
  return cart.reduce((sum, c) => sum + c.qty, 0);
}

function updateCartUI() {
  const count = getCartCount();
  document.querySelectorAll(".cart-badge").forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
  const totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = `৳${getCartTotal()}`;
  const emptyEl = document.getElementById("cartEmpty");
  const itemsEl = document.getElementById("cartItems");
  const footerEl = document.getElementById("cartFooter");
  if (emptyEl) emptyEl.style.display = cart.length === 0 ? "flex" : "none";
  if (itemsEl) itemsEl.style.display = cart.length > 0 ? "block" : "none";
  if (footerEl) footerEl.style.display = cart.length > 0 ? "block" : "none";
}

function animateCartBadge() {
  document.querySelectorAll(".cart-badge").forEach(el => {
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  });
}

function renderCartItems() {
  const container = document.getElementById("cartItems");
  if (!container) return;
  container.innerHTML = cart.map((c, index) => {
    const p = products.find(x => x.id === c.id);
    if (!p) return "";
    return `
    <div class="cart-item" style="animation-delay: ${index * 0.1}s">
      <div class="cart-item-img">${p.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-price">৳${p.price}</div>
        <div class="cart-item-controls">
          <div class="qty-group">
            <button class="qty-btn" onclick="updateCartQty(${p.id}, -1)">−</button>
            <span class="qty-val">${c.qty}</span>
            <button class="qty-btn" onclick="updateCartQty(${p.id}, 1)">+</button>
          </div>
          <span class="cart-item-subtotal">৳${p.price * c.qty}</span>
          <button class="cart-remove" onclick="removeFromCart(${p.id})" aria-label="Remove">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </div>
    </div>`;
  }).join("");
}

function openCart() {
  renderCartItems();
  updateCartUI();
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

function proceedToCheckout() {
  if (cart.length === 0) return;
  
  // Build cart summary for the order modal
  const summaryParts = [];
  let validTotal = 0;
  
  cart.forEach(c => {
    const p = products.find(x => x.id === c.id);
    if (p) {
      summaryParts.push(`${p.name} (x${c.qty})`);
      validTotal += p.price * c.qty;
    }
  });

  if (summaryParts.length === 0) {
    showToast("⚠️ Error processing cart. Please try again.");
    return;
  }

  const summary = summaryParts.join(", ");
  closeCart();
  openCheckoutModal(summary, validTotal);
}

// ── PRODUCT RENDER ──
function catLabel(cat) {
  const map = { 
    "home-decor": "Home Decor", 
    "electronics": "Electronics", 
    "fashion": "Fashion", 
    "accessories": "Accessories" 
  };
  return map[cat] || cat;
}

function waLink(p) {
  const msg = encodeURIComponent(`Hi Torento! I want to order:\n*${p.name}*\nPrice: ৳${p.price}\n\nPlease confirm.`);
  return `https://wa.me/${WA_NUMBER}?text=${msg}`;
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = "";
  for (let i = 0; i < full; i++) stars += "★";
  if (half) stars += "½";
  return `<span class="stars">${stars}</span><span class="rating-num">${rating}</span>`;
}

function renderProducts(list) {
  const grid = document.getElementById("productsGrid");
  if (!list.length) {
    grid.innerHTML = `<div class="no-results"><div class="icon">🔍</div><p>No products found. Try a different search or category.</p></div>`;
    return;
  }
  grid.innerHTML = list.map(p => {
    const hasImg = p.images && p.images.length > 0;
    const isOut = p.status === 'out-of-stock';
    return `
    <div class="product-card ${isOut ? 'out-of-stock' : ''}" data-category="${p.category}" data-id="${p.id}" style="${isOut ? 'opacity: 0.8;' : ''}">
      ${p.badge ? `<span class="product-badge badge-${p.badge}">${p.badge.toUpperCase()}</span>` : ""}
      ${isOut ? `<span class="product-badge" style="background: #64748b; top: 12px; right: 12px; left: auto;">OUT OF STOCK</span>` : ""}
      <div class="product-img-wrap" onclick="openQuickView(${p.id})">
        ${hasImg
        ? `<img src="${p.images[0]}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
             <span class="product-emoji" style="display:none">${p.emoji}</span>`
        : `<span class="product-emoji">${p.emoji}</span>`}
        <div class="img-overlay"><span>Quick View</span></div>
      </div>
      <div class="product-body">
        <div class="product-category">${catLabel(p.category)}</div>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-store-name">${p.storeName || "TORENTO MART"}</div>
        <div class="product-rating">${renderStars(p.rating)} <span class="review-count">(${p.reviews})</span></div>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <div class="product-price">
            <span class="price-current">৳${p.price}</span>
            ${p.oldPrice ? `<span class="price-old">৳${p.oldPrice}</span>` : ""}
          </div>
          <button class="btn-cart" onclick="addToCart(${p.id})" ${isOut ? 'disabled style="background: #94a3b8; cursor: not-allowed; opacity: 0.7;"' : ''}>
            ${isOut ? 'Sold Out' : `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            Add to Cart`}
          </button>
        </div>
        <a class="btn-wa-sm" href="${waLink(p)}" target="_blank" rel="noopener">
          <svg width="15" height="15" viewBox="0 0 32 32" fill="currentColor"><path d="M16 0C7.163 0 0 7.163 0 16c0 2.825.737 5.476 2.027 7.782L0 32l8.418-2.008A15.934 15.934 0 0016 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm7.18 19.335c-.394-.197-2.33-1.149-2.691-1.28-.361-.13-.624-.197-.887.197-.262.394-1.018 1.28-1.248 1.543-.23.263-.46.296-.854.099-.394-.197-1.663-.613-3.167-1.953-1.17-1.043-1.96-2.332-2.19-2.726-.23-.394-.025-.607.172-.804.177-.177.394-.46.59-.69.197-.23.263-.394.394-.657.13-.263.066-.493-.033-.69-.099-.197-.887-2.135-1.215-2.923-.32-.768-.645-.664-.887-.676-.23-.013-.493-.016-.756-.016s-.69.099-.952.493c-.263.394-1.018 1.28-1.018 3.12 0 1.841 1.313 3.616 1.477 3.837.197.263 2.558 4.079 6.27 5.561.876.348 1.56.556 2.093.712.88.258 1.681.221 2.313.134.706-.099 2.33-.952 2.658-1.871.33-.919.33-1.706.23-1.871-.099-.164-.362-.263-.756-.46z"/></svg>
          Order via WhatsApp
        </a>
      </div>
    </div>`;
  }).join("");
}

// ── QUICK VIEW MODAL ──
let qvImgIndex = 0;
function openQuickView(productId) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  qvImgIndex = 0;
  const modal = document.getElementById("quickViewModal");
  document.getElementById("qvName").textContent = p.name;
  const qvStore = document.getElementById("qvStore");
  if (qvStore) qvStore.textContent = p.storeName || "TORENTO MART";
  document.getElementById("qvCategory").textContent = catLabel(p.category);
  document.getElementById("qvDesc").textContent = p.desc;
  document.getElementById("qvPrice").textContent = `৳${p.price}`;
  document.getElementById("qvOldPrice").textContent = p.oldPrice ? `৳${p.oldPrice}` : "";
  document.getElementById("qvRating").innerHTML = renderStars(p.rating) + ` <span class="review-count">(${p.reviews} reviews)</span>`;
  document.getElementById("qvAddCart").onclick = () => { addToCart(p.id, parseInt(document.getElementById("qvQty").value) || 1); };
  document.getElementById("qvWaBtn").href = waLink(p);
  document.getElementById("qvQty").value = 1;

  // Images with Zoom Container
  const imgs = p.images && p.images.length ? p.images : [];
  const wrap = document.getElementById("qvImgSlider");

  if (imgs.length) {
    wrap.innerHTML = `
      <div class="zoom-container" id="zoomContainer">
        <div class="zoom-hint"><span>🔍 Hover to Zoom</span></div>
        ${imgs.map((src, i) =>
      `<img src="${src}" id="zoomImg-${i}" alt="${p.name}" class="qv-slide${i === 0 ? " active" : ""}" onerror="this.style.display='none'">`
    ).join("")}
      </div>
    `;
    setTimeout(() => initZoom(), 50);
  } else {
    wrap.innerHTML = `<span class="qv-slide active qv-emoji-big">${p.emoji}</span>`;
  }

  renderQvDots(imgs.length);
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function initZoom() {
  const container = document.getElementById("zoomContainer");
  if (!container) return;
  const slides = container.querySelectorAll(".qv-slide");

  container.onmousemove = (e) => {
    const img = container.querySelector(".qv-slide.active");
    if (!img || img.tagName !== "IMG") return;

    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = "scale(2.5)";
  };

  container.onmouseleave = () => {
    const img = container.querySelector(".qv-slide.active");
    if (img) {
      img.style.transform = "scale(1)";
      img.style.transformOrigin = "center center";
    }
  };
}

function renderQvDots(count) {
  const dots = document.getElementById("qvDots");
  if (count <= 1) { dots.innerHTML = ""; return; }
  dots.innerHTML = Array.from({ length: count }, (_, i) =>
    `<span class="qv-dot${i === 0 ? " active" : ""}" onclick="goQvSlide(${i})"></span>`
  ).join("");
}

function goQvSlide(idx) {
  qvImgIndex = idx;
  document.querySelectorAll(".qv-slide").forEach((s, i) => s.classList.toggle("active", i === idx));
  document.querySelectorAll(".qv-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
  initZoom(); // Re-init zoom for the new active image
}

function qvSlide(dir) {
  const slides = document.querySelectorAll(".qv-slide");
  if (!slides.length) return;
  qvImgIndex = (qvImgIndex + dir + slides.length) % slides.length;
  goQvSlide(qvImgIndex);
}

function closeQuickView() {
  document.getElementById("quickViewModal").classList.remove("open");
  document.body.style.overflow = "";
}

// ── CHECKOUT MODAL ──
function openCheckoutModal(productSummary, totalPrice) {
  const modal = document.getElementById("orderModal");
  if (!modal) return;

  const priceEl = document.getElementById("modalProductPrice");
  const nameInput = document.getElementById("modalProductName");
  const totalEl = document.getElementById("checkoutTotal");
  const waBtn = document.getElementById("modalWaBtn");

  if (priceEl) priceEl.textContent = productSummary || "";
  if (nameInput) nameInput.value = productSummary || "";
  if (totalEl) totalEl.textContent = totalPrice ? `Total: ৳${totalPrice}` : "";

  // Reset form/success state
  const formSec = document.getElementById("formSection");
  const successSec = document.getElementById("successSection");
  if (formSec) formSec.style.display = "";
  if (successSec) {
    successSec.style.display = "none";
    successSec.classList.remove("show");
  }

  const waMsg = `Hi ${STORE_NAME}! I want to order:\n${productSummary}\nTotal: ৳${totalPrice}\n\nPlease confirm my order.`;
  if (waBtn) waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}`;

  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function openModal(productId) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  openCheckoutModal(`${p.name} x1`, p.price);
}

function closeModal() {
  document.getElementById("orderModal").classList.remove("open");
  document.body.style.overflow = "";
  document.getElementById("orderForm").reset();
}

// ── FILTER ──
let activeFilter = "all";
let searchQuery = "";
let currentSort = "default";

function applyFilter() {
  let list = [...products]; // Clone to avoid mutating original for sorting
  
  // 1. Category Filter
  if (activeFilter !== "all") {
    list = list.filter(p => p.category === activeFilter);
  }

  // 2. Search Filter
  if (searchQuery) {
    const q = searchQuery.toLowerCase().trim();
    const keywords = q.split(/\s+/).filter(k => k.length > 0);

    list = list.filter(p => {
      const searchText = (p.name + " " + p.desc + " " + catLabel(p.category)).toLowerCase();
      return keywords.every(k => searchText.includes(k));
    });
  }

  // 3. Sorting
  if (currentSort === "price-low") {
    list.sort((a, b) => a.price - b.price);
  } else if (currentSort === "price-high") {
    list.sort((a, b) => b.price - a.price);
  } else if (currentSort === "rating") {
    list.sort((a, b) => b.rating - a.rating);
  }

  renderProducts(list);
}

function handleSort(val) {
  currentSort = val;
  applyFilter();
}

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});

function handleSearch(val) {
  searchQuery = val.trim();
  applyFilter();
  updateLiveSearch(searchQuery);
}

function updateLiveSearch(query) {
  const desktopDropdown = document.getElementById("searchResults");
  const mobileDropdown = document.getElementById("searchResultsMobile");
  const dropdowns = [desktopDropdown, mobileDropdown].filter(d => d !== null);

  if (!query || query.length < 2) {
    dropdowns.forEach(d => d.classList.remove("open"));
    return;
  }

  const q = query.toLowerCase();
  const matches = products.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.category.toLowerCase().includes(q)
  ).slice(0, 5);

  if (matches.length > 0) {
    const html = matches.map(p => `
      <div class="search-result-item" onclick="openQuickView(${p.id})">
        <div class="search-result-img">${p.emoji}</div>
        <div class="search-result-info">
          <div class="search-result-name">${p.name}</div>
          <div class="search-result-meta">
            <span class="search-result-price">৳${p.price}</span>
            <span class="search-result-cat">${catLabel(p.category)}</span>
          </div>
        </div>
      </div>
    `).join("") + `<div class="search-results-footer" onclick="scrollToProducts()">See all results →</div>`;
    
    dropdowns.forEach(d => {
      d.innerHTML = html;
      d.classList.add("open");
    });
  } else {
    dropdowns.forEach(d => {
      d.innerHTML = `<div class="search-result-item" style="cursor:default; justify-content:center; color:var(--text-muted)">No matches found</div>`;
      d.classList.add("open");
    });
  }
}

function scrollToProducts() {
  document.querySelectorAll(".search-results-dropdown").forEach(d => d.classList.remove("open"));
  document.getElementById("productsSection").scrollIntoView({ behavior: "smooth" });
}

// Close search on click outside
document.addEventListener("click", (e) => {
  const container = document.querySelector(".nav-search-container");
  const dropdown = document.getElementById("searchResults");
  if (container && !container.contains(e.target) && dropdown) {
    dropdown.classList.remove("open");
  }
});

document.querySelectorAll(".cat-card").forEach(card => {
  card.addEventListener("click", (e) => {
    e.preventDefault();
    const filter = card.dataset.filter;
    document.querySelectorAll(".cat-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    activeFilter = filter;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("active", b.dataset.filter === filter));
    applyFilter();
    document.getElementById("productsSection").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// ── FORM SUBMIT ──
document.getElementById("orderForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const btn = document.getElementById("submitBtn");
  btn.textContent = "Sending…";
  btn.disabled = true;
  const formData = new FormData(this);
  try {
    await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(formData).toString() });
  } catch (_) { }
  // Clear cart after order
  cart = [];
  saveCart();
  updateCartUI();
  document.getElementById("formSection").style.display = "none";
  document.getElementById("successSection").style.display = "";
  setTimeout(() => document.getElementById("successSection").classList.add("show"), 10);
  btn.textContent = "Place Order";
  btn.disabled = false;
});

// ── MODAL CLOSE ON BACKDROP ──
document.getElementById("orderModal").addEventListener("click", e => {
  if (e.target === document.getElementById("orderModal")) closeModal();
});
document.getElementById("quickViewModal").addEventListener("click", e => {
  if (e.target === document.getElementById("quickViewModal")) closeQuickView();
});
document.getElementById("cartOverlay").addEventListener("click", closeCart);

// ── HAMBURGER ──
document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("mobileMenu").classList.toggle("open");
});

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

// ── SCROLL TO PRODUCTS ──
document.querySelectorAll("[data-scroll='products']").forEach(el => {
  el.addEventListener("click", () => {
    document.getElementById("productsSection").scrollIntoView({ behavior: "smooth" });
  });
});

// ── DYNAMIC CONTENT ──
function updateDynamicContent() {
  // Update all WhatsApp links that have IDs
  const links = {
    'navWaBtn': `https://wa.me/${WA_NUMBER}?text=Hi+${STORE_NAME}!+I+want+to+place+an+order.`,
    'modalWaBtn': `https://wa.me/${WA_NUMBER}?text=Hi+${STORE_NAME}!+I+want+to+order+via+WhatsApp.`
  };

  for (const [id, url] of Object.entries(links)) {
    const el = document.getElementById(id);
    if (el) el.href = url;
  }

  // Update floating WhatsApp links
  document.querySelectorAll('.mobile-wa-float, .mobile-wa').forEach(el => {
    el.href = `https://wa.me/${WA_NUMBER}?text=Hi+${STORE_NAME}!+I+want+to+place+an+order.`;
  });
}

// ── INIT ──
renderProducts(products);
updateCartUI();
updateDynamicContent();
