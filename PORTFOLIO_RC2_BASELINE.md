# PORTFOLIO — V1.0-RC2 Baseline Revalidation Report

**Date:** December 14, 2026  
**Baseline Commit:** `dd267d6bcf59899eb9e1c1e71a5f8f395c0e5db2`  
**Branch:** `feat/portfolio-publishing-system`  
**Working Tree State:** Clean (`nothing to commit, working tree clean`)

---

## 1. Executed Revalidation Commands & Observed Metrics

| Verification | Command | Exit Code | Exact Result |
| :--- | :--- | :---: | :--- |
| Asset Disk Audit | `npm run audit:assets` | `0` | 13 public projects · 81 asset refs (64 images) · 81/81 valid exact-case · 0 broken · 0 case mismatches · 2 missing declared dimensions (`thumbnail` entries) · 11 optimizer-bypassed · 2 below 180 PPI @ 180 mm |
| Automated Tests | `npm test` | `0` | **26/26 passed** (7 suites, 0 failed, 0 skipped) in `7.11 s` |
| App ESLint | `npm run lint` | `0` | `eslint app next.config.js eslint.config.mjs --max-warnings=0` — 0 errors, 0 warnings |
| Extended JS/JSDoc ESLint | `npx eslint lib scripts tests --max-warnings=0` | `0` | 0 errors, 0 warnings across pure engine, scripts, and tests |
| Production Build | `npm run build` | `0` | Next.js 16.3.2 webpack compiled (`3.2 s`), TypeScript pass (`2 ms`), **72/72 static pages** generated |
| Reference PDFs (RC1 baseline) | `npm run generate:pdfs` | `0` | 5 valid PDFs written to `docs/portfolio-reference-pdfs/` |

### Document & Spread Counts (Live Projects Archive)
- **Public projects:** 13 (`matriz`, `biblioteca-aml`, `projeto-da-paisagem`, `escola-lele`, `ed-solaris`, `casa-do-lago`, `escola`, `projeto-2`, `estudio-a`, `shigeru-ban`, `terracota`, `desenhos`, `objetos-3d`)
- **Chronological chapters:** 4 (`2026`, `2025`, `2024`, `archive`)
- **Magazine spreads (RC1):** 66 spreads (`001–002` through `131–132`)

### RC1 Reference PDF Baseline Measurements
| Edition | Filename | Pages | Physical Size (mm) | Size (KB / MB) | PPI Warnings |
| :--- | :--- | ---: | :---: | ---: | ---: |
| Full Portfolio (PT, A4 Landscape, White) | `Fernando_Braga_Portfolio_2026_PT.pdf` | 66 | `297.0 × 210.0` | `122,978 KB` (`120.1 MB`) | 13 |
| Internship (EN, A4 Portrait, White) | `Fernando_Braga_Internship_Portfolio_2026_EN.pdf` | 28 | `210.0 × 297.0` | `32,262 KB` (`31.5 MB`) | 0 |
| Technical (FR, A3 Landscape, Dark) | `Fernando_Braga_Technical_Portfolio_2026_FR.pdf` | 60 | `420.0 × 297.0` | `113,427 KB` (`110.8 MB`) | 40 |
| Selected Works (PT, Square 250, Original) | `Fernando_Braga_Selected_Works_2026_PT.pdf` | 19 | `250.0 × 250.0` | `15,362 KB` (`15.0 MB`) | 3 |
| Compact Showcase (EN, Digital 16:9, Dark) | `Fernando_Braga_Selected_Works_2026_EN.pdf` | 20 | `338.7 × 190.5` | `16,453 KB` (`16.1 MB`) | 5 |

### Installed Dependencies (`main-site/package.json`)
- **Runtime:** `next@16.3.2`, `react@19.2.4`, `react-dom@19.2.4`, `@base-ui/react@^1.9.0`, `@number-flow/react@^0.6.2`, `cmdk@^1.1.1`, `framer-motion@^12.29.2`, `sonner@^2.0.8`, `vaul@^1.1.2`, `three@^0.182.0`, `@react-three/fiber@^9.5.0`, `@react-three/drei@^10.7.7`, `pdf-lib@^1.17.1`, `qrcode@^1.5.4` (plus `sharp` available in `node_modules`).
- **Dev:** `eslint@9.39.5`, `eslint-config-next@16.3.2`, `postcss@^8.5.26`, `tailwindcss@^3.4.19`, `@tailwindcss/postcss@^4.1.18`, `glslify`, `glslify-loader`, `raw-loader`.

