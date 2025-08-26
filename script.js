// ========= DOM
const banner = document.getElementById("banner");
const bannerTitle = document.getElementById("bannerTitle");
const bannerDesc = document.getElementById("bannerDesc");
const exploreBtn = document.getElementById("exploreBtn");

const trendingRow = document.getElementById("trendingRow");
const vegRow = document.getElementById("vegRow");
const chickenRow = document.getElementById("chickenRow");
const dessertRow = document.getElementById("dessertRow");

const searchRowWrap = document.getElementById("searchRowWrap");
const searchRow = document.getElementById("searchRow");

const favoritesRow = document.getElementById("favoritesRow");
const exportPDFBtn = document.getElementById("exportPDF");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const micBtn = document.getElementById("micBtn");
const areaFilter = document.getElementById("areaFilter");
const themeToggle = document.getElementById("themeToggle");

const localToggle = document.getElementById("localToggle");
const toggleLabel = document.getElementById("toggleLabel");

const toast = document.getElementById("toast");

// Modal
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modalClose");
const mImg = document.getElementById("mImg");
const mTitle = document.getElementById("mTitle");
const mMeta = document.getElementById("mMeta");
const mText = document.getElementById("mText");
const mYoutube = document.getElementById("mYoutube");
const favBtn = document.getElementById("favBtn");

// ========= Config
const API = "https://www.themealdb.com/api/json/v1/1";

// ========= Local dataset (augment TheMealDB)
const localRecipes = [
  {
    idMeal: "L001",
    strMeal: "Spring Roll",
    strMealThumb: "images/springroll.jpg",
    strInstructions: "Mix vegetables with soy & ginger, fill wrappers, seal and deep fry till golden.",
    strYoutube: "https://www.youtube.com/watch?v=3pT8Ip0XVOo",
    strCategory: "Snack", strArea: "Chinese", type: "Veg"
  },
  {
    idMeal: "L002",
    strMeal: "Egg Curry",
    strMealThumb: "images/eggcurry.jpg",
    strInstructions: "Boil eggs. Sauté onion, tomato, ginger-garlic; add spices, simmer, add eggs.",
    strYoutube: "https://www.youtube.com/watch?v=ZsmI5FofL3A",
    strCategory: "Curry", strArea: "Indian", type: "Non-Veg"
  },
  {
    idMeal: "L003",
    strMeal: "Matar Paneer",
    strMealThumb: "images/matarpaneer.jpg",
    strInstructions: "Paneer & peas in creamy tomato-onion gravy with garam masala.",
    strYoutube: "https://www.youtube.com/watch?v=48QjlG3u7p8",
    strCategory: "Curry", strArea: "Indian", type: "Veg"
  },
  {
    idMeal: "L004",
    strMeal: "Masala Dosa",
    strMealThumb: "images/masaladosa.jpg",
    strInstructions: "Crisp dosa with spiced potato, served with chutney and sambar.",
    strYoutube: "https://www.youtube.com/watch?v=5n8bcGvZ4F8",
    strCategory: "South Indian", strArea: "Indian", type: "Veg"
  },
  {
    idMeal: "L005",
    strMeal: "Chole Bhature",
    strMealThumb: "images/cholebhature.jpg",
    strInstructions: "Spiced chickpeas with fluffy fried bhature bread.",
    strYoutube: "https://www.youtube.com/watch?v=CN_ZdnM4KoU",
    strCategory: "North Indian", strArea: "Indian", type: "Veg"
  },
  {
    idMeal: "L006",
    strMeal: "Chicken Biryani",
    strMealThumb: "images/biryani.jpg",
    strInstructions: "Layered rice with spiced chicken; dum cook with saffron & ghee.",
    strYoutube: "https://www.youtube.com/watch?v=5OQzJt7S5P8",
    strCategory: "Rice", strArea: "Indian", type: "Non-Veg"
  },
  {
    idMeal: "L007",
    strMeal: "Paneer Butter Masala",
    strMealThumb: "images/paneerbutter.jpg",
    strInstructions: "Silky butter-tomato sauce finished with cream & fenugreek; add paneer.",
    strYoutube: "https://www.youtube.com/watch?v=d3BfZ3VUTGA",
    strCategory: "Curry", strArea: "Indian", type: "Veg"
  }
];

// ========= State
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
let bannerMeal = null;

