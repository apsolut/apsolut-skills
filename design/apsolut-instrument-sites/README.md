# apsolut-instrument-sites

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../assets/apsolut-instrument-sites-dark.png">
  <img src="../../assets/apsolut-instrument-sites-light.png" alt="Rendered Swiss Editorial × Matte Carbon Telemetry Instrument homepage: monumental serif-accented headline, Paper/Carbon toggle, live streaming AI trace workbench, latency waterfall, and SVG multi-model routing mesh above the fold">
</picture>

**Swiss Editorial × Matte Carbon Telemetry Instrument + AEO** website design and engineering skill for Claude Code, Antigravity, and Claude.ai.

Built for engineers, technical founders, and AI marketing practitioners who want websites with **Stripe Press editorial authority, Dieter Rams / Braun industrial restraint, and Linear-grade interactive proof** — zero purple-cyan gradients, zero blurred aurora blobs, zero generic SaaS bento cards, and zero fake dashboard screenshots.

---

## What It Produces

- **Exposed `1px` Drafting Architecture**: `1440px` structural frame (`.site-shell`), monospace section coordinates (`01 / ARCHITECTURE`), pinned View-Transition masthead, and native zero-JS `<dialog popover>` mobile navigation.
- **Zero-FOUC Dual Theme (`Paper` & `Carbon`)**: Warm architectural alabaster (`#F5F4EF`) by default + anodized matte carbon (`#0E0E0D`) dark mode, paired with always-dark matte carbon telemetry consoles (`#111110` / `#0A0A09`) and one deliberate industrial `--signal` accent.
- **"Show, Don't Tell" Interactive Instruments**: Zero-dependency vanilla JS/SVG/CSS live trace consoles, routing failover visualizers, and before/after parser simulators engineered to fit 100% above the `1440×900` desktop fold.
- **AEO (Answer Engine Optimization) Built In**: Semantic server/static HTML facts, question-oriented headings, and connected JSON-LD `@graph` schemas (`WebSite`, `Person`/`Organization`, `SoftwareApplication`, `CollectionPage`, `FAQPage`, `Article`).
- **60fps GPU Motion + Real-Browser QA**: Pure `transform`/`opacity` choreography, fail-safe `IntersectionObserver` + `MutationObserver` reveals, rAF architectural spotlight & magnetic CTAs, full `prefers-reduced-motion: reduce` support, and zero-dependency Node 20+ static + headless browser verification scripts.

---

## Directory Structure

```text
apsolut-instrument-sites/
├── SKILL.md                              # Core 9-step agent workflow & progressive disclosure index
├── README.md                             # Installation guide, directory map & example prompts
├── assets/                               # Brand-agnostic drop-in CSS & vanilla JS starter kit
│   ├── tokens-and-shell.css              # Paper + Carbon tokens, type scale, 1440px shell, header/drawer/footer
│   ├── theme-and-clock.js                # Synchronous <head> Paper/Carbon toggle + live timezone clock
│   ├── motion-core.css                   # Kinetic lines, scroll reveals, Paper/Carbon spotlight, reduced-motion
│   ├── motion-core.js                    # 60fps IntersectionObserver, rAF pointer sheen/magnetism & counters
│   └── transitions.css                   # Native multi-page View Transitions (pinned header + sliding nav)
├── references/                           # Deep engineering & typographic blueprints
│   ├── design-system.md                  # Curated font triads, 5 signal palettes, contrast rules & components
│   ├── interactive-instruments.md        # Live trace workbench, SVG routing mesh, simulators & 900px fold math
│   ├── page-archetypes-and-aeo.md        # 6 page archetypes + JSON-LD @graph schemas & AEO entity patterns
│   └── audit-and-pitfalls.md             # Real visual/SVG/mobile/overflow pitfalls & exact fixes
└── scripts/                              # Zero-dependency Node 20+ QA & browser verification tools
    ├── check-instrument-site.mjs         # Static audit: CSS braces, JS syntax, links, IDs, JSON-LD, anti-slop
    └── verify-browser.mjs                # Headless Chrome/Edge CDP audit & Desktop/Mobile Paper/Carbon shots
```

