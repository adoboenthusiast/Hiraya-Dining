// Menu data, food and drink tabs, category filters, search, and item details.

const menuItems = [

  // FOODS

  {
    id: 1,
    type: 'food',
    category: 'Appetizers',
    name: 'Crispy Lumpiang Ubod',
    description: 'Crispy spring rolls with heart of palm and vegetables.',
    price: 320,
    image: 'crispy-lumpiang-ubod.jpg',
    available: true
  },
  {
    id: 2,
    type: 'food',
    category: 'Appetizers',
    name: 'Kinilaw na Isda',
    description: 'Fresh fish with calamansi, ginger, and coconut.',
    price: 390,
    image: 'kinilaw-na-isda.jpg',
    available: true
  },
  {
    id: 3,
    type: 'food',
    category: 'Filipino Classics',
    name: 'HIRAYA Beef Kare-Kare',
    description: 'Beef stew with creamy peanut sauce and vegetables.',
    price: 780,
    image: 'beef-kare-kare.jpg',
    available: true
  },
  {
    id: 4,
    type: 'food',
    category: 'Filipino Classics',
    name: 'Chicken Inasal',
    description: 'Grilled chicken with garlic rice and a citrus dip.',
    price: 560,
    image: 'chicken-inasal.jpg',
    available: true
  },
  {
    id: 5,
    type: 'food',
    category: 'Main Courses',
    name: 'Slow-Cooked Beef Short Rib',
    description: 'Soft beef served with roasted vegetables.',
    price: 890,
    image: 'beef-short-rib.jpg',
    available: true
  },
  {
    id: 6,
    type: 'food',
    category: 'Main Courses',
    name: 'Pork Belly Adobo',
    description: 'Pork cooked in soy sauce, vinegar, and garlic.',
    price: 650,
    image: 'pork-belly-adobo.jpg',
    available: true
  },
  {
    id: 7,
    type: 'food',
    category: 'Seafood',
    name: 'Grilled Prawns',
    description: 'Grilled prawns with citrus butter.',
    price: 720,
    image: 'grilled-prawns.jpg',
    available: true
  },
  {
    id: 8,
    type: 'food',
    category: 'Seafood',
    name: 'Pan-Seared Fish',
    description: 'Pan-fried fish with greens and calamansi sauce.',
    price: 680,
    image: 'pan-seared-fish.jpg',
    available: false
  },
  {
    id: 9,
    type: 'food',
    category: 'Rice and Noodles',
    name: 'Garlic Fried Rice',
    description: 'Rice cooked with garlic and spring onion.',
    price: 180,
    image: 'garlic-fried-rice.jpg',
    available: true
  },
  {
    id: 10,
    type: 'food',
    category: 'Rice and Noodles',
    name: 'Pancit Canton Hiraya',
    description: 'Stir-fried noodles with vegetables.',
    price: 390,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&q=85',
    available: true
  },
  {
    id: 11,
    type: 'food',
    category: 'Desserts',
    name: 'Ube Panna Cotta',
    description: 'Creamy ube dessert with coconut and rice flakes.',
    price: 260,
    image: 'ube-panna-cotta.jpg',
    available: true
  },
  {
    id: 12,
    type: 'food',
    category: 'Desserts',
    name: 'Leche Flan',
    description: 'Soft caramel custard.',
    price: 220,
    image: 'leche-flan.jpg',
    available: true
  },

  // DRINKS 
  {
    id: 13,
    type: 'drinks',
    category: 'Signature Drinks',
    name: 'Calamansi Spritz',
    description: 'Calamansi and sparkling water with fresh citrus.',
    price: 240,
    image: 'calamansi.png',
    available: true
  },
  {
    id: 14,
    type: 'drinks',
    category: 'Signature Drinks',
    name: 'Pandan Cooler',
    description: 'A cool pandan drink with lime.',
    price: 220,
    image: 'pandan.jpg',
    available: true
  },
  {
    id: 15,
    type: 'drinks',
    category: 'Refreshments',
    name: 'Fresh Buko Juice',
    description: 'Fresh young coconut juice, served cold.',
    price: 180,
    image: 'buko.jpg',
    available: true
  },
  {
    id: 16,
    type: 'drinks',
    category: 'Coffee and Tea',
    name: 'Barako Cold Brew',
    description: 'Cold-brewed Philippine coffee.',
    price: 190,
    image: 'barako.jpg',
    available: true
  },
  {
    id: 17,
    type: 'drinks',
    category: 'Coffee and Tea',
    name: 'Ginger Lemongrass Tea',
    description: 'Warm tea with ginger and lemongrass.',
    price: 160,
    image: 'lemongrass.jpg',
    available: true
  },
  {
    id: 18,
    type: 'drinks',
    category: 'Other Beverages',
    name: 'Bottled Still Water',
    description: 'Chilled bottled water.',
    price: 100,
    image: 'water.jpg',
    available: true
  }

];



