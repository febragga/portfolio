# PORTFOLIO — Publishing, Print & PDF Engine (V0.6 → V1.0)

**Modules:** `main-site/lib/portfolio/publication/` (`presets.js`, `paginator.js`, `pdf-generator.js`), `main-site/app/components/portfolio/publication/publication-renderer.jsx`, `main-site/app/components/portfolio/export/export-studio-dialog.jsx`, `main-site/app/[locale]/portfolio/print/page.js`

---

## 1. Root Cause Diagnosis of Legacy Printing (V0.2)

Auditing the V0.2 baseline's `window.print()` revealed 6 structural failure modes:
1. **Lazy-loaded images (`loading="lazy"`):** Off-screen project images were unrequested when the browser snapshot ran, producing blank plates.
2. **`content-visibility: auto` deferral:** Lower chapters skipped layout/paint until scrolled into view.
3. **Interactive chrome & viewport constraints:** Fixed/sticky toolbars, `100dvh` spread containers, and horizontal navigation interfered with print pagination.
4. **No physical page model:** CSS pixels were sent to the printer without millimeter geometry, margins, or overflow splitting.
5. **No readiness barrier:** `window.print()` fired synchronously before `document.fonts.ready` or `img.decode()` settled.
6. **Stale numbering:** Filtering projects or changing formats could not recalculate TOC page numbers.

---

## 2. Comparative PDF Technology Decision

| Approach | Editorial Fidelity | Physical Pagination | Text Selection | Hosting Compatibility (Vercel / Serverless) | Execution Cost & Maintenance | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Raw `window.print()` on app DOM | Low | Poor | Yes | Native | Low | Rejected (broken lazy/scroll state) |
| **Dedicated `/portfolio/print` + CSS `@page` Paged Media** | **High** | **Exact mm** | **Yes** | **100% Native** | **Low** | **Adopted for Print mechanism** |
| Paged.js / Vivliostyle | High | High | Yes | Client polyfill | Medium–High (DOM mutation overhead) | Not needed; custom physical paginator already drives both preview & print |
| Headless Chromium / Playwright / Puppeteer server-side | Very High | Exact | Yes | Fragile on standard serverless (50 MB binary limit, cold starts, timeout/cost) | High | Rejected for production serverless runtime |
| `@react-pdf/renderer` | Medium | Good | Yes | Client/Server | High (duplicates all React layouts & breaks React 19 peer deps) | Rejected (violates shared editorial base) |
| **Client-side `pdf-lib` Binary Generator fed by shared `PublicationDocument`** | **High** | **Exact mm → PDF pt** | **Yes (searchable vector text)** | **100% Serverless / Static / Edge compatible, zero server cost** | **Low** | **Adopted for Download PDF mechanism** |

### Selected Hybrid Architecture (Shared Canonical Engine)
Both mechanisms consume the **exact same `PublicationDocument`** produced by `buildPublicationDocument({ config })`:
1. **Print Mechanism (`/portfolio/print`):** Dedicated chrome-free route rendering 1:1 physical-millimeter `.pub-page` sheets with dynamic `@page { size: Wmm Hmm; margin: 0; }`, `loading="eager"`, `decoding="sync"`, and a verifiable readiness gate (`document.fonts.ready` + `img.decode()` across every image → `data-publication-ready="true"`).
2. **Download PDF Mechanism (`pdf-generator.js` via `pdf-lib`):** Generates genuine downloadable `.pdf` binary files directly in the browser (or Node.js CLI for validation/reference editions) with zero backend timeout limits, embedding exact millimeter page boxes (`1 mm = 72 / 25.4 pt`), selectable vector typography, `1px` Swiss structural rules, crisp original-resolution raster plates, embedded QR codes, and PDF metadata (`Title`, `Author`, `Subject`, `Creator`, `Producer`, `CreationDate`).

---

## 3. Real Multi-Pass Pagination & Overflow Protection (`paginator.js`)

