# Page Archetypes & Answer Engine Optimization (AEO) Reference

A serious commercial site is a cohesive multi-page system, not a single long landing page. Every page shares identical global chrome (`.site-header`, `<dialog id="mobile-drawer" popover>`, `.site-shell`, `.site-footer`), while each inner page uses a purpose-built editorial archetype and a matching Schema.org JSON-LD graph so both human buyers and answer engines (`ChatGPT`, `Perplexity`, `Gemini`, `Claude`) extract verifiable facts without hallucination.

---

## 1. The Six Multi-Page Archetypes

### Archetype 00 — Flagship Index (`index.html`)
- **Job**: State the category-defining thesis and prove it above the fold with a live domain instrument.
- **Sequence**:
  1. **Compact 2-Column Hero + Live Workbench** fitted inside `1440×900` (`[00 / ROLE · LOCATION]` eyebrow, `.kinetic-line` statement with one `.serif-em` italic word, concise subhead, primary + secondary CTAs, and live interactive workbench).
  2. **6-Cell Credential & Proof Strip** (real employers, acquisitions, uptime, shipped count, or compliance facts — never fake monochrome SaaS logo soup).
  3. **3-Pillar Thesis Matrix** explaining how the product/operator bridges disconnected silos.
  4. **Interactive Stress-Test / Proof Chapters** (comparator, replayable traces, guardrail simulator, filterable receipt matrix).
  5. **Selected Work Preview + Verbatim Endorsements + Field Notes Ledger + Direct Briefing CTA**.

### Archetype 01 — Work & Shipped Receipts (`projects.html` / `work.html` / `customers.html`)
- **Job**: Replace vague portfolio tiles with honest deployment status and interactive specimens.
- **Signature Mechanics**:
  - **Accessible Status Filter Bar** (`role="toolbar"` with `aria-pressed` buttons: `All 07`, `Live Public 04`, `Closed Beta 02`, `In Build 01`) + `aria-live="polite"` count strip.
  - **Sticky Left Systems Rail (`280px`) + Case Study Plates (`1fr`)**: Each flagship item pairs architectural narrative + honest status note + stack pills on the left with a live matte-carbon specimen (e.g., Share-of-Voice query switcher, git-diff terminal, or grounded Q&A trace) on the right, followed by a 3-cell spec strip.
  - **One-Click CLI / Snippet Copy Box** (`Copied ✓` feedback with `navigator.clipboard` + textarea fallback).

### Archetype 02 — Capabilities + Live Simulator (`services.html` / `product.html` / `platform.html`)
- **Job**: Every capability pillar ends in a **Production Receipt** linking to the live system where it already runs.
- **Signature Mechanics**:
  - **4-Column Jump Bar** at top of page (`01`–`04`).
  - **Numbered Capability Chapters**: Sticky rail + statement + **one bespoke technical schematic or live simulator** (e.g., Live AEO Parser Simulator, 4-stage pipeline flow + infra substrates, 3-tier integration topology, cross-functional org bridge) + **6-cell grid** (5 concrete inclusions + 6th highlighted `Production Receipt` card).
  - **3-Column Operating Standards** + **FAQ Accordion** mirrored in `FAQPage` JSON-LD.

### Archetype 03 — Profile / Company Dossier (`about.html` / `company.html`)
- **Job**: Establish operator authority, M&A/production track record, and candid scope boundaries.
- **Signature Mechanics**:
  - **Hero + Right Operator Dossier Table** (coordinates, current org, vetting, continuity).
  - **6-Cell Telemetry Strip** (Role, Location, Availability, Milestones, Experience, Languages).
  - **3-Column Intersection Matrix** + **Candid Scope Split** (*What We Own End-to-End* vs. *What We Partner On* — candor builds instant executive trust).
  - **Dated Chronology Grid (`2013 – 2026`)** with highlighted `Current` cell.
  - **Verbatim Leadership Endorsement Plates** (`Instrument Serif` pull-quotes paired with hard proof metrics).

### Archetype 04 — Searchable Bill of Materials (`uses.html` / `integrations.html` / `changelog.html`)
- **Job**: High-density, zero-fluff reference specification table.
- **Signature Mechanics**:
  - **Sticky Search & Group Filter Bar**: Instant text filter (`/` keyboard shortcut to focus, `Esc` to clear), group filter pills with exact counts (`All 49` + category counts), and live counter (`Showing X of Y`) + zero-match reset button.
  - **Numbered `01`–`NN` Ruled Specification Table**: Preserves every item's exact name, role description, category badge, and external link; collapses cleanly into zero-overflow spec cards at `<= 680px` mobile.

