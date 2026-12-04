/*
 * Ocean Star Restaurant (Garapan, Saipan): site data.
 * Every fact here comes from a public source checked on 4 Dec 2026. See RESEARCH.md for the full list
 * and for what could NOT be verified. Edit this file to change hours, specials, menu items and prices.
 *
 * Source keys used below:
 *   [FB]        Official Facebook page "Ocean Star Restaurant" (facebook.com/p/Ocean-Star-Restaurant-100063888682042)
 *   [FB-0502]   Facebook post, May 2, 2026: "open for dining and take out, Monday to Sunday 10:30am-8:30pm"
 *   [FB-0428]   Facebook post, Apr 28, 2025: party trays for takeout + 11 tray photos (the photos used on this site)
 *   [FB-0619]   Facebook post, Jun 19, 2025: summer happy hour, half-price beer 2-6 PM ($2.00 can / $2.50 bottle)
 *   [MENU-23]   In-restaurant menu page (Vegetables + Noodles), photographed July 2023 (Google Maps user photo)
 *   [ST-0121]   Saipan Tribune, "Ocean Star Restaurant: Great food with a view", Mark Rabago, Jan 20, 2021
 *   [ST-0321]   Saipan Tribune, "Ocean Star Restaurant opens for breakfast", Mark Rabago, Mar 23, 2021
 *   [GMAPS]     Google Maps listing (rating, plus code, coordinates), checked Dec 4, 2026
 *   [TA]        Tripadvisor listing + reviews (Feb 2023, Apr 2025)
 *   [WL]        Wanderlog listing (review summary)
 */
