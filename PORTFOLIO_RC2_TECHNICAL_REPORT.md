# PORTFOLIO — V1.0-RC2 Technical Report

**Date:** December 14, 2026  
**Target:** V1.0-RC2 — Editorial Fidelity & Production Hardening  
**Branch:** `feat/portfolio-publishing-system`  
**Repository:** `c:\Site\main-site`

---

## 1. Architectural Evolution (RC1 → RC2)

V1.0-RC2 preserves the clean V1.0 modular architecture (`Projects Archive → Unified Asset Resolver → Composition Engine 2.0 → PortfolioDocument → Magazine / Reading / Publication Renderers`) while hardening the publishing pipeline with a shared physical geometry & typography layer:

```text
main-site/lib/projects.js (Single Source of Truth)
        │
        ▼
Unified Asset Resolver + Editorial Composition Engine 2.0 (S01–S14)
        │
        ▼
PortfolioDocument (Chronological Chapters + Overrides + Diagnostics)
        │
        ├── Magazine Mode / Single Page Mode (66 spreads, 12-col Swiss grid)
        ├── Reading Mode 2.0 (vertical reflow, content-visibility settle guard)
        └── Publication Pipeline (V1.0-RC2)
                │
                ├── typography.js       (Geist & Geist Mono TTF subsets + UPM=1000 metrics)
                ├── paginator.js        (Metric-based wrapping, widow/orphan guards, multi-pass TOC)
                ├── layout-engine.js    (Resolved physical geometry: mm/pt bounds, imageFrames, textFrames)
                ├── asset-optimizer.js  (Nature-based PPI planning, Browser Canvas adapter, file-size estimator)
                ├── node-image-adapter.js (Node CLI `sharp` parity adapter — never bundled in client)
                │
                ├── HTML Preview & /[locale]/portfolio/print  (CSS @page + ready-gate + retry)
                └── pdf-generator.js    (pdf-lib + @pdf-lib/fontkit, Outlines, /GoTo, /URI, AbortSignal)
```

---

## 2. Files Added & Modified in V1.0-RC2

### Core Publication & Typography Modules
- **`main-site/lib/portfolio/publication/typography.js`** *(new)*: Bundles official Vercel `Geist` (`300/400/500`) and `Geist Mono` (`400/500`) metadata (`PUBLICATION_FONT_FILES`), unified `PUBLICATION_TYPE_SCALE`, NFC Unicode normalizer (`normalizeEditorialText`), exact Geist UPM=1000 advance-width measurements (`measureTextWidthPt`), word-wrapper, widow/orphan-protected paragraph pagination splitter (`splitParagraphsWithGuards`), and browser font-loader (`embedPublicationFonts`).
- **`main-site/lib/portfolio/publication/layout-engine.js`** *(new)*: Deterministic physical layout resolver (`resolvePageLayout`) producing canonical `mm` & `pt` geometry (`margins`, `contentBox`, `imageFrames`, `textFrames`, `folioBar`) consumed across HTML Preview, `/portfolio/print`, and Binary PDF.
- **`main-site/lib/portfolio/publication/asset-optimizer.js`** *(new)*: Asset nature classifier (`classifyAssetOptimizationKind`), physical placement collector (`collectAssetPlacementMap`), zero-upscale PPI planner (`planAssetOptimization`), pre-export file-size estimator (`estimatePublicationFileSize`), and memory-safe Browser Canvas adapter (`defaultBrowserAssetLoader`) with alpha detection, `ImageBitmap.close()`, and canvas zeroing.
- **`main-site/lib/portfolio/publication/node-image-adapter.js`** *(new)*: Node.js CLI parity adapter using `sharp` (`mozjpeg` / lossless PNG level 9 / real alpha detection) and disk font loader (`createNodeFontLoader`). Strictly isolated from client bundles.
- **`main-site/lib/portfolio/publication/paginator.js`** *(updated)*: Replaced character-budget splits with real Geist metric wrapping, widow/orphan protection, multi-page spec splitting, unified `resolvedLayout` attachment on every page, `sizeEstimate` metadata, and multi-pass TOC convergence telemetry (`tocStabilized`, `paginationPasses`).
- **`main-site/lib/portfolio/publication/pdf-generator.js`** *(updated)*: Replaced Helvetica/Courier with `@pdf-lib/fontkit` Geist subsets, integrated `resolvedLayout` + intelligent asset optimizer + deduplication cache, added nested PDF Outline tree (`Outlines` bookmarks), internal TOC `/GoTo` link annotations, per-project `/projetos/[slug]` external `/URI` links, `mailto:` contact link, and `AbortSignal` cancellation.
- **`main-site/lib/portfolio/publication/presets.js`** *(updated)*: Added `archive` (`Archive / Original`) quality profile, `targetSizeMb` editorial guidance per preset, and `a3-portrait` validation support.

