// Hansh Cafe & Co - Application Controller & View Manager

import { apiService } from "./apiService.js";
import { CAFE_INFO } from "./db.js";

// --- STATE MANAGEMENT ---
let cart = [];
let currentUser = JSON.parse(localStorage.getItem("hansh_session_user")) || null;
let currentTrackingOrderId = localStorage.getItem("hansh_tracking_order_id") || null;

let activeCustomerScreen = "home"; // home, menu, cart, reserve, loyalty, contact, search, tracking, reviews, gallery
let activeAdminTab = "analytics"; // analytics, orders, menu, reservations, coupons, inventory, customers

// Temporary store for active coupon
let activeCoupon = null;

// --- DOM ELEMENTS CACHE ---
const dom = {
  // Showcase Pane Layouts
  paneSimulator: document.getElementById("pane-simulator"),
  paneDashboard: document.getElementById("pane-dashboard"),
  btnShowBoth: document.getElementById("btn-show-both"),
  btnShowMobile: document.getElementById("btn-show-mobile"),
  btnShowAdmin: document.getElementById("btn-show-admin"),
  btnThemeToggle: document.getElementById("btn-theme-toggle"),
  
  // Mobile Frame Elements
  mobileViewport: document.getElementById("mobile-viewport"),
  mobileNavbar: document.getElementById("mobile-navbar"),
  cartBadge: document.getElementById("cart-badge"),
  simTime: document.getElementById("sim-time"),
  
  // Admin Elements
  adminNavbar: document.getElementById("admin-navbar"),
  adminViewport: document.getElementById("admin-viewport"),
  
  // Toast Elements
  toastNotify: document.getElementById("toast-notify"),
  toastTitle: document.getElementById("toast-title"),
  toastMessage: document.getElementById("toast-message")
};

// --- INITIALIZE APP ---
document.addEventListener("DOMContentLoaded", () => {
  // Update simulated phone clock
  updateSimulatedClock();
  setInterval(updateSimulatedClock, 60000);
  
  // Showcase pane toggles
  setupShowcaseToggles();
  
  // Screen/Tab Navigations
  setupNavigations();
  
  // Event listeners for real-time simulation
  setupRealtimeListeners();
  
  // Initial Renders
  renderCustomerScreen();
  renderAdminTab();
  
  // Sync Badge
  updateCartBadge();
  
  // Initialize Lucide Icons initially
  setTimeout(() => {
    if (window.lucide) window.lucide.createIcons();
  }, 100);
});

// Update Simulated Clock on Phone Notch
function updateSimulatedClock() {
  const now = new Date();
  let hrs = now.getHours();
  let mins = now.getMinutes();
  hrs = hrs < 10 ? "0" + hrs : hrs;
  mins = mins < 10 ? "0" + mins : mins;
  if (dom.simTime) dom.simTime.textContent = `${hrs}:${mins}`;
}

// Layout Switcher functions for premium demo presentation
function setupShowcaseToggles() {
  dom.btnShowBoth.addEventListener("click", () => {
    setPaneActive(dom.btnShowBoth);
    dom.paneSimulator.style.display = "flex";
    dom.paneDashboard.style.display = "flex";
    document.querySelector(".showcase-container").style.gridTemplateColumns = "460px 1fr";
  });
  
  dom.btnShowMobile.addEventListener("click", () => {
    setPaneActive(dom.btnShowMobile);
    dom.paneSimulator.style.display = "flex";
    dom.paneDashboard.style.display = "none";
    document.querySelector(".showcase-container").style.gridTemplateColumns = "1fr";
  });
  
  dom.btnShowAdmin.addEventListener("click", () => {
    setPaneActive(dom.btnShowAdmin);
    dom.paneSimulator.style.display = "none";
    dom.paneDashboard.style.display = "flex";
    document.querySelector(".showcase-container").style.gridTemplateColumns = "1fr";
  });
  
  dom.btnThemeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    dom.btnThemeToggle.innerHTML = isLight 
      ? '<i data-lucide="moon"></i> Theme' 
      : '<i data-lucide="sun"></i> Theme';
    if (window.lucide) window.lucide.createIcons();
  });
}

function setPaneActive(activeBtn) {
  [dom.btnShowBoth, dom.btnShowMobile, dom.btnShowAdmin].forEach(btn => {
    btn.classList.remove("active");
  });
  activeBtn.classList.add("active");
}

function setupNavigations() {
  // Mobile Nav Click
  dom.mobileNavbar.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", (e) => {
      const screen = item.getAttribute("data-screen");
      
      // Update active nav button class
      dom.mobileNavbar.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      switchCustomerScreen(screen);
    });
  });
  
  // Admin Nav Click
  dom.adminNavbar.querySelectorAll(".admin-nav-item").forEach(item => {
    item.addEventListener("click", () => {
      const tab = item.getAttribute("data-tab");
      dom.adminNavbar.querySelectorAll(".admin-nav-item").forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      activeAdminTab = tab;
      renderAdminTab();
    });
  });
}

