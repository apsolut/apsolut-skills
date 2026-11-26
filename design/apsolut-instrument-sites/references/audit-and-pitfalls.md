# Visual, DOM & Telemetry Pitfalls Catalogue

Every failure mode below was caught during real headless Chrome (`1440×900` desktop and `390×844` mobile) verification passes on Swiss Editorial × Telemetry Instrument builds. Skim this list before writing CSS/JS and before running `./scripts/verify-browser.mjs`.

---

## 1. Above-the-Fold & Responsive Geometry Pitfalls

### Pitfall 01 — Workbench Clips Below the `900px` Desktop Fold
- **Symptom**: On `1440×900` desktop, the hero looks airy, pushing the interactive workbench's bottom controls or inspector below `y = 900px`.
- **Cause**: Traditional SaaS hero vertical padding (`padding: 96px 0`) stacked above a centered single-column headline and a `560px` console.
- **Exact Fix**: Use a 2-column compact hero header (`grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); align-items: end; padding: 18px var(--gut) 20px;`) and cap `.workbench-shell` to `min-height: 390px` so `workbench.getBoundingClientRect().bottom <= 860px`.

### Pitfall 02 — Truncated Telemetry & Pipeline Labels (`GPT → Claude Fa...`)
- **Symptom**: Waterfall trace labels or multi-column step sub-labels cut off with `...`, hiding the exact proof point the visitor is supposed to read.
- **Cause**: Narrow fixed label columns (`68px`) combined with `overflow: hidden; text-overflow: ellipsis` and verbose sub-labels (`"GPT → Claude Failover"` inside a 7-column strip).
- **Exact Fix**: Widen waterfall stage columns to `>= 88px` and keep step sub-labels to `<= 14` characters (`"GPT → Claude"`), reserving longer prose for the trace detail line.

### Pitfall 03 — Mobile Flex Row Missing `gap` (`TELEMETRY0% READ`)
- **Symptom**: On desktop (`flex-direction: column`), a label and counter sit on separate lines and look fine. At `<= 920px` mobile, switching the parent to `flex-direction: row` collapses the child flex container to content width with `gap: 0`, mashing adjacent spans into `TELEMETRY0% READ`.
- **Exact Fix**: Always declare an explicit `gap` (`gap: 10px`) on every `display: flex; justify-content: space-between` readout container — never rely on full-width stretching alone to separate siblings.

### Pitfall 04 — `1px` Horizontal Overflow on `390px` Mobile
- **Symptom**: `document.documentElement.scrollWidth > window.innerWidth` on mobile due to long URLs, JSON-LD/code snippets, or wide tables.
- **Exact Fix**:
  1. Set `min-width: 0` on every CSS Grid and Flex child (`grid > * { min-width: 0; }`).
  2. Set `overflow-x: clip` (never `overflow-x: hidden`, which breaks `position: sticky` rails!) on `body` and full-bleed bands.
  3. On `<pre>` and `<code>` blocks inside instruments, set `white-space: pre-wrap; overflow-wrap: anywhere;`.
  4. Convert multi-column specification tables into stacked `display: grid` cards at `@media (max-width: 680px)`.

---

## 2. SVG, Motion & Scroll-Reveal Pitfalls

### Pitfall 05 — Stacked SVG Status Badges Bleeding Through (`opacity: 0` Alone)
- **Symptom**: When a topology node carries both an error badge (`429`) and a recovery badge (`REROUTED`) at the same corner coordinate, transitioning only `opacity` leaves subtle ghost strokes or blocks pointer hits.
- **Exact Fix**: Pair `opacity: 0` with `visibility: hidden; pointer-events: none;` on `.badge-g`, switching to `opacity: 1; visibility: visible;` only on the active state class.

### Pitfall 06 — `[data-reveal]` Elements Stuck Invisible (`opacity: 0`)
- **Symptom**: Elements below the fold or dynamically filtered/injected items remain invisible (`opacity: 0; transform: translate3d(0, 18px, 0)`) after fast scrolling, hash jumps, or filter clicks.
- **Exact Fix**:
  1. Gate initial hidden CSS strictly behind `html.motion-js [data-reveal]:not(.is-revealed)` inside `@media (prefers-reduced-motion: no-preference)` so pages remain 100% visible if JS fails or reduced motion is enabled.
  2. Back up `IntersectionObserver` with a passive `scroll`/`resize` viewport check, a `MutationObserver` for hydrated DOM nodes, and a global `window.refreshMotionObservers()` hook called after any filter toggle.

### Pitfall 07 — Uncapped `requestAnimationFrame` Running 2× Speed on 120Hz Displays
- **Symptom**: Signal packets or number tickers race at double speed on MacBook Pro / mobile 120Hz screens.
- **Exact Fix**: Compute `const dt = Math.min(timestamp - lastTime, 64) / 1000;` and advance animations strictly by `speedPerSecond * dt`.

---

## 3. Theme, Contrast & Browser Asset Pitfalls

### Pitfall 08 — Carbon Dark-Mode Signal Buttons Failing WCAG AA (`3.18:1`)
- **Symptom**: In `Carbon` dark mode, `--signal` is brightened to `#FF5233` so borders and text links pop against `#0E0E0D`. Keeping `color: #FFFFFF` on a solid `#FF5233` button drops contrast to `3.18:1`.
- **Exact Fix**: In `Paper` mode, use `#D9381E` fill with `#FFFFFF` text (`4.64:1` AA pass). In `html[data-theme="dark"]`, switch solid signal button text to `#0E0E0D` (`6.72:1` AA pass).

### Pitfall 09 — `--night` Instrument Disappearing Into `Carbon` Page Background
- **Symptom**: An always-dark `--night` (`#111110`) telemetry box looks crisp on `#F5F4EF` Paper, but blends flatly into `#0E0E0D` in Carbon mode.
- **Exact Fix**: Add `html[data-theme="dark"] .instrument { border-color: var(--rule-strong); }` (`#3A3A34`) and step inner surfaces (`#090908` deep viewport vs. `#181816` cards).

### Pitfall 10 — Silent `/favicon.ico` Console Error in Headless & Production Logs
- **Symptom**: Browser DevTools logs a `404 (Not Found)` network error for `/favicon.ico` on static servers, failing zero-console-error QA gates.
- **Exact Fix**: Include an inline geometric monogram SVG data-URI `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,...">` in the `<head>` of every HTML page.

### Pitfall 11 — Shared Header / Drawer / Footer Drift Across Multi-Page Sets
- **Symptom**: Updating a nav label or footer essay link on `index.html` leaves inner pages slightly out of sync, breaking View Transitions and shared-chrome checks.
- **Exact Fix**: Keep `<header class="site-header">`, `<dialog id="mobile-drawer" popover>`, and `<footer class="site-footer">` byte-for-byte structurally identical across every `.html` file (moving only `aria-current="page"`), and run `node scripts/check-instrument-site.mjs <site-dir>` after every edit.