---

## Installation

See the [repo README](../../README.md#install) for full target notes, or copy `design/apsolut-instrument-sites/` directly:

### 1. Claude Code (`~/.claude/skills/`)

```bash
git clone https://github.com/apsolut/apsolut-skills.git

# Global install (available in all projects)
mkdir -p ~/.claude/skills
cp -R apsolut-skills/design/apsolut-instrument-sites ~/.claude/skills/apsolut-instrument-sites

# Or project-scoped install
mkdir -p .claude/skills
cp -R apsolut-skills/design/apsolut-instrument-sites .claude/skills/apsolut-instrument-sites
```

### 2. Google Antigravity (`.agents/skills/` or `~/.gemini/config/skills/`)

```bash
# Workspace install (checked into git for team sharing)
mkdir -p .agents/skills
cp -R apsolut-skills/design/apsolut-instrument-sites .agents/skills/apsolut-instrument-sites

# Or machine-global install
mkdir -p ~/.gemini/config/skills
cp -R apsolut-skills/design/apsolut-instrument-sites ~/.gemini/config/skills/apsolut-instrument-sites
```

### 3. Claude.ai (`.skill` / `.zip` Upload)

Package the `apsolut-instrument-sites` directory into a zip archive and upload under **Settings → Capabilities → Skills**:

```bash
cd apsolut-skills/design
zip -r apsolut-instrument-sites.skill apsolut-instrument-sites/
```

---

## Running the Bundled QA Scripts

Both verification scripts ship with zero npm dependencies (`check-instrument-site.mjs` runs on Node 20+; `verify-browser.mjs` uses Node 22+ built-in `WebSocket` against any local Chrome or Edge installation via raw CDP):

```bash
# 1. Static structural, link, anchor, JSON-LD & anti-slop audit
node design/apsolut-instrument-sites/scripts/check-instrument-site.mjs ./path/to/site

# 2. Headless browser QA (Desktop 1440x900 + Mobile 390x844, Paper + Carbon)
node design/apsolut-instrument-sites/scripts/verify-browser.mjs ./path/to/site --out=./qa-shots
```

---

## Example Prompts

### 100% Ground-Up Website Redesign (Preserving Real Content)
> Use `apsolut-instrument-sites` to do a 100% ground-up redesign of this website across all pages. Preserve every real route, product, metric, testimonial, and essay word-for-word, retire all generic gradients/templates, wire Paper + Carbon themes with a Signal Cobalt accent, build an interactive live architecture workbench above the 1440×900 fold on the homepage, add connected JSON-LD schemas, and verify Desktop + Mobile in a real headless browser.

### Greenfield B2B / DevTool / AI Product Site
> Use `apsolut-instrument-sites` to design and build a multi-page marketing site (`index.html`, `product.html`, `pricing.html`, `docs.html`, `changelog.html`) for **KestrelDB**, a zero-ETL Postgres CDC engine for analytics teams. Use the `Space Grotesk + Newsreader + JetBrains Mono` triad with the Dieter Amber signal preset, build an interactive live replication lag & schema-drift simulator above the fold, and run both QA scripts until zero errors remain.

### Adding Inner Pages & Interactive Simulators to an Existing Site
> Use `apsolut-instrument-sites` to add a `capabilities.html` page with an interactive before/after AEO JSON-LD parser simulator and a searchable `stack.html` bill-of-materials ledger (`/` keyboard search + category filters), matching our existing `.site-header`, `.site-shell`, and Paper/Carbon tokens.

---

## License

MIT · Crafted by [Aleksandar Perisic](https://aleksandarperisic.com) (`@apsolut`).
