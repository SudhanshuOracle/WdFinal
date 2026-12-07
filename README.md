# Al-Baik World — Web Development Finals Project

Landing page and interactive pickup menu built for **Al-Baik World**, a shawarma and broasted chicken restaurant on Station Road in Bhadohi, Uttar Pradesh.

Created by **Sudhanshu Jaiswar** for the **IIMB BBA DBE** Web Development Finals assignment.

Repository: [github.com/SudhanshuOracle/WD-Final-project](https://github.com/SudhanshuOracle/WD-Final-project)

---

## About the Project

The goal of this project was to build a fast, single-page storefront for a local restaurant using pure HTML, CSS, and vanilla JavaScript—with custom scroll choreography, interactive canvas effects, and responsive layouts without any front-end frameworks or build steps.

### What is included

- **Split Hero Section** — Features a custom WebGL2 shader background with subtle moving contours, a 3D pointer-tracked tilt card for the signature chicken shawarma, and flavor swatches (`Classic Garlic`, `Peri-Peri Fire`, `Cheese Melt`) that update the dish preview.
- **Scroll-Pinned Showcase** — Four full-screen food and kitchen scenes that wipe horizontally as you scroll (powered by GSAP ScrollTrigger + Lenis smooth scrolling), along with clickable indicator controls.
- **Interactive Comparison Slider** — A draggable split-view slider (also supports keyboard arrow keys and toggle buttons) comparing vertical-spit chicken shawarma and crispy broasted chicken.
- **Kitchen Bento Grid** — A 3-tile asymmetric layout featuring photography alongside a custom Canvas 2D rotating wireframe of a vertical shawarma spit.
- **Menu Configurator** — Switch between *Shawarma & Twisters*, *Broasted Chicken*, and *Burgers & Sides*, pick a dish, glaze, and portion size with live `₹` pricing, and add items to your order.
- **Order Bag & Pickup Confirmation** — Slide-over drawer with quantity steppers, order total, generated pickup ticket number, Bhadohi store address, and a direct Google Maps link to Al-Baik World.
- **Light & Dark Themes** — Warm parchment light theme by default with an ember charcoal dark mode toggle in the top bar.

---

## Tech Stack & Folder Structure

- **HTML5**, **CSS3**, and **Vanilla JavaScript** (no React, no TypeScript, no build tools required)
- **WebGL2** & **HTML5 Canvas** for the hero shader and rotating rotisserie wireframe
- **GSAP** (`ScrollTrigger`) & **Lenis** loaded via CDN (with graceful fallback when offline)
- **Google Fonts** — *Fraunces* (headings), *Plus Jakarta Sans* (body), and *Space Mono* (prices and specs)

```text
.
├── index.html          # Main landing page markup
├── css/
│   └── style.css       # Full theme, layout, animation, and responsive styles
├── js/
│   ├── menu.js         # Business info, menu items, pricing, and showcase scenes
│   ├── heroCanvas.js   # WebGL2 contour shader for the hero section
│   ├── specsCanvas.js  # Canvas 2D rotating vertical shawarma spit wireframe
│   └── main.js         # Theme toggle, slider, configurator, cart, and scroll motion
└── assets/
    ├── favicon.svg     # Site icon
    └── images/         # Restaurant food photography
```

---

## Running Locally

Because the site is pure HTML, CSS, and JavaScript, you can simply double-click `index.html` in your file explorer to open it directly in any browser—no installation needed.

If you prefer running a local HTTP server (requires Node.js):

```bash
git clone https://github.com/SudhanshuOracle/WD-Final-project.git
cd WD-Final-project
npm run dev
```

The local server starts on `http://localhost:3000`.

### Optional utility commands

```bash
# Check JavaScript syntax
npm run lint

# Copy static site files into dist/
npm run build
```

---

## Deploying to GitHub Pages

All asset paths are relative (`./css/`, `./js/`, `./assets/`), so the site works directly under `/WD-Final-project/` on GitHub Pages.

`.github/workflows/deploy.yml` automatically packages and publishes the static site on every push to `main`.

To enable it on GitHub:
1. Go to **Settings > Pages** in this repository.
2. Under **Build and deployment > Source**, select **GitHub Actions** (or deploy straight from the `main` branch root).
3. Push to `main` (or trigger the workflow manually from the **Actions** tab).

Once deployed, the site will be live at `https://sudhanshuoracle.github.io/WD-Final-project/`.

---

## Credits

- Built by **Sudhanshu Jaiswar** (IIMB BBA DBE)
- Restaurant listing: [Al-Baik World, Bhadohi on Google Maps](https://maps.app.goo.gl/U1jwfWd3gxrJu5we7)
- Photography sourced from Wikimedia Commons under open licenses
