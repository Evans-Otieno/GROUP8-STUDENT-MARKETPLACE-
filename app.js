/* =========================================================
   ICB 3215 - Group 8: Student Marketplace (Buy and Sell)
   Core Application Script (js/app.js) - Part 1
   ========================================================= */

const STORAGE_KEYS = {
  WISHLIST: "campusmart_g8_wishlist",
  USER_ITEMS: "campusmart_g8_user_items"
};

let allItems = [];

/* ---------- localStorage Helpers ---------- */
function getWishlistIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishlistIds(ids) {
  localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(ids));
  updateWishlistBadge();
}

function getUserPostedItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_ITEMS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function updateWishlistBadge() {
  const badge = document.getElementById("nav-wishlist-count");
  if (badge) {
    badge.textContent = String(getWishlistIds().length);
  }
}

/* ---------- Formatting & Fallback Thumbnail ---------- */
function formatKES(amount) {
  const num = Number(amount) || 0;
  return `KES ${num.toLocaleString("en-KE")}`;
}

function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createPlaceholderDataURL(title, category) {
  const safeTitle = String(title || "Item").slice(0, 26);
  const safeCat = String(category || "CampusMart").slice(0, 24);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#eef0f4"/>
    <rect x="24" y="24" width="352" height="252" rx="10" fill="#ffffff" stroke="#d5d9e0"/>
    <text x="200" y="122" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#d9730d">${escapeHTML(safeCat)}</text>
    <text x="200" y="156" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#282828">${escapeHTML(safeTitle)}</text>
    <text x="200" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#666666">ICB 3215 Group 8 Marketplace</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* ---------- Load JSON Catalog via fetch() ---------- */
async function loadCatalog() {
  try {
    const response = await fetch("data/items.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const jsonItems = await response.json();
    const userItems = getUserPostedItems();
    // Put newly posted user items first, followed by catalog items
    allItems = [...userItems, ...(Array.isArray(jsonItems) ? jsonItems : [])];
  } catch (err) {
    console.warn("Could not fetch data/items.json directly:", err);
    allItems = [...getUserPostedItems()];
  }
}

/* ---------- Filter & Sort Logic ---------- */
function getFilteredItems() {
  const searchVal = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
  const categoryVal = document.getElementById("category-select")?.value || "All";
  const conditionVal = document.getElementById("condition-select")?.value || "All";
  const minPriceRaw = document.getElementById("min-price")?.value;
  const maxPriceRaw = document.getElementById("max-price")?.value;
  const sortVal = document.getElementById("sort-select")?.value || "default";

  const minPrice = minPriceRaw !== "" && minPriceRaw !== undefined ? Number(minPriceRaw) : null;
  const maxPrice = maxPriceRaw !== "" && maxPriceRaw !== undefined ? Number(maxPriceRaw) : null;

  let filtered = allItems.filter((item) => {
    const matchesSearch =
      !searchVal ||
      String(item.title || "").toLowerCase().includes(searchVal) ||
      String(item.category || "").toLowerCase().includes(searchVal) ||
      String(item.seller || "").toLowerCase().includes(searchVal) ||
      String(item.location || "").toLowerCase().includes(searchVal);

    const matchesCategory = categoryVal === "All" || item.category === categoryVal;
    const matchesCondition = conditionVal === "All" || item.condition === conditionVal;

    const price = Number(item.price) || 0;
    const matchesMin = minPrice === null || price >= minPrice;
    const matchesMax = maxPrice === null || price <= maxPrice;

    return matchesSearch && matchesCategory && matchesCondition && matchesMin && matchesMax;
  });

  if (sortVal === "price-asc") {
    filtered.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  } else if (sortVal === "price-desc") {
    filtered.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
  } else if (sortVal === "title-asc") {
    filtered.sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
  }

  return filtered;
}

/* ---------- Render Cards into #items-grid ---------- */
function renderCatalogue() {
  const grid = document.getElementById("items-grid");
  const summary = document.getElementById("results-summary");
  if (!grid) return;

  const filtered = getFilteredItems();
  const wishlistIds = getWishlistIds();

  if (summary) {
    summary.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${allItems.length}</strong> items`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; background: #fff; padding: 28px; border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
        <p style="font-weight: 700; margin-bottom: 6px;">No matching items found</p>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Try adjusting your search keyword, category, or price range.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const isSaved = wishlistIds.includes(item.id);
      const fallbackImg = createPlaceholderDataURL(item.title, item.category);
      const imgSrc = escapeHTML(item.image || fallbackImg);

      return `
        <article class="item-card" data-id="${escapeHTML(item.id)}">
          <div class="item-thumb">
            <img
              src="${imgSrc}"
              alt="${escapeHTML(item.title)}"
              loading="lazy"
              onerror="this.onerror=null; this.src='${escapeHTML(fallbackImg)}';"
            />
            <span class="condition-tag">${escapeHTML(item.condition || "Used - Good")}</span>
          </div>
          <div class="item-body">
            <div class="item-category">${escapeHTML(item.category)}</div>
            <h3 class="item-title" title="${escapeHTML(item.title)}">${escapeHTML(item.title)}</h3>
            <div class="item-price">${formatKES(item.price)}</div>
            <div class="item-meta">${escapeHTML(item.seller || "Student")} &bull; ${escapeHTML(item.location || "Campus")}</div>
            <div class="item-actions">
              <button
                type="button"
                class="btn ${isSaved ? "btn-saved" : "btn-outline"} toggle-wishlist-btn"
                data-id="${escapeHTML(item.id)}"
              >
                ${isSaved ? "Saved in Wishlist" : "+ Save to Wishlist"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}/* =========================================================
   ICB 3215 - Group 8: Student Marketplace (Buy and Sell)
   Core Application Script (js/app.js) - Part 2
   ========================================================= */

function toggleWishlist(itemId) {
  if (!itemId) return;
  const current = getWishlistIds();
  const exists = current.includes(itemId);
  const updated = exists ? current.filter((id) => id !== itemId) : [...current, itemId];
  saveWishlistIds(updated);

  if (document.getElementById("items-grid")) {
    renderCatalogue();
  }
  if (document.getElementById("wishlist-grid")) {
    renderWishlistPage();
  }
}

/* ---------- Wishlist Page Renderer (wishlist.html) ---------- */
function renderWishlistPage() {
  const grid = document.getElementById("wishlist-grid");
  const summary = document.getElementById("wishlist-summary");
  if (!grid) return;

  const wishlistIds = getWishlistIds();
  const savedItems = allItems.filter((item) => wishlistIds.includes(item.id));

  if (summary) {
    const totalValue = savedItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    summary.textContent = `${savedItems.length} saved item(s) • Total estimated value: ${formatKES(totalValue)}`;
  }

  if (savedItems.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; background: #fff; padding: 28px; border-radius: 8px; text-align: center; border: 1px solid var(--border-color);">
        <p style="font-weight: 700; margin-bottom: 6px;">Your wishlist is empty</p>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 14px;">Browse the marketplace and save items you like so they stay here after refresh.</p>
        <a href="index.html" class="btn btn-primary">Browse Marketplace</a>
      </div>
    `;
    return;
  }

  grid.innerHTML = savedItems
    .map((item) => {
      const fallbackImg = createPlaceholderDataURL(item.title, item.category);
      const imgSrc = escapeHTML(item.image || fallbackImg);

      return `
        <article class="item-card" data-id="${escapeHTML(item.id)}">
          <div class="item-thumb">
            <img
              src="${imgSrc}"
              alt="${escapeHTML(item.title)}"
              loading="lazy"
              onerror="this.onerror=null; this.src='${escapeHTML(fallbackImg)}';"
            />
            <span class="condition-tag">${escapeHTML(item.condition || "Used - Good")}</span>
          </div>
          <div class="item-body">
            <div class="item-category">${escapeHTML(item.category)}</div>
            <h3 class="item-title" title="${escapeHTML(item.title)}">${escapeHTML(item.title)}</h3>
            <div class="item-price">${formatKES(item.price)}</div>
            <div class="item-meta">${escapeHTML(item.seller || "Student")} &bull; ${escapeHTML(item.location || "Campus")}</div>
            <div class="item-actions">
              <button
                type="button"
                class="btn btn-danger remove-wishlist-btn"
                data-id="${escapeHTML(item.id)}"
              >
                Remove
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ---------- Form Validation & New Item Saving (sell.html) ---------- */
function setError(id, message) {
  const el = document.getElementById(id);
  if (el) el.textContent = message || "";
}

function isValidImageInput(value) {
  if (!value) return true; // optional field
  const trimmed = value.trim();
  const relativePathRegex = /^[a-zA-Z0-9_./-]+\.(jpg|jpeg|png|webp|gif)$/i;
  const httpUrlRegex = /^https?:\/\/.+/i;
  return relativePathRegex.test(trimmed) || httpUrlRegex.test(trimmed);
}

function initSellForm() {
  const form = document.getElementById("sell-item-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const titleInput = document.getElementById("item-title");
    const categoryInput = document.getElementById("item-category");
    const priceInput = document.getElementById("item-price");
    const conditionInput = document.getElementById("item-condition");
    const locationInput = document.getElementById("item-location");
    const sellerInput = document.getElementById("item-seller");
    const imageInput = document.getElementById("item-image");
    const statusBanner = document.getElementById("form-status");

    setError("error-title", "");
    setError("error-category", "");
    setError("error-price", "");
    setError("error-condition", "");
    setError("error-location", "");
    setError("error-seller", "");
    setError("error-image", "");
    if (statusBanner) {
      statusBanner.className = "status-banner";
      statusBanner.textContent = "";
    }

    const title = titleInput.value.trim();
    const category = categoryInput.value;
    const priceNum = Number(priceInput.value);
    const condition = conditionInput.value;
    const location = locationInput.value.trim();
    const seller = sellerInput.value.trim();
    const imageVal = imageInput.value.trim();

    let isValid = true;

    if (title.length < 3) {
      setError("error-title", "Please enter an item title (at least 3 characters).");
      isValid = false;
    }

    if (!category) {
      setError("error-category", "Please select a category.");
      isValid = false;
    }

    if (!priceInput.value.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      setError("error-price", "Enter a valid price greater than KES 0.");
      isValid = false;
    }

    if (!condition) {
      setError("error-condition", "Please choose the item's condition.");
      isValid = false;
    }

    if (location.length < 2) {
      setError("error-location", "Please enter your hostel or campus location.");
      isValid = false;
    }

    if (seller.length < 2) {
      setError("error-seller", "Please enter the seller's name.");
      isValid = false;
    }

    if (!isValidImageInput(imageVal)) {
      setError("error-image", "Use a valid image path (.jpg, .png, .webp) or http(s):// URL.");
      isValid = false;
    }

    if (!isValid) return;

    const newItem = {
      id: `USR-${Date.now().toString().slice(-6)}`,
      title,
      category,
      price: Math.round(priceNum),
      condition,
      image: imageVal || createPlaceholderDataURL(title, category),
      seller,
      location,
      postedDate: new Date().toISOString().slice(0, 10)
    };

    const existingUserItems = getUserPostedItems();
    localStorage.setItem(STORAGE_KEYS.USER_ITEMS, JSON.stringify([newItem, ...existingUserItems]));

    form.reset();
    if (statusBanner) {
      statusBanner.className = "status-banner success";
      statusBanner.innerHTML = `Listed "<strong>${escapeHTML(newItem.title)}</strong>" (${formatKES(newItem.price)}). <a href="index.html" style="text-decoration: underline;">View in Marketplace</a>.`;
    }
  });
}

/* ---------- Event Listeners & Initialization ---------- */
function bindCatalogueEvents() {
  const filterIds = ["search-input", "category-select", "min-price", "max-price", "condition-select", "sort-select"];
  filterIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", renderCatalogue);
      el.addEventListener("change", renderCatalogue);
    }
  });

  const resetBtn = document.getElementById("reset-filters-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      ["search-input", "min-price", "max-price"].forEach((id) => {
        const input = document.getElementById(id);
        if (input) input.value = "";
      });
      const cat = document.getElementById("category-select");
      const cond = document.getElementById("condition-select");
      const sort = document.getElementById("sort-select");
      if (cat) cat.value = "All";
      if (cond) cond.value = "All";
      if (sort) sort.value = "default";
      renderCatalogue();
    });
  }

  document.addEventListener("click", (event) => {
    const wishlistBtn = event.target.closest(".toggle-wishlist-btn");
    if (wishlistBtn) {
      toggleWishlist(wishlistBtn.dataset.id);
      return;
    }

    const removeBtn = event.target.closest(".remove-wishlist-btn");
    if (removeBtn) {
      toggleWishlist(removeBtn.dataset.id);
      return;
    }

    if (event.target.id === "clear-wishlist-btn") {
      saveWishlistIds([]);
      renderWishlistPage();
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  updateWishlistBadge();
  bindCatalogueEvents();
  initSellForm();

  if (document.getElementById("items-grid") || document.getElementById("wishlist-grid")) {
    await loadCatalog();
    renderCatalogue();
    renderWishlistPage();
  }
});
