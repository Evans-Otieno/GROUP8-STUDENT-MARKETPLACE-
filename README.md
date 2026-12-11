# CampusMart – Group 8: Student Marketplace (Buy and Sell)

**Course Unit:** ICB 3215 – Web Application Technologies (Sept – December 2026)  
**Department:** Department of Computer Science & Software Engineering  
**Group:** Group 8 – Student Marketplace (Buy and Sell)  
**Repository:** `icb3215-group8-student-marketplace`

---

## Project Description
CampusMart is a client-side student buy-and-sell web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript** (DOM manipulation, `fetch()`, JSON, and `localStorage`). Students can browse 200 preloaded listings across 8 categories, filter by search keyword, category, price range (KES), and item condition, sort listings, save and manage items in a persistent wishlist, and post new listings through a validated form.

### Categories & Catalog Structure (200 Items)
`data/items.json` contains **200 items** evenly distributed across **8 categories** (25 items per category, IDs `MKT-001` to `MKT-200`):
1. Electronics & Gadgets (`MKT-001` – `MKT-025`)
2. Computing & Laptops (`MKT-026` – `MKT-050`)
3. Phones & Accessories (`MKT-051` – `MKT-075`)
4. Textbooks & Study Materials (`MKT-076` – `MKT-100`)
5. Hostel & Room Essentials (`MKT-101` – `MKT-125`)
6. Fashion & Apparel (`MKT-126` – `MKT-150`)
7. Bags, Shoes & Accessories (`MKT-151` – `MKT-175`)
8. Sports, Fitness & Everyday Gear (`MKT-176` – `MKT-200`)

---

## Project Structure
```text
icb3215-group8-student-marketplace/
├── index.html          # Main marketplace catalogue, search, category & price filters
├── sell.html           # Post a new item form with JavaScript validation
├── wishlist.html       # Saved wishlist items persisted in localStorage
├── about.html          # Group 8 members, roles, and project overview
├── css/
│   └── styles.css      # Single external responsive stylesheet (phone & laptop)
├── js/
│   └── app.js          # fetch() JSON, DOM rendering, filters, wishlist & form validation
├── data/
│   └── items.json      # 200-item catalog across 8 categories
├── screenshots/        # Screenshots of desktop/mobile views, filters, wishlist & form
└── README.md