// PRICE FORMAT

const peso = n =>
  "₱" + Number(n).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });


// ==========================================
// RENDER MENU
// ==========================================

function renderMenu() {

  const grid = document.getElementById("menu-grid");

  if (!grid) return;

  const type =
    document.querySelector("[data-menu-type].active")
      ?.dataset.menuType || "food";

  const category =
    document.querySelector("#menu-categories button.active")
      ?.dataset.category || "All";

  const query =
    (document.getElementById("menu-search")?.value || "")
      .toLowerCase();

  const items = menuItems.filter(item =>
    item.type === type &&
    (category === "All" || item.category === category) &&
    (item.name + " " + item.description)
      .toLowerCase()
      .includes(query)
  );

  grid.innerHTML = items.map(item => `
    <article class="menu-card" data-id="${item.id}">

      <img
        src="${item.image}"
        alt="${item.name}"
        loading="lazy"
        onerror="this.style.display='none'; console.error('Image not found:', this.src);"
      >

      <div class="menu-card-body">

        <span class="category-label">
          ${item.category}
        </span>

        <h3>${item.name}</h3>

        <p>${item.description}</p>

        <div class="price">
          ${peso(item.price)}
        </div>

        <span class="availability">
          ${item.available
            ? "Available"
            : "Currently unavailable"}
        </span>

      </div>

    </article>
  `).join("") || "<p>No matching items found.</p>";

  grid.querySelectorAll(".menu-card").forEach(card => {

    card.addEventListener("click", () => {
      showMenuDetail(Number(card.dataset.id));
    });

  });

}



// CATEGORY FILTERS

function renderCategories() {

  const type =
    document.querySelector("[data-menu-type].active")
      ?.dataset.menuType || "food";

  const categories = [
    "All",
    ...new Set(
      menuItems
        .filter(item => item.type === type)
        .map(item => item.category)
    )
  ];

  const box = document.getElementById("menu-categories");

  if (!box) return;

  box.innerHTML = categories.map((category, index) => `
    <button
      data-category="${category}"
      class="${index === 0 ? "active" : ""}"
    >
      ${category.toUpperCase()}
    </button>
  `).join("");

  box.querySelectorAll("button").forEach(button => {

    button.addEventListener("click", () => {

      box.querySelectorAll("button").forEach(btn => {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      renderMenu();

    });

  });

}


// MENU ITEM DETAILS

function showMenuDetail(id) {

  const item = menuItems.find(item => item.id === id);

  const modal = document.getElementById("menu-modal");

  if (!item || !modal) return;

  const content = document.getElementById("menu-modal-content");

  content.innerHTML = `

    <img
      src="${item.image}"
      alt="${item.name}"
      onerror="this.style.display='none'; console.error('Image not found:', this.src);"
    >

    <p class="eyebrow">
      ${item.category}
    </p>

    <h2>${item.name}</h2>

    <p>${item.description}</p>

    <strong>${peso(item.price)}</strong>

    <p class="small-note">
      ${item.available
        ? "Available"
        : "Currently unavailable"}
    </p>

  `;

  modal.classList.remove("hidden");

}



// INITIALIZE MENU

document.addEventListener("DOMContentLoaded", () => {

  const grid = document.getElementById("menu-grid");

  if (!grid) return;

  renderCategories();

  renderMenu();

  // Food and Drinks tabs
  document.querySelectorAll("[data-menu-type]").forEach(button => {

    button.addEventListener("click", () => {

      document.querySelectorAll("[data-menu-type]").forEach(btn => {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      renderCategories();

      renderMenu();

    });

  });

  // Search
  const searchInput = document.getElementById("menu-search");

  if (searchInput) {
    searchInput.addEventListener("input", renderMenu);
  }

  // Close modal
  const closeButton = document.querySelector(".modal-close");

  if (closeButton) {

    closeButton.addEventListener("click", () => {
      document.getElementById("menu-modal")
        ?.classList.add("hidden");
    });

  }

  // Close modal when clicking outside
  const modal = document.getElementById("menu-modal");

  if (modal) {

    modal.addEventListener("click", event => {

      if (event.target.id === "menu-modal") {
        modal.classList.add("hidden");
      }

    });

  }

});