// ========= Helpers
const showToast = (msg) => {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
};
const snippet = (t, n = 100) => (t || "").replace(/\s+/g, ' ').trim().slice(0, n) + ((t || "").length > n ? "…" : "");
const dedupeMeals = (arr) => {
  const seen = new Set();
  return arr.filter(m => {
    const key = m.idMeal || m.strMeal;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
};

// ========= API
async function apiGet(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) {
    console.warn("API error:", e);
    showToast("⚠ API unavailable – using local recipes");
    return null;
  }
}

// ========= Rendering
function cardTemplate(meal) {
  return `
    <div class="card" data-id="${meal.idMeal}">
      <img class="poster" src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <div class="body">
        <div class="title">${meal.strMeal}</div>
        <div class="snip">${snippet(meal.strInstructions || "", 88)}</div>
        <div class="pills">
          ${meal.strCategory ? `<span class="pill">${meal.strCategory}</span>` : ""}
          ${meal.type ? `<span class="pill">${meal.type}</span>` : ""}
          ${meal.strArea ? `<span class="pill">${meal.strArea}</span>` : ""}
        </div>
      </div>
    </div>`;
}
function renderRow(container, list) {
  container.innerHTML = "";
  list.forEach(m => {
    const wrap = document.createElement("div");
    wrap.innerHTML = cardTemplate(m);
    const el = wrap.firstElementChild;
    el.addEventListener("click", () => openModal(m));
    container.appendChild(el);
  });
}

// ========= Banner / Rows
async function loadBanner() {
  const data = await apiGet(`${API}/random.php`);
  const meal = data?.meals?.[0] || localRecipes[Math.floor(Math.random() * localRecipes.length)];
  bannerMeal = meal;
  banner.style.backgroundImage = `url(${meal.strMealThumb})`;
  bannerTitle.textContent = meal.strMeal;
  bannerDesc.textContent = `${meal.strCategory || ""} ${meal.strArea ? "• " + meal.strArea : ""}`;
  exploreBtn.onclick = () => openModal(meal);
}

async function loadRowByCategory(category, container, shuffle = false) {
  let meals = [];
  if (!localToggle.checked) {
    const data = await apiGet(`${API}/filter.php?c=${encodeURIComponent(category)}`);
    meals = data?.meals || [];
    if (shuffle) meals = meals.sort(() => 0.5 - Math.random());
    // hydrate brief cards with details for instructions
    const detailed = [];
    for (const m of meals.slice(0, 12)) {
      const d = await apiGet(`${API}/lookup.php?i=${m.idMeal}`);
      if (d?.meals?.[0]) detailed.push(d.meals[0]);
    }
    meals = detailed;
  }
  // add some locals of same-ish category
  const locals = localRecipes.filter(r => (r.strCategory || "").toLowerCase().includes(category.toLowerCase()));
  const combined = dedupeMeals([...(meals || []), ...locals]).slice(0, 12);
  renderRow(container, combined);
}

async function loadAllRows() {
  await loadBanner();
  await loadRowByCategory("Seafood", trendingRow, true); // treat as trending+shuffle
  await loadRowByCategory("Vegetarian", vegRow);
  await loadRowByCategory("Chicken", chickenRow);
  await loadRowByCategory("Dessert", dessertRow);
}

// ========= Search (API + Local or Local only)
async function runSearch(q) {
  if (!q) { showToast("Type something to search 🙂"); return; }
  searchRowWrap.style.display = "block";
  searchRow.innerHTML = `<div class="card" style="padding:16px;text-align:center;min-width:220px">Searching “${q}”…</div>`;

  let results = [];
  if (localToggle.checked) {
    results = localRecipes.filter(r => r.strMeal.toLowerCase().includes(q.toLowerCase()));
  } else {
    const data = await apiGet(`${API}/search.php?s=${encodeURIComponent(q)}`);
    const apiMeals = data?.meals || [];
    const locals = localRecipes.filter(r => r.strMeal.toLowerCase().includes(q.toLowerCase()));
    results = dedupeMeals([...apiMeals, ...locals]);
  }

  if (results.length === 0) {
    searchRow.innerHTML = `<div class="card" style="padding:16px;text-align:center;min-width:220px">No results for “${q}”</div>`;
    return;
  }
  renderRow(searchRow, results);
}

// ========= Modal
function openModal(meal) {
  mImg.src = meal.strMealThumb;
  mTitle.textContent = meal.strMeal;
  mMeta.innerHTML = `
    ${meal.strCategory ? `<span class="pill">${meal.strCategory}</span>` : ""}
    ${meal.type ? `<span class="pill">${meal.type}</span>` : ""}
    ${meal.strArea ? `<span class="pill">${meal.strArea}</span>` : ""}
  `;
  mText.textContent = (meal.strInstructions || "").trim() || "No instructions available.";
  if (meal.strYoutube) { mYoutube.href = meal.strYoutube; mYoutube.style.display = "inline-block"; }
  else { mYoutube.style.display = "none"; }
  favBtn.onclick = () => addToFavorites(meal);
  modal.classList.remove("hidden");
}
modalClose.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => { if (e.target.classList.contains("backdrop")) modal.classList.add("hidden"); });

