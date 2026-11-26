---
name: apsolut-instrument-sites
description: >-
  Design, redesign, audit, and engineer high-craft marketing websites, AI and developer product sites,
  technical portfolios, B2B SaaS pages, and multi-page editorial systems in the Swiss Editorial × Matte
  Carbon Telemetry Instrument aesthetic with built-in Answer Engine Optimization (AEO). Activate this
  skill whenever the user asks to design or redesign a website or landing page, build inner pages
  (work, capabilities, pricing, docs, stack, blog/essays, about), replace generic or vibecoded AI-slop
  UI with Linear/Stripe Press/Braun-grade architectural craft, add live interactive product telemetry
  or simulators above the fold, or harden a site for LLM/AEO citation across plain HTML/CSS/JS,
  Next.js, Astro, HubSpot CMS, or WordPress.
license: MIT
metadata:
  author: apsolut
  version: "1.0.0"
---

# apsolut Instrument Sites

A complete engineering and design method for building websites that read like a **Swiss architectural monograph** paired with a **matte-carbon hardware telemetry instrument** — Stripe Press editorial authority, Dieter Rams / Braun functional restraint, and Linear-grade interactive proof.

Most AI-era websites fail the same way: dark purple-to-cyan gradients, blurred aurora blobs, 24px rounded glass bento grids, vague SaaS superlatives, and static screenshots claiming a system works. This skill replaces all of that with **exposed 1px drafting geometry, dual-mode Paper & Carbon surfaces, one live interactive domain instrument above the fold, and structured AEO entity markup** so both human buyers and language models extract the exact facts.

Work through the nine steps in order. Reference files, starter assets, and automated audit scripts live alongside this file and are linked inline where needed.

---

## 1. Audit & Fact Extraction First

Before writing a single rule of CSS or JSX, establish the ground truth of the subject:

- **On existing site redesigns**: Read every route, template, content file, and data source first. Inventory 100% of real products, status labels, URLs, pricing tiers, career/company milestones, customer quotes (preserve verbatim), tools, and essays. Never replace real domain specifics with generic placeholder copy, and never silently drop routes or anchor targets.
- **On greenfield builds or templates**: Define a concrete, opinionated operator or product before touching layout — exact audience, mechanism, unit economics, constraints, and 4–6 falsifiable numbers with conditions (e.g., `"-68% token spend via OpenRouter + Batch API"`, `"0 bytes uploaded — browser-local parsing"`). Mark any invented sample data with explicit `<!-- EDIT: ... -->` comments and a `"SAMPLE DATA"` badge in UI specimens.

---

## 2. Enforce the Anti-Slop Law

Reject every cliché of generated SaaS templates on sight:

- **Banned visuals**: Purple/indigo/cyan/pink gradients, floating neon or aurora blobs, glowing glassmorphic orbs, generic 3-card rounded SaaS feature rows, stock handshakes, cartoon mascots, and decorative emojis in headings or badges.
- **Banned geometry**: Pillowy `16px–32px` card radii everywhere, floating drop-shadow cards drifting in empty whitespace without structural alignment, and centered hero stacks with two pill buttons over a fake dashboard screenshot.
- **Banned copy**: *"Unlock"*, *"Seamless"*, *"Supercharge"*, *"Next-gen"*, *"Elevate"*, *"Revolutionize"*, *"AI-powered magic"*. Write like a principal engineer who understands revenue: concrete verbs, real protocols, honest trade-offs, and receipts before claims.

---

## 3. Lock the Typography Triad & Dual-Mode Palette

Every site built with this method locks three typographic voices and a strict role-based color system (see [references/design-system.md](./references/design-system.md) for curated font triads and industrial signal presets, and [assets/tokens-and-shell.css](./assets/tokens-and-shell.css) for the drop-in implementation):

1. **The Font Triad**:
   - `--f` (**Tight Grotesque Sans**, e.g., `Plus Jakarta Sans`, `Space Grotesk`, or `Inter Tight`): Primary headlines (`600`, tight `-0.03em` tracking) and crisp body copy (`400`, `15.5px/1.6`).
   - `--serif` (**Surgical Editorial Serif**, e.g., `Instrument Serif`, `Newsreader`, or `Playfair Display` italic): Used **sparingly** — one italic word per primary statement (`<em class="serif-em">engineer</em>`) and monograph pull-quotes. Never set whole paragraphs in italic serif.
   - `--mono` (**Tabular Technical Mono**, e.g., `Geist Mono`, `JetBrains Mono`, or `IBM Plex Mono`): Section coordinates (`[01 / ARCHITECTURE]`), status badges, timestamps, CLI snippets, and live `tabular-nums` counters.

