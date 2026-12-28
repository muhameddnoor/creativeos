# CREATIVE® — Complete Source Guide for Google AI Studio

## Overview
- **Brand:** `CREATIVE®` (`@creativestore_eg`, 58.6K+ Instagram followers, Egypt, Est. 2022)
- **Products:** 9 heavyweight 420 GSM washed-black boxy crewnecks (`LE 950` default price)
- **Real Contact / Payment Number:** `01027078745` (WhatsApp `201027078745`, Vodafone Cash & InstaPay)
- **Deposit Rule:** Automatic **25% deposit** (rest COD) OR **100% full prepaid** (free Egypt shipping)
- **Languages:** Full bilingual Arabic (`RTL`) + English (`LTR`) toggle

## Folder Structure
1. **`creative-store/`** — Public Storefront (Zero-build HTML/CSS/JS, Broken Planet × Dark Glass style)
   - `index.html` — Sticky `66px` header, rotating pink announcement strip, slide-over menu drawer, borderless 3-col desktop / 2-col mobile homepage, full-page `#view-product` PDP, Customize Studio, Bundle Builder, Saved, Fit & Care, 58.6K Club, Track & Returns, Cart Drawer, Smart Checkout, Size Guide Modal. (**No `/admin/` or `OMS` links exposed publicly.**)
   - `styles.css` — Broken Planet × Dark Glass theme (`#111218` / `#0b0c10`, `Barlow Condensed` + `Inter` + `IBM Plex Sans Arabic`).
   - `products.js` — Store config + 9 products + auto-override reader for `localStorage['cr_catalog_v1']` and `localStorage['cr_store_config_v1']`.
   - `app.js` — Multi-view SPA, hash routing (`#product/<id>`), Broken Planet homepage (`FILTER +`, `SORT +`, category pills, hover front→back swap), full-page PDP (sticky gallery + vertical thumbs, star swatches, diagonal sold-out size grid, `SIZE GUIDE` modal, `Details | Shipping & Returns` tabs, `COMPLETE THE LOOK`), Smart Checkout (Leaflet + OpenStreetMap dark map, GPS, Google Maps link parser, Nominatim reverse geocode, Bldg/Floor/Apt, Height/Weight check, auto 25% deposit, VF Cash USSD & InstaPay links, receipt preview, WhatsApp message), cross-tab `storage` live sync.
   - `customizer.js` — Direct Canvas Custom Crewneck Studio (7 tints, front/back, drag/resize/rotate, text + curve, image upload + white BG remover, 9 SVG stickers, draw/eraser, undo, PNG export, mixed cart subtotal).
   - `assets/` — Optimized WebP product cutouts & brand logo (`548 KB` total).
   - `_headers` — CDN cache rules (`products.js` & `index.html`: `max-age=0, must-revalidate`).
   - `robots.txt` — Disallows `/admin/`.

2. **`creative-oms/`** — Admin & Order Management System (React 19 + TypeScript + Vite 7 + Tailwind CSS v4 + `lucide-react` + `motion` + Firebase)
   - Run locally: `npm install && npm run dev` (or build into `../creative-store/admin` via `npm run build`).
   - Design: Dark Glassmorphism (`#09090D`, `#111116`, `#8B5CF6`), bilingual AR (`RTL`) / EN (`LTR`).
   - Modules (`src/modules/`):
     1. `ExecutiveDashboard`
     2. `ProductsManager` — Upload products & front/back images (auto 640×640 WebP compression), edit prices/compare-at/stock/badges/categories, inline price & stock steppers, bulk price update, reorder, duplicate/hide/delete, Store/Bundle/Shipping Config editor, Export `products.js` + JSON backup/import.
     3. `OrderManagement`
     4. `AddressVerification`
     5. `ProductionManager` (per-item `DONE` / `UNDO DONE` + batches)
     6. `ShippingCenter` (Enjad prep)
     7. `DeliveryRecovery`
     8. `AiIntelligence` (server-ready Gemini integration)
     9. `CustomerManagement` (CRM)
     10. `WhatsAppCenter`
     11. `InstagramHub`
     12. `AnalyticsReporting` (print & CSV)
     13. `NotificationsCenter`
     14. `SettingsRegistry` (`AWAITING_CREDENTIALS` integrations)
     15. `AuditLogsView` (append-only)
   - Database/Rules: `src/lib/adapter.ts` (Firestore + LocalSyncAdapter), `src/lib/firebase.ts`, `firebase-blueprint.json`, `firestore.rules`, `.env.example`.

## Shared Local Sync Keys (`localStorage`)
- `cr_catalog_v1` — Live products array edited in Admin → read by Storefront.
- `cr_store_config_v1` — Live payment/shipping/bundle config edited in Admin → read by Storefront.
- `cr_orders` — Checkout orders placed on Storefront → auto-imported into OMS Admin.

## Important Rules for AI Studio
- Do NOT add any public link to `/admin/` or `OMS` inside `creative-store/index.html`.
- Keep all external API secrets (`GEMINI_API_KEY`, Meta/WhatsApp/Instagram, Enjad, Shopify) on server-side env vars only — never in frontend code.
- Keep `01027078745` as the default WhatsApp / VF Cash / InstaPay number unless explicitly changed by the owner.
- Preserve both AR (`RTL`) and EN (`LTR`) translations for every new UI element.
