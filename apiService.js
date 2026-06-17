// Hansh Cafe & Co - API Simulation Service

import {
  INITIAL_MENU,
  INITIAL_REVIEWS,
  INITIAL_COUPONS,
  INITIAL_RESERVED_TABLES,
  INITIAL_INVENTORY
} from "./db.js";

// Helper to initialize local storage
const initStorage = (key, defaultValue) => {
  if (!localStorage.getItem(key)) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
  }
};

// Seed initial database tables
initStorage("hansh_menu", INITIAL_MENU);
initStorage("hansh_reviews", INITIAL_REVIEWS);
initStorage("hansh_coupons", INITIAL_COUPONS);
initStorage("hansh_reservations", INITIAL_RESERVED_TABLES);
initStorage("hansh_inventory", INITIAL_INVENTORY);
initStorage("hansh_orders", [
  {
    id: "ord-9821",
    customerName: "Rahul Sharma",
    customerPhone: "7353101207",
    orderType: "dine_in",
    tableNumber: "04",
    items: [
      { id: "hsb-1", name: "Smash Chicken Cheese Burger", price: 129, quantity: 2 },
      { id: "sk-2", name: "Cold Coffee", price: 80, quantity: 2 }
    ],
    subtotal: 418,
    discount: 41.8,
    total: 376.2,
    paymentMethod: "upi",
    paymentStatus: "paid",
    orderStatus: "preparing",
    date: "2026-06-11T18:45:00.000Z"
  },
  {
    id: "ord-9820",
    customerName: "Preeti Shenoy",
    customerPhone: "8951294207",
    orderType: "takeaway",
    items: [
      { id: "wr-3", name: "Chicken Ghee Roast Wrap", price: 129, quantity: 1 },
      { id: "mj-1", name: "Virgin Mojito", price: 79, quantity: 1 }
    ],
    subtotal: 208,
    discount: 0,
    total: 208,
    paymentMethod: "cash",
    paymentStatus: "pending",
    orderStatus: "completed",
    date: "2026-06-11T17:15:00.000Z"
  }
]);
initStorage("hansh_users", [
  { phone: "7353101207", name: "Rahul Sharma", points: 250, role: "customer" },
  { phone: "8951294207", name: "Preeti Shenoy", points: 120, role: "customer" },
  { phone: "9999999999", name: "Admin Hansh", points: 0, role: "admin" }
]);

// Utility latency wrapper to mimic real server requests
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