```text
Filter Projects (all / selected / chapters / year range / custom order)
        |
        v
Build Filtered PortfolioDocument (Single Source of Truth)
        |
        v
Compose Physical PublicationPages (Cover -> Provisional TOC -> Chapters -> Blocks -> Colophon)
        |   • Detects prose/spec overflow (> budget chars per format) -> splits cleanly into continuation pages
        |   • Splits large drawing suites (>4 plates) across multiple pages without shrinking linework
        |   • Evaluates effective PPI for every image at its actual physical width on the chosen paper format
        v
Multi-Pass TOC Reference Solver (up to 4 stabilization passes)
        |   • Computes exact page numbers for every chapter and project
        |   • Re-paginates TOC if entry count exceeds single-page capacity
        |   • Re-solves page indices until stable (zero drift, bounded loop)
        v
Final PublicationDocument (ready for Preview, /portfolio/print, and pdf-lib export)
```

---

## 4. Supported Formats, Themes, Quality Profiles & Presets

- **6 Physical Formats (`PUBLICATION_FORMATS`):**
  - `a4-portrait` (`210 × 297 mm`), `a4-landscape` (`297 × 210 mm`), `a3-portrait` (`297 × 420 mm`), `a3-landscape` (`420 × 297 mm`), `square-250` (`250 × 250 mm`), `digital-16-9` (`338.67 × 190.5 mm`).
- **3 Publication Themes (`PUBLICATION_THEMES`):**
  - `white-editorial` (`#FFFFFF` ground, `#141618` ink, `#24668B` accent)
  - `dark-editorial` (`#0C0D0E` ground, `#F1F1EE` ink, `#B5DAF2` accent — technical mat `#EDF0F3` preserved, zero drawing inversion)
  - `original-theme` (`#F6F5F1` warm paper ground, `#242627` ink)
- **3 Image Quality Profiles (`QUALITY_PROFILES`):**
  - `digital` (target `150 PPI`), `standard` (target `200 PPI`), `high` (target `300 PPI`). Never artificially upscales; flags assets below target PPI in Export Preview and `printWarnings`.
- **6 Purpose Presets (`EXPORT_PRESETS`):**
  - `full-portfolio`, `selected-works`, `internship-application`, `academic-portfolio`, `technical-portfolio`, `print-edition`.

---

## 5. PDF Filenames, Metadata & Reference Editions

Dynamic deterministic naming via `buildPublicationFilename()`:
- `Fernando_Braga_Portfolio_2026_PT.pdf`
- `Fernando_Braga_Internship_Portfolio_2026_EN.pdf`
- `Fernando_Braga_Technical_Portfolio_2026_FR.pdf`
- `Fernando_Braga_Selected_Works_2026_PT.pdf`
- `Fernando_Braga_Selected_Works_2026_EN.pdf`

Reproducible CLI generation (`npm run generate:pdfs` inside `main-site/`) outputs all 5 real reference editions to `docs/portfolio-reference-pdfs/` (gitignored to keep repository size lightweight, regenerated on demand in ~5 seconds).

### Known Technical Notes (Honest Assessment)
- **Standard PDF Fonts:** `pdf-lib` uses standard PDF Type-1 Helvetica & Courier fonts with WinAnsi normalization (`sanitizePdfText`) for zero-latency client-side generation without bundling multi-megabyte TTF files. For exact `Geist` / `Geist Mono` webfont embedding in print, users can use the companion **Print / Save as PDF** (`/portfolio/print`) route, which prints the live Next.js `Geist` webfonts directly from the browser.
- **Uncompressed Source PNG Size:** High-resolution source PNG plates (e.g., `6000×3169` CAD renders) are embedded faithfully without lossy degradation in `pdf-lib` Node CLI mode, yielding large archival files (`~113–123 MB` for full 60–66 page A4/A3 editions). In browser exports, optional canvas downscaling (`maxImageEdgePx` / `jpegQuality` per quality profile) keeps downloadable files compact.