// ========= Favorites
function persistFavs() { localStorage.setItem("favorites", JSON.stringify(favorites)); }
function addToFavorites(meal) {
  if (!favorites.find(f => f.idMeal === meal.idMeal)) {
    favorites.push(meal);
    persistFavs();
    renderFavorites();
    showToast(`Added “${meal.strMeal}” to favorites ❤️`);
  } else {
    showToast("Already in favorites");
  }
}
function removeFavorite(idMeal) {
  favorites = favorites.filter(f => f.idMeal !== idMeal);
  persistFavs();
  renderFavorites();
}
function renderFavorites() {
  if (favorites.length === 0) {
    favoritesRow.innerHTML = `<div class="card" style="padding:16px;text-align:center;min-width:220px">No favorites yet. Add some ❤️</div>`;
    return;
  }
  favoritesRow.innerHTML = "";
  favorites.forEach(m => {
    const wrap = document.createElement("div");
    wrap.innerHTML = cardTemplate(m);
    const el = wrap.firstElementChild;
    // add remove button badge
    const rm = document.createElement("button");
    rm.textContent = "✕";
    rm.title = "Remove";
    rm.style.position = "absolute"; rm.style.top = "8px"; rm.style.right = "8px";
    rm.className = "btn";
    rm.addEventListener("click", (e) => { e.stopPropagation(); removeFavorite(m.idMeal); });
    el.appendChild(rm);
    el.addEventListener("click", () => openModal(m));
    favoritesRow.appendChild(el);
  });
}

// ========= Export PDF (Favorites)
exportPDFBtn.addEventListener("click", () => {
  if (favorites.length === 0) { showToast("No favorites to export"); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  // Cover
  doc.setFontSize(24);
  doc.text("🍴 My Recipe Cookbook", 20, 30);
  doc.setFontSize(16);
  doc.text("Created by: Ayush Gaharwar", 20, 45);

  favorites.forEach((meal, idx) => {
    if (idx !== 0) doc.addPage();
    doc.setFontSize(20);
    doc.text(meal.strMeal, 20, 30);
    doc.setFontSize(12);
    doc.text(`Category: ${meal.strCategory || "-"}   Area: ${meal.strArea || "-"}`, 20, 40);

    // Note: adding remote images to jsPDF requires CORS/base64; we skip image embedding for reliability.

    const wrapped = doc.splitTextToSize((meal.strInstructions || "").replace(/\s+/g, ' '), 170);
    let y = 52;
    doc.text("Instructions:", 20, y); y += 8;
    doc.text(wrapped, 20, y);
    y += wrapped.length * 6 + 8;
    if (meal.strYoutube) {
      doc.text(`YouTube: ${meal.strYoutube}`, 20, y);
    }
  });
  doc.save("AyushGaharwar_Recipe_Cookbook.pdf");
});

// ========= Voice Search
(function initVoice() {
  try {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return;
    const recognition = new Rec();
    recognition.lang = "en-US"; recognition.continuous = false; recognition.interimResults = false;

    recognition.onstart = () => micBtn.classList.add("listening");
    recognition.onend = () => micBtn.classList.remove("listening");
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      searchInput.value = transcript;
      runSearch(transcript);
    };
    micBtn.addEventListener("click", () => recognition.start());
  } catch (e) {
    console.warn("SpeechRecognition not available", e);
  }
})();

// ========= Area Filter (affects Trending row)
areaFilter.addEventListener("change", async () => {
  const area = areaFilter.value;
  if (!area) {
    loadRowByCategory("Seafood", trendingRow, true);
    return;
  }
  let meals = [];
  if (!localToggle.checked) {
    const data = await apiGet(`${API}/filter.php?a=${encodeURIComponent(area)}`);
    meals = data?.meals || [];
    // hydrate details for instructions
    const detailed = [];
    for (const m of meals.slice(0, 12)) {
      const d = await apiGet(`${API}/lookup.php?i=${m.idMeal}`);
      if (d?.meals?.[0]) detailed.push(d.meals[0]);
    }
    meals = detailed;
  }
  const locals = localRecipes.filter(r => (r.strArea || "").toLowerCase() === area.toLowerCase());
  const combined = dedupeMeals([...(meals || []), ...locals]).slice(0, 12);
  renderRow(trendingRow, combined);
});

// ========= Theme
(function initTheme() {
  const key = "theme";
  const saved = localStorage.getItem(key) || "dark";
  document.body.classList.toggle("light", saved === "light");
  themeToggle.textContent = saved === "light" ? "🌙 Dark Mode" : "☀️ Light Mode";
  themeToggle.addEventListener("click", () => {
    const toLight = !document.body.classList.contains("light");
    document.body.classList.toggle("light", toLight);
    localStorage.setItem(key, toLight ? "light" : "dark");
    themeToggle.textContent = toLight ? "🌙 Dark Mode" : "☀️ Light Mode";
  });
})();

// ========= Toggle label (API vs Local)
toggleLabel.textContent = "API + Local";
localToggle.addEventListener("change", () => {
  toggleLabel.textContent = localToggle.checked ? "Local Only" : "API + Local";
  showToast(localToggle.checked ? "Using Local Dataset only" : "Using API + Local");
  // reload rows to reflect data mode
  loadAllRows();
});

// ========= Events
searchBtn.addEventListener("click", () => runSearch(searchInput.value.trim()));
searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runSearch(searchInput.value.trim()); });

// ========= Boot
renderFavorites();
loadAllRows();
