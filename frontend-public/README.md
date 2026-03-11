# Spectra AI

Production-deployed Angular prototype for an enterprise AI risk intelligence website.

This README is intentionally comprehensive and includes both codebase state and implementation history from the prior development thread, so it can be used as full context in a new chat.

---

## 1) Current project status (as of this update)

- App is live on Azure Static Web Apps (production environment).
- GitHub repository is connected and pushed:
	- https://github.com/ajaysbsic/Spectra-AI.git
- Core platform visualization has been heavily iterated and finalized around a 3D white-cuboid stack interaction.
- Mock-data driven pages are functioning from `public/data/*.json`.
- Build succeeds; there is one known Angular style budget warning (documented below).

---

## 2) Tech stack

- Angular 21 (standalone components)
- TypeScript
- Angular Router
- Angular HttpClient
- Angular SSR build target (`@angular/build:application`, output mode `server`)
- GSAP + ScrollTrigger (motion, reveal, counters, parallax)
- Tailwind CSS 3 with custom design tokens

---

## 2.1) Dual-app workspace (new)

This workspace now contains two Angular applications:

- `spectra-ai` (public product experience platform)
- `admin-cms` (content control center)

Both live in the same repository root and can be built independently.

---

## 3) App structure and architecture

### Root shell

- `src/app/app.ts`
	- Root component imports site nav, router outlet, and site footer.
- `src/app/app.html`
	- Fixed ambient background + top nav + routed main content + footer.

### Routing

- `src/app/app.routes.ts`
	- `/` home
	- `/platform`
	- `/solutions`
	- `/products`
	- `/use-cases`
	- `/models`
	- `/research`
	- `/insights`
	- `/about`
	- `/contact`
	- wildcard redirect to `/`

### App config

- `src/app/app.config.ts`
	- `provideRouter(routes)`
	- `provideHttpClient()`
	- `provideClientHydration(withEventReplay())`

---

## 4) Visual design system

Global tokens and component utility classes are defined in:

- `src/styles.css`

Notable tokens/classes:

- Colors: `--ink`, `--carbon`, `--mist`, `--neon`, `--pulse`, `--ion`
- Glass surfaces: `.glass-panel`, `.glass-strong`
- Buttons: `.primary-btn`, `.ghost-btn`
- Section scaffolding: `.section-shell`, `.section-title`, `.section-subtitle`
- Ambient and background assets:
	- `public/imagery/hero-banner.svg`
	- `public/imagery/mesh-grid.svg`

Tailwind extension config:

- `tailwind.config.js`
	- Custom colors, glow shadows, display/body font families.

---

## 5) Pages and behavior

### Home (`src/app/pages/home.page.ts`)

- Multi-step hero timeline animation (GSAP).
- Animated KPI counters.
- Signal panel with percentage counter.
- Pillar cards and reveal-on-scroll motion.

### Platform (`src/app/pages/platform.page.ts`)

- Platform architecture section uses `app-stacked-layers`.
- Includes additional 3D experiment components:
	- `simple-cube`
	- `cuboid`
	- `red-cuboid`
	- `white-cuboid`
	- `small-closed-box`

### Solutions (`src/app/pages/solutions.page.ts`)

- Loads solutions from JSON via `DataService`.
- Expand/collapse behavior by card click.

### Products (`src/app/pages/products.page.ts`)

- Horizontally scrollable module cards (snap behavior).

### Use Cases (`src/app/pages/usecases.page.ts`)

- Loads use cases from JSON and displays metric chips.

### Models (`src/app/pages/models.page.ts`)

- Uses `app-stacked-tabs` component.
- Confidence meter cards with progress bars.

### Research (`src/app/pages/research.page.ts`)

- Timeline-like reveal cards.

### Insights (`src/app/pages/insights.page.ts`)

- Loads reports from JSON.
- Filter buttons by category (`All`, `Governance`, `Threats`, `Compliance`).

### About (`src/app/pages/about.page.ts`)

- Stats cards + placeholder leadership cards.

### Contact (`src/app/pages/contact.page.ts`)

- 4-step mock form flow (`signal` state machine).
- Prototype-only (no backend submit).

---

## 6) Shared components

### Navigation (`src/app/components/site-nav.component.ts`)

- Desktop nav with active link styling.
- Mobile menu with GSAP open/close timeline.
- Backdrop overlay, body scroll lock/unlock, route-change auto-close.

### Footer (`src/app/components/site-footer.component.ts`)

- Simple 3-column brand/explore/connect layout.

### Stacked tabs (`src/app/components/stacked-tabs.component.ts`)

- Left-side tab list + right-side animated panel.
- GSAP fade/slide/stagger transitions.

### Circular stack (`src/app/components/circular-stack.component.ts`)

- 3D circular ring concept component exists in codebase.
- Not currently used on page routes.

---

## 7) Platform 3D stack: detailed implementation history and final state

This section captures the exact work done in the prior thread.

### Goal

Replace older layered prism visuals with clickable white 3D cuboid tiles that:

- rotate continuously,
- pause/reset orientation on hover,
- show layer labels clearly,
- update right content panel on click,
- have explicit spacing between stacked boxes.

