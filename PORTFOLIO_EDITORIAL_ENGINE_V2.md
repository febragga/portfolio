# PORTFOLIO — Editorial Composition Engine 2.0

**Version:** V2.0 (Cycle V0.3 → V0.5 → V1.0)  
**Primary Modules:** `main-site/lib/portfolio/assets/`, `main-site/lib/portfolio/engine/`, `main-site/lib/portfolio/types.js`  
**Single Source of Truth:** `main-site/lib/projects.js` + `main-site/lib/i18n/projects-i18n.js`

---

## 1. Architectural Pipeline

```text
PROJECTS DATABASE (main-site/lib/projects.js + projects-i18n.js)
        |
        v
UNIFIED ASSET RESOLVER (lib/portfolio/assets/asset-resolver.js)
        |   • NFC normalization + RFC-3986 path encoding
        |   • Optimizer bypass for Unicode / spaced paths
        |   • Canonical disk rewrite & exact binary dimensions
        |   • 5-level intelligent editorial fallback
        v
PROJECT EDITORIAL ADAPTER (lib/portfolio/engine/project-adapter.js)
        |   • Eligibility filtering (excludes drafts, private, unpublished)
        |   • Explicit year parsing (numeric year or `null` archive)
        |   • Media deduplication & evidence-based classification
        v
EDITORIAL CURATION RESOLVER (lib/portfolio/engine/editorial-resolver.js)
        |   • Optional overrides from config/editorial-overrides.js
        |   • Hero/order/exclusion resolution + presentationLength slicing
        v
CHAPTER BUILDER (lib/portfolio/engine/chapter-builder.js)
        |   • Auto-generated descending chronological chapters
        |   • Extensible groupingMode: 'chronological' | 'projectType' | 'category'
        v
COMPOSITION ENGINE & LAYOUT SELECTOR (composition-engine.js + layout-selector.js)
        |   • Deterministic spread composition (S01–S14) & reading blocks (A–J)
        |   • Anti-repetition rhythm memory across consecutive spreads/projects
        v
PORTFOLIO DOCUMENT (Canonical IR)
        |
        +---> Magazine Renderer (2-page 420×297 mm spreads)
        +---> Single Page Renderer (6-column vertical page folio)
        +---> Reading Renderer 2.0 (continuous editorial scroll)
        +---> Publication Engine (/portfolio/print + Binary PDF Export)
```

---

## 2. Core Data Contracts (`lib/portfolio/types.js`)

### 2.1. Canonical `PortfolioDocument`
Every presentation mode consumes the exact same immutable representation produced by `buildPortfolioDocument({ projects, locale, overrides, groupingMode, presentationLength })`:

- `metadata`: `title`, `author`, `discipline`, `locale`, `chronologicalRange` (auto-calculated, e.g., `2024 — 2026`), `editionLabel`, `totalChapters`, `totalProjects`, `totalPlates`, `years[]`, `hasUndatedChapter`, `groupingMode`.
- `cover`: `heroPlate` (selected from featured/recent project via 5-level fallback), `featuredProjects[]`, `chronologicalRange`.
- `toc`: ordered chapters and project entries with synchronized folio/spread references.
- `chapters[]`: each `PortfolioChapter` holds `id`, `index`, `indexLabel` (`01`, `02`, ...), `year` (`number | null`), `isUndated`, `label`, `projectCount`, `projects[]`.
- `projects[]`: each `PortfolioProject` holds `id`, `anchorId` (`2026-matriz`), `slug` (`matriz`), `archiveCode` (`PRJ—01`), `sourceProjectId`, `title`, `subtitle`, `year`, `yearLabel`, `category`, `projectType`, `location`, `preset`, `presentationLength`, `featured`, `overridesApplied`, `blocks[]`, `diagnostics`.
- `colophon`: metadata, colophon blocks, contact/website fields.

### 2.2. Editorial Overrides Contract (`PortfolioEditorialConfig`)
Defined in `main-site/lib/portfolio/config/editorial-overrides.js`:

```ts
interface PortfolioEditorialConfig {
  enabled?: boolean;
  featured?: boolean;
  order?: number;
  presentationMode?: 'automatic' | 'curated';
  layoutPreset?: 'automatic' | 'standard' | 'photographic' | 'technical' | 'research' | 'minimal';
  preset?: 'automatic' | 'photographic' | 'technical' | 'research' | 'minimal'; // alias
  presentationLength?: 'compact' | 'standard' | 'extended';
  heroImage?: string;
  heroAssetId?: string;        // alias
  imageOrder?: string[];
  assetOrder?: string[];       // alias
  excludedImages?: string[];
  excludedAssetIds?: string[]; // alias
  preferredLayouts?: string[];
  cropBehavior?: 'preserve' | 'cover' | 'contain';
  introduction?: string | { pt?: string; en?: string; fr?: string };
  sections?: EditorialSection[];
  manualSpreads?: EditorialSection[]; // alias
}
```

---