// Switch Customer Mobile Screen
function switchCustomerScreen(screen) {
  activeCustomerScreen = screen;
  
  // Match navbar active highlight (in case switched programmatically, e.g. details -> cart)
  dom.mobileNavbar.querySelectorAll(".nav-item").forEach(item => {
    if (item.getAttribute("data-screen") === screen) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
  
  renderCustomerScreen();
}

// --- REAL-TIME CUSTOM EVENTS (SIMULATOR LINK) ---
function setupRealtimeListeners() {
  // Customer places new order -> notify admin
  window.addEventListener("hansh_new_order", (e) => {
    const order = e.detail;
    showToast("New Order Placed!", `Order ID: ${order.id} | total: ₹${order.total} | ${order.customerName}`);
    
    // Refresh admin views if currently active
    if (activeAdminTab === "orders") renderAdminTab();
    if (activeAdminTab === "analytics") renderAdminTab();
  });

  // Admin updates order status -> notify customer
  window.addEventListener("hansh_order_status_changed", (e) => {
    const { orderId, status } = e.detail;
    if (currentTrackingOrderId === orderId) {
      showToast("Order Status Updated!", `Your order ${orderId} is now: ${status.toUpperCase()}`);
      if (activeCustomerScreen === "tracking") {
        renderCustomerScreen(); // refresh tracking timeline
      }
    }
    // Refresh admin orders tab if on it
    if (activeAdminTab === "orders") renderAdminTab();
  });
  
  // Customer books a table -> notify admin
  window.addEventListener("hansh_new_reservation", (e) => {
    const res = e.detail;
    showToast("New Booking Alert!", `Table for ${res.guestCount} guests by ${res.customerName} on ${res.date}`);
    if (activeAdminTab === "reservations") renderAdminTab();
  });

  // Admin updates reservation status -> notify user
  window.addEventListener("hansh_reservation_updated", (e) => {
    showToast("Booking Status Updated!", `Table reservation status changed to ${e.detail.status.toUpperCase()}`);
    if (activeCustomerScreen === "reserve") renderCustomerScreen();
    if (activeAdminTab === "reservations") renderAdminTab();
  });
  
  // Admin updates points manually
  window.addEventListener("hansh_user_points_updated", (e) => {
    if (currentUser && currentUser.phone === e.detail.phone) {
      currentUser.points = e.detail.newPoints;
      localStorage.setItem("hansh_session_user", JSON.stringify(currentUser));
      if (activeCustomerScreen === "loyalty") renderCustomerScreen();
    }
  });

  // Customer adds new review
  window.addEventListener("hansh_new_review", (e) => {
    showToast("New Review Submitted!", `${e.detail.customerName} gave ${e.detail.rating} stars`);
    if (activeCustomerScreen === "reviews") renderCustomerScreen();
  });
}

function showToast(title, message) {
  dom.toastTitle.textContent = title;
  dom.toastMessage.textContent = message;
  dom.toastNotify.classList.add("show");
  
  // Play subtle ding sound
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.connect(gain);
    gain.connect(context.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, context.currentTime); // C5 note
    gain.gain.setValueAtTime(0.1, context.currentTime);
    osc.start();
    osc.stop(context.currentTime + 0.15);
  } catch (e) {}

  setTimeout(() => {
    dom.toastNotify.classList.remove("show");
  }, 4000);
}

// --- CART STATE ACTIONS ---
function addToCart(item) {
  const idx = cart.findIndex(c => c.item.id === item.id);
  if (idx !== -1) {
    cart[idx].quantity += 1;
  } else {
    cart.push({ item, quantity: 1 });
  }
  updateCartBadge();
  renderCustomerScreen(); // refresh current screen to update quantities
}

function updateCartQty(itemId, adjustment) {
  const idx = cart.findIndex(c => c.item.id === itemId);
  if (idx !== -1) {
    cart[idx].quantity += adjustment;
    if (cart[idx].quantity <= 0) {
      cart.splice(idx, 1);
    }
  }
  updateCartBadge();
  renderCustomerScreen();
}

function updateCartBadge() {
  const totalCount = cart.reduce((sum, current) => sum + current.quantity, 0);
  if (totalCount > 0) {
    dom.cartBadge.textContent = totalCount;
    dom.cartBadge.style.display = "block";
  } else {
    dom.cartBadge.style.display = "none";
  }
}

// --- RENDER CUSTOMER APPS ---
async function renderCustomerScreen() {
  dom.mobileViewport.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; color:var(--color-primary-pink);"><i data-lucide="loader" class="animate-spin" style="animation: spin 1s linear infinite;"></i></div>`;
  if (window.lucide) window.lucide.createIcons();

  let html = "";
  
  switch (activeCustomerScreen) {
    case "home":
      html = await getCustomerHomeHTML();
      break;
    case "menu":
      html = await getCustomerMenuHTML();
      break;
    case "cart":
      html = await getCustomerCartHTML();
      break;
    case "reserve":
      html = await getCustomerReserveHTML();
      break;
    case "loyalty":
      html = await getCustomerLoyaltyHTML();
      break;
    case "contact":
      html = await getCustomerContactHTML();
      break;
    case "search":
      html = await getCustomerSearchHTML();
      break;
    case "tracking":
      html = await getCustomerTrackingHTML();
      break;
    case "reviews":
      html = await getCustomerReviewsHTML();
      break;
    case "gallery":
      html = await getCustomerGalleryHTML();
      break;
    default:
      html = `<div>Screen not found.</div>`;
  }
  
  dom.mobileViewport.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();
  
  // Bind dynamic screen events
  bindCustomerEvents();
}

// Home screen templates
async function getCustomerHomeHTML() {
  const points = currentUser ? currentUser.points : 0;
  
  return `
    <!-- Header -->
    <div class="home-header">
      <div>
        <h2 style="font-size: 18px; line-height: 1.1;">Hey, ${currentUser ? currentUser.name.split(' ')[0] : 'Guest'}!</h2>
        <span style="font-size: 11px; color: var(--color-text-secondary);"><i data-lucide="map-pin" style="width:10px; height:10px; display:inline-block;"></i> Moodbidri, KA</span>
      </div>
      <div class="header-user-badge">
        ${currentUser ? `
          <div style="text-align: right;">
            <div style="font-size: 11px; font-weight: 700; color: var(--color-accent-yellow);">${points} Pts</div>
            <div style="font-size: 8px; text-transform: uppercase; color: var(--color-text-muted);">Gold Member</div>
          </div>
          <div class="avatar" id="btn-logout-trigger"><i data-lucide="log-out"></i></div>
        ` : `
          <button class="add-btn" id="btn-login-trigger">Login</button>
        `}
      </div>
    </div>
    
    <!-- App Banner -->
    <div style="padding: 0 20px; margin-bottom: 15px;">
      <div style="background: linear-gradient(135deg, var(--color-primary-pink), #2c121d); border-radius: var(--radius-md); padding: 18px; border: var(--border-glass); box-shadow: var(--shadow-neon-pink); display: flex; justify-content: space-between; align-items: center; position: relative; overflow: hidden;">
        <div style="z-index: 1;">
          <h3 style="font-size: 18px; margin-bottom: 4px; color: #fff;">Weekend Special!</h3>
          <p style="font-size: 11px; color: var(--color-accent-yellow); margin-bottom: 12px; font-weight: 600;">Get 15% Off Smash Burgers</p>
          <button class="add-btn" style="background:#fff; color:#000; border:none;" onclick="document.querySelector('[data-screen=\\'menu\\']').click();">Order Now</button>
        </div>
        <i data-lucide="flame" style="width: 70px; height: 70px; opacity: 0.15; position: absolute; right: 10px; color: var(--color-accent-yellow);"></i>
      </div>
    </div>
    
    <!-- Short Promos -->
    <div class="promo-carousel">
      <div class="promo-card">
        <span class="promo-tag">New Season</span>
        <h4 class="promo-title">Ghee Roast<br>Zinger Burger</h4>
        <span class="promo-code">Code: GHROAST</span>
      </div>
      <div class="promo-card" style="background: linear-gradient(135deg, #111 0%, #292415 100%); border-color: rgba(255, 215, 0, 0.15);">
        <span class="promo-tag" style="color: var(--color-primary-pink);">Free Coffee</span>
        <h4 class="promo-title" style="color: var(--color-accent-yellow);">Collect Loyalty<br>Rewards Points</h4>
        <span class="promo-code" style="color: var(--color-accent-yellow);">10 Pts = 1 ₹</span>
      </div>
    </div>
    
    <!-- Mini Menu Quick categories -->
    <div style="padding: 15px 20px 5px 20px; display: flex; justify-content: space-between; align-items: center;">
      <h3 style="font-size: 15px;">Featured Categories</h3>
      <span style="font-size: 11px; color: var(--color-primary-pink); cursor: pointer;" onclick="document.querySelector('[data-screen=\\'menu\\']').click();">See All</span>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; padding: 0 20px 15px 20px; text-align: center;">
      <div class="pay-opt" onclick="switchCategoryAndGo('CLASSIC BURGERS')" style="padding: 12px 6px;">
        <i data-lucide="sandwich" style="color: var(--color-primary-pink); margin-bottom: 4px;"></i>
        <div style="font-size: 9px; font-weight:700;">Burgers</div>
      </div>
      <div class="pay-opt" onclick="switchCategoryAndGo('BROASTED CHICKEN')" style="padding: 12px 6px;">
        <i data-lucide="chef-hat" style="color: var(--color-primary-pink); margin-bottom: 4px;"></i>
        <div style="font-size: 9px; font-weight:700;">Broasted</div>
      </div>
      <div class="pay-opt" onclick="switchCategoryAndGo('SHAKES')" style="padding: 12px 6px;">
        <i data-lucide="cup-soda" style="color: var(--color-primary-pink); margin-bottom: 4px;"></i>
        <div style="font-size: 9px; font-weight:700;">Shakes</div>
      </div>
      <div class="pay-opt" onclick="switchCategoryAndGo('PIZZA')" style="padding: 12px 6px;">
        <i data-lucide="pizza" style="color: var(--color-primary-pink); margin-bottom: 4px;"></i>
        <div style="font-size: 9px; font-weight:700;">Pizzas</div>
      </div>
    </div>

    <!-- Quick Navigation Links (Photo Gallery, Reviews, Tracking) -->
    <div style="padding: 0 20px 20px 20px; display: flex; flex-direction: column; gap: 8px;">
      <div class="food-card" id="btn-gallery-goto" style="padding: 12px; cursor: pointer; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <i data-lucide="image" style="color: var(--color-primary-pink);"></i>
          <div>
            <h4 style="font-size: 13px;">Photo Gallery</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">Take a look inside Hansh Cafe</p>
          </div>
        </div>
        <i data-lucide="chevron-right" style="width: 16px; height: 16px; color: var(--color-text-muted);"></i>
      </div>
      
      <div class="food-card" id="btn-reviews-goto" style="padding: 12px; cursor: pointer; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <i data-lucide="message-square" style="color: var(--color-accent-yellow);"></i>
          <div>
            <h4 style="font-size: 13px;">Customer Reviews</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">See what our community says</p>
          </div>
        </div>
        <i data-lucide="chevron-right" style="width: 16px; height: 16px; color: var(--color-text-muted);"></i>
      </div>
      
      ${currentTrackingOrderId ? `
        <div class="food-card" id="btn-tracking-goto" style="padding: 12px; cursor: pointer; align-items: center; justify-content: space-between; border-color: var(--color-success); background: rgba(16, 185, 129, 0.05);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <i data-lucide="package" style="color: var(--color-success);"></i>
            <div>
              <h4 style="font-size: 13px; color: var(--color-success);">Track Active Order</h4>
              <p style="font-size: 10px; color: var(--color-text-secondary);">Check status for ${currentTrackingOrderId}</p>
            </div>
          </div>
          <i data-lucide="chevron-right" style="width: 16px; height: 16px; color: var(--color-success);"></i>
        </div>
      ` : ""}
    </div>
  `;
}

// Menu Screen Template
let selectedCategory = "CLASSIC BURGERS";
async function getCustomerMenuHTML() {
  const menu = await apiService.getMenu();
  const categories = [...new Set(menu.map(item => item.category))];
  const items = menu.filter(item => item.category === selectedCategory && item.isAvailable !== false);
  
  return `
    <div style="padding: 15px 20px 5px 20px; display: flex; justify-content: space-between; align-items: center;">
      <h2 style="font-size: 20px;">Hansh Menu</h2>
      <button class="icon-btn" id="btn-search-trigger"><i data-lucide="search"></i></button>
    </div>
    
    <!-- Categories Pills -->
    <div class="categories-container">
      <div class="categories-scroll">
        ${categories.map(cat => `
          <span class="category-pill ${cat === selectedCategory ? 'active' : ''}" data-cat="${cat}">${cat}</span>
        `).join("")}
      </div>
    </div>
    
    <!-- Food Card list -->
    <div class="food-grid">
      ${items.map(item => {
        const cartItem = cart.find(c => c.item.id === item.id);
        const qty = cartItem ? cartItem.quantity : 0;
        
        return `
          <div class="food-card">
            <div class="food-img-container">
              <span class="${item.isVeg ? 'veg-icon' : 'nonveg-icon'}"></span>
              <img src="${item.image}" alt="${item.name}" class="food-img">
            </div>
            <div class="food-details">
              <div>
                <h4 class="food-title">${item.name}</h4>
                <p class="food-desc">${item.description || ''}</p>
              </div>
              <div class="food-row-footer">
                <span class="food-price">₹${item.price}</span>
                ${qty > 0 ? `
                  <div class="qty-selector">
                    <button class="qty-btn qty-minus" data-id="${item.id}">-</button>
                    <span class="qty-num">${qty}</span>
                    <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
                  </div>
                ` : `
                  <button class="add-btn add-to-cart-trigger" data-id="${item.id}">ADD</button>
                `}
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

// Search screen
let searchQuery = "";
async function getCustomerSearchHTML() {
  const menu = await apiService.getMenu();
  const filtered = searchQuery.trim() 
    ? menu.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
    
  return `
    <div class="search-container">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px;">
        <button class="icon-btn" id="btn-search-back"><i data-lucide="arrow-left"></i></button>
        <h2 style="font-size: 18px;">Search Menu</h2>
      </div>
      <div class="search-input-wrapper">
        <i data-lucide="search" class="search-icon" style="width: 18px; height: 18px;"></i>
        <input type="text" class="search-box" id="search-box-input" placeholder="Search burgers, shakes, pizzas..." value="${searchQuery}">
      </div>
    </div>
    
    <div class="food-grid">
      ${searchQuery.trim() === "" ? `
        <div style="text-align: center; padding: 40px; color: var(--color-text-muted);">
          <i data-lucide="utensils" style="width: 48px; height: 48px; margin-bottom: 12px;"></i>
          <p>Type above to search the delicious menu items of Hansh Cafe</p>
        </div>
      ` : filtered.length === 0 ? `
        <div style="text-align: center; padding: 40px; color: var(--color-text-muted);">
          <i data-lucide="frown" style="width: 48px; height: 48px; margin-bottom: 12px;"></i>
          <p>No items found for "${searchQuery}"</p>
        </div>
      ` : filtered.map(item => {
        const cartItem = cart.find(c => c.item.id === item.id);
        const qty = cartItem ? cartItem.quantity : 0;
        
        return `
          <div class="food-card">
            <div class="food-img-container">
              <span class="${item.isVeg ? 'veg-icon' : 'nonveg-icon'}"></span>
              <img src="${item.image}" alt="${item.name}" class="food-img">
            </div>
            <div class="food-details">
              <div>
                <h4 class="food-title">${item.name}</h4>
                <p class="food-desc">${item.description}</p>
              </div>
              <div class="food-row-footer">
                <span class="food-price">₹${item.price}</span>
                ${qty > 0 ? `
                  <div class="qty-selector">
                    <button class="qty-btn qty-minus" data-id="${item.id}">-</button>
                    <span class="qty-num">${qty}</span>
                    <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
                  </div>
                ` : `
                  <button class="add-btn add-to-cart-trigger" data-id="${item.id}">ADD</button>
                `}
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

// Cart View html
let paymentMethod = "upi"; // upi, cash
let upiApp = "gpay"; // gpay, phonepe, paytm
let sendWhatsAppMsg = true;

async function getCustomerCartHTML() {
  if (cart.length === 0) {
    return `
      <div class="cart-header">
        <h2 style="font-size: 20px;">My Cart</h2>
      </div>
      <div style="text-align: center; padding: 60px 20px; color: var(--color-text-muted);">
        <i data-lucide="shopping-bag" style="width: 64px; height: 64px; margin-bottom: 15px; color: var(--color-text-muted);"></i>
        <h3 style="color: var(--color-text-primary); margin-bottom: 8px;">Your cart is empty</h3>
        <p style="font-size: 12px; margin-bottom: 24px;">Add delicious food from our menu to start ordering.</p>
        <button class="place-order-btn" style="margin: 0; display: inline-block; padding: 10px 24px;" onclick="document.querySelector('[data-screen=\\'menu\\']').click();">Browse Menu</button>
      </div>
    `;
  }
  
  const subtotal = cart.reduce((sum, item) => sum + (item.item.price * item.quantity), 0);
  let discount = 0;
  if (activeCoupon) {
    if (subtotal >= activeCoupon.minOrder) {
      discount = Math.min((subtotal * activeCoupon.discountPercentage) / 100, activeCoupon.maxDiscount);
    } else {
      activeCoupon = null; // Reset if below threshold
    }
  }
  const total = subtotal - discount;
  
  return `
    <div class="cart-header">
      <h2 style="font-size: 20px;">My Cart</h2>
      <span style="font-size: 12px; color: var(--color-primary-pink); cursor: pointer;" id="btn-clear-cart">Clear All</span>
    </div>
    
    <!-- Order Type Selection -->
    <div style="padding: 15px 20px 5px 20px;">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: rgba(0, 0, 0, 0.2); padding: 4px; border-radius: var(--radius-sm);">
        <button class="pay-opt active" id="type-dine" style="padding: 6px; border:none; margin:0;">Dine-In / Table</button>
        <button class="pay-opt" id="type-takeaway" style="padding: 6px; border:none; margin:0; background:none; color:var(--color-text-secondary);">Takeaway</button>
      </div>
    </div>
    
    <!-- Table Number selection (only for dine in) -->
    <div id="table-number-row" style="padding: 10px 20px 0 20px;">
      <div class="form-group">
        <label class="form-label">Table Number (Or QR Scan code)</label>
        <input type="text" class="form-input" id="cart-table-num" placeholder="Enter Table Number (e.g. 05)" value="03" style="padding: 8px;">
      </div>
    </div>

    <!-- Items list -->
    <div class="cart-items-list">
      ${cart.map(c => `
        <div class="cart-item">
          <div>
            <div class="cart-item-name">${c.item.name}</div>
            <div style="font-size: 11px; color: var(--color-text-muted);">₹${c.item.price} &times; ${c.quantity}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <span class="cart-item-price">₹${c.item.price * c.quantity}</span>
            <div class="qty-selector" style="transform: scale(0.9);">
              <button class="qty-btn qty-minus" data-id="${c.item.id}">-</button>
              <span class="qty-num">${c.quantity}</span>
              <button class="qty-btn qty-plus" data-id="${c.item.id}">+</button>
            </div>
          </div>
        </div>
      `).join("")}
    </div>
    
    <!-- Coupon / Offers -->
    <div class="coupon-section" style="padding: 0 20px;">
      <input type="text" class="coupon-input" id="coupon-box" placeholder="Enter promo code" value="${activeCoupon ? activeCoupon.code : ''}">
      <button class="apply-coupon-btn" id="btn-apply-coupon">${activeCoupon ? 'REMOVE' : 'APPLY'}</button>
    </div>
    ${activeCoupon ? `
      <div style="font-size: 11px; color: var(--color-success); padding: 0 20px 10px 20px;">Code ${activeCoupon.code} applied! Saved ₹${discount}.</div>
    ` : ""}
    
    <!-- Summary -->
    <div class="cart-summary">
      <div class="summary-row">
        <span>Subtotal</span>
        <span>₹${subtotal}</span>
      </div>
      ${discount > 0 ? `
        <div class="summary-row" style="color: var(--color-success);">
          <span>Promo Discount</span>
          <span>-₹${discount}</span>
        </div>
      ` : ""}
      <div class="summary-row total">
        <span>Total Amount</span>
        <span style="color: var(--color-accent-yellow);">₹${total}</span>
      </div>
    </div>
    
    <!-- Payment Selector -->
    <div class="payment-selector">
      <div class="payment-title">Payment Mode</div>
      <div class="payment-grid">
        <div class="pay-opt ${paymentMethod === 'upi' ? 'active' : ''}" id="pay-upi">UPI Online</div>
        <div class="pay-opt ${paymentMethod === 'cash' ? 'active' : ''}" id="pay-cash">Pay at Counter</div>
      </div>
    </div>
    
    <!-- UPI Details -->
    ${paymentMethod === 'upi' ? `
      <div style="padding: 0 20px 15px 20px;">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; text-align: center;">
          <div class="pay-opt ${upiApp === 'gpay' ? 'active' : ''}" id="upi-gpay" style="padding: 6px; font-size:10px;">G-Pay</div>
          <div class="pay-opt ${upiApp === 'phonepe' ? 'active' : ''}" id="upi-phonepe" style="padding: 6px; font-size:10px;">PhonePe</div>
          <div class="pay-opt ${upiApp === 'paytm' ? 'active' : ''}" id="upi-paytm" style="padding: 6px; font-size:10px;">Paytm</div>
        </div>
      </div>
    ` : ""}
    
    <!-- WhatsApp ordering toggle -->
    <div class="whatsapp-checkbox">
      <input type="checkbox" id="whatsapp-toggle" ${sendWhatsAppMsg ? 'checked' : ''} style="accent-color: var(--color-primary-pink);">
      <label for="whatsapp-toggle">Send order details copy to WhatsApp</label>
    </div>
    
    <!-- Place Order Button -->
    <button class="place-order-btn" id="btn-place-order">Proceed to Checkout (₹${total})</button>
  `;
}

// Table booking page
async function getCustomerReserveHTML() {
  const reservations = await apiService.getReservations();
  
  // Show reservations from this customer if phone matches
  const phone = currentUser ? currentUser.phone : "";
  const myBookings = reservations.filter(r => r.customerPhone === phone);
  
  return `
    <div style="padding: 15px 20px 5px 20px;">
      <h2 style="font-size: 20px;">Table Reservation</h2>
      <p style="font-size: 11px; color: var(--color-text-secondary);">Book a table at Hansh Cafe & Co, Moodbidri</p>
    </div>
    
    <form class="reservation-form" id="res-form">
      <div class="form-group">
        <label class="form-label">Full Name</label>
        <input type="text" class="form-input" id="res-name" placeholder="Your Name" value="${currentUser ? currentUser.name : ''}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Phone Number</label>
        <input type="tel" class="form-input" id="res-phone" placeholder="Phone Number" value="${currentUser ? currentUser.phone : ''}" required>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <div class="form-group">
          <label class="form-label">No. of Guests</label>
          <select class="form-input" id="res-guests">
            <option value="2">2 Guests</option>
            <option value="4" selected>4 Guests</option>
            <option value="6">6 Guests</option>
            <option value="8">8 Guests</option>
            <option value="10">10+ Guests</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Booking Date</label>
          <input type="date" class="form-input" id="res-date" value="2026-06-12" required>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Preferred Time Slot</label>
        <select class="form-input" id="res-time">
          <option value="17:00">5:00 PM</option>
          <option value="18:00">6:00 PM</option>
          <option value="19:00" selected>7:00 PM</option>
          <option value="20:00">8:00 PM</option>
          <option value="21:00">9:00 PM</option>
          <option value="22:00">10:00 PM</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Special Requests (Optional)</label>
        <textarea class="form-input" id="res-notes" rows="2" placeholder="e.g. Birthday decoration, corner table..." style="resize:none;"></textarea>
      </div>
      
      <button type="submit" class="place-order-btn" style="margin: 5px 0 0 0;">Confirm Table Booking</button>
    </form>
    
    <!-- Active customer reservations -->
    ${myBookings.length > 0 ? `
      <div style="padding: 10px 20px 20px 20px;">
        <h3 style="font-size: 14px; margin-bottom: 10px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 12px;">Your Bookings</h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${myBookings.map(b => `
            <div class="cart-item" style="flex-direction: column; align-items: flex-start; gap: 6px;">
              <div style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
                <span style="font-weight: 700; font-size: 12px; color: var(--color-accent-yellow);">${b.guestCount} Guests - Table Booked</span>
                <span class="status-badge ${b.status}">${b.status}</span>
              </div>
              <div style="font-size: 11px; color: var(--color-text-secondary); width: 100%; display: flex; justify-content: space-between;">
                <span>Date: ${b.date} | Time: ${b.time}</span>
                <span>ID: ${b.id}</span>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    ` : ""}
  `;
}

// Loyalty rewards screen
async function getCustomerLoyaltyHTML() {
  if (!currentUser) {
    return `
      <div style="padding: 40px 20px; text-align: center; color: var(--color-text-muted);">
        <i data-lucide="award" style="width: 64px; height: 64px; margin-bottom: 15px; color: var(--color-text-muted);"></i>
        <h3 style="color: var(--color-text-primary); margin-bottom: 8px;">Loyalty Rewards Program</h3>
        <p style="font-size: 12px; margin-bottom: 24px;">Unlock point redemptions, exclusive membership discounts, and special coupons.</p>
        <button class="place-order-btn" style="margin: 0; display: inline-block;" id="btn-login-trigger">Join / Login Now</button>
      </div>
    `;
  }
  
  const points = currentUser.points;
  let tier = "Bronze";
  let tierPercent = (points / 100) * 100;
  let nextTier = "Silver";
  let pointsToNext = 100 - points;
  
  if (points >= 100 && points < 250) {
    tier = "Silver";
    tierPercent = ((points - 100) / 150) * 100;
    nextTier = "Gold";
    pointsToNext = 250 - points;
  } else if (points >= 250) {
    tier = "Gold";
    tierPercent = 100;
    nextTier = "Platinum";
    pointsToNext = 500 - points;
  }
  
  return `
    <div style="padding: 15px 20px 0 20px; text-align: center;">
      <h2 style="font-size: 20px;">Loyalty Rewards</h2>
      <p style="font-size: 11px; color: var(--color-text-secondary);">Earn 1 point for every ₹10 spent at Hansh Cafe</p>
    </div>
    
    <div class="loyalty-ring-container">
      <div class="loyalty-ring">
        <span class="loyalty-points">${points}</span>
        <span class="loyalty-label">Points</span>
      </div>
      <div class="loyalty-tier">${tier} Tier</div>
      <p style="font-size: 10px; color: var(--color-text-secondary); margin-top: 6px;">
        ${pointsToNext > 0 ? `${pointsToNext} points away from ${nextTier} tier` : 'You have achieved top tier status!'}
      </p>
    </div>
    
    <!-- Virtual Card Card Barcode -->
    <div style="padding: 0 20px 20px 20px;">
      <div style="background: #fff; color: #000; border-radius: var(--radius-md); padding: 15px; text-align: center; box-shadow: var(--shadow-box);">
        <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color:#ff2a7f; margin-bottom: 6px;">Hansh Member Card</div>
        <div style="font-size: 13px; font-weight: 800; margin-bottom: 8px;">${currentUser.name}</div>
        
        <!-- Fake Barcode -->
        <div style="font-family: monospace; font-size: 24px; letter-spacing: -2px; padding: 5px; background: repeating-linear-gradient(90deg, #000, #000 2px, #fff 2px, #fff 5px); height: 40px; width: 100%; border: 1px solid #ddd; margin: 0 auto 6px auto;"></div>
        
        <div style="font-size: 9px; color: #777;">ID: ${currentUser.phone.substring(0, 3)}-${currentUser.phone.substring(3, 6)}-${currentUser.phone.substring(6)}</div>
      </div>
    </div>
    
    <!-- Rewards List -->
    <div style="padding: 0 20px 20px 20px;">
      <h3 style="font-size: 14px; margin-bottom: 10px;">Redeemable Rewards</h3>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <div class="cart-item">
          <div>
            <div style="font-weight: 600; font-size: 12px;">Free Ginger Tea / Coffee</div>
            <div style="font-size: 10px; color: var(--color-text-secondary);">Redeem for 50 Points</div>
          </div>
          <button class="add-btn" style="font-size: 10px; border-color: var(--color-accent-yellow); color: var(--color-accent-yellow); background:none;" ${points < 50 ? 'disabled style="opacity:0.5;"' : 'onclick="redeemReward(\'Ginger Tea\', 50)"'}>Redeem</button>
        </div>
        
        <div class="cart-item">
          <div>
            <div style="font-weight: 600; font-size: 12px;">Free Classic French Fries</div>
            <div style="font-size: 10px; color: var(--color-text-secondary);">Redeem for 150 Points</div>
          </div>
          <button class="add-btn" style="font-size: 10px; border-color: var(--color-accent-yellow); color: var(--color-accent-yellow); background:none;" ${points < 150 ? 'disabled style="opacity:0.5;"' : 'onclick="redeemReward(\'French Fries\', 150)"'}>Redeem</button>
        </div>
        
        <div class="cart-item">
          <div>
            <div style="font-weight: 600; font-size: 12px;">Free Hansh Special loaded Burger</div>
            <div style="font-size: 10px; color: var(--color-text-secondary);">Redeem for 300 Points</div>
          </div>
          <button class="add-btn" style="font-size: 10px; border-color: var(--color-accent-yellow); color: var(--color-accent-yellow); background:none;" ${points < 300 ? 'disabled style="opacity:0.5;"' : 'onclick="redeemReward(\'Special Loaded Burger\', 300)"'}>Redeem</button>
        </div>
      </div>
    </div>
  `;
}

// Contact Page & Gallery link
async function getCustomerContactHTML() {
  return `
    <div class="contact-header">
      <div class="splash-logo" style="width: 60px; height: 60px; font-size: 20px; margin: 0 auto 10px auto;">H</div>
      <h2 style="font-size: 20px;">Hansh Cafe & Co.</h2>
      <p style="font-size: 11px; color: var(--color-accent-yellow);">${CAFE_INFO.tagline}</p>
    </div>
    
    <div class="contact-card">
      <div class="contact-row">
        <i data-lucide="map-pin"></i>
        <span>${CAFE_INFO.address}</span>
      </div>
      <div class="contact-row">
        <i data-lucide="clock"></i>
        <span>Open Daily: 11:30 AM - 11:00 PM</span>
      </div>
      <div class="contact-row">
        <i data-lucide="phone"></i>
        <span>${CAFE_INFO.contact.join(", ")}</span>
      </div>
    </div>
    
    <!-- Map Section -->
    <div style="padding: 0 20px 15px 20px;">
      <div class="mock-map">
        <div style="text-align: center; z-index: 10;">
          <i data-lucide="map-pin" class="map-pin"></i>
          <div style="font-weight: 700; margin-top: 6px;">Hansh Cafe & Co</div>
          <div style="font-size: 9px; color: var(--color-text-secondary); margin-top: 2px;">Google Maps Integrated</div>
        </div>
        
        <!-- Fake grid background to look like a map -->
        <div style="position: absolute; inset:0; opacity: 0.1; background: radial-gradient(circle, #fff 10%, transparent 11%), repeating-linear-gradient(0deg, transparent, transparent 19px, #fff 19px, #fff 20px), repeating-linear-gradient(90deg, transparent, transparent 19px, #fff 19px, #fff 20px);"></div>
      </div>
    </div>
    
    <!-- Action buttons -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 0 20px 20px 20px;">
      <a href="tel:${CAFE_INFO.contact[0]}" class="pay-opt" style="padding: 10px 0; color: #fff;"><i data-lucide="phone-call" style="width:14px; height:14px; display:inline-block; vertical-align:middle; margin-right:6px;"></i> Call Cafe</a>
      <a href="https://api.whatsapp.com/send?phone=91${CAFE_INFO.contact[0]}" target="_blank" class="pay-opt" style="padding: 10px 0; color:#25D366; border-color:#25D366; background: rgba(37, 211, 102, 0.05);"><i data-lucide="message-circle" style="width:14px; height:14px; display:inline-block; vertical-align:middle; margin-right:6px;"></i> WhatsApp</a>
    </div>
  `;
}

// Order tracking view template
async function getCustomerTrackingHTML() {
  if (!currentTrackingOrderId) {
    return `<div style="padding: 40px; text-align: center;">No order is currently being tracked.</div>`;
  }
  
  const orders = await apiService.getOrders();
  const order = orders.find(o => o.id === currentTrackingOrderId);
  
  if (!order) {
    return `<div style="padding: 40px; text-align: center;">Order details not found.</div>`;
  }
  
  // Find step active status
  const statuses = ["received", "preparing", "ready", "completed"];
  const currentStepIdx = statuses.indexOf(order.orderStatus);
  
  return `
    <div style="padding: 15px 20px 0 20px; display: flex; align-items: center; gap: 12px;">
      <button class="icon-btn" onclick="switchCustomerScreen('home')"><i data-lucide="arrow-left"></i></button>
      <h2 style="font-size: 18px;">Order Tracking</h2>
    </div>
    
    <div style="margin: 15px 20px; background: var(--color-bg-card); border: var(--border-glass); border-radius: var(--radius-md); padding: 18px; text-align: center;">
      <div style="font-size: 11px; text-transform: uppercase; color: var(--color-text-secondary); letter-spacing: 1px;">Order ID</div>
      <div style="font-size: 22px; font-family: var(--font-header); font-weight: 800; color: var(--color-accent-yellow);">${order.id}</div>
      <div style="font-size: 11px; margin-top: 4px; color: var(--color-text-muted);">Placed at ${new Date(order.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
    </div>
    
    <!-- Timeline Stepper -->
    <div style="padding: 10px 30px 20px 30px; position: relative;">
      
      <!-- Stepper vertical bar -->
      <div style="position: absolute; left: 39px; top: 20px; bottom: 20px; width: 2px; background: rgba(255,255,255,0.05); z-index: 1;"></div>
      
      <!-- Stepper vertical bar active progression -->
      <div style="position: absolute; left: 39px; top: 20px; height: ${Math.max(0, currentStepIdx) * 60}px; width: 2px; background: var(--color-primary-pink); z-index: 2; transition: height 0.6s ease;"></div>
      
      <!-- Steps -->
      <div style="display: flex; flex-direction: column; gap: 30px; position: relative; z-index: 3;">
        
        <!-- Step 1: Received -->
        <div style="display: flex; gap: 20px; align-items: center;">
          <div style="width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; background: ${currentStepIdx >= 0 ? 'var(--color-primary-pink)' : '#1c1719'}; color: #fff; box-shadow: ${currentStepIdx >= 0 ? 'var(--shadow-neon-pink)' : 'none'};">
            ${currentStepIdx >= 0 ? '✓' : '1'}
          </div>
          <div>
            <h4 style="font-size: 13px; color: ${currentStepIdx >= 0 ? 'var(--color-text-primary)' : 'var(--color-text-muted)'};">Order Received</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">Kitchen has accepted your order.</p>
          </div>
        </div>

        <!-- Step 2: Preparing -->
        <div style="display: flex; gap: 20px; align-items: center;">
          <div style="width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; background: ${currentStepIdx >= 1 ? 'var(--color-primary-pink)' : '#1c1719'}; color: #fff; box-shadow: ${currentStepIdx >= 1 ? 'var(--shadow-neon-pink)' : 'none'};">
            ${currentStepIdx >= 1 ? '✓' : '2'}
          </div>
          <div>
            <h4 style="font-size: 13px; color: ${currentStepIdx >= 1 ? 'var(--color-text-primary)' : 'var(--color-text-muted)'};">Preparing Food</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">Chef is cooking your hot delicious meal.</p>
          </div>
        </div>

        <!-- Step 3: Out for Delivery / Ready -->
        <div style="display: flex; gap: 20px; align-items: center;">
          <div style="width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; background: ${currentStepIdx >= 2 ? 'var(--color-primary-pink)' : '#1c1719'}; color: #fff; box-shadow: ${currentStepIdx >= 2 ? 'var(--shadow-neon-pink)' : 'none'};">
            ${currentStepIdx >= 2 ? '✓' : '3'}
          </div>
          <div>
            <h4 style="font-size: 13px; color: ${currentStepIdx >= 2 ? 'var(--color-text-primary)' : 'var(--color-text-muted)'};">Ready for Pickup / Table</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">Collect from counter or table server.</p>
          </div>
        </div>

        <!-- Step 4: Completed -->
        <div style="display: flex; gap: 20px; align-items: center;">
          <div style="width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; background: ${currentStepIdx >= 3 ? 'var(--color-success)' : '#1c1719'}; color: #fff; box-shadow: ${currentStepIdx >= 3 ? '0 0 10px rgba(16, 185, 129, 0.4)' : 'none'};">
            ${currentStepIdx >= 3 ? '✓' : '4'}
          </div>
          <div>
            <h4 style="font-size: 13px; color: ${currentStepIdx >= 3 ? 'var(--color-success)' : 'var(--color-text-muted)'};">Served & Completed</h4>
            <p style="font-size: 10px; color: var(--color-text-secondary);">Enjoy your meal! Please rate us.</p>
          </div>
        </div>
        
      </div>
    </div>
    
    <!-- Summary block -->
    <div style="margin: 0 20px 20px 20px; background: var(--color-bg-card); border: var(--border-glass); border-radius: var(--radius-md); padding: 15px;">
      <h4 style="font-size: 13px; margin-bottom: 8px;">Order Details</h4>
      <div style="display: flex; flex-direction: column; gap: 6px;">
        ${order.items.map(item => `
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--color-text-secondary);">
            <span>${item.name} &times; ${item.quantity}</span>
            <span>₹${item.price * item.quantity}</span>
          </div>
        `).join("")}
        <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; border-top: 1px dashed rgba(255,255,255,0.05); padding-top: 6px; margin-top: 6px;">
          <span>Grand Total</span>
          <span style="color: var(--color-accent-yellow);">₹${order.total}</span>
        </div>
      </div>
    </div>
  `;
}

// Customer Reviews View Template
async function getCustomerReviewsHTML() {
  const reviews = await apiService.getReviews();
  
  return `
    <div style="padding: 15px 20px 5px 20px; display: flex; justify-content: space-between; align-items: center;">
      <div style="display: flex; align-items: center; gap: 12px;">
        <button class="icon-btn" onclick="switchCustomerScreen('home')"><i data-lucide="arrow-left"></i></button>
        <h2 style="font-size: 18px;">Customer Reviews</h2>
      </div>
      <button class="add-btn" id="btn-add-review-trigger">Add Review</button>
    </div>
    
    <!-- Add review form (Collapsible/Hidden by default) -->
    <div id="review-form-container" style="display: none; padding: 15px 20px; background: var(--color-bg-card); border-bottom: var(--border-glass);">
      <form id="new-review-form" style="display: flex; flex-direction: column; gap: 10px;">
        <div class="form-group">
          <label class="form-label">Your Name</label>
          <input type="text" class="form-input" id="rev-name" placeholder="Anonymous Customer" value="${currentUser ? currentUser.name : ''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Rating (Stars)</label>
          <select class="form-input" id="rev-rating" style="color: var(--color-accent-yellow);">
            <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
            <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
            <option value="3">⭐⭐⭐ (3 Stars)</option>
            <option value="2">⭐⭐ (2 Stars)</option>
            <option value="1">⭐ (1 Star)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Review comments</label>
          <textarea class="form-input" id="rev-comment" rows="2" placeholder="Write your feedback..." style="resize:none;" required></textarea>
        </div>
        <button type="submit" class="place-order-btn" style="margin: 5px 0 0 0; padding: 8px;">Submit Review</button>
      </form>
    </div>
    
    <div class="reviews-scroller">
      ${reviews.map(r => `
        <div class="review-item">
          <div class="review-header">
            <span style="font-weight: 700;">${r.customerName}</span>
            <span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
          </div>
          <p class="review-comment">${r.comment}</p>
          <div style="font-size: 9px; color: var(--color-text-muted); text-align: right; margin-top: 4px;">${r.date}</div>
        </div>
      `).join("")}
    </div>
  `;
}

// Photo Gallery template
async function getCustomerGalleryHTML() {
  const images = [
    { title: "Smash Burger", url: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500" },
    { title: "Juicy Broasted", url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500" },
    { title: "Ghee Roast Wrap", url: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500" },
    { title: "Creamy Shakes", url: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500" },
    { title: "Margherita Pizza", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500" },
    { title: "French Fries", url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500" }
  ];
  
  return `
    <div style="padding: 15px 20px 5px 20px; display: flex; align-items: center; gap: 12px;">
      <button class="icon-btn" onclick="switchCustomerScreen('home')"><i data-lucide="arrow-left"></i></button>
      <h2 style="font-size: 18px;">Photo Gallery</h2>
    </div>
    
    <div class="gallery-grid">
      ${images.map(img => `
        <div class="gallery-item" title="${img.title}">
          <img src="${img.url}" alt="${img.title}">
          <div style="position: absolute; bottom: 0; left: 0; width: 100%; background: linear-gradient(to top, rgba(0,0,0,0.8), transparent); padding: 8px; font-size: 10px; font-weight: 700; color: #fff;">${img.title}</div>
        </div>
      `).join("")}
    </div>
    
    <div style="padding: 0 20px 20px 20px; font-size: 11px; color: var(--color-text-secondary); text-align: center;">
      <p>Follow us on Instagram <strong>@hanshcafe_moodbidri</strong> for latest releases!</p>
    </div>
  `;
}

// Helper category search switch
window.switchCategoryAndGo = function(categoryName) {
  selectedCategory = categoryName;
  switchCustomerScreen("menu");
};

// Helper Reward Point claimer
window.redeemReward = async function(itemName, points) {
  if (!currentUser || currentUser.points < points) return;
  
  const ok = confirm(`Are you sure you want to spend ${points} loyalty points to claim a free ${itemName}?`);
  if (!ok) return;
  
  await apiService.adjustLoyaltyPoints(currentUser.phone, -points);
  alert(`Successfully claimed! Show this screen at the counter. A voucher for free "${itemName}" is activated.`);
  renderCustomerScreen();
};

// --- BIND CUSTOMER EVENTS ---
function bindCustomerEvents() {
  // Login flow trigger
  const loginTrigger = document.getElementById("btn-login-trigger");
  if (loginTrigger) {
    loginTrigger.addEventListener("click", () => {
      const phone = prompt("Enter phone number to join Loyalty Program (e.g. 7353101207):");
      if (!phone || phone.length < 10) return;
      const name = prompt("Enter your Name:");
      apiService.login(phone, name || "Guest Customer").then(user => {
        currentUser = user;
        localStorage.setItem("hansh_session_user", JSON.stringify(user));
        showToast("Logged In Successfully!", `Welcome back, ${user.name}!`);
        renderCustomerScreen();
        // Refresh admin views
        if (activeAdminTab === "customers") renderAdminTab();
      });
    });
  }
  
  // Logout flow trigger
  const logoutTrigger = document.getElementById("btn-logout-trigger");
  if (logoutTrigger) {
    logoutTrigger.addEventListener("click", () => {
      currentUser = null;
      localStorage.removeItem("hansh_session_user");
      showToast("Logged Out", "You have signed out of the loyalty program.");
      renderCustomerScreen();
    });
  }

  // Go to reviews
  const reviewsTrigger = document.getElementById("btn-reviews-goto");
  if (reviewsTrigger) {
    reviewsTrigger.addEventListener("click", () => {
      switchCustomerScreen("reviews");
    });
  }
  
  // Go to gallery
  const galleryTrigger = document.getElementById("btn-gallery-goto");
  if (galleryTrigger) {
    galleryTrigger.addEventListener("click", () => {
      switchCustomerScreen("gallery");
    });
  }
  
  // Go to tracking
  const trackingTrigger = document.getElementById("btn-tracking-goto");
  if (trackingTrigger) {
    trackingTrigger.addEventListener("click", () => {
      switchCustomerScreen("tracking");
    });
  }
  
  // Search Menu Trigger
  const searchTrigger = document.getElementById("btn-search-trigger");
  if (searchTrigger) {
    searchTrigger.addEventListener("click", () => {
      switchCustomerScreen("search");
    });
  }

  // Search input bind
  const searchBox = document.getElementById("search-box-input");
  if (searchBox) {
    searchBox.focus();
    searchBox.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderCustomerScreen(); // Re-render query
    });
  }

  // Search back btn
  const searchBack = document.getElementById("btn-search-back");
  if (searchBack) {
    searchBack.addEventListener("click", () => {
      searchQuery = "";
      switchCustomerScreen("menu");
    });
  }

  // Category selection pill Click
  dom.mobileViewport.querySelectorAll(".category-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      selectedCategory = pill.getAttribute("data-cat");
      renderCustomerScreen();
    });
  });

  // Food Item Click Add to Cart
  dom.mobileViewport.querySelectorAll(".add-to-cart-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const menu = await apiService.getMenu();
      const item = menu.find(i => i.id === id);
      if (item) addToCart(item);
    });
  });

  // Quantities handlers
  dom.mobileViewport.querySelectorAll(".qty-minus").forEach(btn => {
    btn.addEventListener("click", () => {
      updateCartQty(btn.getAttribute("data-id"), -1);
    });
  });
  
  dom.mobileViewport.querySelectorAll(".qty-plus").forEach(btn => {
    btn.addEventListener("click", () => {
      updateCartQty(btn.getAttribute("data-id"), 1);
    });
  });

  // Order type switcher
  const typeDine = document.getElementById("type-dine");
  const typeTakeaway = document.getElementById("type-takeaway");
  const tableRow = document.getElementById("table-number-row");
  
  if (typeDine && typeTakeaway) {
    typeDine.addEventListener("click", () => {
      typeDine.classList.add("active");
      typeDine.style.background = "";
      typeDine.style.color = "";
      
      typeTakeaway.classList.remove("active");
      typeTakeaway.style.background = "none";
      typeTakeaway.style.color = "var(--color-text-secondary)";
      if (tableRow) tableRow.style.display = "block";
    });
    
    typeTakeaway.addEventListener("click", () => {
      typeTakeaway.classList.add("active");
      typeTakeaway.style.background = "";
      typeTakeaway.style.color = "";
      
      typeDine.classList.remove("active");
      typeDine.style.background = "none";
      typeDine.style.color = "var(--color-text-secondary)";
      if (tableRow) tableRow.style.display = "none";
    });
  }

  // Apply Coupon Code
  const applyCouponBtn = document.getElementById("btn-apply-coupon");
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener("click", async () => {
      if (activeCoupon) {
        activeCoupon = null;
        renderCustomerScreen();
        return;
      }
      
      const codeInput = document.getElementById("coupon-box").value.trim().toUpperCase();
      if (!codeInput) return;
      
      const coupons = await apiService.getCoupons();
      const c = coupons.find(item => item.code === codeInput);
      if (c) {
        activeCoupon = c;
        showToast("Coupon Applied!", `${c.discountPercentage}% Discount Active`);
        renderCustomerScreen();
      } else {
        alert("Invalid coupon code!");
      }
    });
  }

  // Clear Cart
  const clearCartBtn = document.getElementById("btn-clear-cart");
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      cart = [];
      activeCoupon = null;
      updateCartBadge();
      renderCustomerScreen();
    });
  }

  // Payment selection switch
  const payUpi = document.getElementById("pay-upi");
  const payCash = document.getElementById("pay-cash");
  if (payUpi && payCash) {
    payUpi.addEventListener("click", () => {
      paymentMethod = "upi";
      renderCustomerScreen();
    });
    payCash.addEventListener("click", () => {
      paymentMethod = "cash";
      renderCustomerScreen();
    });
  }

  // Upi apps toggles
  const upiGpay = document.getElementById("upi-gpay");
  const upiPhonepe = document.getElementById("upi-phonepe");
  const upiPaytm = document.getElementById("upi-paytm");
  if (upiGpay && upiPhonepe && upiPaytm) {
    upiGpay.addEventListener("click", () => { upiApp = "gpay"; renderCustomerScreen(); });
    upiPhonepe.addEventListener("click", () => { upiApp = "phonepe"; renderCustomerScreen(); });
    upiPaytm.addEventListener("click", () => { upiApp = "paytm"; renderCustomerScreen(); });
  }

  // WhatsApp messaging toggle
  const whatsappToggle = document.getElementById("whatsapp-toggle");
  if (whatsappToggle) {
    whatsappToggle.addEventListener("change", (e) => {
      sendWhatsAppMsg = e.target.checked;
    });
  }

  // Place Order Action (Checkout flow)
  const placeOrderBtn = document.getElementById("btn-place-order");
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener("click", async () => {
      if (!currentUser) {
        const phone = prompt("Enter phone number to complete order:");
        if (!phone || phone.length < 10) return;
        const name = prompt("Enter your Name:");
        const user = await apiService.login(phone, name || "Guest");
        currentUser = user;
        localStorage.setItem("hansh_session_user", JSON.stringify(user));
      }
      
      const subtotal = cart.reduce((sum, item) => sum + (item.item.price * item.quantity), 0);
      let discount = 0;
      if (activeCoupon) {
        discount = Math.min((subtotal * activeCoupon.discountPercentage) / 100, activeCoupon.maxDiscount);
      }
      const total = subtotal - discount;
      
      // Dine-in table settings
      const isDineIn = document.getElementById("type-dine").classList.contains("active");
      const tableVal = isDineIn ? document.getElementById("cart-table-num").value : "";
      
      const orderPayload = {
        customerName: currentUser.name,
        customerPhone: currentUser.phone,
        orderType: isDineIn ? "dine_in" : "takeaway",
        tableNumber: tableVal,
        items: cart.map(c => ({
          id: c.item.id,
          name: c.item.name,
          price: c.item.price,
          quantity: c.quantity
        })),
        subtotal,
        discount,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === "upi" ? "paid" : "pending"
      };

      // Simulating loading screen or UPI processing
      placeOrderBtn.disabled = true;
      placeOrderBtn.innerHTML = `<i data-lucide="loader" class="animate-spin" style="animation: spin 1s linear infinite;"></i> Processing Payment...`;
      if (window.lucide) window.lucide.createIcons();
      
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulating gateway response
      
      const newOrder = await apiService.placeOrder(orderPayload);
      currentTrackingOrderId = newOrder.id;
      localStorage.setItem("hansh_tracking_order_id", newOrder.id);
      
      // WhatsApp payload redirect simulation
      if (sendWhatsAppMsg) {
        let msg = `*Hansh Cafe & Co - New Order Alert!*\n`;
        msg += `Order ID: ${newOrder.id}\n`;
        msg += `Name: ${newOrder.customerName}\n`;
        msg += `Type: ${newOrder.orderType === 'dine_in' ? 'Dine In (Table ' + newOrder.tableNumber + ')' : 'Takeaway'}\n`;
        msg += `---------------------------\n`;
        newOrder.items.forEach(i => {
          msg += `• ${i.name} x${i.quantity} (₹${i.price * i.quantity})\n`;
        });
        msg += `---------------------------\n`;
        msg += `Total: *₹${newOrder.total}*\n`;
        msg += `Payment: ${newOrder.paymentMethod.toUpperCase()} (${newOrder.paymentStatus.toUpperCase()})\n\n`;
        msg += `Thank you for ordering at Hansh Cafe!`;
        
        const encoded = encodeURIComponent(msg);
        const url = `https://api.whatsapp.com/send?phone=91${CAFE_INFO.contact[0]}&text=${encoded}`;
        
        // Open in new tab simulating redirect
        window.open(url, "_blank");
      }
      
      // Reset cart
      cart = [];
      activeCoupon = null;
      updateCartBadge();
      
      // Go to tracking screen
      switchCustomerScreen("tracking");
    });
  }

  // Reservation Submit
  const resForm = document.getElementById("res-form");
  if (resForm) {
    resForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const name = document.getElementById("res-name").value;
      const phone = document.getElementById("res-phone").value;
      const guests = document.getElementById("res-guests").value;
      const date = document.getElementById("res-date").value;
      const time = document.getElementById("res-time").value;
      const notes = document.getElementById("res-notes").value;
      
      // Set current session user if empty
      if (!currentUser) {
        currentUser = await apiService.login(phone, name);
        localStorage.setItem("hansh_session_user", JSON.stringify(currentUser));
      }
      
      const payload = {
        customerName: name,
        customerPhone: phone,
        guestCount: parseInt(guests),
        date,
        time,
        specialNotes: notes
      };
      
      await apiService.makeReservation(payload);
      alert("Reservation request submitted successfully! Pending approval from Hansh Cafe.");
      renderCustomerScreen(); // refresh
    });
  }

  // Reviews Submit
  const reviewFormBtn = document.getElementById("btn-add-review-trigger");
  const reviewFormContainer = document.getElementById("review-form-container");
  if (reviewFormBtn && reviewFormContainer) {
    reviewFormBtn.addEventListener("click", () => {
      const isHidden = reviewFormContainer.style.display === "none";
      reviewFormContainer.style.display = isHidden ? "block" : "none";
      reviewFormBtn.textContent = isHidden ? "Cancel" : "Add Review";
    });
  }

  const reviewForm = document.getElementById("new-review-form");
  if (reviewForm) {
    reviewForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const name = document.getElementById("rev-name").value;
      const rating = document.getElementById("rev-rating").value;
      const comment = document.getElementById("rev-comment").value;
      
      const payload = {
        customerName: name,
        rating: parseInt(rating),
        comment
      };
      
      await apiService.addReview(payload);
      alert("Thank you! Review added.");
      renderCustomerScreen(); // re-render reviews page
    });
  }
}

