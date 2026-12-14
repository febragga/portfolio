# PORTFOLIO — V1.0 Acceptance & Validation Report

**Date:** December 14, 2026  
**Branch:** `feat/portfolio-publishing-system`  
**Release Classification:** **V1.0 Release Candidate (Approved with 1 Pending External Deploy Verification)**  
*(All local production build, runtime, visual, asset, pagination, scale, and binary PDF criteria passed; `PUB-14` is marked `PARTIAL` strictly because remote production deployment on `fernandobragaportfolio.com.br` awaits user merge authorization.)*

---

## 1. Automated Verification Summary

| Verification Suite | Command | Result | Evidence |
| :--- | :--- | :---: | :--- |
| **Asset Disk & Health Audit** | `npm run audit:assets` | **PASS** | 13/13 public projects, 81/81 valid exact-case assets, **0 broken refs**, **0 Linux case mismatches**, 11 Unicode/spaced assets protected. |
| **Unit, Integration, Asset, Pagination, PDF & Scale Tests** | `npm test` | **PASS** | **26/26 tests passed** across 7 suites (`0` failed, `0` skipped) in `7.8s`. |
| **ESLint (Zero Warnings)** | `npm run lint` | **PASS** | `eslint app next.config.js eslint.config.mjs --max-warnings=0` exited `0`. |
| **Production Build & Type Check** | `npm run build` | **PASS** | Next.js 16.3.2 webpack compiled cleanly, TypeScript check passed, **72/72 static routes** generated. |
| **Reference PDF Generation** | `npm run generate:pdfs` | **PASS** | 5 real binary PDFs generated & parsed via `pdf-lib` with exact mm geometry across PT/EN/FR, Light/Dark/Original, A4/A3/Square/16:9. |
| **Live Production Browser QA** | `next start -p 3100` | **PASS** | All desktop (`1440×900`), tablet (`768×1024`), mobile (`390×844`), PT/EN/FR, Light/Dark, Magazine/Single/Reading, Export Preview, `/portfolio/print`, and regression checks passed with **0 console errors** and **0 broken images**. |

---

## 2. Reference PDFs Generated & Inspected

Generated via `main-site/scripts/generate-reference-pdfs.mjs` into `docs/portfolio-reference-pdfs/` and verified both programmatically (`pdf-lib`) and visually:

| Edition | Filename | Pages | Physical Size (mm) | Size | PPI Warnings | Metadata Title |
| :--- | :--- | ---: | :---: | ---: | ---: | :--- |
| A4 Landscape · Full Portfolio (PT, White) | `Fernando_Braga_Portfolio_2026_PT.pdf` | 66 | `297.0 × 210.0` | 120.1 MB | 13 | `Fernando Braga — PORTFOLIO (2024 — 2026)` |
| A4 Portrait · Internship (EN, White) | `Fernando_Braga_Internship_Portfolio_2026_EN.pdf` | 28 | `210.0 × 297.0` | 31.5 MB | 0 | `Fernando Braga — PORTFOLIO (2025 — 2026)` |
| A3 Landscape · Technical (FR, Dark) | `Fernando_Braga_Technical_Portfolio_2026_FR.pdf` | 60 | `420.0 × 297.0` | 110.8 MB | 40 | `Fernando Braga — PORTFOLIO (2024 — 2026)` |
| Square 250×250 · Selected Works (PT, Original) | `Fernando_Braga_Selected_Works_2026_PT.pdf` | 19 | `250.0 × 250.0` | 15.0 MB | 3 | `Fernando Braga — PORTFOLIO (2025 — 2026)` |
| Digital 16:9 · Compact Showcase (EN, Dark) | `Fernando_Braga_Selected_Works_2026_EN.pdf` | 20 | `338.7 × 190.5` | 16.1 MB | 5 | `Fernando Braga — PORTFOLIO (2025 — 2026)` |

---

## 3. Scale Performance Benchmarks (Fixture-Driven, Zero Repo Mutation)

Measured by `main-site/tests/portfolio-publishing.test.mjs` (full compose + spread build + publication pagination):

| Archive Scale | Total Time (Compose + Spreads + Paginate) | Result |
| :--- | ---: | :---: |
| **10 projects** | `4.6 ms` | PASS |
| **25 projects** | `2.7 ms` | PASS |
| **50 projects** | `6.2 ms` | PASS |
| **100 projects** | `11.2 ms` | PASS |

---

## 4. Complete V1.0 Acceptance Criteria Matrix

