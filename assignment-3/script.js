const CART_STORAGE_KEY = "daraz_assignment3_cart";
const DELIVERY_FEE = 109;

let catalogProducts = [];
let cart = loadCart();

function formatPrice(amount) {
  return "Rs. " + amount;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getCartCount() {
  return cart.reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);
}

function getCartSubtotal() {
  return cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);
}

function updateHeaderCartCount() {
  const countEl = document.getElementById("cart-count");
  if (countEl) {
    countEl.textContent = getCartCount();
  }
}

function addToCart(product, quantity) {
  let qty = Number(quantity);
  if (!qty || qty < 1) {
    qty = 1;
  }

  let found = false;
  cart = cart.map(function (item) {
    if (item.id === product.id) {
      found = true;
      return {
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity + qty
      };
    }
    return item;
  });

  if (!found) {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty
    });
  }

  saveCart();
  updateHeaderCartCount();
  alert("Added " + qty + " x " + product.name + " to cart");
}

function updateCartQuantity(productId, change) {
  cart = cart.map(function (item) {
    if (item.id === productId) {
      return {
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity + change
      };
    }
    return item;
  }).filter(function (item) {
    return item.quantity > 0;
  });

  saveCart();
  updateHeaderCartCount();
  renderCartPage();
}

function removeFromCart(productId) {
  cart = cart.filter(function (item) {
    return item.id !== productId;
  });

  saveCart();
  updateHeaderCartCount();
  renderCartPage();
}

async function fetchProducts() {
  const response = await fetch("products.json");
  if (!response.ok) {
    throw new Error("Failed to load products.json");
  }
  return await response.json();
}

function renderProductGrid(products) {
  const grid = document.getElementById("product-grid");
  if (!grid) {
    return;
  }

  if (products.length === 0) {
    grid.innerHTML = '<div class="col-12"><p class="status-msg">No matching products found.</p></div>';
    return;
  }

  let html = "";
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    html += '<div class="col-12 col-sm-6 col-md-4 col-lg-3">' +
      '<article class="product-card">' +
      '<a href="product.html?id=' + product.id + '">' +
      '<img src="' + product.image + '" alt="' + product.alt + '" class="product-img">' +
      '</a>' +
      '<a href="product.html?id=' + product.id + '" class="product-title">' + product.name + '</a>' +
      '<div class="price-box">' +
      '<span class="current-price">' + formatPrice(product.price) + '</span>' +
      '<span class="original-price">' + formatPrice(product.originalPrice) + '</span>' +
      '<span class="discount-tag">' + product.discount + '</span>' +
      '</div>' +
      '<button type="button" class="btn btn-primary add-cart-btn">Add to Cart</button>' +
      '</article>' +
      '</div>';
  }
  grid.innerHTML = html;

  const buttons = grid.querySelectorAll(".add-cart-btn");
  for (let i = 0; i < buttons.length; i++) {
    const product = products[i];
    buttons[i].addEventListener("click", function () {
      addToCart(product, 1);
    });
  }
}

function setupSearch() {
  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const grid = document.getElementById("product-grid");
  if (!grid || !searchInput) {
    return;
  }

  function runSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (query === "") {
      renderProductGrid(catalogProducts);
      return;
    }
    const filtered = catalogProducts.filter(function (item) {
      return item.name.toLowerCase().includes(query);
    });
    renderProductGrid(filtered);
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", runSearch);
  }
  searchInput.addEventListener("input", runSearch);
}

