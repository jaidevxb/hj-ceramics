# HJ Ceramics: an immersive product website for a family ceramics business

**Born of earth. Finished by fire.**

A UI/UX project that turns a small, family-run kitchen and household ceramics shop into a cinematic, Apple-style product experience. Customers can still browse, compare prices and order in a few taps.

**Live demo:** _coming soon (Vercel link)_ <!-- replace with the deployed URL -->
**Designed by:** [Harini Jayshree](https://www.linkedin.com/in/harini-jayshree-2a7a22344/)

---

## Contents

1. [The brief](#1-the-brief)
2. [Users and goals](#2-users-and-goals)
3. [Design concept](#3-design-concept)
4. [Information architecture and user flows](#4-information-architecture-and-user-flows)
5. [Design system](#5-design-system)
6. [Brand identity: logo explorations](#6-brand-identity-logo-explorations)
7. [UI component inventory](#7-ui-component-inventory)
8. [Interaction and motion design](#8-interaction-and-motion-design)
9. [Accessibility and responsiveness](#9-accessibility-and-responsiveness)
10. [Tech stack, and why](#10-tech-stack-and-why)
11. [Project structure](#11-project-structure)
12. [Run it locally](#12-run-it-locally)
13. [Deploying to Vercel](#13-deploying-to-vercel)
14. [Customising the content](#14-customising-the-content)
15. [Credits](#15-credits)

---

## 1. The brief

A family business makes and sells ceramic products: plates, bowls, mugs, teapots, bakeware, storage jars, vases, planters and diyas. It needed a website where customers could:

- understand **what makes the pieces special** (hand-thrown, fired twice, food-safe glazes),
- **browse by type** (kitchen or household) and **compare prices** easily,
- **choose a glaze and a size or set** and see the price update straight away,
- **place an order** without the shop needing a full payment backend.

The creative reference was a premium "product as artefact" website in the spirit of Apple product pages and award-winning scroll storytelling, with one requirement: **the same product must look identical everywhere on the site.**

## 2. Users and goals

| Persona | Who they are | What they need | How the site answers |
|---|---|---|---|
| **The gifter** | Buying a wedding or housewarming gift | Something that feels special, plus reassurance about quality | The story section, the glaze stories and "Gift-ready" product details |
| **The home cook** | Replacing everyday tableware | Practical facts: microwave and dishwasher safe, set prices | Care details on every product, set discounts, per-piece price |
| **The decorator** | Styling a room | Colour, finish, how it looks from every angle | Glaze Studio, a live 3D model you can rotate, the glaze filter |
| **The local regular** | Lives near the showroom | Address, opening hours, a quick way to ask questions | Visit section, WhatsApp chat, call link |

**Business goals:** raise the perceived value of handmade work, make the catalogue easy to browse, and turn browsers into WhatsApp conversations, which is how small Indian retailers actually close sales.

## 3. Design concept

**"The kiln as narrative."** Instead of opening on a product grid, the homepage tells the life of one signature piece, *The Kiln Vessel*, as the user scrolls:

| Scroll beat | What happens to the vessel | Why it matters (UX) |
|---|---|---|
| Hero | Glossy celadon vase stands beside the headline | Immediate visual proof of quality |
| I. Earth and Wheel | Glaze drains away; it becomes a lump of wet clay and rises on a spinning wheel | Shows the handmade process: justifies price |
| II. Bisque | Clay dries into pale, matte bisque | Teaches the vocabulary (bisque, glaze, firing) |
| III. Glaze | It is "dipped" and a chalky raw glaze climbs the wall | Builds anticipation: "the colour is still hiding" |
| IV. Fire | Background goes dark, the piece glows orange, embers rise, a counter climbs to 1280°C | The emotional peak of the story |
| Reveal | Finished celadon vessel, name, price, call to action | Ends on a purchase decision |

The user controls the pace by scrolling, so the story feels like a short interactive film.

**Visual direction:** warm porcelain paper, ink black, a terracotta accent taken from raw clay, ember orange only for the fire scene, and celadon as the hero glaze. Editorial serif headlines paired with a quiet sans-serif for UI text, in the way a gallery catalogue looks.

## 4. Information architecture and user flows

```
Home (single page)
├── Story         pinned 3D scroll sequence (hero → reveal)
├── Manifesto     brand voice, scroll-revealed text
├── Glaze marquee
├── Numbers       proof points (1280°C, fired twice, lead-free, 14 days)
├── Glaze Studio  pick a glaze → see a full table setting change
├── Collection    filter / sort / search grid → Quick View → Bag
├── Our Kiln      heritage and values
└── Visit         address, hours, contact, WhatsApp
Overlays: Quick View modal · Bag drawer · Toast · Mobile menu
```

**Primary flow (buy):**
`Hero CTA "Shop the collection"` → `filter (Kitchen → Drinkware)` → `hover swatches to preview glazes` → `open Quick View` → `pick glaze, set and quantity (price updates live)` → `Add to bag` → `toast confirms` → `Bag` → `Order on WhatsApp` (the order message is pre-written)

**Discovery flow (inspire):**
`Glaze Studio` → `tap "Tenmoku"` → `"Shop everything in Tenmoku"` → Collection opens with the glaze filter applied and every card shown in Tenmoku.

**Why WhatsApp checkout:** for a small family shop, a payment gateway, delivery calculations and returns handling are heavy to run. The bag builds a tidy, itemised message, so the customer gets a smooth cart experience and the owner gets an order they can confirm personally.

## 5. Design system

### Colour

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F6F2EB` | Page background (warm porcelain) |
| `bone` | `#ECE5D9` | Cards, image wells |
| `sand` | `#DCD1BF` | Placeholders, quiet fills |
| `ink` | `#171512` | Text, primary buttons |
| `soot` | `#0E0B09` | Kiln scene, heritage section, overlays |
| `stone` | `#8B857B` | Secondary text, eyebrows |
| `clay` | `#B4583A` | Accent: italics, hovers, key numbers |
| `ember` | `#FF6A2B` | Fire scene only |
| `celadon` | `#9DBBA8` | Hero glaze, success states |
| `gold` | `#B8925A` | Rare highlight on dark backgrounds |

There are also six **glaze tokens** (Celadon, Indigo Cobalt, Ash White, Tenmoku, Speckled Sand, Raw Terracotta). Each one is a colour plus physical properties (gloss, clear coat, speckle), so the UI swatch and the 3D material come from the same data.

### Typography

- **Instrument Serif** for display headlines and prices. Large, tight leading (0.9), italics used for emotional emphasis ("*Finished by fire.*").
- **Inter** for UI and body text: 13 to 15 px, relaxed line height.
- **Eyebrow labels:** 11 px uppercase, 0.28em letter spacing. Used to signpost every section.
- Fluid sizing with `clamp()` so headlines scale smoothly from phone to 4K.

### Shape, space and texture

- Pill buttons and chips (`rounded-full`); large-radius cards (1.6–2 rem).
- Hairline dividers (1 px at 10% ink) instead of boxes, for an editorial rhythm.
- A subtle animated **film grain** overlay adds a tactile, analogue feel.
- One easing curve everywhere: `cubic-bezier(0.22, 1, 0.36, 1)` (fast start, silky settle).

## 6. Brand identity: logo explorations

Open **`/logos.html`** (e.g. `http://localhost:5173/logos.html`) to see eight logo directions. Each one is shown in clay on bone, in ember on soot, as a navigation lockup, and at favicon sizes (16 / 24 / 36 px) to check it still reads small:

| # | Name | Idea |
|---|---|---|
| 01 | The Vessel | The exact profile of the 3D Kiln Vessel, with HJ carved out like a maker's stamp |
| 02 | Half-Dipped | A vessel caught mid-dip, with glaze climbing the lower half |
| 03 | Potter's Seal | The chop mark potters press into a pot's foot, with "Coimbatore" around the ring |
| 04 | Throwing Rings | Looking down into a bowl on the wheel: slightly off-centre rings |
| 05 | Kiln Door | The arched mouth of a kiln, with a flame at the hearth |
| 06 | Glaze Drop | An italic *hj* whose dot has become a drop of glaze |
| 07 | On the Wheel | A slender vessel on the potter's wheel, drawn as a single line |
| 08 | Stacked Bowls | Two nested bowls on a foot: the everyday-kitchen side of the brand |

**Try it live** on each card opens the real site with that logo (`/?logo=seal`). To make one permanent, set `logo` in `src/data/site.js`.

## 7. UI component inventory

| Component | Where | UX purpose |
|---|---|---|
| **Loader / kiln counter** | First load | Covers asset loading with a brand moment (0 → 1280°) instead of a spinner |
| **Navigation bar** | Global | Blend-mode text stays readable on light and dark sections; hides on scroll down and returns on scroll up |
| **Mobile menu** | < 768 px | Full-screen clip-path reveal with staggered links |
| **Bag button with live counter** | Nav | Count rolls when items are added: instant feedback |
| **Pinned 3D scroll story** | Story | Product storytelling; the stage rail shows where you are |
| **Stage progress rail** | Story (desktop) | Wayfinding through a long pinned section |
| **Scroll cue** | Hero | Animated line hints that the page responds to scroll |
| **Scroll-revealed manifesto** | Manifesto | Words light up as you read: controls the reading pace |
| **Velocity marquee** | Glaze strip | Speeds up with scroll speed: the page feels alive |
| **Animated stat counters** | Numbers | Counts up when it enters view: proof points stick |
| **Glaze Studio configurator** | Glazes | Live 3D table setting recolours smoothly; drag to rotate |
| **Accordion glaze list** | Glazes | Progressive disclosure: one glaze story open at a time |
| **Search field** | Collection | Searches name, type, category and description |
| **Segmented chips (animated pill)** | Collection | Kitchen / Household, then a second row of types that appears only when relevant |
| **Glaze filter chips** | Collection | Toggle on/off; also set from the Glaze Studio |
| **Price range slider** | Collection | "Up to ₹X" filter with a filled track |
| **Sort select** | Collection | Featured, price ↑, price ↓, A–Z |
| **Docking glass filter bar** | Collection | Sticks under the nav; when the nav tucks away on scroll-down, the bar glides up to take its place (same easing), so filters are always one reach away without wasting space |
| **Result count and "Clear filters"** | Collection | Status visible at a glance; easy recovery |
| **Empty state** | Collection | Friendly copy ("Nothing out of the kiln yet") plus a reset button |
| **Product card** | Collection | 3D tilt on hover, glaze swatches preview the colour in place, quick "+" add, badges (Signature, Bestseller, Best value) |
| **Quick View modal** | Overlay | Rotatable 3D model, glaze picker, size/set selector, quantity stepper, animated live price, "Save x%" badge, per-piece price, specs table |
| **Bag drawer** | Overlay | Thumbnails, glaze/option info, steppers, remove, subtotal, empty state, WhatsApp checkout, call fallback |
| **Toast** | Global | Confirms "Added", with a shortcut to "View bag" |
| **Custom cursor** | Desktop | Grows over interactive items and shows context labels: *View, Drag, Add, Shop* |
| **Heritage parallax** | Our Kiln | Large outlined "Since 1998" drifts with scroll, adding depth |
| **Footer wordmark** | Footer | Oversized brand sign-off plus the designer credit |
| **Logo system** | Nav + `/logos.html` | Eight logo directions drawn in SVG with `currentColor`, so each works on light, dark and blend-mode backgrounds |

## 8. Interaction and motion design

Motion is used to **explain**, never just to decorate.

- **Scroll as a timeline.** The story section is a pinned viewport about 7 screens tall. Scroll progress (0 → 1) drives the 3D model's shape, material, glaze line, glow and background colour, so the user is effectively scrubbing a film.
- **Material storytelling.** Clay is wet and slightly glossy with visible throwing rings; bisque is dry and matte; raw glaze is chalky; fired glaze is glass. These are real physical material changes, not image swaps.
- **Continuity.** The same 3D vessel is on screen from the hero to the reveal, which is the "strict visual consistency" requirement from the brief.
- **Smooth scrolling (Lenis)** gives a heavier, more premium scroll feel and keeps the scroll-linked animation free of jitter.
- **Feedback everywhere.** Buttons fill on hover, chips slide with a shared layout animation, prices roll to their new value, the bag count flips, toasts confirm and cards tilt under the cursor.
- **Layout animation.** When filters change, grid items animate to their new positions rather than jumping, which helps the user keep track.
- **Reduced motion.** If the OS asks for reduced motion, smooth scrolling and grain animation are switched off.

## 9. Accessibility and responsiveness

- Semantic structure: one `h1`, section `h2`s, `nav`, `main`, `footer`, `aside`.
- Every icon button has an `aria-label`; swatches are labelled with glaze names.
- **Esc** closes the Quick View and the bag; clicking the backdrop also closes them.
- Body text contrast stays at or above WCAG AA on both light and dark sections.
- The custom cursor appears only on fine-pointer devices with hover; touch users get native behaviour, and the quick-add button is always visible on mobile.
- Layouts are designed for phones (390 px), tablets and desktops up to ultra-wide. The 3D framing adapts to the screen's aspect ratio. On phones, the story copy moves to the bottom and the vessel moves up.
- 3D canvases pause rendering when off-screen, to save battery.

## 10. Tech stack, and why

| Tool | Role | Why it was chosen |
|---|---|---|
| **React 19** | UI framework | Component model fits a design system; huge ecosystem |
| **Vite** | Dev server and build | Starts instantly, hot reload while designing, small production builds |
| **Tailwind CSS v4** | Styling | Design tokens (`@theme`) live in one place; fast to iterate on spacing and type |
| **Framer Motion** | UI animation | Scroll-linked values, layout animations, shared-element chips, exit animations |
| **Lenis** | Smooth scrolling | Industry-standard smooth scroll on award-winning sites; works with native scroll so accessibility is kept |
| **Three.js** | 3D rendering | Physically based materials (clear coat, sheen, bump) make glaze look like glaze |
| **React Three Fiber and Drei** | 3D in React | Lets 3D scenes be React components; studio lighting, soft contact shadows, orbit controls |

### Why 3D models instead of photos or AI images

All 18 products are **generated in code**. A potter's profile curve is spun into a vessel with real wall thickness, a rolled lip and pulled handles, then lit like a studio shot. This was chosen because:

1. **Consistency.** The same object appears in the hero, the Glaze Studio, product cards, Quick View and the bag thumbnails, so it never looks slightly different.
2. **Every glaze on every product** comes free: 6 glazes × 18 products without a single photoshoot.
3. **Interactivity.** Customers can rotate a product and watch it recolour live, which photos can't do.
4. **Performance.** The grid thumbnails are rendered once in the browser by a single hidden renderer and cached as images, so the shop grid costs nothing extra in WebGL.

Real product photography can be added alongside later. The 3D system is built to sit next to it.

## 11. Project structure

```
src/
├── App.jsx                 page composition + smooth-scroll root
├── logos.jsx               logo explorations page (/logos.html)
├── store.jsx               bag, quick-view, filters, toast state (React context)
├── index.css               Tailwind theme tokens, grain, range slider
├── data/
│   ├── site.js             business details (phone, WhatsApp, address, designer)
│   ├── glazes.js           glaze tokens: colour + physical material + story + price premium
│   └── products.js         catalogue, categories, pricing logic (sizes, sets, discounts)
├── three/
│   ├── shapes.js           procedural ceramics: lathe profiles, handles, spouts, lids
│   ├── materials.js        glaze materials, speckle / freckle / throwing-ring textures
│   └── thumbnails.js       offscreen studio renderer → cached product images
└── components/
    ├── Journey.jsx         pinned 3D scroll story (hero → kiln → reveal)
    ├── Loader.jsx  Nav.jsx  Cursor.jsx  Toast.jsx
    ├── Manifesto.jsx  Marquee.jsx  Numbers.jsx  Heritage.jsx  Footer.jsx
    ├── GlazeStudio.jsx     live glaze configurator
    ├── Collection.jsx      filters, sort, search, grid
    ├── ProductCard.jsx     tilt card with glaze preview
    ├── QuickView.jsx       3D product modal with live pricing
    ├── CartDrawer.jsx      bag + WhatsApp checkout
    ├── Logo.jsx            eight SVG logo concepts + lockup
    ├── useNavHidden.js     shared scroll-direction state (nav + filter bar)
    ├── Stage3D.jsx         shared studio lighting
    └── scroll.js           smooth-scroll helpers
```

## 12. Run it locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
npm run preview    # serve the production build
```

## 13. Deploying to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repo.
3. Vercel detects **Vite** automatically. Build command: `npm run build`; output: `dist`.
4. Deploy, then paste the URL into the **Live demo** line at the top of this README.

## 14. Customising the content

- **Business details:** `src/data/site.js` (WhatsApp number, phone, email, address, hours, year established).
- **Products and prices:** `src/data/products.js`. Each product picks a 3D `shape`, its available `glazes`, and either size options (price multipliers) or set options (quantity plus bundle discount).
- **Glazes:** `src/data/glazes.js`. Change a hex value and every swatch, card and 3D model updates.

> Prices and the founding year are placeholders; the address and contact details are real.

## 15. Credits

**UI/UX design:** [Harini Jayshree](https://www.linkedin.com/in/harini-jayshree-2a7a22344/) · hjayy456@gmail.com

Typefaces: Instrument Serif and Inter (Google Fonts). All 3D ceramics are generated procedurally; no stock imagery is used.
