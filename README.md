# splits-site

Marketing site for Splits, live at https://joinsplits.app. Plain HTML/CSS, hosted on GitHub Pages from `main`.

- `index.html`: home
- `privacy/`, `terms/`, `support/`: one `index.html` each, giving clean URLs like `/privacy`
- `assets/style.css`: shared styles (Ivory and Onyx colours live at the top; dark mode follows the device)
- `assets/icon.svg`: the app icon (ivory on black), used as the favicon and header logo
- `assets/og.png`: link preview image
- `404.html`, `robots.txt`, `sitemap.xml`: GitHub Pages extras
- `CNAME`: tells GitHub Pages to serve the site at joinsplits.app

Preview locally: `python3 -m http.server`, then open http://localhost:8000.