### Routing, UX, Print Readiness & Asset Metadata
- **`main-site/proxy.js`** *(updated)*: Excluded `/fonts` and `.ttf`/`.otf` extensions from i18n middleware rewriting so browser PDF generation loads `/fonts/Geist-*.ttf` with HTTP `200` (fixing a critical silent fallback bug caught by RC2 Playwright E2E).
- **`main-site/app/components/portfolio/hooks/use-portfolio-navigation.js`** *(updated)*: Added `anchorLockUntilRef` + two-pass post-layout scroll alignment (`scrollToAnchor`) to eliminate `content-visibility: auto` drift when switching `Magazine → Reading → Magazine`.
- **`main-site/app/components/portfolio/export/export-studio-dialog.jsx`** *(updated)*: Added pre-export `Estimated size`, target-budget warnings + optimization suggestions, actual post-export size readout, active `Cancel` button backed by `AbortController`, and popup-blocker fallback notice when opening `/portfolio/print`.
- **`main-site/app/[locale]/portfolio/print/print-client.jsx`** *(updated)*: Hardened readiness gate (`fonts` + `images` + `QR` + 12 s timeout ceiling so a broken image never deadlocks `data-publication-ready="true"`), added retry/cancel controls, and surfaced `data-publication-failed-images` telemetry.
- **`main-site/app/components/portfolio/portfolio-media-plate.jsx`** *(updated)*: Preserved clean typographic fallback (`.pf-plate--typographic-fallback`) without retry loops or technical error text on runtime asset 404.
- **`main-site/lib/projects.js` & `main-site/scripts/audit-portfolio-assets.mjs`** *(updated)*: Resolved the final 2 `missingDeclaredDimensions` thumbnail entries (`casa-do-lago`, `desenhos`) to reach `0` missing dimensions across all 81 asset references.
- **`main-site/public/fonts/`** *(new)*: Static Geist & Geist Mono TTF fonts + `GEIST_OFL_LICENSE.txt` (SIL OFL 1.1).

### Automated QA, Audit & Inspection Tooling
- **`main-site/scripts/verify-network-assets.mjs`** *(new)*: Live HTTP network validator (`npm run audit:network`) verifying HTTP `200`, `Content-Type`, non-HTML payload, NFC normalization, and zero double-encoding across all 75 unique live asset URLs.
- **`main-site/scripts/generate-reference-pdfs.mjs`** *(updated)*: Generates all 7 RC2 reference PDFs (including `A3 Portrait`) + structured `rc2-pdf-manifest.json`.
- **`main-site/scripts/run-rc2-e2e-qa.mjs`** *(new)*: Automated Playwright E2E runner (`npm run qa:e2e`) covering 6 viewports, interactive flows, real Browser PDF download, `/portfolio/print` Browser Print PDF, 3-way page parity, 5 website regression routes, corrupted `localStorage`, and runtime 404 fault-injection fallback.
- **`main-site/scripts/inspect-rc2-pdfs.mjs`** *(new)*: Programmatic & visual PDF QA runner (`npm run qa:pdfs`) using `pdfjs-dist` + `pdf-lib` + `sharp` to inspect embedded fonts, extract Unicode text, detect blank pages, rasterize full binary PDF contact sheets, and stitch 3-way fidelity comparison plates.
- **`main-site/tests/portfolio-rc2.test.mjs`** *(new)*: 13 new RC2 unit/integration tests bringing total suite to **39/39 passing**.

---

## 3. Dependencies Audit

| Package | Scope | Justification |
| :--- | :---: | :--- |
| `@pdf-lib/fontkit` | `dependencies` | Required by `pdf-lib` to embed subsetted `Geist` & `Geist Mono` TrueType fonts with full PT/EN/FR Unicode support |
| `playwright-core` | `devDependencies` | Automated Chromium E2E, print PDF, and browser download validation; **never bundled in production** |
| `pdfjs-dist` | `devDependencies` | Programmatic Unicode text extraction and visual rasterization of real binary PDFs for contact sheets; **never bundled in production** |

No redundant UI libraries were added; all existing primitives (`@base-ui/react`, `vaul`, `cmdk`, `sonner`, `framer-motion`) remain strictly respected.

---

## 4. Future Roadmap Preparation (Prepared, Not Overbuilt)

Per Section 15 of the V1.0-RC2 specification, the architecture is cleanly ready for V1.1 and V1.2 without introducing premature UI complexity, CMS, or backend services:

- **V1.1 — Advanced Editorial Navigation:**
  - `buildPortfolioDocument({ groupBy, presentationLength })` already supports non-chronological grouping modes (`'year' | 'projectType' | 'category'`, verified in `tests/portfolio-engine.test.mjs`) and edition scopes (`'compact' | 'standard' | 'extended'`, mapped directly to Essential / Standard / Complete public reading editions).
- **V1.2 — Visual Curation Studio:**
  - `main-site/lib/portfolio/config/editorial-overrides.js` already stores serializable declarative overrides (`enabled`, `featured`, `order`, `preset`, `presentationLength`, `heroAssetId`, `assetOrder`, `excludedAssetIds`, `preferredLayouts`, `manualSpreads`) referencing canonical asset IDs with zero data duplication—ready for a future local dev visual editor that exports JSON/JS overrides directly.