export const apiService = {
  // --- MENU APIS ---
  getMenu: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_menu"));
  },
  saveMenuItem: async (item) => {
    await delay();
    const menu = JSON.parse(localStorage.getItem("hansh_menu"));
    if (item.id) {
      // Edit mode
      const idx = menu.findIndex(i => i.id === item.id);
      if (idx !== -1) {
        menu[idx] = { ...menu[idx], ...item };
      }
    } else {
      // Create mode
      const newItem = {
        ...item,
        id: "mi-" + Math.random().toString(36).substr(2, 9)
      };
      menu.push(newItem);
    }
    localStorage.setItem("hansh_menu", JSON.stringify(menu));
    return menu;
  },
  deleteMenuItem: async (id) => {
    await delay();
    let menu = JSON.parse(localStorage.getItem("hansh_menu"));
    menu = menu.filter(item => item.id !== id);
    localStorage.setItem("hansh_menu", JSON.stringify(menu));
    return menu;
  },

  // --- ORDERS APIS ---
  getOrders: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_orders"));
  },
  placeOrder: async (orderData) => {
    await delay();
    const orders = JSON.parse(localStorage.getItem("hansh_orders"));
    const newOrder = {
      ...orderData,
      id: "ord-" + Math.floor(1000 + Math.random() * 9000),
      date: new Date().toISOString(),
      orderStatus: "received"
    };
    orders.unshift(newOrder); // Add to beginning of orders
    localStorage.setItem("hansh_orders", JSON.stringify(orders));

    // Handle Loyalty Points addition if customer logged in
    if (orderData.customerPhone) {
      const users = JSON.parse(localStorage.getItem("hansh_users"));
      const userIdx = users.findIndex(u => u.phone === orderData.customerPhone);
      if (userIdx !== -1) {
        const pointsEarned = Math.floor(orderData.total / 10); // 1 point per 10 Rupees spent
        users[userIdx].points += pointsEarned;
        localStorage.setItem("hansh_users", JSON.stringify(users));
        
        // Dispatch event for UI updates
        window.dispatchEvent(new CustomEvent("hansh_user_points_updated", { 
          detail: { phone: orderData.customerPhone, newPoints: users[userIdx].points } 
        }));
      }
    }

    // Trigger local events for simulation of real-time push
    window.dispatchEvent(new CustomEvent("hansh_new_order", { detail: newOrder }));
    return newOrder;
  },
  updateOrderStatus: async (orderId, newStatus) => {
    await delay();
    const orders = JSON.parse(localStorage.getItem("hansh_orders"));
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx !== -1) {
      orders[idx].orderStatus = newStatus;
      if (newStatus === "completed") {
        orders[idx].paymentStatus = "paid";
      }
      localStorage.setItem("hansh_orders", JSON.stringify(orders));
      
      // Dispatch event to simulate server pushes
      window.dispatchEvent(new CustomEvent("hansh_order_status_changed", { 
        detail: { orderId, status: newStatus } 
      }));
    }
    return orders;
  },

  // --- RESERVATIONS APIS ---
  getReservations: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_reservations"));
  },
  makeReservation: async (reservationData) => {
    await delay();
    const reservations = JSON.parse(localStorage.getItem("hansh_reservations"));
    const newReservation = {
      ...reservationData,
      id: "res-" + Math.floor(1000 + Math.random() * 9000),
      status: "pending"
    };
    reservations.unshift(newReservation);
    localStorage.setItem("hansh_reservations", JSON.stringify(reservations));
    
    // Dispatch simulation event
    window.dispatchEvent(new CustomEvent("hansh_new_reservation", { detail: newReservation }));
    return newReservation;
  },
  updateReservationStatus: async (resId, newStatus) => {
    await delay();
    const reservations = JSON.parse(localStorage.getItem("hansh_reservations"));
    const idx = reservations.findIndex(r => r.id === resId);
    if (idx !== -1) {
      reservations[idx].status = newStatus;
      localStorage.setItem("hansh_reservations", JSON.stringify(reservations));
      
      window.dispatchEvent(new CustomEvent("hansh_reservation_updated", { 
        detail: { resId, status: newStatus } 
      }));
    }
    return reservations;
  },

  // --- REVIEWS APIS ---
  getReviews: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_reviews"));
  },
  addReview: async (reviewData) => {
    await delay();
    const reviews = JSON.parse(localStorage.getItem("hansh_reviews"));
    const newReview = {
      ...reviewData,
      id: "rev-" + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0]
    };
    reviews.unshift(newReview);
    localStorage.setItem("hansh_reviews", JSON.stringify(reviews));
    
    window.dispatchEvent(new CustomEvent("hansh_new_review", { detail: newReview }));
    return newReview;
  },

  // --- INVENTORY APIS ---
  getInventory: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_inventory"));
  },
  updateInventoryItem: async (invId, updatedFields) => {
    await delay();
    const inventory = JSON.parse(localStorage.getItem("hansh_inventory"));
    const idx = inventory.findIndex(i => i.id === invId);
    if (idx !== -1) {
      inventory[idx] = { ...inventory[idx], ...updatedFields };
      localStorage.setItem("hansh_inventory", JSON.stringify(inventory));
    }
    return inventory;
  },

  // --- AUTH SIMULATOR ---
  login: async (phone, name = "") => {
    await delay(300);
    const users = JSON.parse(localStorage.getItem("hansh_users"));
    let user = users.find(u => u.phone === phone);
    if (!user) {
      // Register on the fly for ease of use
      user = { phone, name: name || "Valued Customer", points: 50, role: "customer" };
      users.push(user);
      localStorage.setItem("hansh_users", JSON.stringify(users));
    }
    return user;
  },
  
  getLoyaltyPoints: async (phone) => {
    await delay(200);
    const users = JSON.parse(localStorage.getItem("hansh_users"));
    const user = users.find(u => u.phone === phone);
    return user ? user.points : 0;
  },
  
  adjustLoyaltyPoints: async (phone, adjustment) => {
    await delay();
    const users = JSON.parse(localStorage.getItem("hansh_users"));
    const userIdx = users.findIndex(u => u.phone === phone);
    if (userIdx !== -1) {
      users[userIdx].points = Math.max(0, users[userIdx].points + adjustment);
      localStorage.setItem("hansh_users", JSON.stringify(users));
      
      window.dispatchEvent(new CustomEvent("hansh_user_points_updated", { 
        detail: { phone, newPoints: users[userIdx].points } 
      }));
    }
    return users;
  },

  // --- COUPONS APIS ---
  getCoupons: async () => {
    await delay();
    return JSON.parse(localStorage.getItem("hansh_coupons"));
  },
  addCoupon: async (coupon) => {
    await delay();
    const coupons = JSON.parse(localStorage.getItem("hansh_coupons"));
    coupons.push(coupon);
    localStorage.setItem("hansh_coupons", JSON.stringify(coupons));
    return coupons;
  },
  deleteCoupon: async (code) => {
    await delay();
    let coupons = JSON.parse(localStorage.getItem("hansh_coupons"));
    coupons = coupons.filter(c => c.code !== code);
    localStorage.setItem("hansh_coupons", JSON.stringify(coupons));
    return coupons;
  }
};
