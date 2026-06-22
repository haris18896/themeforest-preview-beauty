# Modern Shopify Theme for ThemeForest

This repository contains the codebase for a professional, high-performance, and Online Store 2.0-compliant Shopify theme designed for ThemeForest.

## Project Structure

- `/assets` - Stylesheets, Javascript, and media assets.
- `/config` - Global theme settings (`settings_schema.json`).
- `/layout` - Main theme wrapper layout (`theme.liquid`).
- `/locales` - Translation files.
- `/sections` - Drag-and-drop sections (JSON Schema + Liquid).
- `/snippets` - Reusable liquid markup files.
- `/templates` - JSON templates mapping out page layouts.

```sh
# install node js
brew install node

# install Shopify CLI
npm install -g @shopify/cli @shopify/theme

#  login with the testing store
shopify auth login

shopify login --store <your-store-name>.myshopify.com

cd /Users/harisahmadkhan/.gemini/antigravity/scratch/modern-shopify-theme
# xeepro
shopify theme dev
```

- `shopify login --store <your-store-name>.myshopify.com` it will ask for the passoword so you to go to the
  `https://admin.shopify.com/store/<your-store-name>/online_store/preferences`
- Scroll down to the "Password protection" section
- You'll see the password displayed there — copy it and paste it into the CLI prompt
