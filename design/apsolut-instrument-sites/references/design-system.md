# Design System Reference — Swiss Editorial × Telemetry Instrument

This reference defines the exact token contract, curated non-slop font triads, industrial signal palette presets, WCAG AA contrast rules across `Paper` (light) and `Carbon` (`html[data-theme="dark"]`) modes, and canonical HTML/CSS component recipes used by `apsolut-instrument-sites`.

---

## 1. Semantic Token Architecture

Every color and font token has **one structural job**. Never repurpose a status or signal token as a decorative wash.

| Token | `Paper` Default (`:root`) | `Carbon` Dark (`html[data-theme="dark"]`) | Strict Role |
| --- | --- | --- | --- |
| `--paper` | `#F5F4EF` | `#0E0E0D` | Primary page canvas and active reading columns |
| `--stone` | `#ECEAE2` | `#151513` | Inactive filter bands, rail backgrounds, recessed cells |
| `--surface` | `#FFFFFF` | `#191917` | Elevated spec cards, active tabs, control backgrounds |
| `--rule` | `#DCD9CE` | `#262622` | `1px` exposed drafting grid joining every module |
| `--rule-strong` | `#BDB9AC` | `#3A3A34` | Interactive button borders, diagram connectors, input frames |
| `--ink` | `#111110` | `#F3F1EA` | Display headlines, active nav, primary CTA fills |
| `--body` | `#2E2D2A` | `#CAC7BC` | Editorial prose and secondary descriptions |
| `--muted` | `#68665F` | `#949186` | Monospace coordinates, timestamps, inactive labels |
| `--signal` | `#D9381E` | `#FF5233` | **Single brand industrial accent** (primary CTA, active rule, alert detent) |
| `--signal-soft` | `rgba(217,56,30,.10)` | `rgba(255,82,51,.15)` | Low-opacity tint behind active tags or selected states |
| `--amber` | `#C87D16` | `#E5A138` | Telemetry warning, beta status, in-flight packet trace |
| `--ok` | `#127848` | `#28B87A` | Verified pass gate, live status LED, positive diff |
| `--night` | `#111110` | `#121210` | **Always-dark** anodized telemetry instrument chassis |
| `--night-deep` | `#0A0A09` | `#090908` | Recessed code/waterfall viewport inside instruments |
| `--night-card` | `#171715` | `#181816` | Inner sub-panels and node cards inside instruments |
| `--night-elev` | `#20201D` | `#21211E` | Instrument top chrome bar and footer strip |
| `--night-rule` | `#2B2B26` | `#2D2D28` | `1px` machined hairlines inside `--night` modules |
| `--night-text` | `#F3F1EA` | `#F3F1EA` | Primary readout text inside `--night` instruments |
| `--night-muted` | `#9E9B90` | `#9E9B90` | Secondary axis/unit labels inside `--night` instruments |

---

## 2. Curated Non-Slop Google Font Triads

Every site pairs **one tight neo-grotesk** (`--f`), **one surgical editorial serif used sparingly in italic** (`--serif`), and **one tabular technical monospace** (`--mono`). Rotate across these four battle-tested triads so sibling client sites never look cloned while keeping the exact architectural DNA:

