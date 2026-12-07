# Al-Baik World — Web Development Finals Project

Landing page and interactive pickup menu built for **Al-Baik World**, a shawarma and broasted chicken restaurant on Station Road in Bhadohi, Uttar Pradesh.

Created by **Sudhanshu Jaiswar** for the **IIMB BBA DBE** Web Development Finals assignment.

Repository: [github.com/SudhanshuOracle/WD-Final-project](https://github.com/SudhanshuOracle/WD-Final-project)

---

## About the Project

The goal of this project was to build a fast, single-page storefront for a local restaurant using modern front-end tooling, custom scroll choreography, and responsive CSS without relying on heavy UI frameworks.

### What is included

- **Split Hero Section** — Features a custom WebGL2 shader background with subtle moving contours, a 3D pointer-tracked tilt card for the signature chicken shawarma, and flavor swatches (`Classic Garlic`, `Peri-Peri Fire`, `Cheese Melt`) that update the dish preview.
- **Scroll-Pinned Showcase** — Four full-screen food and kitchen scenes that wipe horizontally as you scroll (powered by GSAP ScrollTrigger + Lenis smooth scrolling), along with clickable indicator controls.
- **Interactive Comparison Slider** — A draggable split-view slider (also supports keyboard arrow keys and toggle buttons) comparing vertical-spit chicken shawarma and crispy broasted chicken.
- **Kitchen Bento Grid** — A 3-tile asymmetric layout featuring photography alongside a custom Canvas 2D rotating wireframe of a vertical shawarma spit.
- **Menu Configurator** — Switch between *Shawarma & Twisters*, *Broasted Chicken*, and *Burgers & Sides*, pick a dish, glaze, and portion size with live `₹` pricing, and add items to your order.
- **Order Bag & Pickup Confirmation** — Slide-over drawer with quantity steppers, order total, generated pickup ticket number, Bhadohi store address, and a direct Google Maps link to Al-Baik World.
- **Light & Dark Themes** — Warm parchment light theme by default with an ember charcoal dark mode toggle in the top bar.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (configured with relative paths for static hosting)
- **GSAP** (`ScrollTrigger`) & **Lenis** for scroll animations
- **WebGL2** & **HTML5 Canvas** for the hero shader and rotating rotisserie wireframe
- **Google Fonts** — *Fraunces* (headings), *Plus Jakarta Sans* (body), and *Space Mono* (prices and specs)

---

## Running Locally

Make sure you have Node.js (v18 or higher) installed.

```bash
git clone https://github.com/SudhanshuOracle/WD-Final-project.git
cd WD-Final-project
npm install
npm run dev
```

The dev server starts on `http://localhost:3000`.

### Other scripts

```bash
# Type-check with TypeScript
npm run lint

# Build the production bundle into dist/
npm run build
```

---

## Deploying to GitHub Pages

The repository is already set up for GitHub Pages:

1. `vite.config.ts` uses `base: './'` so images, styles, and scripts load properly under `/WD-Final-project/`.
2. `.github/workflows/deploy.yml` automatically builds and publishes the `dist/` folder on every push to `main`.

To enable it on GitHub:
1. Go to **Settings > Pages** in this repository.
2. Under **Build and deployment > Source**, select **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually from the **Actions** tab).

Once deployed, the site will be live at `https://sudhanshuoracle.github.io/WD-Final-project/`.

---

## Credits

- Built by **Sudhanshu Jaiswar** (IIMB BBA DBE)
- Restaurant listing: [Al-Baik World, Bhadohi on Google Maps](https://maps.app.goo.gl/U1jwfWd3gxrJu5we7)
- Photography sourced from Wikimedia Commons under open licenses