2. **Dual-Mode Grounds + Matte Carbon Instruments**:
   - **Paper Mode (Default Light)**: Warm architectural alabaster `--paper: #F5F4EF`, recessed stone `--stone: #ECEAE2`, crisp `--surface: #FFFFFF`, `1px` hairlines `--rule: #DCD9CE`, deep ink `--ink: #111110`.
   - **Carbon Mode (`html[data-theme="dark"]`)**: Anodized matte carbon `--paper: #0E0E0D`, `--stone: #151513`, `--surface: #191917`, `--rule: #262622`, alabaster ink `--ink: #F3F1EA`.
   - **Dedicated Instrument Surfaces (`--night: #111110`, `--night-deep: #0A0A09`, `--night-card: #171715`, `--night-rule: #2B2B26`)**: Interactive telemetry consoles, code diffs, and routing graphs stay dark matte carbon in **both** Paper and Carbon modes — creating deliberate hardware contrast on light pages and seamless recessed precision in dark mode. Zero purple or navy tint in dark tokens.
   - **One Brand Signal Color (`--signal`)**: Pick **one** high-contrast industrial signal color per brand (e.g., Braun Vermilion `#D9381E` / `#FF5233` dark, Signal Cobalt, Dieter Amber, Oxidized Forest) reserved strictly for the primary CTA, active nav indicator, coordinate pips, and fault/alert telemetry. Pair with oxidized emerald (`--ok`) for verified/live states and amber (`--amber`) for beta/warning states.

---

## 4. Build on Exposed Drafting Architecture

Compose every page inside a shared `1440px` structural frame (`.site-shell`) bounded by continuous `1px solid var(--rule)` vertical rails and horizontal section dividers:

- **Pinned Masthead (`.site-header`)**: Sticky `56px` bar divided by `1px` vertical cell borders: monogram + operator/brand title on the left, numbered route links (`Work 07`, `Stack 49`) in the center, and live availability dot + zero-FOUC `Paper / Carbon` toggle (`[data-theme-toggle]`) + primary signal CTA on the right.
- **Zero-JS Native Mobile Drawer**: Use `<dialog class="mobile-drawer" id="mobile-drawer" popover>` with `popovertarget="mobile-drawer"` so mobile navigation works natively before scripts load.
- **Index Coordinates**: Prefix every section with an uppercase monospace coordinate (`01 / THE LOCK-IN TRAP`, `02 / LIVE TELEMETRY`) and split section headers into a `1.2fr / 1fr` grid (statement headline left, concise lede + action right).
- **Zero-FOUC Theme & Live Telemetry Clock**: Load [assets/theme-and-clock.js](./assets/theme-and-clock.js) synchronously in `<head>` to apply `Paper` or `Carbon` before first paint (`?theme=dark|light` + `localStorage`) and drive a live timezone clock (`[data-live-clock="Europe/Berlin"]`) in the footer.
- **Cross-Page View Transitions**: Include [assets/transitions.css](./assets/transitions.css) so `.site-header` remains rock-steady across page loads while the active nav underline glides between routes.

---

## 5. Show, Don't Tell — One Live Domain Instrument Above the Fold

Never merely claim technical depth in hero copy — **prove it live above the fold**. Pair a tight two-column editorial hero header with an interactive, zero-dependency domain instrument inside `#harness-console` / `.workbench-shell` (detailed blueprints in [references/interactive-instruments.md](./references/interactive-instruments.md)):

- **Choose the right instrument for the subject**:
  - *AI / Infra / DevTools*: Live trace & eval workbench (`tablist` scenarios + stepped pipeline + streaming reasoning + `scaleX` latency waterfall + SVG topology routing visualizer with simulated 429 failover).
  - *Marketing / SEO / AEO / SaaS*: Live parser or ROI simulator (toggle between an unstructured page vs. engineered HTML + JSON-LD and watch extracted entities, citations, and conversion lift update in real time).
  - *Data / FinTech / Workflow*: Interactive stress-test comparator or live rule-engine sandbox with instant `tabular-nums` delta readouts.
- **Strict `1440×900` Above-the-Fold Pixel Budget**:
  - Masthead (`.site-header`): `56px`
  - Hero header (`.hero-top` — 2 columns: kinetic display thesis left, 3-line subheadline + CTAs right): `<= 195px`
  - Instrument frame (`#harness-console`): `<= 590px`
  - Total bottom edge: **`<= 845px`** so 100% of the hero AND the bottom telemetry/readout bar of the instrument sit cleanly visible inside a `1440×900` desktop viewport without clipping.