// --- RENDER ADMIN CONTROLLER PANELS ---
async function renderAdminTab() {
  dom.adminViewport.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; color:var(--color-primary-pink);"><i data-lucide="loader" class="animate-spin" style="animation: spin 1s linear infinite;"></i></div>`;
  if (window.lucide) window.lucide.createIcons();

  let html = "";
  
  switch (activeAdminTab) {
    case "analytics":
      html = await getAdminAnalyticsHTML();
      break;
    case "orders":
      html = await getAdminOrdersHTML();
      break;
    case "menu":
      html = await getAdminMenuHTML();
      break;
    case "reservations":
      html = await getAdminReservationsHTML();
      break;
    case "coupons":
      html = await getAdminCouponsHTML();
      break;
    case "inventory":
      html = await getAdminInventoryHTML();
      break;
    case "customers":
      html = await getAdminCustomersHTML();
      break;
    default:
      html = `<div>Tab not found.</div>`;
  }
  
  dom.adminViewport.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();
  
  // Bind dynamic admin panel events
  bindAdminEvents();
}

// Admin templates - Analytics Dashboard
async function getAdminAnalyticsHTML() {
  const orders = await apiService.getOrders();
  const menu = await apiService.getMenu();
  const reservations = await apiService.getReservations();
  
  // Math calculations
  const totalRevenue = orders.reduce((sum, o) => o.orderStatus === "completed" ? sum + o.total : sum, 0);
  const activeOrdersCount = orders.filter(o => o.orderStatus !== "completed" && o.orderStatus !== "cancelled").length;
  const pendingReservations = reservations.filter(r => r.status === "pending").length;
  
  return `
    <div style="margin-bottom: 24px;">
      <h2 style="font-size: 24px; margin-bottom: 4px;">Good day, Hansh Manager!</h2>
      <p style="font-size: 13px; color: var(--color-text-secondary);">Here's the summary of activities at Hansh Cafe & Co, Moodbidri.</p>
    </div>
    
    <!-- Analytics top cards -->
    <div class="analytics-grid">
      <div class="stat-card">
        <div>
          <span class="stat-title">Total Revenue</span>
          <div class="stat-value" style="color: var(--color-accent-yellow);">₹${totalRevenue.toFixed(2)}</div>
        </div>
        <div class="stat-icon"><i data-lucide="indian-rupee"></i></div>
      </div>
      
      <div class="stat-card">
        <div>
          <span class="stat-title">Active Orders</span>
          <div class="stat-value" style="color: var(--color-primary-pink);">${activeOrdersCount}</div>
        </div>
        <div class="stat-icon pink"><i data-lucide="chef-hat"></i></div>
      </div>
      
      <div class="stat-card">
        <div>
          <span class="stat-title">Bookings Pending</span>
          <div class="stat-value" style="color: #3b82f6;">${pendingReservations}</div>
        </div>
        <div class="stat-icon" style="background: rgba(59,130,246,0.1); color:#3b82f6;"><i data-lucide="calendar"></i></div>
      </div>
      
      <div class="stat-card">
        <div>
          <span class="stat-title">Menu Listings</span>
          <div class="stat-value" style="color: var(--color-success);">${menu.length} Items</div>
        </div>
        <div class="stat-icon" style="background: rgba(16,185,129,0.1); color:var(--color-success);"><i data-lucide="menu"></i></div>
      </div>
    </div>
    
    <!-- Grid columns -->
    <div class="admin-grid-two">
      
      <!-- Graph Simulation card -->
      <div class="admin-panel-card">
        <div class="panel-header">
          <h3 class="panel-title">Sales Analytics Report</h3>
          <span style="font-size: 11px; color: var(--color-text-secondary);">Hourly Sales Volume</span>
        </div>
        
        <!-- Animated custom CSS bar charts -->
        <div class="chart-sim-bars">
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 40px;" data-value="₹240"></div>
            <span class="chart-bar-label">12 PM</span>
          </div>
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 80px;" data-value="₹480"></div>
            <span class="chart-bar-label">2 PM</span>
          </div>
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 50px;" data-value="₹300"></div>
            <span class="chart-bar-label">4 PM</span>
          </div>
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 120px;" data-value="₹720"></div>
            <span class="chart-bar-label">6 PM</span>
          </div>
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 150px; background:var(--color-accent-yellow);" data-value="₹900"></div>
            <span class="chart-bar-label">8 PM</span>
          </div>
          <div class="chart-bar-col">
            <div class="chart-bar" style="height: 100px;" data-value="₹600"></div>
            <span class="chart-bar-label">10 PM</span>
          </div>
        </div>
        
        <p style="font-size: 11px; color: var(--color-text-muted); text-align: center;">Peak sales hours registered: 7:30 PM - 9:00 PM (Dinner Rush)</p>
      </div>
      
      <!-- Top Selling items list -->
      <div class="admin-panel-card">
        <div class="panel-header">
          <h3 class="panel-title">Popular Items</h3>
        </div>
        
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.03); padding-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 600;">1. Smash Chicken Cheese Burger</span>
            <span style="font-size: 12px; color: var(--color-accent-yellow); font-weight: 700;">45 Sold</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.03); padding-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 600;">2. Chicken Ghee Roast Wrap</span>
            <span style="font-size: 12px; color: var(--color-accent-yellow); font-weight: 700;">38 Sold</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.03); padding-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 600;">3. Cetaphil Shake</span>
            <span style="font-size: 12px; color: var(--color-accent-yellow); font-weight: 700;">29 Sold</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px;">
            <span style="font-size: 13px; font-weight: 600;">4. Cold Coffee</span>
            <span style="font-size: 12px; color: var(--color-accent-yellow); font-weight: 700;">25 Sold</span>
          </div>
        </div>
      </div>
      
    </div>
  `;
}

