// Hansh Cafe & Co - Local Data Store

export const CAFE_INFO = {
  name: "Hansh Cafe & Co",
  tagline: "Good Food • Good Mood • Good Times",
  location: "Moodbidri, Karnataka",
  address: "Main Road, Opp. Alvas College, Moodbidri, Karnataka 574227",
  contact: ["7353101207", "8951294207"],
  coordinates: { lat: 13.0725, lng: 74.9961 }
};

export const INITIAL_MENU = [
  // CLASSIC BURGERS
  {
    id: "cb-1",
    name: "Veg Classic Burger",
    category: "CLASSIC BURGERS",
    price: 70,
    isVeg: true,
    description: "Crispy veg patty, fresh lettuce, tomato, and house mayo on a toasted bun.",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "cb-2",
    name: "Veg Cheese Burger",
    category: "CLASSIC BURGERS",
    price: 90,
    isVeg: true,
    description: "Classic veg burger loaded with a slice of melted cheddar cheese.",
    image: "https://images.unsplash.com/photo-1521305916504-4a1121188589?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "cb-3",
    name: "Chicken Classic Burger",
    category: "CLASSIC BURGERS",
    price: 80,
    isVeg: false,
    description: "Tender grilled chicken patty, crisp lettuce, and classic burger sauce.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "cb-4",
    name: "Chicken Cheese Burger",
    category: "CLASSIC BURGERS",
    price: 99,
    isVeg: false,
    description: "Chicken classic burger upgraded with a slice of creamy melted cheese.",
    image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=500&auto=format&fit=crop&q=60"
  },

  // SIGNATURE BURGERS
  {
    id: "sb-1",
    name: "Paneer Zinger Burger",
    category: "SIGNATURE BURGERS",
    price: 117,
    isVeg: true,
    description: "Extra-crispy paneer patty, hot zinger sauce, and fresh shredded lettuce.",
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sb-2",
    name: "Chicken Zinger Burger",
    category: "SIGNATURE BURGERS",
    price: 117,
    isVeg: false,
    description: "Crispy double-breaded chicken breast, spicy zinger sauce, and premium buns.",
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sb-3",
    name: "Ghee Roast Zinger Burger",
    category: "SIGNATURE BURGERS",
    price: 129,
    isVeg: false,
    description: "Fusion special! Zinger chicken coated with Mangalorean-style spicy ghee roast masala.",
    image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=500&auto=format&fit=crop&q=60"
  },

  // HANSH SPECIAL BURGERS
  {
    id: "hsb-1",
    name: "Smash Chicken Cheese Burger",
    category: "HANSH SPECIAL BURGERS",
    price: 129,
    isVeg: false,
    description: "Perfectly smashed thin chicken patty with caramelized onions and double cheese.",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "hsb-2",
    name: "Smash Double Patty Cheese Burger",
    category: "HANSH SPECIAL BURGERS",
    price: 149,
    isVeg: false,
    description: "Two smashed chicken patties, double cheese layers, house relish, and premium brioche.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "hsb-3",
    name: "Fiery Zinger Burger",
    category: "HANSH SPECIAL BURGERS",
    price: 129,
    isVeg: false,
    description: "Our spiciest chicken zinger dipped in hot chili sauce, jalapenos, and spicy mayo.",
    image: "https://images.unsplash.com/photo-1610614819513-58e34989848b?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "hsb-4",
    name: "Hansh Special Loaded Burger",
    category: "HANSH SPECIAL BURGERS",
    price: 149,
    isVeg: false,
    description: "Signature loaded burger featuring grilled chicken, crispy chicken strip, egg, cheese, and special sauce.",
    image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=500&auto=format&fit=crop&q=60"
  },

  // BROASTED CHICKEN
  {
    id: "bc-1",
    name: "Broasted Chicken - 1 Piece",
    category: "BROASTED CHICKEN",
    price: 70,
    isVeg: false,
    description: "One piece of crispy, juicy pressure-fried broasted chicken.",
    image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "bc-2",
    name: "Broasted Chicken - 2 Pieces",
    category: "BROASTED CHICKEN",
    price: 130,
    isVeg: false,
    description: "Two pieces of crispy, juicy pressure-fried broasted chicken.",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "bc-3",
    name: "Broasted Chicken - 4 Pieces",
    category: "BROASTED CHICKEN",
    price: 260,
    isVeg: false,
    description: "Four pieces of crispy, juicy pressure-fried broasted chicken, ideal for sharing.",
    image: "https://images.unsplash.com/photo-1627662236973-4f8259fa2441?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "bc-4",
    name: "Broasted Chicken - 8 Pieces",
    category: "BROASTED CHICKEN",
    price: 490,
    isVeg: false,
    description: "Eight pieces bucket of crispy pressure-fried chicken, perfect for parties.",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=500&auto=format&fit=crop&q=60"
  },

  // WRAPS
  {
    id: "wr-1",
    name: "Paneer Tikka Wrap",
    category: "WRAPS",
    price: 109,
    isVeg: true,
    description: "Spicy marinated paneer cubes wrapped in a soft tortilla with green chutney.",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "wr-2",
    name: "Chicken Zinger Wrap",
    category: "WRAPS",
    price: 109,
    isVeg: false,
    description: "Crispy chicken strips, lettuce, and mayo wrapped in a toasted tortilla.",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "wr-3",
    name: "Chicken Ghee Roast Wrap",
    category: "WRAPS",
    price: 129,
    isVeg: false,
    description: "Traditional Mangalorean chicken ghee roast rolled in a toasted paratha style wrap.",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "wr-4",
    name: "Hansh Chicken Loaded Wrap",
    category: "WRAPS",
    price: 149,
    isVeg: false,
    description: "Jumbo wrap loaded with fried chicken, sausage bits, egg, cheese, and special sauce.",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?w=500&auto=format&fit=crop&q=60"
  },

  // SANDWICHES
  {
    id: "sd-1",
    name: "Paneer Tikka Sandwich",
    category: "SANDWICHES",
    price: 80,
    isVeg: true,
    description: "Spiced paneer, onions, and capsicum grilled to perfection with butter.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sd-2",
    name: "Egg Cheese Sandwich",
    category: "SANDWICHES",
    price: 70,
    isVeg: false,
    description: "Fluffy fried egg and cheese melted between crispy buttered toast.",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sd-3",
    name: "Chicken Cheese Sandwich",
    category: "SANDWICHES",
    price: 80,
    isVeg: false,
    description: "Shredded chicken and rich melted cheese inside grilled golden toast.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sd-4",
    name: "Chicken Club Sandwich",
    category: "SANDWICHES",
    price: 110,
    isVeg: false,
    description: "Triple decker sandwich loaded with chicken, lettuce, tomato, egg, and cheese.",
    image: "https://images.unsplash.com/photo-1567234669003-dce7a7a88821?w=500&auto=format&fit=crop&q=60"
  },

  // PIZZA
  {
    id: "pz-1",
    name: "Margherita Pizza",
    category: "PIZZA",
    price: 119,
    isVeg: true,
    description: "Classic pizza base with herb tomato sauce, mozzarella cheese, and fresh basil.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "pz-2",
    name: "Veg Paradise Pizza",
    category: "PIZZA",
    price: 129,
    isVeg: true,
    description: "Loaded with golden corn, olives, red paprika, capsicum, and onions.",
    image: "https://images.unsplash.com/photo-1571066811602-71683a3f680d?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "pz-3",
    name: "Barbeque Chicken Pizza",
    category: "PIZZA",
    price: 139,
    isVeg: false,
    description: "Smoky BBQ sauce base topped with grilled chicken cubes, red onions, and cheese.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "pz-4",
    name: "Hansh Special Cheese Pizza",
    category: "PIZZA",
    price: 149,
    isVeg: true,
    description: "Chef's special pizza with 4-cheese blend, sweet corn, jalapenos, and liquid cheese border.",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=500&auto=format&fit=crop&q=60"
  },

  // FRIES
  {
    id: "fr-1",
    name: "French Fries",
    category: "FRIES",
    price: 60,
    isVeg: true,
    description: "Crispy salted golden french fries.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "fr-2",
    name: "Peri Peri Fries",
    category: "FRIES",
    price: 80,
    isVeg: true,
    description: "Golden fries tossed in spicy and tangy African peri-peri seasoning.",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "fr-3",
    name: "Chicken Loaded Fries",
    category: "FRIES",
    price: 119,
    isVeg: false,
    description: "Bed of crispy fries topped with shredded chicken, warm cheese sauce, and jalapenos.",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "fr-4",
    name: "Chicken Nuggets",
    category: "FRIES",
    price: 90,
    isVeg: false,
    description: "Tender, bite-sized chicken nuggets breaded and fried to golden perfection (6 pcs).",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "fr-5",
    name: "Peri Peri Chicken Nuggets",
    category: "FRIES",
    price: 100,
    isVeg: false,
    description: "Crispy chicken nuggets seasoned with fiery peri-peri spices.",
    image: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=500&auto=format&fit=crop&q=60"
  },

  // SHAKES
  {
    id: "sk-1",
    name: "Oreo Shake",
    category: "SHAKES",
    price: 80,
    isVeg: true,
    description: "Thick milk shake blended with vanilla ice cream and crispy Oreo cookies.",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sk-2",
    name: "Cold Coffee",
    category: "SHAKES",
    price: 80,
    isVeg: true,
    description: "Creamy, chilled coffee blended with chocolate sauce and vanilla scoop.",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "sk-3",
    name: "Cetaphil Shake",
    category: "SHAKES",
    price: 90,
    isVeg: true,
    description: "Our special recipe thick cream shake - smooth as skin care! Blended with premium vanilla, almond extract, and milk custard.",
    image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=500&auto=format&fit=crop&q=60"
  },

  // FRESH JUICE
  {
    id: "ju-1",
    name: "Musambi Juice",
    category: "FRESH JUICE",
    price: 40,
    isVeg: true,
    description: "Freshly squeezed sweet lime juice served chilled.",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "ju-2",
    name: "Watermelon Juice",
    category: "FRESH JUICE",
    price: 40,
    isVeg: true,
    description: "Refreshing cold watermelon juice, perfect for hot days.",
    image: "https://images.unsplash.com/photo-1589733901241-5e519da9607e?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "ju-3",
    name: "Pineapple Juice",
    category: "FRESH JUICE",
    price: 40,
    isVeg: true,
    description: "Fresh pineapple juice with a hint of mint and black salt.",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&auto=format&fit=crop&q=60"
  },

  // MOJITOS
  {
    id: "mj-1",
    name: "Virgin Mojito",
    category: "MOJITOS",
    price: 79,
    isVeg: true,
    description: "Classic summer cooler with muddled mint leaves, lemon slices, and sparkling soda.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "mj-2",
    name: "Blue Curacao Mojito",
    category: "MOJITOS",
    price: 79,
    isVeg: true,
    description: "Vibrant blue mojito with blue curacao extract, lime, mint, and soda.",
    image: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "mj-3",
    name: "Passion Fruit Mojito",
    category: "MOJITOS",
    price: 89,
    isVeg: true,
    description: "Tangy and sweet mojito infused with exotic passion fruit pulp.",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "mj-4",
    name: "Blue Berry Mojito",
    category: "MOJITOS",
    price: 79,
    isVeg: true,
    description: "Muddled sweet blueberries mixed with mint, lime juice, and soda.",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "mj-5",
    name: "Lime Soda",
    category: "MOJITOS",
    price: 35,
    isVeg: true,
    description: "Sweet or salted fresh lime soda.",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60"
  },

  // TEA & COFFEE
  {
    id: "tc-1",
    name: "Tea",
    category: "TEA & COFFEE",
    price: 15,
    isVeg: true,
    description: "Hot Indian chai brewed with milk and cardamom.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "tc-2",
    name: "Black Tea",
    category: "TEA & COFFEE",
    price: 15,
    isVeg: true,
    description: "Plain hot black tea infusion.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "tc-3",
    name: "Lime Tea",
    category: "TEA & COFFEE",
    price: 15,
    isVeg: true,
    description: "Hot black tea with a dash of lime and sugar.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "tc-4",
    name: "Coffee",
    category: "TEA & COFFEE",
    price: 20,
    isVeg: true,
    description: "Traditional hot filter coffee style beverage.",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "tc-5",
    name: "Ginger Tea",
    category: "TEA & COFFEE",
    price: 20,
    isVeg: true,
    description: "Freshly brewed milk tea infused with spicy ginger.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=60"
  }
];