### Final implementation

File: `src/app/components/stacked-layers.component.ts`

- White cuboid geometry in stack:
	- Width: `144px`
	- Height: `72px`
	- Depth: `36px`
- Rotation animation:
	- `@keyframes cuboidRotate` over `10s linear infinite`
	- Base transform `rotateX(20deg) rotateY(-25deg)`
- Hover behavior:
	- Stops animation and resets to default orientation.
- Label behavior:
	- Purple labels on front and back faces (`--pulse` color).
- Selection behavior:
	- Clicking cuboid changes active layer index and animates content panel.

### Spacing outcome from thread

- Stacking transform is now:
	- `translateX(-50%) translateY(i * 86px)`
- Since cuboid height is `72px`, net visible gap is `14px`.

### Key root-cause fix applied during iteration

- Stack container moved away from flex interference to absolute transform-driven stacking.
- Wrapper converted to absolute-centered positioning for stable visual stacking.

---

## 8) Data layer

Service:

- `src/app/services/data.service.ts`
	- `getSolutions()` → `/data/solutions.json`
	- `getUseCases()` → `/data/usecases.json`
	- `getReports()` → `/data/reports.json`

Mock data files:

- `public/data/solutions.json`
- `public/data/usecases.json`
- `public/data/reports.json`

---

## 9) Motion system

Service:

- `src/app/services/motion.service.ts`

Capabilities:

- Reveal on scroll presets (`fade`, `slide`, `scale`, `blur`, `premium`)
- Timeline creation wrapper
- Counter animation
- Parallax helper
- Stagger reveal helper
- Section pinning
- ScrollTrigger cleanup

---

## 10) Build, run, and scripts

`package.json` scripts:

- `npm run start` → `ng serve`
- `npm run start:public` → serve public app
- `npm run start:admin` → serve admin app on port `4300`
- `npm run build` → `ng build`
- `npm run build:public` → build public app
- `npm run build:admin` → build admin app
- `npm run build:all` → build both apps
- `npm run watch` → watch build
- `npm run watch:public` → watch public app
- `npm run watch:admin` → watch admin app
- `npm run test` → unit tests
- `npm run test:admin` → admin unit tests
- `npm run serve:ssr:spectra-ai` → run built server bundle

Local dev:

1. `npm install`
2. `npm run start`
3. Open `http://localhost:4200`

---

## 11) Azure Static Web Apps deployment notes (important)

### Production deploy command used

Deployment in thread was done using SWA CLI to production environment.

### Important output-path caveat

Angular build output currently produces `index.csr.html` in browser output.

For SWA static deploy to work reliably, ensure an `index.html` exists in deployed folder.

Practical deployment sequence used:

1. `npm run build`
2. Copy `dist/spectra-ai/browser/index.csr.html` to `dist/spectra-ai/browser/index.html`
3. Deploy `dist/spectra-ai/browser` with SWA CLI to `production`

### Current production URL

- https://jolly-tree-098b07f00.6.azurestaticapps.net/

### SWA config

`staticwebapp.config.json` exists in project root and rewrites all non-file routes to `/index.html`.

---

## 12) Git and repository notes

- Repo: https://github.com/ajaysbsic/Spectra-AI.git
- Branch used: `main`
- A large initial commit was made including app source and configs.

`.gitignore` excludes typical artifacts and env files, including:

- `node_modules`, `dist`, `.angular/cache`, logs, temp files, `.env*`

---

## 13) Known warnings / caveats

1. Angular component style budget warning:
	 - `stacked-layers.component.ts` style size exceeds the warning budget (4KB warning threshold).
	 - Build still succeeds.

2. Placeholder content remains in several areas:
	 - Footer email text
	 - About-page leader placeholders
	 - Contact flow is mock-only (no backend)

3. Some experiment components are present for visual R&D and not all are part of core UX flow.

---

## 14) If starting a new chat with this README

Recommended first prompt:

"Read README.md and continue from current Spectra AI production state. Keep the existing design language, motion style, and 3D platform stack behavior."

Also mention whether priority is:

- product polish,
- backend integration,
- deployment automation,
- or performance/cleanup.

---

## 15) Immediate next improvements (backlog)

1. Automate SWA deploy workflow (build + index file normalization + deploy) in CI.
2. Replace mock JSON with API endpoints.
3. Add form backend for contact flow.
4. Reduce `stacked-layers` CSS size and split legacy/unneeded style blocks.
5. Decide whether to keep or remove unused experimental components.

---

## 16) Architecture foundation docs (new)

The following planning and contract docs are now included under `doc/`:

- `doc/PRODUCT-TAXONOMY.md`
- `doc/CMS-CONTENT-MODEL.md`
- `doc/ANIMATION-PHILOSOPHY.md`
- `doc/TECHNICAL-ARCHITECTURE.md`
- `doc/ADMIN-CMS-FEATURE-SPEC.md`

These documents define the scalable taxonomy, CMS entity schema, animation standards, dual-app architecture, and admin feature requirements for the next implementation phases.

---

Built for motion, trust, and momentum.
