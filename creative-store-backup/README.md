# CREATIVE® — Dark Glass Crewneck Drop Store

Static, ultra-fast, ready-to-host website for **CREATIVE®** (`@creativestore_eg`).
No build step or server framework required — upload the folder as-is to any hosting provider.

## How to Customize (1 File!)
Open `products.js` to change:
- `whatsappNumber`: Your real WhatsApp number (e.g. `2010XXXXXXXX`)
- `instapayHandle` & `vodafoneCashNumber`: Your prepaid details
- `nextDropDate`: Target date/time for the Early Access countdown
- `freeShippingThreshold` & `bundleDeals`: Shipping & pack discount rules
- `governorates`: Delivery fees per Egyptian governorate
- `CREATIVE_PRODUCTS`: Prices (`950`), stock per size (`S/M/L/XL`), names, badges, and images

## How to Upload to Hosting
1. **cPanel / Hostinger / Any Shared Hosting:** Upload all files inside `creative-store/` directly into `public_html/`.
2. **Netlify Drop:** Drag and drop the `creative-store/` folder onto app.netlify.com/drop.
3. **Cloudflare Pages / GitHub Pages / Vercel:** Upload or push the folder directly — set build command to empty and output directory to `/`.

## Folder Structure
- `index.html` — Semantic storefront, drawers, and modals
- `styles.css` — Dark Glass / Liquid Chrome responsive design system (LTR + RTL)
- `products.js` — Store settings, prices, shipping fees, and 9 crewneck items
- `app.js` — Interactive cart, auto bundle discount, wishlist, search, size finder, checkout, order tracker, EN/AR toggle
- `assets/brand/` — Studio hero backdrop & extracted liquid-chrome C logo
- `assets/products/` — Optimized transparent WebP cutouts of your crewnecks