---

## 2. Audit of Existing Documentation vs. Actual Codebase

Reading all 10 existing `PORTFOLIO_*.md` reports (note: `PORTFOLIO_MASTERPLAN.md` does not exist in repo; the initial masterplan lived in user prompt history) against the live implementation revealed the following verified divergences and RC1 limitations that RC2 must resolve:

1. **Documentation Path Minor Discrepancy:** `PORTFOLIO_V1_TECHNICAL_REPORT.md` referenced `print-route-client.jsx`, whereas the actual file on disk is `main-site/app/[locale]/portfolio/print/print-client.jsx`.
2. **FID-01 — No Unified Resolved Layout Geometry Contract:** `publication-renderer.jsx` (HTML Preview & `/portfolio/print`) and `pdf-generator.js` (`pdf-lib`) share `PublicationDocument` data, but independently calculate box proportions, font scales, margins, and image placement.
3. **FID-02 — PDF Typography Fallback (`Helvetica` / `Courier`):** `pdf-generator.js` currently embeds `StandardFonts.Helvetica` and `StandardFonts.Courier` with WinAnsi character stripping (`sanitizePdfText`), diverging from the site's `Geist` + `Geist Mono` identity and replacing symbols like `→`, `↗`, `×` or non-WinAnsi Unicode glyphs.
4. **PAG-01 — Character-Budget Overflow Instead of Metric-Based Pagination:** `paginator.js` uses `computePageTextBudget()` (rough character counts) rather than real typographic line-wrap width/height metrics, orphan/widow guards, spec-row height measurement, or caption height accounting.
5. **PDF-01 — Oversized CLI PDFs & Browser/CLI Parity Gap:** `generate-reference-pdfs.mjs` embeds raw full-resolution source PNGs (producing `120.1 MB` for A4 Full Portfolio and `31.5 MB` for Internship vs. target `<= 10 MB` for Internship and `20–30 MB` for Full Digital). Browser downscaling only ran for `digital` quality and never differentiated photographic vs. technical/transparent assets by exact placed frame dimensions. No `archive` quality profile or pre-generation file-size estimator exists in Export Studio.
6. **PDF-02 — Incomplete PDF Navigation:** External website URI links exist on cover/colophon, but **no PDF outline tree (bookmarks)**, **no internal TOC `/GoTo` page links**, **no per-project clickable links back to `/projetos/[slug]`**, and **no `mailto:` contact link** exist yet.
7. **ASSET-01 — Residual Metadata & Network Validation Gaps:**
   - `missingDeclaredDimensions: 2` originates from `casa-do-lago` and `desenhos` having distinct `project.thumbnail` paths whose dimensions are already declared on matching gallery entries but not looked up in `audit-portfolio-assets.mjs` / `asset-resolver.js`.
   - No automated network-level HTTP asset verification script (checking real HTTP 200, `Content-Type`, NFC encoding, zero double-encoding against live server) or fault-injection fallback test exists yet.
8. **UX-01 — Editorial Density & Magazine Spread Polish:** Currently 66 spreads for 13 projects (`~5.1` spreads/project average) because every project emits a standalone `project-closing` spread (`S12`) with minimal content (`13` sparse closing spreads!). Integrating discrete project closing transitions into the project's final content spread (when appropriate) and preventing unnecessary internal scroll inside spreads will dramatically improve magazine pacing and editorial density.
9. **PRINT-01 — Print Readiness Edge Cases:** `/portfolio/print` needs explicit timeout/retry/error resilience if an asset fails to decode, QR code readiness tracking before `data-publication-ready="true"`, and popup-blocker fallback messaging.
10. **QA-01 / QA-02 / QA-03:** No automated Playwright browser E2E suite, no Export cancellation/memory cleanup audit, no A3 Portrait reference edition, and no rendered PDF page images / contact sheets for visual comparison against HTML Preview and Browser Print PDF.
