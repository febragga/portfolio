# PORTFOLIO — Editorial Fidelity Report (V1.0-RC2)

**Date:** December 14, 2026  
**Cycle:** V1.0-RC2 (`FID-01` · `FID-02` · `PAG-01`)  
**Branch:** `feat/portfolio-publishing-system`  
**Reference Comparison Edition:** Selected Works (`matriz`, `biblioteca-aml`, `casa-do-lago`, `ed-solaris`) · Portuguese (`PT`) · `A4 Landscape (297 × 210 mm)` · `Standard (200 PPI)` · `White Editorial`

---

## 1. Objective & Architectural Shift

In V1.0-RC1, the HTML Preview (`/portfolio/print`) and the Binary PDF Generator (`pdf-lib`) consumed the same `PublicationDocument` data, but diverged in two structural ways:
1. **Typography mismatch:** Browser Preview/Print rendered `Geist` + `Geist Mono`, whereas `pdf-lib` embedded `StandardFonts.Helvetica` and `StandardFonts.Courier` with WinAnsi character stripping.
2. **Independent layout geometry:** Frame heights, margins, and line-wrap overflow splits were computed separately rather than from a unified physical layout contract.

RC2 resolves both through three shared modules under `main-site/lib/portfolio/publication/`:
- **`typography.js`**: Canonical `Geist` (`Light 300`, `Regular 400`, `Medium 500`) + `Geist Mono` (`Regular 400`, `Medium 500`) TrueType assets (`main-site/public/fonts/*.ttf`, SIL OFL 1.1), shared physical point scale (`PUBLICATION_TYPE_SCALE`), calibrated Geist UPM=1000 glyph advance table, word-wrapper, and widow/orphan-safe paragraph splitter.
- **`layout-engine.js`**: Resolves physical geometry (`resolvedLayout`: page dimensions in `mm`/`pt`, margins, column gutters, running header/footer bands, exact `imageFrames` with placed `mm` dimensions, and `textFrames`) once per `PublicationPage` and exposes it identically to HTML Preview, `/portfolio/print`, and Binary PDF.
- **`paginator.js`**: Metric-based pagination using real Geist line measurements, widow/orphan guards (`minOrphanLines: 2`, `minWidowLines: 2`), multi-page specification table splitting, and multi-pass Table of Contents convergence.

---

## 2. Three-Way Renderer Comparison (Observed Measurements)

All three renderers executed against the exact same configuration (`Selected Works`, `PT`, `A4 Landscape`, `Standard`, `White Editorial`):

| Metric | 01 · HTML Preview (`/pt/portfolio/print`) | 02 · Browser Print PDF (Chromium `page.pdf`) | 03 · Binary PDF (`pdf-lib` + `fontkit`) | Parity Status |
| :--- | :---: | :---: | :---: | :---: |
| **Total Pages** | `23` | `23` | `23` | **EXACT MATCH (23 = 23 = 23)** |
| **Physical Dimensions (mm)** | `297.0 × 210.0` (CSS `@page`) | `297.0 × 209.9` | `297.0 × 210.0` | **EXACT MATCH (`±0.1 mm`)** |
| **Embedded Fonts** | `Geist` & `Geist Mono` (WOFF2) | `Geist` & `Geist Mono` (subset) | `Geist-Light`, `Geist-Regular`, `Geist-Medium`, `GeistMono-Regular`, `GeistMono-Medium` (subset) | **MATCH** |
| **Project & Chapter Order** | Cover → TOC → `2026` (Matriz, Biblioteca AML, Casa do Lago) → `2025` (Edifício Solaris) → Colophon | Identical | Identical | **EXACT MATCH** |
| **TOC Page References** | `003, 004, 011, 015, 019, 020` | `003, 004, 011, 015, 019, 020` | `003, 004, 011, 015, 019, 020` | **EXACT MATCH** |
| **Images Loaded / Broken** | `24 / 0 broken` | `24 / 0 broken` | `21 unique embedded / 0 missing` | **100% VALID** |
| **Empty / Blank Pages** | `0` | `0` | `0` | **ZERO BLANK PAGES** |
| **Footer/Body Overlaps** | `0` (`overlaps: []`) | `0` | `0` | **ZERO OVERLAPS** |
| **Extractable Text (chars)** | Full DOM text | `7,630` chars | `7,415` chars | **100% SEARCHABLE UNICODE** |
| **PDF Bookmarks (Outlines)** | N/A (HTML) | `No` (Chromium print limitation) | **`Yes` (9 nested chapter/project outlines)** | **Binary PDF superior** |
| **Clickable Links** | Web anchors | `1` external link | **`10` internal TOC `/GoTo` + `18` external `/URI` links** | **Binary PDF superior** |
| **Output File Size** | N/A | `15.77 MB` | **`3.97 MB`** | **Binary PDF 75% smaller** |

---

## 3. Browser vs. CLI Binary PDF Parity