function renderProductDetail(products) {
  const root = document.getElementById("product-detail-root");
  if (!root) {
    return;
  }

  let requestedId = 1;
  if (window.location.search.indexOf("=") !== -1) {
    const parsedId = Number(window.location.search.split("=")[1]);
    if (parsedId > 0) {
      requestedId = parsedId;
    }
  }

  let product = products[0];
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === requestedId) {
      product = products[i];
      break;
    }
  }

  if (!product) {
    root.innerHTML = '<section class="detail-card"><p class="status-msg">Product not found.</p></section>';
    return;
  }

  document.title = product.name + " - Daraz.pk";

  let specsHtml = "";
  const specs = product.specs || [];
  for (let i = 0; i < specs.length; i++) {
    specsHtml += '<li><strong>' + specs[i].label + ':</strong> ' + specs[i].value + '</li>';
  }

  root.innerHTML =
    '<section class="detail-card">' +
      '<div class="row">' +
        '<div class="col-12 col-md-5">' +
          '<img src="' + product.image + '" alt="' + product.alt + '" class="detail-large-img">' +
        '</div>' +
        '<div class="col-12 col-md-7">' +
          '<h1 class="detail-heading">' + product.name + '</h1>' +
          '<p class="detail-rating">★★★★★ ' + product.rating + ' Rating | ' + product.reviews + ' Reviews | Brand: ' + product.brand + '</p>' +
          '<div class="detail-price-panel">' +
            '<span class="current-price">' + formatPrice(product.price) + '</span>' +
            '<span class="original-price">' + formatPrice(product.originalPrice) + '</span>' +
            '<span class="discount-tag">' + product.discount + ' Off</span>' +
          '</div>' +
          '<p class="detail-desc">' + product.description + '</p>' +
          '<div class="quantity-box">' +
            '<span class="qty-label">Quantity:</span>' +
            '<button type="button" class="qty-btn" id="detail-qty-minus">&minus;</button>' +
            '<input type="text" class="qty-input" id="detail-qty-input" value="1" readonly>' +
            '<button type="button" class="qty-btn" id="detail-qty-plus">&plus;</button>' +
          '</div>' +
          '<div class="action-buttons">' +
            '<button type="button" class="btn btn-primary btn-add-main" id="detail-add-btn">Add to Cart</button>' +
            '<button type="button" class="btn btn-buy" id="detail-buy-btn">Buy Now</button>' +
          '</div>' +
          '<div class="delivery-box">' +
            '<div class="delivery-title">Delivery & Return Services</div>' +
            '<ul class="delivery-list">' +
              '<li>📍 <strong>Delivery:</strong> Lahore, Punjab &bull; Standard 2-4 days (' + formatPrice(DELIVERY_FEE) + ')</li>' +
              '<li>💵 <strong>Payment:</strong> Cash on Delivery Available</li>' +
              '<li>🛡️ <strong>Warranty:</strong> 1 Year Official Brand Warranty</li>' +
              '<li>🔄 <strong>Returns:</strong> 14 Days Free Return</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<section class="detail-card">' +
      '<h2 class="section-title" style="margin-top: 0;">Product Specifications</h2>' +
      '<ul class="spec-list">' + specsHtml + '</ul>' +
    '</section>';

  const qtyInput = document.getElementById("detail-qty-input");
  const minusBtn = document.getElementById("detail-qty-minus");
  const plusBtn = document.getElementById("detail-qty-plus");
  const addBtn = document.getElementById("detail-add-btn");
  const buyBtn = document.getElementById("detail-buy-btn");

  minusBtn.addEventListener("click", function () {
    const current = Number(qtyInput.value);
    if (current > 1) {
      qtyInput.value = current - 1;
    }
  });

  plusBtn.addEventListener("click", function () {
    const current = Number(qtyInput.value);
    qtyInput.value = current + 1;
  });

  addBtn.addEventListener("click", function () {
    addToCart(product, Number(qtyInput.value));
  });

  buyBtn.addEventListener("click", function () {
    addToCart(product, Number(qtyInput.value));
    window.location.href = "cart.html";
  });
}

function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  if (!container) {
    return;
  }

  const itemCountEl = document.getElementById("summary-item-count");
  const subtotalEl = document.getElementById("summary-subtotal");
  const shippingEl = document.getElementById("summary-shipping");
  const totalEl = document.getElementById("summary-total");

  const totalItems = getCartCount();
  const subtotal = getCartSubtotal();
  let shipping = 0;
  if (cart.length > 0) {
    shipping = DELIVERY_FEE;
  }
  const grandTotal = subtotal + shipping;

  if (itemCountEl) itemCountEl.textContent = totalItems;
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl) shippingEl.textContent = formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(grandTotal);

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="empty-cart-box">' +
        '<p>Your cart is currently empty.</p>' +
        '<a href="index.html" class="btn btn-primary">Continue Shopping</a>' +
      '</div>';
    return;
  }

  let html = "";
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    html +=
      '<div class="cart-item-row">' +
        '<img src="' + item.image + '" alt="' + item.name + '" class="cart-item-img">' +
        '<div class="cart-item-info">' +
          '<a href="product.html?id=' + item.id + '" class="cart-item-title">' + item.name + '</a>' +
          '<div class="cart-item-price">' + formatPrice(item.price) + '</div>' +
        '</div>' +
        '<div class="cart-item-controls">' +
          '<button type="button" class="qty-btn cart-dec-btn">&minus;</button>' +
          '<input type="text" class="qty-input" value="' + item.quantity + '" readonly>' +
          '<button type="button" class="qty-btn cart-inc-btn">&plus;</button>' +
        '</div>' +
        '<div class="cart-item-subtotal">' + formatPrice(item.price * item.quantity) + '</div>' +
        '<button type="button" class="btn-remove cart-remove-btn">Remove</button>' +
      '</div>';
  }
  container.innerHTML = html;

  const decButtons = container.querySelectorAll(".cart-dec-btn");
  const incButtons = container.querySelectorAll(".cart-inc-btn");
  const removeButtons = container.querySelectorAll(".cart-remove-btn");

  for (let i = 0; i < cart.length; i++) {
    const productId = cart[i].id;
    decButtons[i].addEventListener("click", function () {
      updateCartQuantity(productId, -1);
    });
    incButtons[i].addEventListener("click", function () {
      updateCartQuantity(productId, 1);
    });
    removeButtons[i].addEventListener("click", function () {
      removeFromCart(productId);
    });
  }
}

