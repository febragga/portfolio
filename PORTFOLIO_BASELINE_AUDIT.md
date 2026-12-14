# PORTFOLIO — Baseline Audit Report (Pre-2.0)

**Date:** December 14, 2026  
**Audited Route:** `/portfolio` (`/[locale]/portfolio`)  
**Audited Baseline:** V0.2 (`feat/05-portfolio-editorial`)  
**Scope:** Complete technical & editorial audit prior to V0.2.1 → V0.3 → V0.6 → V1.0 development cycle.

---

## 1. Executive Summary

The V0.2 baseline established a solid **Single Source of Truth** data pipeline (`main-site/lib/projects.js` → `lib/portfolio/`) and a Swiss-inspired architectural visual language (`Geist` + `Geist Mono`, 1px structural rules, ice-blue accent, light/dark token fidelity, PT/EN/FR localization).

However, a rigorous end-to-end audit reveals **critical technical and conceptual gaps** that prevent the baseline from operating as a true digital architectural publishing system:

1. **Asset Reliability & Broken Images in Production (Critical — V0.2.1):**
   - 11 project asset references contain non-ASCII Unicode characters (`05_EdConstrução/unnamed.jpg`, `01_Estúdio_A/*.png`, `04_Projeto2/implantação.1.png`, `04_Projeto2/Santa_Cecília.png`, `08_lele/lelé-A2-v6.pdf`), and 6 contain spaces/parentheses (`10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-*.png`, `05_EdConstrução/Cobertura-A4 (5).pdf`, `06_casa_do_lago/rascunhos de projeto.pdf`).
   - `PortfolioMediaPlate` routed every image directly through Next.js `<Image>` (`/_next/image`) without URL segment encoding or optimizer bypass for Unicode filenames — the exact failure mode documented in `eslint.config.mjs` (lines 8–9) that causes **Edifício Solaris** (`05_EdConstrução/unnamed.jpg`) and other Unicode-pathed assets to fail in deployment environments.
   - When an image fails to load, `PortfolioMediaPlate` rendered a full-aspect empty box displaying `"Imagem indisponível"`, breaking editorial pacing with large empty voids.
   - One Linux case-sensitivity bug exists in `lib/projects.js`: `casa-do-lago` `pdf-01` references `06_Casa_do_Lago` instead of `06_casa_do_lago`.
   - One path relies on a rewrite (`escola` `pdf-01`: `/img/arquitetura/07_Escola/conjunto1.pdf` → `base_reading/conjunto1.pdf`).
   - 14 image references (`objetos-3d` and `escola-lele` gallery items + thumbnails) lack declared `width`/`height` metadata in `lib/projects.js`.

2. **Vertical Scroll Bias & Secondary Spread Experience (Major — V0.3):**
   - `Reading Mode` (vertical scroll) was the default on desktop, relegating `Spread Mode` to a secondary toggle.
   - `Spread Mode` rendered vertical block stacks inside a scrollable box rather than true two-page architectural spreads (`left page | right page`, 6+6 column grid, vertical individual pages forming horizontal spreads).
   - No `Single Page Mode` exists for portrait tablets or narrow desktop windows.
   - No thumbnail/page-overview strip, swipe gesture navigation, or local preference/position persistence exists.

3. **Editorial Composition Engine Depth (Moderate — V0.3 / V0.5):**
   - Baseline has 10 layouts (`A–J`) rather than the full 14 spread families (`S01–S14`).
   - No `presentationLength` curation (`compact` / `standard` / `extended`) exists.
   - No developer-only **Editorial Preview / Diagnostics** mode exists to inspect rules, layout choices, resolution warnings, or overflow.

4. **Print & PDF Publishing Engine Failures (Critical — V0.6):**
   - `handlePrint()` invoked `window.print()` directly on the interactive DOM without waiting for lazy-loaded images (`loading="lazy"`) or off-screen `content-visibility: auto` chapters to load and decode.
   - No dedicated publication route (`/portfolio/print`), no `PublicationPage` physical millimeter pagination model, no multi-pass TOC page-number resolution, no overflow protection, no `Export Portfolio` configuration studio, no publication preview, and no real **Download PDF** binary generator.

---

## 2. Capability Classification Matrix