### Data & Assets
| ID | Criterion | Status | Evidence |
| :--- | :--- | :---: | :--- |
| **DATA-01** | Single Source of Truth preserved | **PASS** | `buildPortfolioDocument` reads directly from `main-site/lib/projects.js` + `projects-i18n.js`; zero duplicate copy/assets. |
| **DATA-02** | New projects incorporated automatically | **PASS** | Verified via fixture tests adding projects to existing & new years without editorial config. |
| **DATA-03** | Chapters derived dynamically from years | **PASS** | Automatic chapters (`2026`, `2025`, `2024`, explicit `archive` for undated); zero hardcoded years/counts. |
| **DATA-04** | Unpublished / draft / private projects excluded | **PASS** | Verified in unit tests (`published: false`, `draft: true`, `private: true`, `status: 'rascunho'`). |
| **ASSET-01** | Edifício Solaris images verified | **PASS** | `05_EdConstrução/unnamed.jpg` NFC-encoded + optimizer bypassed; live browser verified `1206×494px`, `0` broken images in Magazine, Reading, Print, and `/projetos/ed-solaris`. |
| **ASSET-02** | All known references audited | **PASS** | `npm run audit:assets`: 81/81 valid exact-case assets, 0 broken refs, 0 case mismatches (`06_Casa_do_Lago` fixed). |
| **ASSET-03** | Editorial fallbacks functional | **PASS** | 5-level hero fallback unit-tested + runtime self-healing plate retry + typographic fallback card. |
| **ASSET-04** | Zero broken-image placeholders compromising layout | **PASS** | Verified across all 66 spreads, 59 Reading Mode images, 64 thumbnails, and 13 `/print` images (`naturalWidth > 0`, `0` broken). |

### Editorial
| ID | Criterion | Status | Evidence |
| :--- | :--- | :---: | :--- |
| **EDT-01** | Magazine Mode effectively paginated | **PASS** | 66 discrete spreads (`01/66`–`66/66`) with folios `001–002` through `131–132`, scrubbable progress, and thumbnails. |
| **EDT-02** | Spreads with two related pages | **PASS** | 12-col (`6+6`) spread folio with spine centerline, running headers/footers, and paired left/right editorial blocks. |
| **EDT-03** | Varied layout library | **PASS** | Full 14 spread families (`S01–S14`) and 10 block layouts (`A–J`) with variants. |
| **EDT-04** | Deterministic composition | **PASS** | Unit test verifies 100% identical JSON structure across repeated builds via `stableHash`. |
| **EDT-05** | Optional manual curation | **PASS** | `editorial-overrides.js` supports `enabled`, `featured`, `order`, `presentationLength`, `layoutPreset`, `heroAssetId`, `assetOrder`, `excludedAssetIds`, `manualSpreads`. |
| **EDT-06** | Consistent editorial rhythm | **PASS** | Anti-repetition rhythm tracking alternates variants and prevents monotonous runs; verified across 12-image fixtures and 13 live projects. |
| **EDT-07** | Technical drawing legibility | **PASS** | Uncropped `object-fit: contain` on neutral `--media-mat` (never inverted in dark mode) + 400% zoom/pan Lightbox. |
| **EDT-08** | Automatic Table of Contents | **PASS** | Live TOC with auto-derived chapters, project codes, and synchronized folio/page numbers. |
| **EDT-09** | Visual identity preserved | **PASS** | Swiss `Geist` + `Geist Mono`, `1px` rules, `#0C0D0E` / `#F6F5F1` palettes, ice-blue accent, zero SaaS/AI clutter. |

### Experience
| ID | Criterion | Status | Evidence |
| :--- | :--- | :---: | :--- |
| **UX-01** | Magazine Mode default on desktop | **PASS** | Live browser (`1440×900`): `Revista` active by default on `/portfolio`. |
| **UX-02** | Reading Mode functional | **PASS** | Continuous vertical scroll verified with 59 images loaded, chapter dividers, and deep links. |
| **UX-03** | Single Page Mode on appropriate viewports | **PASS** | Live browser (`768×1024`): automatically activates Single Page Mode (`Página`, `S01 · PÁG. 001`) with zero horizontal overflow. |
| **UX-04** | Keyboard navigation | **PASS** | `ArrowRight`/`ArrowLeft` advance spreads cleanly; shortcuts ignored inside form inputs/dialogs. |
| **UX-05** | Navigation by chapter | **PASS** | TOC drawer, footer chapter jumps, and `/portfolio#2026` / `#2025` / `#2024` / `#archive` deep links verified. |
| **UX-06** | Navigation by project | **PASS** | Bare slug (`#ed-solaris`), full anchor (`#2025-ed-solaris`), TOC clicks, and thumbnail cards verified. |
| **UX-07** | Position preservation across modes | **PASS** | Live browser: Magazine (`34/66`, Edifício Solaris) → Reading (`#2025-ed-solaris`) → Magazine (`34/66`, Edifício Solaris). |
| **UX-08** | Responsiveness | **PASS** | Verified at `1440×900`, `768×1024`, and `390×844` with `0px` horizontal overflow and verified non-overlapping Flexbox toolbar (`8.0px` and `6.4px` measured gaps). |
| **UX-09** | Internationalization | **PASS** | PT, EN, and FR verified live (`/pt`, `/en`, `/fr`) including toolbar, cover, TOC, Export Studio, and default Export edition language sync. |
| **UX-10** | Themes preserved | **PASS** | Live Light/Dark toggle verified with high contrast and preserved drawing mats. |