// Order Management View
async function getAdminOrdersHTML() {
  const orders = await apiService.getOrders();
  
  return `
    <div class="panel-header" style="margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Active Cafe Orders</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Real-time ordering log. Statuses linked directly to customer timeline.</p>
      </div>
    </div>
    
    <div class="admin-panel-card">
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Items Ordered</th>
              <th>Payment</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td style="font-weight: 700; color: var(--color-primary-pink);">${o.id}</td>
                <td>
                  <div style="font-weight: 600;">${o.customerName}</div>
                  <div style="font-size: 10px; color: var(--color-text-muted);">${o.customerPhone}</div>
                </td>
                <td>
                  <span style="font-size: 11px; font-weight: 600;">
                    ${o.orderType === 'dine_in' ? `<i data-lucide="utensils" style="width:12px; height:12px; display:inline-block; vertical-align:middle;"></i> Table ${o.tableNumber || '-'}` : '<i data-lucide="shopping-bag" style="width:12px; height:12px; display:inline-block; vertical-align:middle;"></i> Takeaway'}
                  </span>
                </td>
                <td>
                  <div style="font-size: 11px; max-width: 200px;">
                    ${o.items.map(i => `• ${i.name} <strong>x${i.quantity}</strong>`).join("<br>")}
                  </div>
                </td>
                <td>
                  <div style="font-size: 11px; font-weight: 700;">${o.paymentMethod.toUpperCase()}</div>
                  <div style="font-size: 9px; color: ${o.paymentStatus === 'paid' ? 'var(--color-success)' : 'var(--color-warning)'}">${o.paymentStatus.toUpperCase()}</div>
                </td>
                <td style="font-family: var(--font-header); font-weight: 700; color: var(--color-accent-yellow);">₹${o.total}</td>
                <td>
                  <span class="status-badge ${o.orderStatus}">${o.orderStatus}</span>
                </td>
                <td>
                  <div class="action-btn-group">
                    ${o.orderStatus === 'received' ? `
                      <button class="icon-btn order-status-trigger" data-id="${o.id}" data-status="preparing" title="Start Preparing" style="color: #3b82f6;"><i data-lucide="play"></i></button>
                    ` : ""}
                    ${o.orderStatus === 'preparing' ? `
                      <button class="icon-btn order-status-trigger" data-id="${o.id}" data-status="ready" title="Mark Ready" style="color: var(--color-success);"><i data-lucide="check-circle"></i></button>
                    ` : ""}
                    ${o.orderStatus === 'ready' ? `
                      <button class="icon-btn order-status-trigger" data-id="${o.id}" data-status="completed" title="Complete Order" style="color: var(--color-success);"><i data-lucide="archive"></i></button>
                    ` : ""}
                    ${o.orderStatus !== 'completed' && o.orderStatus !== 'cancelled' ? `
                      <button class="icon-btn order-status-trigger" data-id="${o.id}" data-status="cancelled" title="Cancel Order" style="color: var(--color-danger);"><i data-lucide="x-circle"></i></button>
                    ` : `
                      <span style="font-size:11px; color:var(--color-text-muted);">No Actions</span>
                    `}
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Menu Management Panel html
let adminEditItem = null; // Holds item details if in edit mode
async function getAdminMenuHTML() {
  const menu = await apiService.getMenu();
  const categories = [...new Set(menu.map(item => item.category))];
  
  return `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Menu Catalog Manager</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Manage categorizations, pricing, and availability states.</p>
      </div>
      <button class="admin-btn" id="btn-admin-add-item-trigger">
        <i data-lucide="plus"></i> Add New Food Item
      </button>
    </div>
    
    <!-- Item edit/insert panel -->
    <div id="admin-item-form-container" style="${adminEditItem ? 'display:block;' : 'display:none;'} margin-bottom:20px;">
      <div class="admin-panel-card" style="border-color: var(--color-primary-pink);">
        <h3 class="panel-title">${adminEditItem && adminEditItem.id ? 'Edit Menu Item' : 'Create New Menu Item'}</h3>
        
        <form id="admin-item-form">
          <input type="hidden" id="form-item-id" value="${adminEditItem ? adminEditItem.id : ''}">
          <div class="admin-form-grid">
            <div class="form-group">
              <label class="form-label">Item Name</label>
              <input type="text" class="form-input" id="form-item-name" placeholder="e.g. Cheese Burst Chicken Burger" value="${adminEditItem ? adminEditItem.name : ''}" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Category</label>
              <select class="form-input" id="form-item-category">
                ${categories.map(c => `
                  <option value="${c}" ${adminEditItem && adminEditItem.category === c ? 'selected' : ''}>${c}</option>
                `).join("")}
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Price (₹)</label>
              <input type="number" class="form-input" id="form-item-price" placeholder="Price in Rupees" value="${adminEditItem ? adminEditItem.price : ''}" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Diet Type</label>
              <select class="form-input" id="form-item-veg">
                <option value="true" ${adminEditItem && adminEditItem.isVeg ? 'selected' : ''}>Veg</option>
                <option value="false" ${adminEditItem && !adminEditItem.isVeg ? 'selected' : ''}>Non-Veg</option>
              </select>
            </div>
            
            <div class="form-group" style="grid-column: span 2;">
              <label class="form-label">Image URL (Unsplash or direct links)</label>
              <input type="text" class="form-input" id="form-item-image" placeholder="Image web URL" value="${adminEditItem ? adminEditItem.image : 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500'}">
            </div>
            
            <div class="form-group" style="grid-column: span 2;">
              <label class="form-label">Description</label>
              <textarea class="form-input" id="form-item-desc" rows="2" placeholder="Item ingredients and descriptions...">${adminEditItem ? adminEditItem.description : ''}</textarea>
            </div>
          </div>
          
          <div style="margin-top: 15px; display:flex; gap: 8px;">
            <button type="submit" class="admin-btn">Save Product</button>
            <button type="button" class="admin-btn secondary" id="btn-admin-cancel-form">Cancel</button>
          </div>
        </form>
      </div>
    </div>
    
    <div class="admin-panel-card">
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Item Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Diet</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${menu.map(item => `
              <tr>
                <td>
                  <img src="${item.image}" alt="${item.name}" style="width: 44px; height: 44px; border-radius:8px; object-fit:cover;">
                </td>
                <td style="font-weight:700;">${item.name}</td>
                <td>${item.category}</td>
                <td style="font-weight: 700; color: var(--color-accent-yellow);">₹${item.price}</td>
                <td>
                  <span class="status-badge" style="background:${item.isVeg ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'}; color:${item.isVeg ? 'var(--color-success)' : 'var(--color-danger)'};">
                    ${item.isVeg ? 'Veg' : 'Non-Veg'}
                  </span>
                </td>
                <td>
                  <span class="status-badge" style="background:rgba(16,185,129,0.15); color:var(--color-success);">Active</span>
                </td>
                <td>
                  <div class="action-btn-group">
                    <button class="icon-btn edit-menu-trigger" data-id="${item.id}" title="Edit Item"><i data-lucide="edit-3"></i></button>
                    <button class="icon-btn delete-menu-trigger" data-id="${item.id}" title="Delete Item" style="color:var(--color-danger);"><i data-lucide="trash-2"></i></button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Reservation Manager Admin html
async function getAdminReservationsHTML() {
  const reservations = await apiService.getReservations();
  
  return `
    <div class="panel-header" style="margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Table Reservations Calendar</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Manage customer seating approvals, dates and notes.</p>
      </div>
    </div>
    
    <div class="admin-panel-card">
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Guests</th>
              <th>Date & Time</th>
              <th>Special Notes</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${reservations.map(r => `
              <tr>
                <td style="font-weight:700;">${r.id}</td>
                <td>
                  <div style="font-weight: 600;">${r.customerName}</div>
                  <div style="font-size: 10px; color: var(--color-text-muted);">${r.customerPhone}</div>
                </td>
                <td><span style="font-weight:700; color:var(--color-accent-yellow);">${r.guestCount} Guests</span></td>
                <td>
                  <div style="font-weight:600;">${r.date}</div>
                  <div style="font-size: 11px; color:var(--color-text-secondary);">${r.time} PM</div>
                </td>
                <td style="font-size: 11px; max-width: 180px;">${r.specialNotes || 'None'}</td>
                <td>
                  <span class="status-badge ${r.status}">${r.status}</span>
                </td>
                <td>
                  <div class="action-btn-group">
                    ${r.status === 'pending' ? `
                      <button class="icon-btn res-status-trigger" data-id="${r.id}" data-status="confirmed" title="Confirm Booking" style="color:var(--color-success);"><i data-lucide="check"></i></button>
                      <button class="icon-btn res-status-trigger" data-id="${r.id}" data-status="cancelled" title="Reject Booking" style="color:var(--color-danger);"><i data-lucide="x"></i></button>
                    ` : `
                      <span style="font-size:11px; color:var(--color-text-muted);">Processed</span>
                    `}
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Offers & coupons manage HTML
async function getAdminCouponsHTML() {
  const coupons = await apiService.getCoupons();
  
  return `
    <div class="panel-header" style="margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Offers & Coupons Manager</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Manage active discount vouchers for cart checkouts.</p>
      </div>
    </div>
    
    <div class="admin-grid-two">
      
      <!-- List coupons -->
      <div class="admin-panel-card">
        <h3 class="panel-title" style="margin-bottom:15px;">Active Promo Codes</h3>
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Spend</th>
                <th>Max Limit</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${coupons.map(c => `
                <tr>
                  <td style="font-weight:700; color:var(--color-accent-yellow); font-family: monospace;">${c.code}</td>
                  <td>${c.discountPercentage}% Off</td>
                  <td>₹${c.minOrder}</td>
                  <td>₹${c.maxDiscount}</td>
                  <td>
                    <button class="icon-btn delete-coupon-trigger" data-code="${c.code}" style="color:var(--color-danger);"><i data-lucide="trash-2"></i></button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Add coupon form -->
      <div class="admin-panel-card">
        <h3 class="panel-title" style="margin-bottom:15px;">Create Promo Code</h3>
        <form id="admin-coupon-form" style="display:flex; flex-direction:column; gap:12px;">
          <div class="form-group">
            <label class="form-label">Coupon Code (Uppercase)</label>
            <input type="text" class="form-input" id="form-cp-code" placeholder="e.g. SPECIAL50" required style="text-transform:uppercase;">
          </div>
          <div class="form-group">
            <label class="form-label">Discount Percentage (%)</label>
            <input type="number" class="form-input" id="form-cp-pct" min="1" max="100" placeholder="e.g. 15" required>
          </div>
          <div class="form-group">
            <label class="form-label">Minimum Purchase Value (₹)</label>
            <input type="number" class="form-input" id="form-cp-min" placeholder="e.g. 150" required>
          </div>
          <div class="form-group">
            <label class="form-label">Maximum Discount Amount (₹)</label>
            <input type="number" class="form-input" id="form-cp-max" placeholder="e.g. 100" required>
          </div>
          <button type="submit" class="admin-btn" style="margin-top:10px;">Create Coupon</button>
        </form>
      </div>
      
    </div>
  `;
}

// Inventory Log HTML
async function getAdminInventoryHTML() {
  const inventory = await apiService.getInventory();
  
  return `
    <div class="panel-header" style="margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Ingredients & Stock Inventory</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Track stock volumes. Highlights ingredients requiring reorder.</p>
      </div>
    </div>
    
    <div class="admin-panel-card">
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Ingredient Name</th>
              <th>Current Stock</th>
              <th>Reorder Level</th>
              <th>Status</th>
              <th>Quick Update Quantity</th>
            </tr>
          </thead>
          <tbody>
            ${inventory.map(inv => {
              const isLow = inv.quantity <= inv.reorderLevel;
              const statusText = inv.quantity <= 0 ? 'Out of stock' : isLow ? 'Low stock' : 'In stock';
              const badgeClass = inv.quantity <= 0 ? 'cancelled' : isLow ? 'pending' : 'confirmed';
              
              return `
                <tr>
                  <td style="font-weight:700;">${inv.name}</td>
                  <td style="font-weight:600; font-family: monospace;">${inv.quantity} ${inv.unit}</td>
                  <td>${inv.reorderLevel} ${inv.unit}</td>
                  <td>
                    <span class="status-badge ${badgeClass}">${statusText}</span>
                  </td>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <input type="number" class="form-input qty-inv-input" data-id="${inv.id}" value="${inv.quantity}" step="any" style="width: 80px; padding: 4px 8px; font-size:12px;">
                      <button class="add-btn inv-save-trigger" data-id="${inv.id}" style="padding: 4px 10px; font-size:10px;">Save</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Admin Customers log HTML
async function getAdminCustomersHTML() {
  const users = JSON.parse(localStorage.getItem("hansh_users")) || [];
  
  return `
    <div class="panel-header" style="margin-bottom: 24px;">
      <div>
        <h2 style="font-size: 24px;">Loyalty Program Customer Database</h2>
        <p style="font-size: 12px; color: var(--color-text-secondary);">Lookup registered customers, points status, and add point adjustments.</p>
      </div>
    </div>
    
    <div class="admin-panel-card">
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Phone Number</th>
              <th>Role</th>
              <th>Loyalty Points Balance</th>
              <th>Status Tier</th>
              <th>Adjust Points</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => {
              let tier = "Bronze";
              let color = "#a8a2a5";
              if (u.points >= 100 && u.points < 250) { tier = "Silver"; color = "#c0c0c0"; }
              else if (u.points >= 250) { tier = "Gold"; color = "var(--color-accent-yellow)"; }
              
              return `
                <tr>
                  <td style="font-weight:700;">${u.name}</td>
                  <td style="font-family:monospace;">${u.phone}</td>
                  <td style="text-transform:uppercase; font-size:11px;">${u.role}</td>
                  <td style="font-weight:700; color:var(--color-primary-pink); font-size:16px;">${u.points} Pts</td>
                  <td><span style="font-weight:800; color:${color}; text-transform:uppercase; font-size:11px;">${tier}</span></td>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                      <button class="add-btn adjust-pts-trigger" data-phone="${u.phone}" data-adj="10" style="padding: 2px 8px; font-size:10px;">+10 Pts</button>
                      <button class="add-btn adjust-pts-trigger" data-phone="${u.phone}" data-adj="-10" style="padding: 2px 8px; font-size:10px; border-color:var(--color-danger); color:var(--color-danger); background:none;">-10 Pts</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --- BIND ADMIN EVENTS ---
function bindAdminEvents() {
  // Update Order Status action click
  dom.adminViewport.querySelectorAll(".order-status-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const status = btn.getAttribute("data-status");
      await apiService.updateOrderStatus(id, status);
      // Event triggers are dispatched inside apiService. We react to events globally to refresh views.
    });
  });

  // Table reservation actions Confirm/Reject
  dom.adminViewport.querySelectorAll(".res-status-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const status = btn.getAttribute("data-status");
      await apiService.updateReservationStatus(id, status);
    });
  });

  // Inventory Save triggers
  dom.adminViewport.querySelectorAll(".inv-save-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const input = dom.adminViewport.querySelector(`.qty-inv-input[data-id="${id}"]`);
      if (input) {
        const newVal = parseFloat(input.value) || 0;
        await apiService.updateInventoryItem(id, { quantity: newVal });
        showToast("Inventory Updated!", "Stock quantities modified successfully.");
        renderAdminTab();
      }
    });
  });

  // Loyalty point adjustments
  dom.adminViewport.querySelectorAll(".adjust-pts-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const phone = btn.getAttribute("data-phone");
      const adj = parseInt(btn.getAttribute("data-adj"));
      await apiService.adjustLoyaltyPoints(phone, adj);
      renderAdminTab();
    });
  });

  // Show Add Menu Item Form
  const addMenuBtn = document.getElementById("btn-admin-add-item-trigger");
  const formContainer = document.getElementById("admin-item-form-container");
  if (addMenuBtn && formContainer) {
    addMenuBtn.addEventListener("click", () => {
      adminEditItem = { name: "", category: "CLASSIC BURGERS", price: "", isVeg: true, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500", description: "" };
      renderAdminTab(); // Force refresh to render form inputs
      formContainer.style.display = "block";
    });
  }

  // Cancel Menu Form
  const cancelFormBtn = document.getElementById("btn-admin-cancel-form");
  if (cancelFormBtn) {
    cancelFormBtn.addEventListener("click", () => {
      adminEditItem = null;
      renderAdminTab();
    });
  }

  // Handle Save Menu Item Form Submit
  const menuForm = document.getElementById("admin-item-form");
  if (menuForm) {
    menuForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const id = document.getElementById("form-item-id").value;
      const name = document.getElementById("form-item-name").value;
      const category = document.getElementById("form-item-category").value;
      const price = parseFloat(document.getElementById("form-item-price").value) || 0;
      const isVeg = document.getElementById("form-item-veg").value === "true";
      const image = document.getElementById("form-item-image").value;
      const description = document.getElementById("form-item-desc").value;
      
      const payload = {
        name, category, price, isVeg, image, description
      };
      if (id) payload.id = id;
      
      await apiService.saveMenuItem(payload);
      adminEditItem = null;
      showToast("Menu Catalog Updated!", `"${name}" saved to database.`);
      
      // Update screens on both panels
      renderAdminTab();
      if (activeCustomerScreen === "menu") renderCustomerScreen();
    });
  }

  // Edit Menu Item Click
  dom.adminViewport.querySelectorAll(".edit-menu-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const menu = await apiService.getMenu();
      adminEditItem = menu.find(item => item.id === id);
      renderAdminTab();
    });
  });

  // Delete Menu Item Click
  dom.adminViewport.querySelectorAll(".delete-menu-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      if (confirm("Are you sure you want to delete this menu item?")) {
        await apiService.deleteMenuItem(id);
        showToast("Item Deleted", "Item removed from catalog.");
        
        renderAdminTab();
        if (activeCustomerScreen === "menu") renderCustomerScreen();
      }
    });
  });

  // Coupon Form submit
  const couponForm = document.getElementById("admin-coupon-form");
  if (couponForm) {
    couponForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const code = document.getElementById("form-cp-code").value.trim().toUpperCase();
      const discountPercentage = parseInt(document.getElementById("form-cp-pct").value);
      const minOrder = parseFloat(document.getElementById("form-cp-min").value);
      const maxDiscount = parseFloat(document.getElementById("form-cp-max").value);
      
      const payload = {
        code, discountPercentage, minOrder, maxDiscount
      };
      
      await apiService.addCoupon(payload);
      showToast("Coupon Created!", `Promo code ${code} is active.`);
      renderAdminTab();
    });
  }

  // Delete Coupon Click
  dom.adminViewport.querySelectorAll(".delete-coupon-trigger").forEach(btn => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-code");
      if (confirm(`Remove promo code ${code}?`)) {
        await apiService.deleteCoupon(code);
        showToast("Coupon Removed", "Discount code inactivated.");
        renderAdminTab();
      }
    });
  });
}
