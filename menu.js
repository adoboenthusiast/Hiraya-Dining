// Menu data, food and drink tabs, category filters, search, and item details.
// Editable sample menu data. Replace details and image URLs with approved restaurant assets.
const menuItems = [
  { id: 1, type: 'food', category: 'Appetizers', name: 'Crispy Lumpiang Ubod', description: 'Crispy spring rolls with heart of palm and vegetables.', price: 320, image: 'images/crispy-lumpiang-ubod.jpg', available: true },
  { id: 2, type: 'food', category: 'Appetizers', name: 'Kinilaw na Isda', description: 'Fresh fish with calamansi, ginger, and coconut.', price: 390, image: 'images/kinilaw-na-isda.jpg', available: true },
  { id: 3, type: 'food', category: 'Filipino Classics', name: 'HIRAYA Beef Kare-Kare', description: 'Beef stew with creamy peanut sauce and vegetables.', price: 780, image: 'images/beef-kare-kare.jpg', available: true },
  { id: 4, type: 'food', category: 'Filipino Classics', name: 'Chicken Inasal', description: 'Grilled chicken with garlic rice and a citrus dip.', price: 560, image: 'images/chicken-inasal.jpg', available: true },
  { id: 5, type: 'food', category: 'Main Courses', name: 'Slow-Cooked Beef Short Rib', description: 'Soft beef served with roasted vegetables.', price: 890, image: 'images/beef-short-rib.jpg', available: true },
  { id: 6, type: 'food', category: 'Main Courses', name: 'Pork Belly Adobo', description: 'Pork cooked in soy sauce, vinegar, and garlic.', price: 650, image: 'images/pork-belly-adobo.jpg', available: true },
  { id: 7, type: 'food', category: 'Seafood', name: 'Grilled Prawns', description: 'Grilled prawns with citrus butter.', price: 720, image: 'images/grilled-prawns.jpg', available: true },
  { id: 8, type: 'food', category: 'Seafood', name: 'Pan-Seared Fish', description: 'Pan-fried fish with greens and calamansi sauce.', price: 680, image: 'images/pan-seared-fish.jpg', available: false },
  { id: 9, type: 'food', category: 'Rice and Noodles', name: 'Garlic Fried Rice', description: 'Rice cooked with garlic and spring onion.', price: 180, image: 'images/garlic-fried-rice.jpg', available: true },
  { id: 10, type: 'food', category: 'Rice and Noodles', name: 'Pancit Canton Hiraya', description: 'Stir-fried noodles with vegetables.', price: 390, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&q=85', available: true },
  { id: 11, type: 'food', category: 'Desserts', name: 'Ube Panna Cotta', description: 'Creamy ube dessert with coconut and rice flakes.', price: 260, image: 'images/ube-panna-cotta.jpg', available: true },
  { id: 12, type: 'food', category: 'Desserts', name: 'Leche Flan', description: 'Soft caramel custard.', price: 220, image: 'images/leche-flan.jpg', available: true },
  { id: 13, type: 'drinks', category: 'Signature Drinks', name: 'Calamansi Spritz', description: 'Calamansi and sparkling water with fresh citrus.', price: 240, image: 'images/calamansi-spritz.svg', available: true },
  { id: 14, type: 'drinks', category: 'Signature Drinks', name: 'Pandan Cooler', description: 'A cool pandan drink with lime.', price: 220, image: 'images/pandan-cooler.svg', available: true },
  { id: 15, type: 'drinks', category: 'Refreshments', name: 'Fresh Buko Juice', description: 'Fresh young coconut juice, served cold.', price: 180, image: 'images/fresh-buko-juice.svg', available: true },
  { id: 16, type: 'drinks', category: 'Coffee and Tea', name: 'Barako Cold Brew', description: 'Cold-brewed Philippine coffee.', price: 190, image: 'images/barako-cold-brew.svg', available: true },
  { id: 17, type: 'drinks', category: 'Coffee and Tea', name: 'Ginger Lemongrass Tea', description: 'Warm tea with ginger and lemongrass.', price: 160, image: 'images/ginger-lemongrass-tea.svg', available: true },
  { id: 18, type: 'drinks', category: 'Other Beverages', name: 'Bottled Still Water', description: 'Chilled bottled water.', price: 100, image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=900&q=85', available: true },
];
const peso = n => "₱" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Show menu cards based on the selected food/drink tab, category, and search.
function renderMenu() {
  const grid = document.getElementById("menu-grid");
  if (!grid) return;
  const type = document.querySelector("[data-menu-type].active")?.dataset.menuType || "food";
  const category = document.querySelector("#menu-categories button.active")?.dataset.category || "All";
  const query = (document.getElementById("menu-search")?.value || "").toLowerCase();
  const items = menuItems.filter(x => x.type === type && (category === "All" || x.category === category) && (x.name + " " + x.description).toLowerCase().includes(query));
  grid.innerHTML = items.map(x => `<article class="menu-card" data-id="${x.id}"><img src="${x.image}" alt="${x.name}" loading="lazy"><div class="menu-card-body"><span class="category-label">${x.category}</span><h3>${x.name}</h3><p>${x.description}</p><div class="price">${peso(x.price)}</div><span class="availability">${x.available ? "Available" : "Currently unavailable"}</span></div></article>`).join("") || "<p>No matching items found.</p>";
  grid.querySelectorAll(".menu-card img").forEach(img => img.addEventListener("error", () => {
    // Hide a missing photo rather than showing the wrong dish.
    img.style.visibility = "hidden";
    img.alt = img.alt + " photo unavailable";
  }));
  grid.querySelectorAll(".menu-card").forEach(card => card.addEventListener("click", () => showMenuDetail(+card.dataset.id)));
}
function renderCategories() { const type = document.querySelector("[data-menu-type].active")?.dataset.menuType || "food"; const cats = ["All", ...new Set(menuItems.filter(x => x.type === type).map(x => x.category))]; const box = document.getElementById("menu-categories"); if (!box) return; box.innerHTML = cats.map((c, i) => `<button data-category="${c}" class="${i === 0 ? "active" : ""}">${c.toUpperCase()}</button>`).join(""); box.querySelectorAll("button").forEach(b => b.addEventListener("click", () => { box.querySelectorAll("button").forEach(x => x.classList.remove("active")); b.classList.add("active"); renderMenu(); })); }
function showMenuDetail(id) { const item = menuItems.find(x => x.id === id), modal = document.getElementById("menu-modal"); if (!modal) return; document.getElementById("menu-modal-content").innerHTML = `<img src="${item.image}" alt="${item.name}"><p class="eyebrow">${item.category}</p><h2>${item.name}</h2><p>${item.description}</p><strong>${peso(item.price)}</strong><p class="small-note">${item.available ? "Available" : "Currently unavailable"}</p>`; modal.classList.remove("hidden"); }
if (document.getElementById("menu-grid")) { renderCategories(); renderMenu(); document.querySelectorAll("[data-menu-type]").forEach(b => b.addEventListener("click", () => { document.querySelectorAll("[data-menu-type]").forEach(x => x.classList.remove("active")); b.classList.add("active"); renderCategories(); renderMenu(); })); document.getElementById("menu-search").addEventListener("input", renderMenu); document.querySelector(".modal-close").addEventListener("click", () => document.getElementById("menu-modal").classList.add("hidden")); document.getElementById("menu-modal").addEventListener("click", e => { if (e.target.id === "menu-modal") e.target.classList.add("hidden"); }); }
