# Spectra AI – UI-First Prototype

**Enterprise-grade AI platform website built to demonstrate trust, scale, intelligence, and innovation.**

This is a high-fidelity, animated prototype designed to showcase:
- Dark, premium, enterprise AI aesthetic
- GPU-accelerated scroll-driven animations
- Signature stacked tab reveal interactions
- Progressive content loading with GSAP + ScrollTrigger
- 10 pages of polished, responsive UI
- Mock JSON data sources (no backend yet)

---

## Stack

- **Angular 21** (standalone components, SSR enabled)
- **TypeScript**
- **Tailwind CSS 3** (dark theme with custom color tokens)
- **GSAP + ScrollTrigger** (scroll animations and motion choreography)
- **Mock JSON data** (`public/data/*.json`)

---

## Quick Start

### Install dependencies
```bash
npm install
```

### Run development server
```bash
npm run start
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Build for production
```bash
npm run build
```

Output to `dist/spectra-ai/`.

---

## Pages

1. **Home** – Hero experience, KPI counters, narrative sections
2. **Platform Overview** – Stacked tab navigation, architecture diagram
3. **Solutions** – JSON-driven expandable industry cards
4. **Products/Modules** – Carousel of product modules
5. **Use Cases** – Vertical storytelling with scroll reveal
6. **AI Models & Capabilities** – Stacked tabs + confidence metrics
7. **Research/Innovation** – Timeline layout with scroll animations
8. **Insights/Reports** – JSON-driven cards with filter UI
9. **About** – Company stats and leadership cards
10. **Contact** – Step-based demo request form (mock only)

---

## Design Philosophy

- **UI is the product** – Trust and clarity come first
- **Motion = meaning** – Animations are functional, not decorative
- **Dark, premium aesthetic** – Glassmorphism, neon accents, depth
- **Enterprise-grade** – Appears as a $50M AI company, even with mock data

---

## Deployment

Designed for **Azure Static Web Apps** deployment. SSR is enabled, but prerendering is disabled to allow JSON loading from `public/data/` in the browser.

---

## Next Steps

1. Wire real API endpoints (replace `public/data/*.json`)
2. Integrate backend AI logic
3. Enable Azure Static Web Apps deployment
4. Add authentication and user flows
5. Expand page content and refine copy

---

## Notes

- Background images (hero banner, mesh grid) are custom SVGs in `public/imagery/`
- Brand assets (logos, fonts, colors) are placeholders – replace as needed
- All leadership card images are placeholder blocks – replace with actual assets
- This is a **prototype for funding/demo**, not a production-ready product

---

**Built with motion, trust, and momentum.**