## 3. Spread Families Library (`S01–S14`) & Block Layouts (`A–J`)

`spread-builder.js` maps every block in `PortfolioDocument` into a numbered spread family (`S01–S14`) with consecutive two-page folios (`001–002`, `003–004`, ...) and synchronizes the TOC folio index back to the document:

| Family ID | Slug | Role | Mapped Block Layout(s) |
| :--- | :--- | :--- | :--- |
| **S01** | `chapter-opening` | Publication Cover & Annual Chapter Dividers | Cover / Layout I (`chapter-divider`) |
| **S02** | `project-opening` | Project Title, Code, Metadata & Dominant Hero Plate | Layout A (`hero-spread`) |
| **S03** | `editorial-introduction` | Asymmetric Technical Specs + Narrative Lead + Companion Plate | Layout B (`project-introduction`) |
| **S04** | `full-bleed` | Uncropped Dominant Plate Crossing Spread Spine | Layout E (`full-bleed`) |
| **S05** | `photographic-diptych` | Balanced or Asymmetric Two-Plate Photographic Pairing | Layout C (`diptych`) |
| **S06** | `architectural-documentation` | Uncropped Plans, Sections, Elevations & Axonometrics on Neutral Mat | Layout D (`technical-documentation`) |
| **S07** | `technical-atlas` | Multi-Drawing Suite (3+ Technical Plates / PDF Sheet References) | Layout D (`drawing-suite` / `document-sheets`) |
| **S08** | `research-analysis` | Diagrams, Environmental/Structural Studies & Computational Analysis | Layout H (`process-research`) |
| **S09** | `process-sequence` | Sequential Iterative Development & Study Strips | Layout H (`analytical-strip`) / Layout F |
| **S10** | `text-image` | Balanced Narrative Copy + Plate with Lateral Alternation | Layout G (`text-image`) |
| **S11** | `visual-essay` | Image-Led Multi-Plate Sequence with Minimal Captions | Layout F (`editorial-grid`) |
| **S12** | `project-closing` | Discrete Transition, Deep-Link Copy & "View full project" Link | Layout J (`project-closing`) |
| **S13** | `index-contents` | Auto-Generated Editorial Table of Contents with Live Folios | TOC Spread |
| **S14** | `colophon` | Edition Credits, Typography, Affiliation, Links & Publication Info | Colophon Spread |

---

## 4. Deterministic Composition & Rhythm Rules

1. **Zero Runtime Randomness:** Every variant tie-breaker uses `stableHash(project.slug + blockIndex)`. Reloading or switching languages produces the exact same structural rhythm.
2. **Evidence-Based Media Classification:** `inferEditorialMediaKind()` only classifies a plate as `plan`, `section`, `elevation`, `axonometric`, `drawing`, or `diagram` when explicit metadata (`mediaKind` / `kind`) or unambiguous architectural tokens exist in the asset title/filename. Ambiguous imagery defaults safely to `render` / `photo`.
3. **Anti-Repetition Rhythm Memory:** `layout-selector.js` tracks the previous layout family and variant across both consecutive blocks within a project and consecutive projects within a chapter—preventing monotonous runs (e.g., alternating `asymmetric-left` / `asymmetric-right`, `image-right` / `image-left`, inserting `full-bleed` breathing plates between dense grids).
4. **Spine & Technical Drawing Safety:** Drawings marked `isTechnical` or `isResearch` are placed on a neutral architectural mat (`--media-mat`, never color-inverted in dark mode) using `object-fit: contain` so dimensions, linework, and annotations are never cropped or split across the central spread gutter.
5. **Graceful Degradation for Incomplete Content:**
   - Single-image projects automatically select the `minimal` preset (Hero + Intro + Closing) with zero empty secondary grids.
   - Projects without description or prose omit text-heavy blocks rather than inventing copy.
   - Projects whose primary image fails resolution traverse the 5-level fallback hierarchy (`manual hero` → `valid primary` → `first valid gallery image` → `other valid project image` → `typographic architectural cover plate`).

---

## 5. Presentation Length Curation (`compact` / `standard` / `extended`)

Controlled globally (e.g. via Export presets) or per-project via `editorial-overrides.js`:

- **`compact`**: Hero + concise Specs/Lead + at most 1–2 key plates + Closing. Ideal for internship applications or secondary works.
- **`standard`** (default): Balanced architectural narrative including Hero, Introduction, key photographic/technical pairings, and Closing.
- **`extended`**: Full archival depth—all resolved photographic plates, full technical drawing suites, research/process sequences, and PDF document cards.

---

## 6. Developer Editorial Diagnostics (`?debug=editorial`)

Available exclusively when `process.env.NODE_ENV !== 'production'` (hidden from public visitors):
- Activated via `/portfolio?debug=editorial`.
- Displays a subtle diagnostic strip inside Magazine Mode reporting: active spread family (`S01–S14`), layout variant, source project slug, applied overrides, resolved asset dimensions, and print PPI warnings.
