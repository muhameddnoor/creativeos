# CREATIVE® Light Glass — Shopify OS 2.0 Theme Guide

**Package:** `creative-shopify-theme.zip` (unpublished development theme — do NOT publish live until reviewed and approved)
**Target Store:** `https://creative-egy.myshopify.com/`

## 1. File Structure
- `layout/theme.liquid` — OS 2.0 root layout, dynamic LTR/RTL (`request.locale`), selective glass tokens, SEO, drawers, mobile bottom nav
- `config/settings_schema.json` & `config/settings_data.json` — Light Glass colors, glass blur (12px–24px), contact, shipping, deposit notes, size guide defaults
- `locales/en.default.json` & `locales/ar.json` — Complete English & Arabic translations
- `templates/` — `index.json`, `product.json`, `collection.json`, `cart.json`, `search.json`, `page.json`, `page.size-guide.json`, `page.track-order.json`
- `sections/` — `announcement-bar`, `header`, `footer`, `hero`, `category-grid`, `featured-collection`, `why-creative`, `bundle-builder`, `community-instagram`, `main-product`, `main-collection`, `main-cart`, `main-search`, `main-page`, `size-guide-page`, `track-order-page`, `related-products`, `cart-drawer`, `search-drawer`, `header-group.json`, `footer-group.json`
- `snippets/` — `product-card`, `price`, `size-selector`, `size-guide-modal`, `seo-meta`, `icon`
- `assets/` — `base.css`, `glass.css`, `theme.js`

## 2. Modified & Created Files
- **Created:** Entire `/creative-shopify-theme/` OS 2.0 theme + `/creative-shopify-theme.zip`
- **Backup Created:** `/creative-store-backup/`
- **Cleaned (Live Preview):**
  - `creative-store/products.js` — Removed fake `CREATIVE_REVIEWS` and `localStorage` catalog/config override merging
  - `creative-store/app.js` — Removed fake reviews rendering, fake rolling countdown timer, fake `CR-2026` tracker, stale `localStorage` overrides, and hardcoded `n * 950` bundle pricing
- **Preserved Untouched:** `creative-oms/`, `/admin/`, `server.js`, `firestore.rules`, `creative-store/orders-api.js`, `yuzu-store/`

## 3. Installation Instructions (Development Theme Only)
1. Go to **Shopify Admin → Online Store → Themes**.
2. Click **Add theme → Upload zip file**.
3. Upload `creative-shopify-theme.zip`.
4. Leave it in the **Theme library** (do **not** click Publish yet).
5. Click **Customize** to configure menus, collections, campaign images/videos, and copy.
6. Use **Preview** to test desktop and mobile journeys thoroughly before publishing.

## 4. Required Shopify Integrations & Configuration
1. **Catalog Cleanup (Before Publish):**
   - Delete duplicate `Balaclava` product in Shopify Admin.
   - Rename long `creative-studio-copy-...` handles to clean URLs.
   - Enable **Track quantity** on every variant and fix negative quantities (`-1`, `-2`).
   - Add missing SKUs, descriptive image alt text, and `custom.fit_note` / `custom.model_height` / `custom.model_size` metafields.
2. **Navigation Menus:**
   - Create real Shopify collections (`Crewnecks`, `Hoodies`, `Zipper Jackets`, `New Arrivals`, `Best Sellers`) and link ONLY populated collections in `main-menu`.
3. **Arabic RTL Language:**
   - Enable **Arabic** in **Shopify Admin → Settings → Languages**, add it to your Egypt Market, and install **Shopify Translate & Adapt** to translate product titles/descriptions and navigation. The footer's native `localization_form` switcher automatically activates once Arabic is published.
4. **Bundle Discounts:**
   - Configure **Shopify Admin → Discounts → Automatic Discount** (or Shopify Functions) matching your pack rules. `bundle-builder.liquid` submits real variant IDs to `/cart/add.js` and never overrides prices on the frontend.