| Version / Area | Capability | Baseline Status | Audit Findings & Action Required |
| :--- | :--- | :--- | :--- |
| **V0.1 / Data** | Single Source of Truth (`lib/projects.js`) | **Implementada e validada** | Engine reads directly from `projects` without duplicating copy or assets. Preserve. |
| **V0.1 / Data** | Automatic chronological chapter grouping | **Implementada e validada** | Groups `2026`, `2025`, `2024`, and explicit `archive` (`year: null`). Preserve & extend. |
| **V0.1 / Data** | Draft/private/unpublished filtering | **Implementada e validada** | Filters `published: false`, `draft: true`, `private: true`, and draft statuses. Preserve. |
| **V0.2.1 / Assets** | Unified Asset Resolver (Projects + Editorial + PDF) | **Não implementada** | Each consumer currently formats/uses raw paths independently. Build shared resolver. |
| **V0.2.1 / Assets** | Unicode / space / case-sensitivity resilience | **Implementada com problemas** | Fails on `05_EdConstrução/unnamed.jpg` (Edifício Solaris) under `/_next/image`; case mismatch in `06_Casa_do_Lago`. Fix systematically. |
| **V0.2.1 / Assets** | 5-level intelligent editorial fallback | **Implementada com problemas** | Currently renders a large empty `"Imagem indisponível"` rectangle instead of asset fallback or typographic spread. Refactor. |
| **V0.2.1 / Assets** | Reproducible Asset Health Audit script & report | **Não implementada** | Needs CLI audit script (`npm run audit:assets`) + `PORTFOLIO_ASSET_HEALTH_REPORT.md`. |
| **V0.3 / UX** | Magazine Mode as desktop default (true 2-page spreads) | **Necessita refatoração** | Currently secondary (`SpreadMode` inside vertical scroll box); Reading Mode is default. Rebuild as true paginated 2-page architectural spreads. |
| **V0.3 / UX** | Single Page Mode (portrait tablets / narrow desktop) | **Não implementada** | Currently falls back abruptly from Spread to Reading below 960px. Implement dedicated Single Page Mode. |
| **V0.3 / UX** | Reading Mode 2.0 (vertical editorial continuity) | **Implementada parcialmente** | Functional but needs cleaner chapter/project cadence, asset resolver, and position sync with Magazine/Single modes. |
| **V0.3 / UX** | Thumbnail page overview, scrubbable progress, swipe gestures | **Não implementada** | Progress bar is non-interactive; no thumbnail strip or touch swipe on spreads. Implement. |
| **V0.3 / UX** | Deep links (`/portfolio#2026`, `/portfolio#ed-solaris`, `?view=magazine`) | **Implementada parcialmente** | Supports `#2026-slug` and `#2026`; add bare slug (`#ed-solaris`) and `?view=` query support + localStorage persistence. |
| **V0.3 / Engine** | Editorial Composition Engine 2.0 (`S01–S14` spread library) | **Necessita refatoração** | Currently has 10 vertical layouts (`A–J`). Evolve to full `S01–S14` spread-aware deterministic engine with anti-repetition rhythm rules. |
| **V0.4–V0.5** | Editorial Overrides + `presentationLength` (`compact`/`standard`/`extended`) | **Implementada parcialmente** | Basic overrides exist; add `presentationLength`, `heroAssetId`, `assetOrder`, `excludedAssetIds`, `preferredLayouts`, `manualSpreads`, `cropBehavior`. |
| **V0.5** | Editorial Diagnostics / Preview (dev-only) | **Não implementada** | Add hidden dev diagnostic mode (`?debug=editorial` in dev) exposing templates, rules, assets, PPI warnings, and overflow checks. |
| **V0.6 / Print** | Dedicated Publication Renderer & `/portfolio/print` route | **Não implementada** | Currently runs `window.print()` on interactive DOM with broken lazy images. Build full physical-mm Publication Engine. |
| **V0.6 / Print** | Real multi-pass pagination & TOC page-number resolution | **Não implementada** | TOC has no real physical page numbers and does not recalculate on filtered editions. Implement multi-pass solver. |
| **V0.6 / Print** | Overflow detection & automatic page splitting | **Não implementada** | Long texts/translations/many drawings can clip on fixed pages. Implement overflow-aware paginator. |
| **V0.6 / Export** | Export Portfolio Studio UI + 6 purpose presets + Live Preview | **Não implementada** | No modal/studio for selecting projects, chapters, format, language, theme, quality, optional elements, QR code, or live preview. Implement. |
| **V0.6 / PDF** | Real Download PDF engine + Print mechanism separation | **Não implementada** | Only browser `window.print()` existed. Implement genuine `.pdf` binary export (with metadata, selectable text, real images) + dedicated Print route. |
| **V0.7–V0.9** | i18n (PT/EN/FR) & Light/Dark Themes | **Implementada e validada** | Full PT/EN/FR dictionaries & `light-dark()` tokens work; must expand for Magazine 2.0, Export Studio, and Publication themes. |
| **V0.7–V0.9** | Scale tests (10/25/50/100 projects) & real PDF validation | **Não implementada** | Only 13 unit tests existed. Expand test suite + generate and visually inspect real reference PDFs. |
| **Site Integration** | Header, Footer, Command Palette, Sitemap, OG/Twitter | **Implementada e validada** | Integrated across `05 Portfólio` with zero regressions on `/projetos` or `/built-ins`. Preserve. |

---

## 3. Modules to Preserve vs. Refactor vs. Create

- **Preserve & Extend:** `lib/i18n/*`, `app/components/site-header.jsx`, `site-footer.jsx`, `command-palette.jsx`, `sitemap.js`, `portfolio-lightbox.jsx`, `editorial-video-player.jsx`, `lib/portfolio/engine/chapter-builder.js`, `opengraph-image.js`, `twitter-image.js`.
- **Refactor:** `project-adapter.js`, `editorial-resolver.js`, `layout-selector.js`, `composition-engine.js`, `spread-builder.js`, `portfolio-media-plate.jsx`, `spread-mode.jsx` (→ `magazine-mode.jsx`), `reading-mode.jsx`, `editorial-toolbar.jsx`, `portfolio-experience.jsx`, `styles/portfolio.css`.
- **Create New:**
  - `main-site/lib/portfolio/assets/asset-resolver.js` (Unified Asset Resolver + verified dimension registry + 5-level fallback)
  - `main-site/scripts/audit-portfolio-assets.mjs` (Reproducible Asset Health Audit)
  - `main-site/lib/portfolio/publication/` (Publication Engine: formats, presets, pagination solver, overflow handler, PPI checker, QR generator, real PDF binary generator)
  - `main-site/app/components/portfolio/magazine/` (True 2-page spread renderer `S01–S14`, Single Page Mode, Thumbnail Overview, Editorial Diagnostics)
  - `main-site/app/components/portfolio/export/` (`Export Portfolio` Studio modal + Live Publication Preview + Print/PDF readiness bar)
  - `main-site/app/[locale]/portfolio/print/page.js` (Dedicated Publication Print Route)