### Triad A — Precision Systems & AI Engineering (Default)
- **Sans (`--f`)**: `Plus Jakarta Sans` (weights `400, 500, 600, 700`, tracking `-0.025em` on headings)
- **Serif (`--serif`)**: `Instrument Serif` (italic `400`, used on 1–2 pivot words per hero/section headline)
- **Mono (`--mono`)**: `Geist Mono` (weights `400, 500, 600`, `font-variant-numeric: tabular-nums`)
```html
<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Triad B — Industrial Hardware & Infrastructure
- **Sans (`--f`)**: `Space Grotesk` (weights `400, 500, 600, 700`)
- **Serif (`--serif`)**: `Newsreader` (italic `400`, optical size `6..72`)
- **Mono (`--mono`)**: `IBM Plex Mono` (weights `400, 500, 600`)
```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz@1,6..72&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Triad C — Swiss Financial, Legal & Enterprise Research
- **Sans (`--f`)**: `DM Sans` (weights `400, 500, 600, 700`)
- **Serif (`--serif`)**: `Cormorant Garamond` (italic `500, 600`)
- **Mono (`--mono`)**: `JetBrains Mono` (weights `400, 500, 600`)
```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

### Triad D — Developer Tooling & Monograph Press
- **Sans (`--f`)**: `Archivo` (weights `400, 500, 600, 700`)
- **Serif (`--serif`)**: `Playfair Display` (italic `400, 500`)
- **Mono (`--mono`)**: `Fira Code` (weights `400, 500`)
```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Fira+Code:wght@400;500&family=Playfair+Display:ital,wght@1,400;1,500&display=swap" rel="stylesheet">
```

**Typography Discipline:**
- Restrict `.serif-em` (`font-family: var(--serif); font-style: italic; font-weight: 400;`) to **one semantic pivot word** per major headline (`Thinks like a marketer. Ships like an <em class="serif-em">engineer</em>.`). Overusing italic serif turns clinical restraint into magazine clutter.
- Set all numbers, counters, prices, latencies, coordinates, and index tags (`01 / SECTION`) in `var(--mono)` with `font-variant-numeric: tabular-nums`.

---

## 3. Industrial Signal Palette Presets

Swap only `--signal` (and its hover/dark pair) per brand. Keep `--paper`, `--stone`, `--night`, and `--rule` mineral and neutral. Never use neon cyan, electric purple, or multi-stop gradients.

| Preset Name | Domain Fit | `Paper` `--signal` (Text on fill) | `Carbon` `--signal` (Text on fill) |
| --- | --- | --- | --- |
| **Swiss Vermilion** | AI engineering, GTM systems, developer tools | `#D9381E` (`#FFFFFF` -> `4.64:1`) | `#FF5233` (`#0E0E0D` -> `6.72:1`) |
| **Braun Dieter Amber** | Audio, hardware, industrial telemetry, robotics | `#B86200` (`#FFFFFF` -> `4.54:1`) | `#F59E0B` (`#0E0E0D` -> `9.61:1`) |
| **Signal Cobalt** | Cloud infra, security, fintech, enterprise B2B | `#1D4ED8` (`#FFFFFF` -> `6.70:1`) | `#60A5FA` (`#0E0E0D` -> `7.92:1`) |
| **Oxidized Forest** | Climate tech, biotech, sovereign data, analytics | `#0F6A43` (`#FFFFFF` -> `6.49:1`) | `#34D399` (`#0E0E0D` -> `10.4:1`) |
| **Monochrome Graphite** | Architecture studios, venture, monograph press | `#181816` (`#F5F4EF` -> `15.8:1`) | `#F3F1EA` (`#0E0E0D` -> `17.2:1`) |

---

## 4. Paper vs. Carbon WCAG AA Contrast Rules

1. **Flip button text polarity on bright dark-mode signals**:
   In `Paper` mode, `#D9381E` takes `#FFFFFF` text (`4.64:1`). In `Carbon` mode (`html[data-theme="dark"]`), `--signal` brightens to `#FF5233` so hairlines and badges read against `#0E0E0D` — which means **filled signal buttons must switch text color to `#0E0E0D`** (`6.72:1` pass; `#FFFFFF` on `#FF5233` drops to `3.18:1` and fails WCAG AA).
2. **Isolate `--night` instruments in `Carbon` mode**:
   In `Paper` mode, a `--night` (`#111110`) instrument has dramatic contrast against `#F5F4EF`. In `Carbon` mode (`--paper: #0E0E0D`), dark-on-dark panels will vanish unless bordered with `1px solid var(--rule-strong)` (`#3A3A34`) and stepped cleanly (`--night-deep: #090908` -> `--night: #121210` -> `--night-card: #181816`).
3. **Status badge text ink**:
   Never use mid-tone `#F2B13A` amber text on `#F5F4EF` paper (`1.8:1` fail). Pair soft status backgrounds with darkened ink in light mode (`#8F5607` amber ink, `#0D5C37` emerald ink) and brightened ink in dark mode (`#F2B249`, `#5BE0A5`).

---

## 5. Canonical Component HTML Recipes

### 5.1 Pinned Masthead + `<dialog popover>` Mobile Drawer
Identical across all pages in a multi-page site (only `aria-current="page"` moves):

