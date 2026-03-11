# Radial Universe Visualization Reuse Guide

This document explains how to reuse the Three.js radial universe module built in Spectra and adapt it to any frontend project with minimal effort.

## What this gives you

- GPU-rendered radial universe using WebGL (Three.js)
- Dark, full-bleed background container
- Orbit interaction + smooth damping
- Hover/click node interactions with tooltip and route navigation
- Perspective depth where near nodes are larger and far nodes are smaller
- Tunable visual constants for line thickness, size, spread, and motion

## Reference implementation in this repo

- Main component: `frontend-public/src/app/components/radial-universe.component.ts`
- Home page integration: `frontend-public/src/app/pages/home.page.ts`

---

## Quick Start (Angular)

### 1) Install dependencies

```bash
npm install three
```

### 2) Copy component

Copy the existing component file into your target project (or keep it as-is and adjust constants):

- `radial-universe.component.ts`

### 3) Add it to a page

Use the component selector in your page template:

```html
<app-radial-universe></app-radial-universe>
```

### 4) Ensure host section does not clip desired width

If you want edge-to-edge behavior on mobile, offset parent horizontal padding for the component wrapper (example Tailwind utility pattern):

```html
<div class="pt-4 md:pt-6 -mx-6 md:mx-0">
  <app-radial-universe></app-radial-universe>
</div>
```

---

## Tunable Configuration (copy-friendly)

You can quickly retheme/reshape the universe by editing only these values in `radial-universe.component.ts`.

### Container sizing

- `min-height` and `height: clamp(...)` in `.radial-universe`
- Mobile size in `@media (max-width: 768px)`

### Line look

- `linewidth` inside `LineMaterial` (current style uses fat lines via `Line2`)
- Per-line color tones in `lineColors`
- Overall line opacity in `LineMaterial.opacity`

### Spatial distribution

- `maxRadius` and `minRadius` determine radial footprint
- `depthSpread` controls perceived 3D depth
- `angleJitter` and `radiusBias` in `buildNodeData` control non-uniformity

### Node sizing and depth

- `nodeHalfSize` controls base endpoint size
- `depthScale` formula controls near-vs-far size contrast

### Motion and interaction

- `autoRotateSpeed` controls slow automatic rotation
- `OrbitControls.rotateSpeed` and `dampingFactor` control drag feel
- Hover/click logic is handled by raycaster + `meshRuntimeLookup`

---

## Minimal Porting Checklist (Any Framework)

Use this checklist when moving to React, Vue, Svelte, plain JS, etc.

1. Create a container element and canvas element.
2. Initialize `Scene`, `PerspectiveCamera`, `WebGLRenderer`.
3. Add `OrbitControls` with damping, disable zoom/pan if needed.
4. Build node meshes and radial lines (prefer `Line2` + `LineMaterial` for stable line thickness).
5. Add pointer events and `Raycaster` for hover/click.
6. Implement animation loop (`requestAnimationFrame`) and resize handling.
7. Dispose all resources on unmount:
   - renderer
   - controls
   - geometries/materials
   - event listeners
   - animation frame

---

## Required runtime modules

The implementation uses dynamic imports for:

- `three`
- `three/examples/jsm/controls/OrbitControls.js`
- `three/examples/jsm/lines/Line2.js`
- `three/examples/jsm/lines/LineGeometry.js`
- `three/examples/jsm/lines/LineMaterial.js`

If your bundler does not support dynamic imports well, switch to static imports.

---

## Performance notes

- Pixel ratio is capped (`Math.min(devicePixelRatio, 1.9)`) to avoid overdraw on high-DPI screens.
- Geometry/material instances are shared for nodes to reduce allocations.
- Rebuild geometry on resize only when needed.
- Keep node count moderate (current: 64) for smooth interaction on mobile devices.

---

## Troubleshooting

### Lines look too thin or inconsistent

- Confirm you are using `Line2` + `LineMaterial` (not basic `LineSegments` only).
- Ensure `lineMaterial.resolution.set(width, height)` is updated on resize.

### Nodes clip outside container

- Increase container `min-height`/`clamp` values.
- Reduce `maxRadius` multiplier slightly.
- Reduce `depthSpread` if clipping occurs during rotation.

### Hover/click not working

- Verify pointer events are bound to the canvas.
- Ensure raycaster intersects `interactiveMeshes`.
- Confirm your framework keeps canvas size in sync with visible container.

---

## Suggested extraction for reuse

For long-term reuse across projects, split into:

- `radial-universe.engine.ts` (pure Three.js scene + interaction)
- `radial-universe.theme.ts` (all tunable constants)
- framework adapter component (Angular/React/Vue wrapper)

This makes upgrades and design variants much faster.

---

## Versioning advice

When copying into a new project, keep a simple changelog block at top of the component:

- Base version copied from Spectra
- Any changed constants (size, thickness, depth)
- Any interaction changes (rotation, pause behavior, navigation)

This prevents drift and makes future merges easy.
