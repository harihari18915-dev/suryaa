const products = [
  { id: "calm-cleanser", name: "Calm & Clean Gel Cleanser", category: "Personal Care", detail: "A gentle little reset · 150 ml", price: 18, tag: "Bestseller", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80", color: "#e8eee5" },
  { id: "daily-vitamins", name: "Daily Glow Vitamins", category: "Wellness", detail: "Your sunshine in a bottle · 60 ct", price: 24, tag: "Feel-good fave", image: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=700&q=80", color: "#f0e9d8" },
  { id: "first-aid-kit", name: "The Little First Aid Kit", category: "First Aid", detail: "Ready for life's little oops · 32 pc", price: 22, tag: "Everyday essential", image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=700&q=80", color: "#ece9df" },
  { id: "mineral-sunscreen", name: "Daily Mineral Sunscreen", category: "Personal Care", detail: "Light, lovely, SPF 30 · 50 ml", price: 20, tag: "Good in the sun", image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=80", color: "#f1e7dc" },
  { id: "digital-thermometer", name: "Easy-Read Thermometer", category: "Health Devices", detail: "Quick checks, clear readings", price: 16, tag: "A smart staple", image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=700&q=80", color: "#e7edf0" },
  { id: "sleep-drops", name: "Slow Down Sleep Drops", category: "Wellness", detail: "A softer landing · 30 ml", price: 28, tag: "Wind-down ritual", image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80", color: "#e9e9df" },
  { id: "bandage-set", name: "Comfy Care Bandage Set", category: "First Aid", detail: "Little helpers for little bumps · 40 ct", price: 9, tag: "Pocket-sized care", image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=700&q=80", color: "#f1e8e2" },
  { id: "pulse-oximeter", name: "At-Home Pulse Oximeter", category: "Health Devices", detail: "Wellness checks, made simple", price: 34, tag: "Feel in the know", image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=700&q=80", color: "#e6ecee" },
  { id: "hand-cream", name: "Soft Hands Hand Cream", category: "Personal Care", detail: "A little comfort on the go · 60 ml", price: 12, tag: "Pocket pal", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80", color: "#f2e9df" },
  { id: "electrolyte-mix", name: "Everyday Hydration Mix", category: "Wellness", detail: "A brighter sip · 12 sachets", price: 15, tag: "Daily pick-me-up", image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=700&q=80", color: "#e9eee0" },
  { id: "medical-tape", name: "Gentle Medical Tape", category: "Medical", detail: "Kind to skin, stays put · 2 rolls", price: 7, tag: "Care cupboard", image: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=700&q=80", color: "#eee9e2" },
  { id: "blood-pressure-monitor", name: "Home Blood Pressure Monitor", category: "Medical", detail: "Simple tracking, at home", price: 48, tag: "Care made clear", image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=700&q=80", color: "#e5ebed" }
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const sortSelect = document.querySelector("#sort-products");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const cartDrawer = document.querySelector("#cart-drawer");
const overlay = document.querySelector("#overlay");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const toast = document.querySelector("#toast");
const cart = new Map();
let activeCategory = "All";
let toastTimer;

const money = (amount) => `$${amount.toFixed(2)}`;

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleProducts = products.filter((product) => {
    const categoryMatches = activeCategory === "All" || product.category === activeCategory;
    const queryMatches = `${product.name} ${product.category} ${product.detail}`.toLowerCase().includes(query);
    return categoryMatches && queryMatches;
  });

  if (sortSelect.value === "price-low") visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-high") visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);

  resultCount.textContent = visibleProducts.length;
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;
  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image" style="--product-bg: ${product.color}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to cart">+</button>
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <div class="product-name-row"><h3 class="product-name">${product.name}</h3><span class="product-price">${money(product.price)}</span></div>
        <div class="product-detail">${product.detail}</div>
      </div>
    </article>
  `).join("");
}

function cartQuantity() {
  return [...cart.values()].reduce((total, quantity) => total + quantity, 0);
}

function renderCart() {
  const entries = [...cart.entries()];
  const total = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);
  const quantity = cartQuantity();

  document.querySelector("#cart-count").textContent = quantity;
  document.querySelector("#drawer-count").textContent = `(${quantity})`;
  document.querySelector("#cart-total").textContent = money(total);
  document.querySelector("#shipping-remaining").textContent = money(Math.max(0, 50 - total));
  document.querySelector("#shipping-progress").style.width = `${Math.min(100, total / 50 * 100)}%`;
  cartEmpty.hidden = quantity > 0;
  cartFooter.hidden = quantity === 0;
  cartItems.innerHTML = entries.map(([id, count]) => {
    const product = products.find((item) => item.id === id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="">
        <div class="cart-item-info">
          <span class="cart-item-category">${product.category}</span>
          <span class="cart-item-name">${product.name}</span>
          <span class="cart-item-price">${money(product.price)} each</span>
          <div class="quantity-control" aria-label="${product.name} quantity">
            <button data-quantity="${id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button>
            <span>${count}</span>
            <button data-quantity="${id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button>
          </div>
        </div>
        <div><div class="cart-item-total">${money(product.price * count)}</div><button class="remove-item" data-remove="${id}">Remove</button></div>
      </article>`;
  }).join("");
}

function openCart() {
  renderCart();
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
  document.body.classList.add("cart-open");
  document.querySelector("#close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  document.body.classList.remove("cart-open");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  const product = products.find((item) => item.id === addButton.dataset.add);
  cart.set(product.id, (cart.get(product.id) || 0) + 1);
  renderCart();
  showToast(`${product.name} added to your bag`);
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const nextQuantity = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (nextQuantity <= 0) cart.delete(id);
    else cart.set(id, nextQuantity);
    renderCart();
  }
  if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    renderCart();
  }
});

document.querySelectorAll(".category-card").forEach((button) => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".category-card").forEach((button) => {
    const isActive = button.dataset.category === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
}

document.querySelectorAll("[data-nav-category]").forEach((link) => {
  link.addEventListener("click", () => {
    setCategory(link.dataset.navCategory);
    document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
    document.querySelector(".main-nav").classList.remove("open");
  });
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  sortSelect.value = "featured";
  setCategory("All");
});
document.querySelector(".search-toggle").addEventListener("click", () => {
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => searchInput.focus(), 350);
});
document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.querySelector("#checkout-button").addEventListener("click", () => showToast("Checkout is coming soon — your bag is saved here."));

document.querySelector("#menu-toggle").addEventListener("click", (event) => {
  const nav = document.querySelector(".main-nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => searchInput.focus(), 350);
  }
});

renderProducts();
renderCart();