---

## 6. Engineer AEO (Answer Engine Optimization) by Default

Modern buyers ask ChatGPT, Perplexity, Claude, and Gemini before clicking search results. Every page must be simultaneously effortless for humans to scan and unambiguous for LLMs and crawlers to parse (full templates in [references/page-archetypes-and-aeo.md](./references/page-archetypes-and-aeo.md)):

- **Static / Server-Rendered Ground Truth**: Keep core entity claims, pricing/engagement rules, stack lists, and accessible fallback headings inside semantic HTML (`<main>`, `<section aria-labelledby>`, `<article>`, `<dl>`, `<table>`), never locked solely inside client-rendered JS state.
- **Connected JSON-LD `@graph`**: Emit a valid `<script type="application/ld+json">` block on every page linking `@id` references cleanly:
  - Homepage: `WebSite` + `Person` or `Organization` (`knowsAbout`, `sameAs`, `worksFor`/`makesOffer`).
  - Work / Product pages: `CollectionPage` + `SoftwareApplication` items.
  - Capabilities / Services pages: `Service` + `FAQPage` matching visible `<details>` Q&A rows word-for-word.
  - Essays / Docs: `Article` (`datePublished`, `author`, `headline`, `description`).
- **Inline SVG Favicon**: Always include an inline data-URI `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,...">` in `<head>` so browsers never log `/favicon.ico` 404s.

---

## 7. 60fps Motion & Reduced-Motion Safety

Motion must communicate system state (packet flow, failover recovery, filter transitions, reading progress) at 60fps without ever risking invisible content. Drop in [assets/motion-core.css](./assets/motion-core.css) and [assets/motion-core.js](./assets/motion-core.js):

- **Pure GPU Properties Only**: Animate `transform` (`translate3d`, `scaleX`) and `opacity` exclusively. Never animate `width`, `height`, `top`, or `left`.
- **Fail-Safe Scroll Reveals**: Gate `[data-reveal]` and `[data-stagger]` initial hiding behind `html.motion-js`, reveal in-viewport nodes synchronously before adding the class, attach a passive scroll sweep + `MutationObserver`, and call `window.refreshMotionObservers()` after any dynamic DOM hydration so zero elements ever stick at `opacity: 0`.
- **Subtle Hardware Micro-Interactions**: Use single-listener `requestAnimationFrame` pointer tracking for `[data-spotlight]` (mineral/anodized 1px border sheen — zero neon glow) and `[data-magnetic]` (`<= 5px` pull on `(hover: hover) and (pointer: fine)` pointers only), plus `tabular-nums` `[data-counter]` tickers.
- **Full `prefers-reduced-motion: reduce` Support**: Stop all `requestAnimationFrame` packet loops and intervals, disable transforms/transitions, and render final trace/counter states immediately.

---

## 8. Framework Adaptation Guide

The design system is framework-agnostic:

- **Plain Static HTML / Multi-Page Sites**: Copy `./assets/*` into the project root (or import directly), keep shared `<header class="site-header">`, `<dialog id="mobile-drawer" popover>`, and `<footer class="site-footer">` byte-identical across pages (moving only `aria-current="page"`), and validate consistency with `scripts/check-instrument-site.mjs`.
- **Next.js (App Router) / React**: Import `tokens-and-shell.css`, `motion-core.css`, and `transitions.css` in `app/layout.tsx`; load `next/font/google` (`Plus_Jakarta_Sans`, `Instrument_Serif`, `Geist_Mono`) mapped to `--f`, `--serif`, `--mono`; inline the 20-line theme bootstrapper from `theme-and-clock.js` inside `<head>` (`suppressHydrationWarning` on `<html>`); and trigger `window.refreshMotionObservers?.()` inside a client `usePathname()` effect. If Tailwind CSS is present, map Tailwind colors/fonts directly to `var(--paper)`, `var(--stone)`, `var(--ink)`, `var(--signal)`, `var(--rule)` in `tailwind.config` or `@theme` rather than using default Tailwind `slate`/`indigo` utilities.
- **Astro**: Place shared chrome in `BaseLayout.astro`, load `theme-and-clock.js` with `<script is:inline>`, and pair native CSS `@view-transition` or Astro `<ClientRouter />` with `motion-core.js` (`astro:page-load` -> `window.refreshMotionObservers()`).
- **HubSpot CMS / WordPress**: Enqueue `tokens-and-shell.css` and `motion-core.css` globally, inline the zero-FOUC theme snippet in `header.php` / `base.html`, and emit JSON-LD in page templates.