5. **Egyptian Checkout, Payments & 25% Deposit Workflow:**
   - Configure **COD**, **Paymob / Kashier / Fawry** (or approved Egyptian payment gateway) inside **Shopify Settings → Payments**.
   - **Important on 25% Deposit (InstaPay / Vodafone Cash):** Shopify's standard checkout does NOT natively verify screenshot uploads or split 25%/75% COD deposits. To run deposits safely without simulating payment or bypassing Shopify security:
     - **Option A (Recommended):** Use a dedicated Shopify Partial-Payment / Deposit app supporting native checkout links / Draft Orders.
     - **Option B:** Enable Manual Payment Method (`InstaPay / Vodafone Cash Deposit`) in Shopify Payments with clear instructions and verify receipts manually inside Shopify Orders / OMS before changing payment status from `Pending` to `Partially Paid`.
   - **Shipping Rates:** Configure governorate shipping zones/rates inside **Shopify Settings → Shipping and delivery** and match `free_shipping_threshold` in Theme Settings only when active.
6. **OMS Webhook Integration (Zero Duplicate Orders):**
   - Connect `creative-oms` via server-side Shopify Webhooks (`orders/create`, `orders/updated`, `fulfillments/create`, `inventory_levels/update`) with HMAC-SHA256 verification. Do NOT run a parallel frontend order-creation form alongside Shopify Checkout.
7. **Verified Reviews & Back-in-Stock:**
   - Install **Judge.me** (or equivalent Shopify review app) for verified buyer reviews only.
   - Install **Klaviyo / Back in Stock** if you want automated SMS/email restock alerts (the theme includes a native Shopify contact form fallback on sold-out variants).

## 5. Theme Editor Customization Guide
- **Colors & Glass System:** Edit `#FFFFFF`, `#F5F7FA`, `#111111`, `#666666`, `#DCE8FF`, `#1D4ED8`, and backdrop blur (`12px–24px`).
- **Editorial Hero:** Upload separate desktop & mobile campaign images OR Shopify-hosted videos (recommended: upload the two local campaign MP4 files into **Content → Files**).
- **Category Navigation:** Assign real Shopify collections; empty collections hide automatically.
- **Featured Products:** Pick your primary drop collection.
- **Community Instagram:** Add manually approved campaign photos from `@creativestore_eg`.
- **Size Guide Defaults:** Verify flat centimeter measurements before publishing.

## 6. Testing Report & Known Limitations
- **Validated in Workspace:**
  - All JSON files (`config/*.json`, `locales/*.json`, `templates/*.json`, `sections/*.json`) parsed cleanly.
  - All Liquid section `{% schema %}` blocks extracted and validated as strict JSON.
  - JavaScript syntax verified (`node --check`) on `creative-shopify-theme/assets/theme.js`, `creative-store/app.js`, and `server.js`.
  - Live local preview build (`compile_applet`), typecheck (`lint_applet`), and HTTP `200`/`206` checks passed.
- **Requires Live Shopify Store Verification (Cannot Be Executed Offline):**
  - Shopify Liquid rendering, `/cart/add.js`, `/search/suggest.json`, `collection.filters`, Shopify Payments checkout redirect, automatic bundle discounts, real Lighthouse 90+ run against Shopify CDN, and cross-device screenshots at `360px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px`.
- **Known Limitations:**
  - Live catalog data from `https://creative-egy.myshopify.com/` was not accessible via public web search from this sandbox, so no unverified product handles or prices were hardcoded in the Shopify theme.
  - Existing local videos (`public/assets/aistudio/*.mp4`, 41MB + 6MB) must be uploaded to **Shopify Admin → Content → Files** rather than embedded inside the theme zip (Shopify theme zip limit is 50 MB).

## 7. Pre-Publish Deployment Checklist
- [ ] Duplicate `Balaclava` deleted and handles cleaned in Shopify Admin
- [ ] Real inventory tracking enabled and negative counts corrected
- [ ] Campaign videos uploaded to Shopify **Content → Files** and assigned in Hero
- [ ] Verified flat garment measurements confirmed in Size Guide settings
- [ ] Real Shopify collections linked in header/footer/category tiles
- [ ] Arabic locale enabled + translated via Translate & Adapt (RTL visually verified)
- [ ] Test order completed through native Shopify Checkout (add/qty/remove/discount/shipping)
- [ ] Tested on mobile (`360px`, `390px`), tablet (`768px`, `1024px`), and desktop (`1440px`, `1920px`)
- [ ] Stakeholder approval received before clicking **Publish**