```html
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="header-bar">
    <a class="brand-cell" href="index.html" aria-label="Acme Systems — Home">
      <span class="brand-monogram" aria-hidden="true">AS</span>
      <span class="brand-meta">
        <strong class="brand-name">Acme Systems</strong>
        <span class="brand-role">Telemetry Infrastructure</span>
      </span>
    </a>
    <nav class="primary-nav" aria-label="Primary">
      <a class="nav-link" href="index.html" aria-current="page">Index</a>
      <a class="nav-link" href="work.html">Work <sup>07</sup></a>
      <a class="nav-link" href="capabilities.html">Capabilities</a>
      <a class="nav-link" href="essays.html">Essays <sup>05</sup></a>
      <a class="nav-link" href="about.html">Profile</a>
    </nav>
    <div class="header-actions">
      <span class="status-pill hide-md"><i class="status-dot" aria-hidden="true"></i>Munich · Operational</span>
      <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between Paper and Carbon theme">
        <span class="tt-opt tt-light">Paper</span><span class="tt-sep">/</span><span class="tt-opt tt-dark">Carbon</span>
      </button>
      <a class="btn-signal hide-sm" href="mailto:hello@example.com" data-magnetic>Get in touch <span aria-hidden="true">↗</span></a>
      <button class="menu-toggle" type="button" popovertarget="mobile-drawer" aria-label="Open menu">
        <span>Menu</span>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M0 1.5h16M0 6h16M0 10.5h16" stroke="currentColor" stroke-width="1.5"/></svg>
      </button>
    </div>
  </div>
</header>

<dialog class="mobile-drawer" id="mobile-drawer" popover aria-label="Site navigation">
  <div class="drawer-top">
    <span class="mono-label">NAVIGATION</span>
    <button class="btn-outline" type="button" popovertarget="mobile-drawer" popovertargetaction="hide">Close ✕</button>
  </div>
  <nav class="drawer-nav" aria-label="Mobile">
    <a href="index.html" aria-current="page"><span>00</span> Index</a>
    <a href="work.html"><span>01</span> Work <i>07</i></a>
    <a href="capabilities.html"><span>02</span> Capabilities</a>
    <a href="essays.html"><span>03</span> Essays <i>05</i></a>
    <a href="about.html"><span>04</span> Profile</a>
  </nav>
</dialog>
```

### 5.2 Indexed Section Header
Every section opens with a tabular coordinate label, a tight grotesk + single italic serif statement, and an aligned scope note:

```html
<header class="sec-head" data-reveal>
  <div>
    <p class="mono-label"><i class="signal-dot" aria-hidden="true"></i>02 / ARCHITECTURE LEDGER</p>
    <h2 class="sec-title">Built to survive <em class="serif-em">production</em> traffic.</h2>
  </div>
  <p class="sec-note">Every claim below links to a running service, a public package, or a diffable benchmark.</p>
</header>
```

### 5.3 Ruled Specification Ledger (`1px` Hairline Matrix)
Avoid floating rounded SaaS cards with drop shadows. Join cells directly along `1px solid var(--rule)` borders inside `.site-shell`:

```html
<ol class="spec-ledger" data-stagger>
  <li>
    <span class="ledger-meta">01 · Routing</span>
    <div>
      <h3>Deterministic Failover</h3>
      <span class="ledger-sub">HTTP 429 &amp; 503 Recovery</span>
    </div>
    <div>
      <p>Automatic sub-200ms provider switch with zero dropped requests and schema parity enforcement.</p>
      <a class="inline-link" href="work.html#router">Inspect live trace →</a>
    </div>
  </li>
</ol>
```

### 5.4 Editorial Verbatim Quote Plate
Set verbatim leadership or customer endorsements in `var(--serif)` inside a split Paper/Carbon plate — never use 5-star icons or stock avatars:

```html
<figure class="quote-plate is-featured" data-spotlight data-surface="dark">
  <blockquote>
    <p>"Turns complex architecture into shipped product fast, and understands why the system exists commercially — not just how to wire it."</p>
  </blockquote>
  <figcaption>
    <b>Jane Doe</b>
    <span>VP of Marketing · Enterprise AI Corp</span>
  </figcaption>
</figure>
```

### 5.5 Sticky Left Dossier Rail + Right Content Column
The workhorse layout for inner pages (`Work`, `Capabilities`, `Profile`, `Essays`):

```html
<section class="chapter-grid" id="systems" aria-labelledby="sys-h">
  <aside class="chapter-rail">
    <div class="rail-sticky">
      <span class="mono-label">01 / SYSTEMS</span>
      <h2 id="sys-h">Seven systems, honest status</h2>
      <p class="muted">Four public, two in closed beta, one in active build.</p>
      <ol class="rail-links">
        <li><a href="#sys-01"><span>Brand Intelligence</span><i>Build</i></a></li>
        <li><a href="#sys-02"><span>CIA Pipeline</span><i>Beta</i></a></li>
      </ol>
    </div>
  </aside>
  <div class="chapter-body">
    <!-- Case study plates, diagrams, or FAQ accordions -->
  </div>
</section>
```