window.OS = {
  name: "Ocean Star Restaurant",
  shortName: "Ocean Star",
  owner: "Cindy Zhang",                       // [ST-0121], [ST-0321]
  opened: "December 25, 2020",                // [ST-0121] "opened last Dec. 25" (article dated Jan 20, 2021)
  openedYear: 2020,
  seats: 42,                                  // [ST-0121], [ST-0321]
  cuisine: "Chinese & Filipino",              // [ST-0121] "dual menu of Chinese and Filipino dishes"; [GMAPS] category "Chinese restaurant"
  address: {
    area: "Garapan",
    road: "Route 319",                        // [TA] "Garapan, Route 319"
    city: "Saipan",
    region: "MP",
    postal: "96950",
    landmark: "Same building as Cha Café & Bistro, a short walk from the Imperial Pacific Resort building" // [ST-0121]
  },
  geo: { lat: 15.2119927, lng: 145.7182453 },   // [GMAPS]
  plusCode: "6P69+Q7 Garapan, Saipan",          // [GMAPS]
  phones: [
    { display: "(670) 233-1555", tel: "+16702331555", note: "Main line · party-tray orders" }, // [FB-0502], [FB-0428], [MENU-23] "Hot Line"
    { display: "(670) 788-6686", tel: "+16707886686", note: "Second line" }                  // [FB], [FB-0502], [GMAPS], [MENU-23]
  ],
  email: "zhangqingsaipan@gmail.com",           // [FB] page intro, [TA]
  links: {
    facebook: "https://www.facebook.com/p/Ocean-Star-Restaurant-100063888682042/",
    googleMaps: "https://www.google.com/maps/search/?api=1&query=Ocean%20Star%20Restaurant%2C%20Garapan%2C%20Saipan",
    directions: "https://www.google.com/maps/dir/?api=1&destination=15.2119927%2C145.7182453",
    tripadvisor: "https://www.tripadvisor.com/Restaurant_Review-g609174-d23711404-Reviews-Ocean_Star_Restaurant-Garapan_Saipan_Northern_Mariana_Islands.html"
  },
  priceRange: "$",                              // [FB]
  services: ["Dine-in", "Take-out", "Party trays", "Private room"], // [FB-0502], [FB-0428], [ST-0121]

  // Weekly hours, Saipan time (ChST, UTC+10). 0 = Sunday. [FB-0502]
  // NOTE: Google Maps still shows "Closes 10 PM" (the 2021 hours). The May 2026 Facebook post is newer, so it wins here.
  hours: [0, 1, 2, 3, 4, 5, 6].map(function (d) { return { day: d, sessions: [{ label: "Open", open: "10:30", close: "20:30" }] }; }),

  ratings: [
    { source: "Google", score: 4.1, count: 71, href: "https://www.google.com/maps/search/?api=1&query=Ocean%20Star%20Restaurant%2C%20Garapan%2C%20Saipan", checked: "Dec 4, 2026" }, // [GMAPS]
    { source: "Tripadvisor", score: 4.5, count: 2, href: "https://www.tripadvisor.com/Restaurant_Review-g609174-d23711404-Reviews-Ocean_Star_Restaurant-Garapan_Saipan_Northern_Mariana_Islands.html", checked: "Dec 4, 2026" } // [TA]
  ],

  // Specials board: each card is a real post. Dates shown so nobody mistakes an old promo for a current one.
  specials: [
    {
      id: "open-daily", kicker: "Posted May 2, 2026", title: "Open every day for dine-in & take-out",
      body: "Monday to Sunday, 10:30 AM to 8:30 PM. Call ahead and your order is ready when you arrive.",
      img: "assets/img/storefront-night.jpg", alt: "Ocean Star Restaurant's lit sign at dusk on its Garapan storefront",
      cta: { label: "Call (670) 233-1555", href: "tel:+16702331555" }, src: "FB-0502", status: "current"
    },
    {
      id: "party-trays", kicker: "Posted Apr 28, 2025", title: "Party trays for take-out",
      body: "Full trays of spring rolls, sweet & sour, beef with broccoli, kare-kare, pasta and more. Call to order; tray prices weren't posted, so ask when you call.",
      img: "assets/img/tray-spring-rolls.jpg", alt: "A full foil tray of golden fried spring rolls with a cabbage and cucumber garnish",
      cta: { label: "Order a tray", href: "#plan" }, src: "FB-0428", status: "ask"
    },
    {
      id: "happy-hour", kicker: "Summer 2025 promo", title: "Happy hour: $2 beer, 2–6 PM",
      body: "Half-price beer every afternoon last summer: $2.00 a can, $2.50 a bottle. Ask if it's running before you go.",
      img: null, alt: "", price: "$2.00", priceNote: "per can · $2.50 bottle",
      cta: { label: "Ask on Facebook", href: "https://www.facebook.com/p/Ocean-Star-Restaurant-100063888682042/" }, src: "FB-0619", status: "past"
    }
  ],

  // Menu. price: number = printed on the July 2023 menu page; null = dish is documented but no price was found.
  categories: [
    { id: "noodles", name: "Noodles", zh: "面", blurb: "Stir-fried egg noodles, rice noodles and the crispy kind. Prices from the in-house menu (photographed July 2023)." },
    { id: "chop-suey", name: "Chop Suey & Vegetables", zh: "菜", blurb: "Meat or shrimp sautéed with garden vegetables and bound in a glossy, starch-thickened sauce." },
    { id: "wok", name: "Wok Classics", zh: "炒", blurb: "The Chinese side of the menu: shrimp, beef, pork and seafood from the wok." },
    { id: "filipino", name: "Filipino & Island Favorites", zh: "菲", blurb: "The other half of Ocean Star's dual menu: kare-kare, crispy pata, bulalo and the house shrimp kelaguen." },
    { id: "grill", name: "Burgers, Pasta & Wings", zh: "西", blurb: "The crowd-pleasers guests write about: burgers, pasta and chicken wings." },
    { id: "drinks", name: "Drinks", zh: "饮", blurb: "Refillable iced tea, and beer for happy hour." }
  ],

  items: [
    // ---- Noodles [MENU-23]
    { cat: "noodles", no: 50, name: "Pancit Canton", price: 11.00, tags: ["filipino", "noodles"], src: "MENU-23",
      desc: "Stir-fried egg noodles with shrimp, fishball, chicken and pork, plus carrots, cabbage, celery and green onion." },
    { cat: "noodles", no: 51, name: "Pancit Bihon Guisado", price: 11.00, tags: ["filipino", "noodles"], src: "MENU-23",
      desc: "Thin, translucent rice noodles with shrimp, fishball, chicken and pork, plus carrots, cabbage, celery and green onion." },
    { cat: "noodles", no: 52, name: "Mix Pancit Canton Bihon", price: 12.50, tags: ["filipino", "noodles"], src: "MENU-23",
      desc: "Egg noodles and rice noodles together, with shrimp, fishball, chicken, pork and vegetables." },
    { cat: "noodles", no: 53, name: "Pancit Palabok", price: 13.50, tags: ["filipino", "noodles", "seafood"], src: "MENU-23",
      desc: "Cornstarch noodles in a pork-garlic sauce, topped with smoked fish flakes, pork rinds and seafood." },
    { cat: "noodles", no: 54, name: "Crispy Fried Noodles", price: 14.00, tags: ["chinese", "noodles"], src: "MENU-23",
      desc: "Noodles fried until crispy, finished with chop suey sauce." },
    { cat: "noodles", name: "Shrimp Fried Noodles", price: null, tags: ["chinese", "noodles", "seafood"], src: "ST-0121",
      desc: "Listed among the Chinese menu's sure-fire hits by the Saipan Tribune." },

    // ---- Chop suey & vegetables [MENU-23]
    { cat: "chop-suey", no: 48, name: "Combination Chop Suey", price: 12.00, tags: ["chinese"], src: "MENU-23", img: "assets/img/tray-chop-suey.jpg",
      desc: "Mixed meats sautéed with carrots, cabbage, broccoli, red and green bell pepper, mushroom and celery in a starch-thickened sauce." },
    { cat: "chop-suey", no: 49, name: "Shrimp Chop Suey", price: 12.00, tags: ["chinese", "seafood"], src: "MENU-23", img: "assets/img/tray-shrimp-vegetables.jpg",
      desc: "Shrimp sautéed with carrots, cabbage, broccoli, red and green bell pepper, mushroom and celery in a starch-thickened sauce." },
    { cat: "chop-suey", name: "Kangkong in Garlic & Sesame Oil", price: null, tags: ["chinese", "vegetarian-friendly"], src: "TA",
      desc: "Stir-fried kangkong (water spinach) with garlic and sesame oil, ordered by a Tripadvisor reviewer in 2023." },

    // ---- Wok classics [ST-0121], [TA], [WL]
    { cat: "wok", name: "Honey Walnut Shrimp", price: null, tags: ["chinese", "seafood", "guest-favorite"], src: "ST-0121, TA",
      desc: "A Chinese-menu hit per the Saipan Tribune; a Tripadvisor reviewer called it rich and delicious." },
    { cat: "wok", name: "Golden Shrimp", price: null, tags: ["chinese", "seafood"], src: "ST-0121",
      desc: "Named among the Chinese menu's sure-fire hits." },
    { cat: "wok", name: "Beef Broccoli", price: null, tags: ["chinese"], src: "ST-0121, TA", img: "assets/img/tray-beef-broccoli.jpg",
      desc: "Sliced beef with broccoli; on the Chinese menu and in reviews. Also offered as a party tray." },
    { cat: "wok", name: "Sweet & Sour Pork", price: null, tags: ["chinese"], src: "ST-0121", img: "assets/img/tray-sweet-sour.jpg",
      desc: "Crispy pieces glazed sweet and sour with bell peppers, onion and cucumber. Also offered as a party tray." },
    { cat: "wok", name: "Salt & Pepper Squid", price: null, tags: ["chinese", "seafood", "guest-favorite"], src: "TA, WL",
      desc: "\"Snackable,\" says one Tripadvisor reviewer; Wanderlog's summary names the salt-and-pepper calamari too." },
    { cat: "wok", name: "Dry Fried Small Shrimp", price: null, tags: ["chinese", "seafood", "house"], src: "ST-0121",
      desc: "A house specialty on the Chinese menu." },
    { cat: "wok", name: "Spicy Small Cuttlefish with XO Sauce", price: null, tags: ["chinese", "seafood", "house", "spicy"], src: "ST-0121",
      desc: "A house specialty: small cuttlefish with spicy XO sauce." },
    { cat: "wok", name: "Fried Rice", price: null, tags: ["chinese"], src: "TA",
      desc: "Ordered alongside the stir-fries by a Tripadvisor reviewer." },

    // ---- Filipino & island [ST-0121], [TA], [WL]
    { cat: "filipino", name: "Kare-Kare with Crispy Pata", price: null, tags: ["filipino", "house"], src: "ST-0121", img: "assets/img/tray-kare-kare.jpg",
      desc: "Ocean Star's twist on kare-kare: a full order of crispy pata as the protein, with rich, thick peanut sauce and vegetables." },
    { cat: "filipino", name: "Crispy Pata", price: null, tags: ["filipino", "guest-favorite"], src: "WL",
      desc: "Crispy pork knuckle, called out in Wanderlog's review summary." },
    { cat: "filipino", name: "Ocean Star Shrimp Kelaguen", price: null, tags: ["island", "seafood", "house"], src: "ST-0121",
      desc: "A crowd-favorite appetizer, served in a wine glass. The owner calls it the spirit of the sea." },
    { cat: "filipino", name: "Beef Bulalo", price: null, tags: ["filipino"], src: "TA",
      desc: "Filipino beef-shank soup, ordered by a Tripadvisor reviewer." },

    // ---- Burgers, pasta & wings [ST-0121], [TA], [WL]
    { cat: "grill", name: "Mac and Cheese Burger", price: null, tags: ["american", "house"], src: "ST-0121",
      desc: "100% beef topped with mac and cheese. \"Pure decadence,\" wrote the Saipan Tribune." },
    { cat: "grill", name: "Seafood Spaghetti", price: null, tags: ["seafood"], src: "ST-0121",
      desc: "Packed with shrimp, squid and mussels." },
    { cat: "grill", name: "Creamy Carbonara", price: null, tags: ["guest-favorite"], src: "TA", img: "assets/img/tray-spaghetti.jpg",
      desc: "Singled out in an April 2025 Tripadvisor review." },
    { cat: "grill", name: "Buffalo Chicken Wings", price: null, tags: ["guest-favorite"], src: "WL",
      desc: "Wanderlog's review summary says to try the wings." },
    { cat: "grill", name: "Korean Chicken Wings", price: null, tags: ["guest-favorite"], src: "WL",
      desc: "The other wing flavor reviewers recommend." },
    { cat: "grill", name: "Breaded Chicken", price: null, tags: [], src: "WL",
      desc: "Named in Wanderlog's description of the menu." },
    { cat: "grill", name: "Crispy Shrimp Wrap", price: null, tags: ["seafood"], src: "WL",
      desc: "Named in Wanderlog's description of the menu." },

    // ---- Drinks
    { cat: "drinks", name: "Refillable Iced Tea", price: 3.00, tags: [], src: "TA",
      desc: "$3.00 per cup with refills, per an April 2025 Tripadvisor review." },
    { cat: "drinks", name: "Beer (happy hour)", price: 2.00, tags: [], src: "FB-0619", variants: [{ label: "Can", price: 2.00 }, { label: "Bottle", price: 2.50 }],
      desc: "Summer 2025 happy-hour price, 2:00–6:00 PM. Ask whether it's running now." }
  ],

  // Carousel: "From the Ocean Star kitchen". All photos are the restaurant's own (Facebook, Apr 28, 2025).
  signatures: [
    { tab: "Sweet & Sour", title: "Sweet & Sour", zh: "糖醋", img: "assets/img/tray-sweet-sour.jpg",
      alt: "A tray of crispy sweet and sour pieces with red and green bell pepper, onion, carrot and cucumber",
      body: "Crisp, glazed and bright with peppers and cucumber. Sweet & sour pork is one of the Chinese menu's sure-fire hits.", item: "Sweet & Sour Pork" },
    { tab: "Beef Broccoli", title: "Beef with Broccoli", zh: "西兰花牛肉", img: "assets/img/tray-beef-broccoli.jpg",
      alt: "A tray of sliced beef with carrots in brown sauce over broccoli",
      body: "Tender sliced beef, carrots and a dark, glossy sauce over a bed of broccoli. A favorite in reviews and on the party-tray list.", item: "Beef Broccoli" },
    { tab: "Shrimp Chop Suey", title: "Shrimp & Garden Vegetables", zh: "虾仁杂碎", img: "assets/img/tray-shrimp-vegetables.jpg",
      alt: "A tray of shrimp stir-fried with celery, bell pepper, carrot and broccoli",
      body: "Plump shrimp with celery, bell pepper, carrot and broccoli. Shrimp Chop Suey is $12.00 on the house menu.", item: "Shrimp Chop Suey" },
    { tab: "Combination", title: "Combination Chop Suey", zh: "什锦杂碎", img: "assets/img/tray-chop-suey.jpg",
      alt: "A tray of pork and shrimp stir-fried with cabbage, wood-ear mushroom, broccoli and carrot, topped with fried garlic and scallion",
      body: "Pork, shrimp, cabbage, wood-ear mushroom and broccoli, finished with fried garlic and scallion. $12.00 on the house menu.", item: "Combination Chop Suey" },
    { tab: "Kare-Kare", title: "Kare-Kare", zh: "菲式花生炖", img: "assets/img/tray-kare-kare.jpg",
      alt: "A tray of kare-kare: thick orange peanut sauce with bok choy, long beans, eggplant and napa cabbage",
      body: "The Filipino side of the kitchen: a rich, thick peanut sauce with long beans, eggplant and greens. At Ocean Star it comes with crispy pata.", item: "Kare-Kare with Crispy Pata" },
    { tab: "Spring Rolls", title: "Crispy Spring Rolls", zh: "春卷", img: "assets/img/tray-spring-rolls.jpg",
      alt: "Rows of golden fried spring rolls in a tray with a cabbage, carrot and cucumber garnish",
      body: "Rows of golden, crackling rolls. The party-tray starter that disappears first.", item: null }
  ],

  gallery: [
    { src: "assets/img/storefront-day.jpg", alt: "Ocean Star Restaurant storefront: black sign with red trim and white lettering over glass doors", w: 960, h: 720, cap: "The Garapan storefront" },
    { src: "assets/img/tray-sweet-sour.jpg", alt: "Sweet and sour tray with bell peppers and cucumber", w: 1100, h: 1467, cap: "Sweet & sour" },
    { src: "assets/img/tray-kare-kare.jpg", alt: "Kare-kare in peanut sauce with vegetables", w: 1100, h: 1467, cap: "Kare-kare" },
    { src: "assets/img/tray-shrimp-vegetables.jpg", alt: "Shrimp stir-fried with vegetables", w: 1100, h: 1467, cap: "Shrimp & vegetables" },
    { src: "assets/img/tray-spring-rolls.jpg", alt: "Fried spring rolls in a tray", w: 1100, h: 1467, cap: "Spring rolls" },
    { src: "assets/img/tray-beef-broccoli.jpg", alt: "Beef with broccoli and carrots", w: 1100, h: 1467, cap: "Beef with broccoli" },
    { src: "assets/img/tray-chop-suey.jpg", alt: "Pork and shrimp stir-fry with cabbage and wood-ear mushroom", w: 1100, h: 1467, cap: "Combination stir-fry" },
    { src: "assets/img/tray-fried-chicken.jpg", alt: "Golden fried chicken pieces with a salad garnish", w: 1100, h: 1467, cap: "Fried chicken" },
    { src: "assets/img/tray-spaghetti.jpg", alt: "Spaghetti with bacon bits and basil", w: 1100, h: 1467, cap: "Spaghetti with bacon" },
    { src: "assets/img/tray-chicken-flatbread.jpg", alt: "Shredded chicken with green chilies and lemon, with flatbread and lettuce", w: 1100, h: 1467, cap: "Chicken with chilies & flatbread" },
    { src: "assets/img/tray-breaded-fillets.jpg", alt: "Breaded, fried fillets with lemon slices", w: 1100, h: 1467, cap: "Breaded fillets" },
    { src: "assets/img/storefront-night.jpg", alt: "Ocean Star Restaurant's sign lit at dusk", w: 505, h: 302, cap: "Lights on in Garapan" }
  ]
};
