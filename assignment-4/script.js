const API_BASE = "http://localhost:5000/api";
const CART_STORAGE_KEY = "daraz_assignment4_cart";
const TOKEN_STORAGE_KEY = "daraz_assignment4_token";
const USER_STORAGE_KEY = "daraz_assignment4_user";
const DELIVERY_FEE = 109;

let catalogProducts = [];
let cart = loadCart();

function formatPrice(amount) {
  return "Rs. " + amount;
}

function getProductId(product) {
  if (product.productId) {
    return product.productId;
  }
  return product.id;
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

function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

function getLoggedInUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function saveAuth(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function logout() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  updateHeaderAuth();
  alert("You have been logged out.");
  window.location.href = "index.html";
}

function updateHeaderAuth() {
  const container = document.getElementById("auth-links");
  if (!container) {
    return;
  }
  const user = getLoggedInUser();
  if (user && getToken() !== "") {
    container.innerHTML =
      '<span class="header-user-name">Hi, ' + user.name + '</span>' +
      '<button type="button" class="logout-btn" id="logout-btn">Logout</button>';
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", logout);
    }
  } else {
    container.innerHTML =
      '<a href="login.html" class="header-auth-link">Login</a>' +
      '<a href="register.html" class="header-auth-link">Register</a>';
  }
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
  const pid = getProductId(product);

  let found = false;
  cart = cart.map(function (item) {
    if (item.id === pid) {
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
      id: pid,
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
    const pid = getProductId(product);
    html += '<div class="col-12 col-sm-6 col-md-4 col-lg-3">' +
      '<article class="product-card">' +
      '<a href="product.html?id=' + pid + '">' +
      '<img src="' + product.image + '" alt="' + product.alt + '" class="product-img">' +
      '</a>' +
      '<a href="product.html?id=' + pid + '" class="product-title">' + product.name + '</a>' +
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

async function loadHomePage() {
  const grid = document.getElementById("product-grid");
  if (!grid) {
    return;
  }

  try {
    const response = await fetch(API_BASE + "/products");
    if (!response.ok) {
      throw new Error("API error");
    }
    catalogProducts = await response.json();
    renderProductGrid(catalogProducts);
  } catch (error) {
    grid.innerHTML = '<div class="col-12"><p class="status-msg">Could not connect to backend API at http://localhost:5000. Start the server folder first.</p></div>';
  }

  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  if (!searchInput) {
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

async function loadProductDetailPage() {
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

  try {
    const response = await fetch(API_BASE + "/products/" + requestedId);
    if (!response.ok) {
      root.innerHTML = '<section class="detail-card"><p class="status-msg">Product not found.</p></section>';
      return;
    }
    const product = await response.json();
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
  } catch (error) {
    root.innerHTML = '<section class="detail-card"><p class="status-msg">Could not load product from API. Start the backend server first.</p></section>';
  }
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
  const authNote = document.getElementById("checkout-auth-note");

  const user = getLoggedInUser();
  if (authNote) {
    if (user && getToken() !== "") {
      authNote.textContent = "Placing order as: " + user.name + " (" + user.email + ")";
    } else {
      authNote.innerHTML = 'Please <a href="login.html">login</a> before placing an order.';
    }
  }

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

  const user = getLoggedInUser();
  if (user) {
    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    if (nameInput && nameInput.value === "") nameInput.value = user.name;
    if (emailInput && emailInput.value === "") emailInput.value = user.email;
  }

  renderCartPage();

  const form = document.getElementById("checkout-form");
  const confirmation = document.getElementById("order-confirmation");
  if (!form) {
    return;
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    confirmation.hidden = true;

    if (cart.length === 0) {
      alert("Add at least one item to your cart before checking out.");
      return;
    }

    const token = getToken();
    if (token === "") {
      alert("Please login first to place an order.");
      window.location.href = "login.html";
      return;
    }

    const result = validateCheckoutForm();
    if (!result.valid) {
      return;
    }

    try {
      const response = await fetch(API_BASE + "/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          items: cart,
          name: result.name,
          email: result.email,
          phone: result.phone,
          address: result.address
        })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Order failed.");
        return;
      }

      confirmation.innerHTML =
        "<strong>Order Confirmed (" + data.orderId + ")</strong><br>" +
        "Thank you, " + result.name + ". Your order total is <strong>" + formatPrice(data.total) + "</strong>.<br>" +
        "Delivery to: " + result.address;
      confirmation.hidden = false;

      cart = [];
      saveCart();
      updateHeaderCartCount();
      renderCartPage();
      form.reset();
      alert("Order placed successfully!");
    } catch (error) {
      alert("Could not reach the backend server.");
    }
  });
}

function setupLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let valid = true;

    if (!emailRegex.test(email)) {
      setFieldError("login-email", "error-login-email", "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError("login-email", "error-login-email", "");
    }

    if (password === "") {
      setFieldError("login-password", "error-login-password", "Password is required.");
      valid = false;
    } else {
      setFieldError("login-password", "error-login-password", "");
    }

    if (!valid) {
      return;
    }

    try {
      const response = await fetch(API_BASE + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Login failed.");
        return;
      }

      saveAuth(data.token, data.user);
      alert("Welcome back, " + data.user.name + "!");
      window.location.href = "index.html";
    } catch (error) {
      alert("Could not reach the backend server.");
    }
  });
}

function setupRegisterPage() {
  const form = document.getElementById("register-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    const nameRegex = /^[A-Za-z\s.'-]{2,60}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let valid = true;

    if (!nameRegex.test(name)) {
      setFieldError("register-name", "error-register-name", "Enter a valid full name.");
      valid = false;
    } else {
      setFieldError("register-name", "error-register-name", "");
    }

    if (!emailRegex.test(email)) {
      setFieldError("register-email", "error-register-email", "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError("register-email", "error-register-email", "");
    }

    if (password.length < 6) {
      setFieldError("register-password", "error-register-password", "Password must be at least 6 characters.");
      valid = false;
    } else {
      setFieldError("register-password", "error-register-password", "");
    }

    if (!valid) {
      return;
    }

    try {
      const response = await fetch(API_BASE + "/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, email: email, password: password })
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Registration failed.");
        return;
      }

      saveAuth(data.token, data.user);
      alert("Account created! Welcome, " + data.user.name + ".");
      window.location.href = "index.html";
    } catch (error) {
      alert("Could not reach the backend server.");
    }
  });
}

function init() {
  updateHeaderCartCount();
  updateHeaderAuth();
  loadHomePage();
  loadProductDetailPage();
  setupCartPage();
  setupLoginPage();
  setupRegisterPage();
}

document.addEventListener("DOMContentLoaded", init);
