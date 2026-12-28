# YUZU — Shopify Online Store 2.0 Theme Package

This folder mirrors the live **YUZU** white glassmorphism preview into real Shopify Online Store 2.0 files:

- `layout/theme.liquid`
- `config/settings_schema.json` (editable colors + WhatsApp Business number + support email)
- `sections/yuzu-header.liquid`
- `sections/yuzu-hero.liquid`
- `sections/yuzu-featured-collection.liquid`
- `sections/yuzu-footer.liquid`
- `templates/index.json`

## Connecting to Shopify
1. Copy `yuzu-store/styles.css` to `assets/yuzu.css` inside this theme folder.
2. Zip the contents of `yuzu-shopify-theme/` and upload via **Shopify Admin → Online Store → Themes → Add theme → Upload zip file**.
3. Configure your real **WhatsApp Business number**, **Support Email**, collections, and hero image inside the **Shopify Theme Editor**.
4. For persistent Request-a-Quote management inside Shopify, connect a custom Shopify app (or Quotation app) reading from the `yuzu_quotes` schema.
