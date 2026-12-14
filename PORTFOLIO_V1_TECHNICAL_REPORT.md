# PORTFOLIO — V1.0 Consolidated Technical Report

**Date:** December 14, 2026  
**Repository:** `c:\Site` (`main-site/`, Next.js 16.3.2 App Router + React 19.2.4)  
**Feature Branch:** `feat/portfolio-publishing-system` (not auto-merged into `main`)  
**Release Status:** **V1.0 Release Candidate** (local production verified; remote Vercel deploy pending merge approval)

---

## 1. Executive Overview

The Portfolio section (`/portfolio`) evolved from an initial vertical editorial page (V0.2) into a **Unified Architectural Publishing System (V1.0)** powered by a single archive (`main-site/lib/projects.js`).

Every new public project added to the Projects archive automatically flows through:
1. **Unified Asset Resolver (V0.2.1):** Resolves Unicode/spaced paths (`05_EdConstrução/unnamed.jpg`), normalizes case, attaches verified binary dimensions, evaluates print PPI, and guarantees 5-level editorial fallback.
2. **Editorial Composition Engine 2.0 (V0.3–V0.5):** Classifies media by evidence, respects optional editorial overrides and presentation lengths (`compact`/`standard`/`extended`), builds dynamic chronological chapters, and composes 14 deterministic spread families (`S01–S14`) with anti-repetition rhythm.
3. **Multi-Mode Reader (V0.3):** Renders the same canonical `PortfolioDocument` in **Magazine Mode** (default on desktop, 2-page 420×297 mm spreads), **Single Page Mode** (portrait tablets), and **Reading Mode 2.0** (continuous vertical narrative & mobile default), preserving logical reader position across mode switches.
4. **Publishing Engine (V0.6):** Powers both a dedicated chrome-free **Print Route** (`/portfolio/print`) with verifiable readiness (`data-publication-ready="true"`) and a real client-side **Download PDF** binary generator (`pdf-lib`) controlled through the **Export Portfolio Studio** with live preview, 6 presets, 6 physical formats, 3 themes, PT/EN/FR localization, and QR codes.

---

## 2. Architecture Diagram

```text
main-site/lib/projects.js + projects-i18n.js (Single Source of Truth)
        │
        ▼
Unified Asset Resolver (lib/portfolio/assets/asset-resolver.js)
        │  ├── Projects Views (project-preview.jsx, projectgallery.jsx, projeto-detail-client.js)
        │  └── Portfolio Pipeline
        ▼
Project Editorial Adapter ──► Editorial Resolver (config/editorial-overrides.js)
        │
        ▼
Chapter Builder ──► Composition Engine 2.0 + Layout Selector ──► Spread Builder (S01–S14)
        │
        ▼
Canonical PortfolioDocument
        ├── Magazine Mode & Single Page Mode (components/portfolio/magazine/)
        ├── Reading Mode 2.0 (components/portfolio/reader/reading-mode.jsx)
        └── Publication Engine (lib/portfolio/publication/)
                ├── Export Studio + Live Preview (components/portfolio/export/)
                ├── Dedicated Print Route (app/[locale]/portfolio/print/)
                └── Real Binary PDF Generator (pdf-generator.js via pdf-lib)
```

---

## 3. Key Architectural Decisions

1. **Zero Duplicate Content:** All views, presets, and PDF editions derive dynamically from `lib/projects.js`.
2. **Unicode Path Protection Without Renaming Public Files:** Instead of risking broken external links by renaming existing folders in `public/img/arquitetura/`, the Unified Asset Resolver NFC-normalizes and percent-encodes path segments while bypassing `/_next/image` for non-ASCII/spaced filenames—fixing *Edifício Solaris* and 10 other assets permanently across both `/projetos` and `/portfolio`.
3. **Hybrid Print + Client-Side PDF (`pdf-lib`):** Avoids headless Chromium cold-start/memory/size limits on Vercel serverless while delivering both browser-native webfont printing (`/portfolio/print`) and instant, zero-server-cost downloadable binary `.pdf` files with exact millimeter page geometry.
4. **Accessible Stack Discipline:** Reused `@base-ui/react` (`Dialog` for Export Studio, Index Drawer, Thumbnails Drawer, Lightbox), `sonner` (export toasts), and `@number-flow/react` (tabular folio counters) with zero redundant UI libraries.
5. **Responsive Modern CSS (Flexbox + Container Queries + `overflow: clip`):** Refined editorial toolbar to 1D Flexbox and Export Preview to `container-type: inline-size` with strict grid containment (`min-height: 0`), guided by Modern Web Guidance best practices.

---

## 4. Dependencies Added

Verified in `main-site/package.json`:
- `pdf-lib` (`^1.17.1`): Pure JS binary PDF generation (browser + Node CLI), exact millimeter-to-point coordinate mapping, metadata, selectable text, embedded PNG/JPEG plates.
- `qrcode` (`^1.5.4`): Inline QR code generation for Print covers/colophons and PDF editions.

---

## 5. Inventory of Created & Modified Files