Comparing `Reference_01_Internship_Application_A4L_EN.pdf` (Node CLI + `sharp`) against `browser-download-Fernando_Braga_Internship_Portfolio_2026_EN.pdf` (real Chromium click in Export Studio + Browser Canvas):

| Metric | CLI Binary PDF | Browser Download PDF | Parity |
| :--- | :---: | :---: | :---: |
| **Pages** | `28` | `28` | **EXACT** |
| **Dimensions (mm)** | `297.0 × 210.0` | `297.0 × 210.0` | **EXACT** |
| **Embedded Subset Fonts** | `Geist-Light-2697`, `Geist-Regular-1007`, `Geist-Medium-4817`, `GeistMono-Regular-8854`, `GeistMono-Medium-4289` | **Identical 5 subset IDs** | **EXACT** |
| **Extracted Unicode Characters** | `8,145` | `8,145` | **EXACT (character-for-character)** |
| **PDF Outlines (Bookmarks)** | `Yes` (`11`) | `Yes` (`11`) | **EXACT** |
| **Links (Internal / External)** | `14 / 21` | `14 / 21` | **EXACT** |
| **File Size** | `4.68 MB` | `6.45 MB` | Both well below `10 MB` target (difference due to Sharp `mozjpeg` / PNG level-9 vs native Chromium Canvas encoder) |

---

## 4. Defects Discovered & Fixed During Fidelity Verification

1. **Critical Production Font Routing Bug (`main-site/proxy.js`):**
   - *Observed:* During the first automated Chromium E2E run, Browser PDF Download logged 5 HTTP `404` responses when fetching `/fonts/Geist-*.ttf`, causing silent fallback to Helvetica/Courier inside browser-generated PDFs.
   - *Root Cause:* `proxy.js`'s `config.matcher` excluded `woff2?` but did **not** exclude `fonts` or `ttf|otf`, causing i18n middleware to rewrite `/fonts/Geist-Regular.ttf` to `/pt/fonts/Geist-Regular.ttf`.
   - *Fix:* Added `fonts` directory and `ttf|otf` extensions to the `proxy.js` matcher exclusion regex. Verified `0` console/network errors and exact 5-weight Geist subset embedding in subsequent Chromium downloads.

2. **Unicode Glyph Fidelity (`FID-02`):**
   - Validated real text extraction via `pdfjs-dist` across PT, EN, and FR PDFs: accented characters (`São Paulo`, `Edifício Solaris`, `Construção`, `Índice`, `HABITAÇÃO`, `MONOGRAPHIE NUMÉRIQUE`, `Éd. 03`, `Bibliothèque`, `ÉQUIPEMENT`), typographic em-dashes (`—`), middle dots (`·`), and multiplication signs (`250 × 250 mm`) are preserved verbatim as searchable Unicode glyphs with zero WinAnsi stripping.

3. **Documented Visual Differences (Within Editorial Tolerance):**
   - **Cover Vertical Anchoring:** On the Cover page (`Page 01`), HTML Preview/Print anchors the title block toward the lower-left Swiss grid baseline (`flex-end`), whereas the Binary PDF anchors the `PORTFOLIO` title cleanly to the upper-left margin aligned with the top rule while keeping the QR block anchored to the lower-left baseline. Both preserve identical typography, content, metadata, and image aspect ratio with zero clipping.
   - **Browser Print Link/Bookmark Stripping:** Chromium's native `window.print()` / `page.pdf()` omits nested PDF outline trees and converts internal TOC anchors to plain text; users seeking interactive bookmarks, clickable TOC navigation, and compact email-ready weight should use **Download PDF**.

---

## 5. Visual Comparison Evidence Paths (Local, Gitignored)

All visual artifacts are stored outside Git history in `c:\Site\docs\portfolio-rc2-evidence\`:
- **3-Way Side-by-Side Comparison Plates (HTML Preview | Browser Print PDF | Binary PDF):**
  - `docs/portfolio-rc2-evidence/fidelity-3way-page-01-cover.png`
  - `docs/portfolio-rc2-evidence/fidelity-3way-page-02-toc.png`
  - `docs/portfolio-rc2-evidence/fidelity-3way-page-23-colophon.png`
- **Full Publication Contact Sheets:**
  - `docs/portfolio-rc2-evidence/contact-sheet-selected-works-pt.png` (HTML `/portfolio/print`, 23 pages)
  - `docs/portfolio-rc2-evidence/contact-sheet-browser-print-selected-works.png` (Chromium Browser Print PDF, 23 pages)
  - `docs/portfolio-rc2-evidence/contact-sheet-ref02-selected-works-binary-pdf.png` (Binary `pdf-lib` PDF, 23 pages)
  - `docs/portfolio-rc2-evidence/contact-sheet-ref01-internship-binary-pdf.png` (Binary Internship PDF, 28 pages)
  - `docs/portfolio-rc2-evidence/contact-sheet-ref04-full-portfolio-binary-pdf.png` (Binary Full Portfolio PDF, 65 pages)
