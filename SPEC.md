# Personal Site v2 — The Building

## Concept

A personal portfolio site presented as an isometric 3D building on a dark background. Visitors navigate floors via an elevator panel to explore different sections. The building constructs itself on first load with mechanical sound effects. Content appears in a blueprint-styled side panel.

**Domain:** bharath.wtf
**Author:** Bharath Chippa

---

## Tech Stack

| Layer | Tool | Why |
|---|---|---|
| **Building rendering** | Inline SVG | Isometric 2.5D doesn't need a 3D engine. SVG gives native DOM events, resolution independence, and built-in glow filters. |
| **Animation** | GSAP (~25 KB gzipped) | Timeline-based sequencing for construction animation, DrawSVGPlugin for line-drawing reveals, filter tweens for neon glow pulses. |
| **Build tooling** | Vite | Hot reload during dev, ES module imports, static file output for deployment. |
| **Sound** | Web Audio API (vanilla) | No library needed. AudioContext + fetch for ambient construction sounds. |
| **Styling** | CSS (no framework) | Custom properties for neon palette, grid/flexbox for layout. |
| **No frameworks** | Vanilla JS | No React, Vue, etc. Keep it minimal. |

**Estimated JS payload:** 30-60 KB gzipped total.

---

## Visual Design

### Theme
- **Dark only.** No light/dark toggle.
- **Background:** Pure black (#000000).
- **Building:** Neon outlines — cyan, magenta, orange glows on black.
- **Neon glow:** SVG filter primitives (`feGaussianBlur` + `feColorMatrix` + `feMerge`).
- **Typography:** Monospace (inherited from current site's identity).

### Building Style
- **Isometric 2.5D** projection using SVG transforms.
- **Purely architectural** — no people, no environmental details, no clouds.
- Clean geometric shapes with glowing neon edges.
- Each floor is a distinct `<g>` group in the SVG for independent animation and interaction.

### Color Palette
```
Background:    #000000
Neon Cyan:     #00f0ff (primary outlines)
Neon Magenta:  #ff00aa (accent/active states)
Neon Orange:   #ff6600 (highlights, carried from current site)
Neon Yellow:   #f0e800 (secondary accent, carried from current site)
Text:          #ffffff
Muted text:    #9c9191
Grid lines:    #1a1a2e (subtle blueprint grid)
```

---

## Building Structure — 4 Floors

| Floor | Label | Section | Content |
|---|---|---|---|
| **R** (Rooftop) | Thoughts | Blog/articles | List of thought articles, click to read inline |
| **2** | Recent Career | Experience (recent) | Jio Business Analyst + Propzing v2 (Co-Founder, 2025-present) |
| **1** | Early Career | Experience (early) | Freelancer + Oxfin Intern + Propzing v1 (Co-Founder, 2022-2023) |
| **G** (Ground) | Me | Personality/intro | Name, bio, social links (GitHub, LinkedIn, Twitter, Email) |

---

## Layout

### Desktop (>768px)
```
+--------------------------------------------------+
|                                                  |
|   [BUILDING]          [BLUEPRINT SIDE PANEL]     |
|                                                  |
|   Isometric           Content for selected       |
|   building            floor, styled as a         |
|   with neon           technical blueprint        |
|   outlines                                       |
|                                                  |
|   [ELEVATOR           Scrollable within          |
|    PANEL]             the panel                  |
|   G 1 2 R                                        |
|                                                  |
+--------------------------------------------------+
```

- Building occupies ~40% of viewport width (left side).
- Side panel occupies ~55% (right side), with gap between.
- Elevator panel is a vertical strip of buttons positioned beside/below the building.

### Mobile (<768px)
```
+----------------------+
|   [BUILDING]         |
|   (scaled down,      |
|    top of screen)    |
|                      |
|   [ELEVATOR PANEL]   |
|   G  1  2  R         |
|                      |
|   [CONTENT PANEL]    |
|   (below, scrolls)   |
|                      |
+----------------------+
```

- Building shrinks to fit top portion of screen.
- Elevator buttons go horizontal below the building.
- Content panel scrolls underneath.

---

## Interactions

### 1. Construction Animation (Page Load)
- Building constructs **floor-by-floor, bottom to top** over ~2-3 seconds.
- Each floor's neon outlines draw themselves in using GSAP's `DrawSVGPlugin` (line-drawing effect).
- Sequence: Ground floor draws in -> pause -> Floor 1 -> pause -> Floor 2 -> pause -> Rooftop.
- After construction completes, **Ground floor auto-opens** in the side panel.

### 2. Elevator Panel
- **Buttons:** `G`, `1`, `2`, `R` — minimal labeled buttons in a vertical strip (horizontal on mobile).
- **Tooltips on hover:** G="me", 1="early career", 2="recent career", R="thoughts".
- **Active state:** Currently selected floor button is highlighted (neon magenta or brighter glow).
- Clicking a button:
  1. Active floor on the building dims slightly.
  2. Target floor highlights/glows brighter (no moving elevator car animation).
  3. Side panel content transitions to the new floor's content.

### 3. Side Panel Transitions
- Content fades/slides in when switching floors.
- Panel does not close — it always shows the active floor's content after initial construction.

### 4. Thought Articles
- Rooftop floor shows a list of thought articles in the panel.
- Clicking an article loads its full content **within the same panel** (scrollable).
- A back link returns to the thought list.
- The building remains visible at all times.

### 5. No Easter Eggs
- Keep it clean. The building itself is the novelty.

---

## Sound Design

### Construction Sounds
- **On by default** (subtle volume, ~20% max).
- **Style:** Mechanical / industrial — metallic clinks, hydraulic hiss, welding sparks.
- Each floor construction triggers a short sound clip (~0.5-1s).
- A final "completion" sound when the building is fully constructed (e.g., a satisfying mechanical click or chime).

### Sound Control
- Small speaker/mute icon somewhere unobtrusive (e.g., bottom-right corner).
- Click to toggle mute. Preference saved to `localStorage`.
- No sound plays on subsequent interactions (elevator clicks, panel transitions) — sound is construction-only.

### Implementation
- Web Audio API (`AudioContext`).
- Sound files: small MP3/OGG clips, loaded on demand.
- Respect browser autoplay policies: if audio context is suspended, show a "tap to enable sound" prompt or silently degrade.

---

## Blueprint Side Panel

### Visual Style
- **Background:** Very dark (#0a0a0f or similar), slightly lighter than pure black to distinguish from page background.
- **Grid:** Subtle grid lines in the background (#1a1a2e), like architectural blueprint paper.
- **Decorative elements:** Faint grid lines only — no fake annotations cluttering the space.
- **Real labels:** Section headers and metadata use blueprint-style formatting:
  - Technical monospace font.
  - Labels formatted like coordinates/references: `FL-G // IDENTITY`, `FL-02 // EXPERIENCE [2023-2025]`.
  - Dates and metadata styled as technical annotations.
- **Content text:** Clean, readable white text on the dark blueprint background.
- **Scrollbar:** Thin, styled to match neon accent color.

### Panel Sections by Floor

**Ground Floor (G) — Me:**
```
FL-G // IDENTITY
─────────────────
Hi, I'm Bharath.

[Bio text — founder at Propzing, optimist, etc.]

[Social icons: GitHub, LinkedIn, Twitter, Email]
```

**Floor 1 — Early Career:**
```
FL-01 // EXPERIENCE [2020-2023]
───────────────────────────────
> Freelancer @ Self Employed
  JUN 2020 — MAY 2021
  [description]

> Full Stack Intern @ Oxfin Technologies
  JUN 2021 — JUL 2022
  [description]

> Co-Founder @ Propzing
  SEP 2022 — NOV 2023
  [description]
```

**Floor 2 — Recent Career:**
```
FL-02 // EXPERIENCE [2023-PRESENT]
──────────────────────────────────
> Business Analyst @ Reliance Jio
  DEC 2023 — MAR 2025
  [description]

> Co-Founder @ Propzing
  APR 2025 — PRESENT
  [description]
```

**Rooftop (R) — Thoughts:**
```
FL-R // TRANSMISSIONS
─────────────────────
[List of thought articles with title, date, summary]
[Click to expand article inline]
```

---

## Content

All content is migrated from the existing `js/data.js` in `personal-site/`. No content changes — same bio, same experience items, same thought articles.

---

## File Structure

```
personal-site-v2/
├── index.html              # Single HTML entry point
├── src/
│   ├── main.js             # App entry: init, event listeners, sound, router
│   ├── building.js         # SVG building: render, construction animation, floor highlighting
│   ├── panel.js            # Side panel: content rendering, transitions
│   ├── data.js             # Portfolio content (migrated from current site)
│   ├── sound.js            # Web Audio API: load clips, play construction sounds
│   └── style.css           # All styles: layout, blueprint panel, neon theme, responsive
├── public/
│   ├── sounds/             # Construction sound clips (MP3)
│   └── favicon-*.png       # Favicons (copied from current site)
├── package.json
├── vite.config.js
└── SPEC.md                 # This file
```

---

## Deployment

- Same setup as current site: Vercel (`vercel.json`) and/or Cloudflare Workers (`wrangler.jsonc`).
- Vite builds to `dist/` — deploy that folder.
- Domain: bharath.wtf (swap over when ready).

---

## What This Project Does NOT Include

- Light theme (dark only).
- React, Vue, or any UI framework.
- Three.js, Babylon.js, or any 3D engine.
- Server-side rendering or API routes.
- SEO-specific article pages (can be added later if needed).
- Easter eggs or hidden interactions.
- Animated people, environmental details, or scene elements beyond the building itself.

---

## Open Questions (to resolve during implementation)

1. **SVG design:** Hand-draw the isometric building in code, or use a tool (Figma/Illustrator) to export SVG?
2. **Sound assets:** Source or create 3-4 short mechanical construction clips. Free sound libraries (freesound.org) or generate with Web Audio synthesis?
3. **Construction timing:** Exact duration per floor and total animation length — tune by feel during development.
4. **Neon glow performance:** SVG filter blur can be GPU-intensive on mobile. May need to reduce blur radius or skip glow on low-end devices.