### New Modules & Routes (Publishing System V0.2.1 → V1.0)
- `main-site/lib/portfolio/assets/asset-resolver.js` — Unified Asset Resolver, encoding, optimizer bypass, PPI evaluator, 5-level fallback.
- `main-site/lib/portfolio/publication/presets.js` — 6 purpose presets, 3 themes, 3 quality profiles, query serializer, dynamic PDF filenames.
- `main-site/lib/portfolio/publication/paginator.js` — Physical-mm `PublicationPage` builder, overflow splitter, multi-pass TOC reference solver, print warnings.
- `main-site/lib/portfolio/publication/pdf-generator.js` — Real binary `.pdf` generator using `pdf-lib`.
- `main-site/app/components/portfolio/magazine/magazine-mode.jsx` — 2-page spread & Single Page reader with swipe, scrubbable progress, chapter/project jumps, and dev diagnostics.
- `main-site/app/components/portfolio/magazine/thumbnails-drawer.jsx` — Visual miniature spread overview drawer.
- `main-site/app/components/portfolio/export/export-studio-dialog.jsx` — Interactive Export Portfolio Studio with Live Preview.
- `main-site/app/components/portfolio/publication/publication-renderer.jsx` — Shared physical-mm `PublicationPageView` and `usePublicationQr`.
- `main-site/app/[locale]/portfolio/print/page.js` & `print-route-client.jsx` — Dedicated chrome-free Print route with verifiable readiness gate.
- `main-site/styles/portfolio-publication.css` — Magazine Mode, Single Page Mode, Thumbnails, Export Studio, and Physical-MM Print stylesheets.
- `main-site/scripts/audit-portfolio-assets.mjs` — Reproducible CLI asset health audit (`npm run audit:assets`).
- `main-site/scripts/generate-reference-pdfs.mjs` — Reproducible reference PDF batch generator (`npm run generate:pdfs`).
- `main-site/tests/portfolio-publishing.test.mjs` — V0.2.1–V1.0 asset, spread, pagination, PDF binary, and 10–100 project scale tests.
- `.gitignore` — Excludes heavy generated reference PDF artifacts (`docs/portfolio-reference-pdfs/`).

### Key Updated Existing Modules
- `main-site/lib/projects.js` — Fixed Linux case mismatch (`06_Casa_do_Lago` → `06_casa_do_lago`) and backfilled exact image dimensions.
- `main-site/lib/portfolio/{types.js,index.js,engine/*}` — Evolved to `S01–S14` spread families, `presentationLength`, bare-slug resolution, and Unified Asset Resolver integration.
- `main-site/app/components/{project-preview.jsx,projectgallery.jsx}` & `app/[locale]/projetos/[slug]/projeto-detail-client.js` — Adopted Unified Asset Resolver for consistent image safety across `/projetos`.
- `main-site/app/components/portfolio/{portfolio-media-plate.jsx,navigation/editorial-toolbar.jsx,hooks/use-portfolio-navigation.js,index/portfolio-toc.jsx,reader/portfolio-experience.jsx,reader/reading-mode.jsx}` — Upgraded for Magazine/Single/Reading sync, localStorage persistence, Export Studio integration, and responsive Flexbox toolbar.
- `main-site/lib/i18n/dictionaries/{pt.js,en.js,fr.js}` — Full PT/EN/FR localization for Magazine 2.0, Export Studio, presets, print themes, and readiness messages.
- `main-site/styles/portfolio.css` — Responsive Flexbox editorial toolbar and reflow polish.
- Removed obsolete `main-site/app/components/portfolio/reader/spread-mode.jsx` (superseded by `magazine/magazine-mode.jsx`).

### Documentation Deliverables
- `PORTFOLIO_BASELINE_AUDIT.md`
- `PORTFOLIO_ASSET_HEALTH_REPORT.md`
- `PORTFOLIO_EDITORIAL_ENGINE_V2.md`
- `PORTFOLIO_MAGAZINE_DESIGN_SYSTEM.md`
- `PORTFOLIO_PUBLISHING_ENGINE.md`
- `PORTFOLIO_EDITORIAL_GUIDE.md`
- `PORTFOLIO_EXPORT_GUIDE.md`
- `PORTFOLIO_V1_VALIDATION_REPORT.md`
- `PORTFOLIO_V1_TECHNICAL_REPORT.md`

---

## 6. Known Limitations & Future Recommendations

1. **Remote Production Deployment (`PUB-14`):** All checks ran against a local production build (`next build` + `next start`). After merging `feat/portfolio-publishing-system` into `main`, verify live URLs on Vercel (`https://www.fernandobragaportfolio.com.br/portfolio` and `/portfolio/print`).
2. **Embedded Custom Webfonts in `pdf-lib`:** `pdf-lib` uses standard PDF Helvetica/Courier fonts for instant client-side generation without shipping multi-MB font payloads. Future enhancement: bundle subsetted `Geist` + `Geist Mono` `.ttf` files via `@pdf-lib/fontkit` for 100% typographic parity between `Download PDF` and `/portfolio/print`.
3. **High-Resolution Source PNG Compression in CLI PDFs:** Archival PNG plates (up to `6000×3169px`) produce large full-edition CLI PDFs (`~110–120 MB`). Future enhancement: add optional `sharp`-based lossless/high-quality JPEG re-encoding for the `digital` and `standard` CLI quality profiles.
4. **Interactive PDF Bookmarks / Outline Tree:** `pdf-lib` metadata and visual TOC page references are fully wired; adding low-level PDF `/Outlines` (sidebar chapter bookmarks) and internal `/GoTo` link annotations on TOC rows is a straightforward V1.1 upgrade.
5. **Non-Chronological Reading Modes:** `chapter-builder.js` already supports `groupingMode: 'projectType' | 'category'` at the engine level; exposing a grouping switcher in the Editorial Toolbar can be enabled in V1.1 without engine changes.