export const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    customerName: "Rohan Shetty",
    rating: 5,
    comment: "The Chicken Ghee Roast Wrap here is legendary! Perfect spicy flavor, matches authentic Mangalorean style. Must try!",
    date: "2026-06-10"
  },
  {
    id: "rev-2",
    customerName: "Ananya Kamath",
    rating: 4,
    comment: "Love the pink aesthetic of the app and the cafe itself. Smash burgers are awesome. Veg cheese burger is good too.",
    date: "2026-06-08"
  },
  {
    id: "rev-3",
    customerName: "Vikram Sen",
    rating: 5,
    comment: "Quick delivery and awesome table reservation features. Cetaphil shake sounds strange but is surprisingly good!",
    date: "2026-06-05"
  }
];

export const INITIAL_COUPONS = [
  { code: "HANSH10", discountPercentage: 10, minOrder: 150, maxDiscount: 50 },
  { code: "WELCOME50", discountPercentage: 20, minOrder: 100, maxDiscount: 40 },
  { code: "BURGERFEST", discountPercentage: 15, minOrder: 200, maxDiscount: 100 }
];

export const INITIAL_RESERVED_TABLES = [
  {
    id: "res-1",
    customerName: "Sanjay Gowda",
    customerPhone: "9876543210",
    guestCount: 4,
    date: "2026-06-12",
    time: "19:30",
    status: "confirmed",
    specialNotes: "Anniversary celebration, window table preferred."
  },
  {
    id: "res-2",
    customerName: "Priya Rao",
    customerPhone: "8765432109",
    guestCount: 2,
    date: "2026-06-13",
    time: "18:00",
    status: "pending",
    specialNotes: "Quiet corner needed for a meeting."
  }
];

export const INITIAL_INVENTORY = [
  { id: "inv-1", name: "Chicken Breasts (kg)", quantity: 24.5, unit: "kg", reorderLevel: 10.0 },
  { id: "inv-2", name: "Paneer Cubes (kg)", quantity: 5.2, unit: "kg", reorderLevel: 8.0 },
  { id: "inv-3", name: "Burger Buns (pcs)", quantity: 120, unit: "pcs", reorderLevel: 50 },
  { id: "inv-4", name: "Cheese Slices (pcs)", quantity: 80, unit: "pcs", reorderLevel: 40 },
  { id: "inv-5", name: "Oreo Cookies (pkts)", quantity: 15, unit: "pkts", reorderLevel: 10 },
  { id: "inv-6", name: "Watermelon (pcs)", quantity: 18, unit: "pcs", reorderLevel: 5 },
  { id: "inv-7", name: "Ghee (liters)", quantity: 4.2, unit: "liters", reorderLevel: 2.0 }
];