### Publication
| ID | Criterion | Status | Evidence |
| :--- | :--- | :---: | :--- |
| **PUB-01** | Print functional | **PASS** | Dedicated `/portfolio/print` route with dynamic `@page` mm rules, eager loading, and `data-publication-ready="true"`. |
| **PUB-02** | Effective Download PDF | **PASS** | Real binary `.pdf` generation via `pdf-lib` verified in browser studio and Node CLI (5 reference PDFs). |
| **PUB-03** | Project selection | **PASS** | All / Selected projects / Annual chapters filter verified in UI and unit tests. |
| **PUB-04** | Format selection | **PASS** | All 6 physical formats (`A4 Portrait/Landscape`, `A3 Portrait/Landscape`, `Square 250`, `Digital 16:9`) verified. |
| **PUB-05** | Language selection | **PASS** | Independent PT/EN/FR edition selection verified in UI and generated reference PDFs. |
| **PUB-06** | Theme selection | **PASS** | `White Editorial`, `Dark Editorial`, `Original Theme` verified in Preview, `/print`, and reference PDFs. |
| **PUB-07** | Accurate pagination | **PASS** | Multi-pass physical-mm paginator produces consecutive numbered `PublicationPage` sheets. |
| **PUB-08** | TOC matches exported edition | **PASS** | Live `/print` (`selected-works`: `matriz`, `ed-solaris`) recalculated TOC (`2026→003`, `Matriz→004`, `2025→011`, `Solaris→012`); unit-tested. |
| **PUB-09** | Images loaded before generation | **PASS** | `/portfolio/print` awaits `document.fonts.ready` + `img.decode()` before flipping `data-publication-ready="true"`; `pdf-lib` fetches & embeds every asset before saving bytes. |
| **PUB-10** | Zero clipped/overlapping content | **PASS** | Overflow paginator splits long prose/drawings; live browser bounding-box checks verified `13.22px` footer gap on Solaris and `15.89px` QR gap on Colophon. |
| **PUB-11** | Exact physical dimensions | **PASS** | Parsed PDF page boxes match `297×210`, `210×297`, `420×297`, `250×250`, `338.7×190.5 mm` exactly. |
| **PUB-12** | Preview coherent with final document | **PASS** | Export Preview renders the exact `PublicationPageView` fed by the same `PublicationDocument`, bounded strictly inside `.pf-export__preview-stage`. |
| **PUB-13** | Visual validation of generated PDFs | **PASS** | Reference PDFs inspected visually & framing refined so landscape photographs fill plate frames cleanly without excessive vertical padding. |
| **PUB-14** | Production environment operation | **PARTIAL** | Verified on local Next.js production build (`next build` + `next start`, 100% static/client compatible with zero server binary dependencies). Remote Vercel deploy on `fernandobragaportfolio.com.br` awaits user merge authorization. |

### Quality
| ID | Criterion | Status | Evidence |
| :--- | :--- | :---: | :--- |
| **QA-01** | Unit tests | **PASS** | Engine, adapter, fallback, PPI, and query serializer tests passing. |
| **QA-02** | Integration tests | **PASS** | End-to-end document + spread + publication pagination integration passing. |
| **QA-03** | Navigation tests | **PASS** | Live browser QA verified keyboard, buttons, TOC, thumbnails, mode switching, and deep links. |
| **QA-04** | Asset tests | **PASS** | `npm run audit:assets` + unit suite verified 81/81 assets with 0 failures. |
| **QA-05** | Pagination tests | **PASS** | Multi-pass TOC recalculation, subset filtering, and physical mm boxes unit-tested. |
| **QA-06** | Regression tests | **PASS** | Live browser verified `/`, `/projetos`, `/projetos/ed-solaris`, `/sobre`, `/built-ins` (HTTP 200, 0 console errors, 0 broken images). |
| **QA-07** | Type checking | **PASS** | Next.js build TypeScript pass completed cleanly. |
| **QA-08** | Lint | **PASS** | `eslint --max-warnings=0` passed with 0 errors and 0 warnings. |
| **QA-09** | Build | **PASS** | `npm run build` compiled & generated 72/72 routes cleanly. |
| **QA-10** | Zero regressions in other sections | **PASS** | All existing routes, header, footer, command palette, and built-ins intact. |
