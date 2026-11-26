# Interactive Instruments Blueprint — "Show, Don't Tell"

Marketing claims ("enterprise-grade", "observable", "blazingly fast") look generated when asserted in adjectives. `apsolut-instrument-sites` replaces hero stock art and abstract SaaS illustrations with **zero-dependency interactive HTML/CSS/SVG/JS instruments** that let visitors test the domain thesis directly in the browser.

Every instrument runs on `--night` anodized matte carbon (`#111110` / `#0A0A09` / `#171715` / `#2B2B26`), uses `Geist Mono` (`tabular-nums`) for telemetry readouts, requires zero external runtime libraries, and degrades cleanly under `prefers-reduced-motion: reduce`.

---

## 1. Above-the-Fold `1440×900` Vertical Pixel Budget

When placing a hero statement **plus** an interactive workbench above the fold on a standard `1440×900` desktop viewport, enforce this strict vertical budget so the bottom status bar of the instrument never clips below `900px`:

| Region | Max Height (`px`) | Cumulative Y (`px`) | Engineering Rule |
| --- | --- | --- | --- |
| `.site-header` (sticky) | `56px` | `56px` | Single horizontal bar, `1px` bottom rule |
| Hero top padding | `20px` | `76px` | Avoid bloated `96px–140px` SaaS hero padding |
| Eyebrow + 2-column Hero Copy/CTAs | `190px` | `266px` | Place `.hero-title` (`max 2–3 lines`) left and `.hero-sub` + CTAs right in a 2-column grid (`1.08fr 1fr`) aligned to `end` |
| Gap between Hero Copy & Instrument | `18px` | `284px` | Crisp separation without dead air |
| Instrument Top Chrome + Scenario Tabs | `74px` | `358px` | `34px` title bar + `40px` scenario `role="tablist"` |
| Instrument Main Stage (2-col Workbench + Mesh) | `410px` | `768px` | `min-height: 380px; max-height: 430px;` internal scroll-fade if log grows |
| Instrument Footer Telemetry Bar | `36px` | `804px` | Leaves `~96px` breathing room above the `900px` fold |

**Verification check**: At `1440×900` with `scrollY === 0`, `instrumentEl.getBoundingClientRect().bottom` MUST be `<= 880`.

---

## 2. Pattern A — Live Trace & Telemetry Workbench

Best for: **AI routers, developer tools, CI/CD pipelines, security scanners, data ingestion engines, payment/billing orchestration.**

### Structural Anatomy
1. **Top Chrome Bar**: Live status LED (`.wb-dot`), system identifier, and Play/Pause/Replay + "Simulate Fault / 429" action buttons.
2. **Scenario `role="tablist"`**: 3–4 realistic production workloads with full keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
3. **N-Step Pipeline Strip**: Horizontal grid of numbered stages (`01 Ingress` -> `02 Route` -> `03 Gate` -> `04 Output`) highlighting the active stage (`is-active`), recovered fault (`is-failover`), or verified pass (`is-done`).
4. **Streaming Log + GPU `scaleX` Waterfall**:
   - Each step appends/highlights a timestamped trace row with an `88px` untruncated label column, a `transform: scaleX(var(--ratio))` latency bar (`transform-origin: left center`), and tabular millisecond + unit-cost readouts.
   - Never animate `width` on rapid telemetry bars; `transform: scaleX(...)` runs strictly on the compositor thread.
5. **Inline SVG Cost/Latency Sparkline**: Single `<polyline>` normalized to `viewBox="0 0 160 32"` showing cumulative efficiency vs. baseline.
6. **Decoupled `CustomEvent` Bus**: Emit `window.dispatchEvent(new CustomEvent("harness:step", { detail: state }))` so companion visualizers (like Pattern B) stay 100% synchronized without tight coupling.

```js
// Minimal CustomEvent synchronization pattern
function emitStep(scenarioId, stepIndex, stepData, failoverActive) {
  const detail = { scenarioId, stepIndex, step: stepData, failoverActive };
  window.__INSTRUMENT_STATE__ = detail;
  window.dispatchEvent(new CustomEvent('instrument:step', { detail }));
}
```

---

## 3. Pattern B — Interactive SVG Topology & Failover Mesh

Best for: **Multi-model routing, distributed cloud regions, webhook/ETL meshes, zero-trust network proxies.**

### Engineering Rules that Prevent Visual Bugs
1. **Fixed Coordinate Grid (`viewBox="0 0 420 300"`)**:
   Compute explicit `(x, y, width, height)` coordinates for every node box (`rx="2"`, zero bubbly pill nodes) with at least `18px` vertical clearance between sibling nodes so labels never collide at `390px` mobile width.