### Archetype 05 — Field Notes Index & 3-Column Monograph Reader (`writing.html` + `writing-*.html`)
- **Job**: Stripe Press / Monograph reading experience built for deep technical essays and documentation.
- **Signature Mechanics**:
  - **Index Page**: Topic filter pills + Featured Latest Essay plate + numbered `01`–`NN` architectural ledger rows.
  - **Essay Reader Page**:
    - **Fixed GPU Reading Progress Bar** (`transform: scaleX(...)` pinned right below `.site-header`, offset dynamically via `--header-h`).
    - **3-Column Desktop Grid** (`240px` Left Sticky Dossier Rail with issue `#`, date, reading time, `% read`, and `Copy Essay URL` button · `minmax(0, 66ch)` Center Prose Column with drop-cap, `Instrument Serif` pull-quotes, and Next-Essay architectural card · `240px` Right Sticky Index Rail marking `aria-current="page"`).

---

## 2. Answer Engine Optimization (AEO) Engineering Rules

Language models (`ChatGPT Search`, `Perplexity`, `Gemini`, `Claude`) do not click JS-only modals or infer unit economics from vague taglines. Engineer every page for deterministic extraction:

1. **Never Gate Critical Facts Behind Client JS**:
   Render pricing tiers, technical stack, deployment regions, availability, and FAQ answers in server-delivered semantic HTML (`<main>`, `<article>`, `<section aria-labelledby>`, `<table>`, `<dl>`, `<details>`).
2. **Question-Focused Headings + Direct First-Sentence Answers**:
   In FAQ and capability sections, write headings as the exact natural-language questions buyers ask (`What is Answer Engine Optimization (AEO)?`, `Who owns the code and IP?`) and answer directly in the first sentence (`Answer Engine Optimization is the practice of...`) using named entities rather than ambiguous pronouns.
3. **Entity Consistency Across HTML & JSON-LD**:
   Keep organization/person names, job titles, URLs, social profiles (`sameAs`), and product names identical across `<title>`, `<meta name="description">`, visible copy, and `<script type="application/ld+json">`.

---

## 3. Copy-Pasteable JSON-LD `@graph` Templates

Validate every JSON-LD block with `JSON.parse()` (via `./scripts/check-instrument-site.mjs`).

### 3.1 Homepage `WebSite` + `Person` / `Organization` (`index.html` & `about.html`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Brand or Operator Name",
      "description": "Concise factual one-sentence positioning statement."
    },
    {
      "@type": "Organization",
      "@id": "https://example.com/#org",
      "name": "Brand Name",
      "url": "https://example.com/",
      "email": "mailto:hello@example.com",
      "location": { "@type": "Place", "name": "Munich, Germany" },
      "knowsAbout": ["Domain Topic 1", "Domain Topic 2"],
      "sameAs": [
        "https://github.com/example",
        "https://www.linkedin.com/company/example/"
      ]
    }
  ]
}
</script>
```

### 3.2 Work / Receipts `CollectionPage` (`projects.html` / `uses.html` / `writing.html`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "Shipped Systems & Receipts · Brand Name",
  "description": "Catalog of production software systems with honest deployment status.",
  "url": "https://example.com/projects.html",
  "mainEntity": {
    "@type": "ItemList",
    "numberOfItems": 3,
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "System One", "url": "https://example.com/projects.html#sys-1" },
      { "@type": "ListItem", "position": 2, "name": "System Two", "url": "https://example.com/projects.html#sys-2" },
      { "@type": "ListItem", "position": 3, "name": "System Three", "url": "https://app.example.com" }
    ]
  }
}
</script>
```

### 3.3 Capabilities & Diligence `FAQPage` (`services.html` / `pricing.html`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does pricing and inference billing work?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Plans start at €290/month with Bring-Your-Own-Key (BYOK) inference billed directly at provider cost without markup."
      }
    }
  ]
}
</script>
```

### 3.4 Field Essay `Article` (`writing-*.html`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Exact Essay Headline",
  "description": "Exact one-sentence essay summary.",
  "datePublished": "2026-08-12",
  "author": {
    "@type": "Person",
    "name": "Author Name",
    "jobTitle": "Role Title",
    "url": "https://example.com/about.html"
  },
  "mainEntityOfPage": "https://example.com/writing-slug.html"
}
</script>
```