function setFieldError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);

  if (input) {
    if (message !== "") {
      input.classList.add("is-invalid");
    } else {
      input.classList.remove("is-invalid");
    }
  }
  if (error) {
    error.textContent = message;
  }
}

function validateCheckoutForm() {
  const name = document.getElementById("customer-name").value.trim();
  const email = document.getElementById("customer-email").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const address = document.getElementById("customer-address").value.trim();

  const nameRegex = /^[A-Za-z\s.'-]{2,60}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^(?:\+92|0)?3\d{2}[-\s]?\d{7}$/;
  const addressRegex = /^.{10,200}$/;

  let valid = true;

  if (!nameRegex.test(name)) {
    setFieldError("customer-name", "error-name", "Enter a valid full name (at least 2 letters).");
    valid = false;
  } else {
    setFieldError("customer-name", "error-name", "");
  }

  if (!emailRegex.test(email)) {
    setFieldError("customer-email", "error-email", "Enter a valid email address (e.g. name@example.com).");
    valid = false;
  } else {
    setFieldError("customer-email", "error-email", "");
  }

  if (!phoneRegex.test(phone)) {
    setFieldError("customer-phone", "error-phone", "Enter a valid phone number (e.g. 0300-1234567 or +923001234567).");
    valid = false;
  } else {
    setFieldError("customer-phone", "error-phone", "");
  }

  if (!addressRegex.test(address)) {
    setFieldError("customer-address", "error-address", "Enter a complete address (at least 10 characters).");
    valid = false;
  } else {
    setFieldError("customer-address", "error-address", "");
  }

  return {
    valid: valid,
    name: name,
    email: email,
    phone: phone,
    address: address
  };
}

function setupCartPage() {
  const container = document.getElementById("cart-items-container");
  if (!container) {
    return;
  }

  renderCartPage();

  const form = document.getElementById("checkout-form");
  const confirmation = document.getElementById("order-confirmation");
  if (!form) {
    return;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    confirmation.hidden = true;

    if (cart.length === 0) {
      alert("Add at least one item to your cart before checking out.");
      return;
    }

    const result = validateCheckoutForm();
    if (!result.valid) {
      return;
    }

    const orderTotal = getCartSubtotal() + DELIVERY_FEE;
    const orderNumber = "DZ-" + Date.now().toString().slice(-6);

    confirmation.innerHTML =
      "<strong>Order Confirmed (" + orderNumber + ")</strong><br>" +
      "Thank you, " + result.name + ". Your order total is <strong>" + formatPrice(orderTotal) + "</strong>.<br>" +
      "Delivery to: " + result.address;
    confirmation.hidden = false;

    cart = [];
    saveCart();
    updateHeaderCartCount();
    renderCartPage();
    form.reset();
    alert("Order placed successfully!");
  });
}

async function init() {
  updateHeaderCartCount();
  setupSearch();
  setupCartPage();

  const grid = document.getElementById("product-grid");
  const detailRoot = document.getElementById("product-detail-root");
  if (!grid && !detailRoot) {
    return;
  }

  try {
    catalogProducts = await fetchProducts();
    renderProductGrid(catalogProducts);
    renderProductDetail(catalogProducts);
  } catch (error) {
    const msg = '<p class="status-msg">Could not load product data. Open this folder using Live Preview or a local server.</p>';
    if (grid) grid.innerHTML = '<div class="col-12">' + msg + '</div>';
    if (detailRoot) detailRoot.innerHTML = '<section class="detail-card">' + msg + '</section>';
    console.error(error);
  }
}

document.addEventListener("DOMContentLoaded", init);