2. **Hide Inactive SVG Badges with `visibility: hidden` (Never `opacity: 0` Alone)**:
   When a node carries conditional corner badges (`HTTP 429` error badge + `REROUTED` recovery badge), setting only `opacity: 0` can still leave stacked SVG paint boxes or pointer hit targets active during state transitions:
   ```css
   .mesh-badge {
     opacity: 0;
     visibility: hidden;
     pointer-events: none;
     transition: opacity 0.2s ease, visibility 0s linear 0.2s;
   }
   .mesh-node.is-failed .mesh-badge-err,
   .mesh-node.is-recovered .mesh-badge-ok {
     opacity: 1;
     visibility: visible;
     transition: opacity 0.2s ease, visibility 0s linear 0s;
   }
   ```
3. **Time-Delta `requestAnimationFrame` Signal Packets**:
   Animate `<circle>` packets along SVG `<path>` elements using `pathEl.getPointAtLength(progress * totalLength)` scaled by elapsed `dt` (`ms`), never raw frame count (which runs 2× faster on 120Hz ProMotion displays). When `prefers-reduced-motion: reduce` is active, skip packet motion and highlight active static edges + port dots immediately.
4. **Interactive Node Inspector**:
   Make every node `tabindex="0" role="button"` so clicking or pressing `Enter`/`Space` updates a bottom 3-line inspector strip (`Node Slug`, `p95 Latency / Unit Cost`, and `Why this node exists`).

---

## 4. Pattern C — Before/After Parser & Stress-Test Simulator

Best for: **Answer Engine Optimization (AEO), compiler/linter tools, schema validators, FinOps cost calculators, single-vendor vs. multi-vendor comparisons.**

### Structural Anatomy
1. **Binary or 3-Preset Mode Switcher (`aria-pressed="true|false"`)**:
   For example, `Standard Unstructured Landing Page` vs. `AEO-Engineered HTML + JSON-LD Graph` (or stress presets like `Provider 429 Outage`, `10x Traffic Spike`, `Silent Drift`).
2. **Split Input vs. Extracted Outcome Columns**:
   - **Left Pane (`DOM / Config / Request Input`)**: Monospace `<pre>` showing the exact concrete artifact (HTML/JSON-LD snippet, API payload, or architecture config).
   - **Right Pane (`Engine Parse / Telemetry Outcome`)**: `aria-live="polite"` structured readout cards with deterministic status pills (`AMBIGUOUS` / `NOT FOUND` in `--signal` coral vs. `VERIFIED ✓` / `PRIMARY SOURCE ✓` in `--ok` emerald) and confidence score in the header bar (`22% · SKIPPED` -> `96% · QUOTED DIRECTLY`).
3. **Pre-Rendered Default State in Static HTML**:
   Always render State 0 (`unstructured` or `preset-0`) directly in the HTML markup before JS runs. That guarantees zero layout shift (CLS `0.00`), instant crawlability for search and LLM bots, and graceful resilience if scripts are blocked.

```html
<div class="inst-shell" data-simulator data-surface="dark" role="region" aria-label="Live Parser Simulator">
  <div class="inst-bar">
    <span class="inst-title"><i class="inst-led signal" aria-hidden="true"></i>Live Parser Simulator</span>
    <span class="inst-tag" data-sim-score>CONFIDENCE: 22% · SKIPPED</span>
  </div>
  <div class="sim-controls" role="group" aria-label="Architecture mode">
    <button type="button" class="sim-btn" data-mode="baseline" aria-pressed="true">Unstructured Baseline</button>
    <button type="button" class="sim-btn" data-mode="engineered" aria-pressed="false">Engineered Schema Graph</button>
  </div>
  <div class="sim-split">
    <pre class="sim-code" data-sim-code><!-- Default state HTML pre-rendered --></pre>
    <div class="sim-results" data-sim-results aria-live="polite"><!-- Default extraction items --></div>
  </div>
</div>
```

---

## 5. Instrument Checklist Before Shipping

- [ ] Pre-rendered static HTML inside the mount container (never an empty `0px` box that jumps on hydration).
- [ ] `aria-pressed` on toggle buttons or `role="tablist"` / `role="tab"` / `aria-selected` on scenario tabs.
- [ ] Zero truncated labels (`text-overflow: ellipsis` on primary metric names is a layout bug — widen the label column or shorten the copy).
- [ ] `prefers-reduced-motion: reduce` disables auto-advancing timers and rAF loops while keeping manual tab/button stepping 100% functional.
- [ ] Tested at `390px` mobile width: side-by-side panes stack cleanly to `1fr`, `<pre>` blocks use `white-space: pre-wrap; overflow-wrap: anywhere;`, and `scrollWidth <= innerWidth`.