---

## 9. Mandatory Real-Browser Visual & Structural QA

A page is **never** finished when the code is written — it is finished only after automated structural checks pass AND rendered screenshots have been visually inspected. Before running QA, skim [references/audit-and-pitfalls.md](./references/audit-and-pitfalls.md) for common defects.

1. **Run static structural & AEO verification**:
   ```bash
   node <this-skill>/scripts/check-instrument-site.mjs <path-to-site-dir>
   ```
   Verifies balanced CSS braces, valid JS syntax, zero broken local `href`/`src` links, zero missing `#anchor` targets, zero duplicate `id`s, valid JSON-LD on every page, shared header/footer parity, inline favicon presence, and anti-slop rules.

2. **Run real-browser desktop + mobile + dual-theme verification**:
   ```bash
   node <this-skill>/scripts/verify-browser.mjs <path-to-site-dir> --out=qa-shots
   ```
   Boots an ephemeral local HTTP server, renders pages in headless Chrome/Edge at **Desktop (`1440×900`)** and **Mobile (`390×844`)** in both **Paper** and **Carbon (`?theme=dark`)** modes, checks for `0` console/page errors, `0` HTTP 404s, `0px` horizontal overflow, and `0` stuck `[data-reveal]` elements, and saves full-viewport PNGs.

3. **Inspect screenshots visually**: Open the generated Desktop and Mobile screenshots in both Paper and Carbon modes and inspect them with your own eyes. Check above-the-fold `900px` fit, waterfall/tab label truncation, SVG badge overlap, mobile flex `gap` spacing, and dark-on-dark contrast. Fix every visual defect and re-run until spotless.

---

## Bundled Files

### Portable Starter Assets (`./assets/`)
- [assets/tokens-and-shell.css](./assets/tokens-and-shell.css) — Brand-agnostic `:root` (`Paper`) + `html[data-theme="dark"]` (`Carbon`) tokens, typography grammar, `.site-shell`, `.site-header`, `<dialog popover>` mobile drawer, `.cta-band`, `.site-footer`, and responsive grid rules.
- [assets/theme-and-clock.js](./assets/theme-and-clock.js) — Synchronous zero-FOUC `<head>` theme controller (`[data-theme-toggle]`, `?theme=dark|light`, `localStorage`) + configurable live timezone clock (`[data-live-clock]`).
- [assets/motion-core.css](./assets/motion-core.css) — GPU-composited `.kinetic-line`, `.hero-stagger`, `[data-reveal]`, `[data-stagger]`, Paper/Carbon `[data-spotlight]` sheen, `[data-magnetic]`, and `prefers-reduced-motion` rules.
- [assets/motion-core.js](./assets/motion-core.js) — Zero-dependency 60fps observer, rAF pointer pipeline, `tabular-nums` `[data-counter]` ticker, `MutationObserver`, and `window.refreshMotionObservers()`.
- [assets/transitions.css](./assets/transitions.css) — Native cross-page View Transitions pinning `.site-header` and gliding `.nav-link[aria-current="page"]`.

### Engineering References (`./references/`)
- [references/design-system.md](./references/design-system.md) — Token architecture, curated non-slop Google Font triads, 5 industrial signal palette presets, WCAG AA Paper/Carbon contrast rules, and HTML component recipes.
- [references/interactive-instruments.md](./references/interactive-instruments.md) — Complete blueprints for zero-dependency interactive workbenches, non-overlapping SVG routing meshes, live before/after simulators, and `1440×900` vertical pixel math.
- [references/page-archetypes-and-aeo.md](./references/page-archetypes-and-aeo.md) — Multi-page layouts (`Index`, `Work`, `Capabilities`, `Profile`, `Searchable Stack`, `3-Column Monograph Essay`) + copy-pasteable JSON-LD `@graph` schemas.
- [references/audit-and-pitfalls.md](./references/audit-and-pitfalls.md) — Field-tested catalogue of visual, SVG, mobile layout, and animation pitfalls with exact CSS/JS fixes.

### Verification Scripts (`./scripts/`)
- [scripts/check-instrument-site.mjs](./scripts/check-instrument-site.mjs) — Zero-dependency Node 20+ static verifier for CSS braces, JS syntax, links/anchors, duplicate IDs, JSON-LD, chrome parity, and anti-slop checks.
- [scripts/verify-browser.mjs](./scripts/verify-browser.mjs) — Zero-dependency Node 20+ headless Chrome/Edge CDP verifier & screenshot generator across Desktop/Mobile and Paper/Carbon modes.
