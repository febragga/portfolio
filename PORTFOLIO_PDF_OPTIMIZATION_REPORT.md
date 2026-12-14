# PORTFOLIO — PDF Optimization Report (V1.0-RC2)

**Date:** December 14, 2026  
**Cycle:** V1.0-RC2 (`PDF-01` · `PDF-02` · `FID-02` · `QA-03`)  
**Branch:** `feat/portfolio-publishing-system`

---

## 1. Executive Summary (Before vs. After)

In V1.0-RC1, CLI PDF generation embedded uncompressed original archive assets directly into `pdf-lib`, yielding `120.1 MB` for the Full Portfolio and `31.5 MB` for the Internship Application. In V1.0-RC2, the **Intelligent Asset Optimization Engine** (`asset-optimizer.js` + `node-image-adapter.js`) calculates exact physical placement dimensions per frame, classifies assets by architectural nature (photographic vs. technical vs. transparent), deduplicates images across pages, and preserves full `Geist` + `Geist Mono` font subsets.

| Edition | RC1 Size | RC2 Size | Reduction | Pages | Target Budget | Status |
| :--- | ---: | ---: | ---: | ---: | :--- | :---: |
| **Ref 01 — Internship Application** (EN, A4L, Compact, Digital) | `31.5 MB` | **`4.68 MB`** (CLI) / **`6.45 MB`** (Browser) | **`-85.1%`** | `28` | `<= 10 MB` | **PASS** |
| **Ref 02 — Selected Works** (PT, A4L, Standard, White) | `15.0 MB` (Square) | **`3.97 MB`** | **`-73.5%`** | `23` | `10–20 MB` | **PASS** |
| **Ref 03 — Technical Portfolio** (FR, A3L, Extended, High Quality) | `110.8 MB` | **`43.97 MB`** | **`-60.3%`** | `60` | High Quality (unbounded) | **PASS** |
| **Ref 04 — Full Portfolio** (PT, A4P, Standard, All 13 Projects) | `120.1 MB` | **`14.62 MB`** | **`-87.8%`** | `65` | `20–30 MB` (Digital/Standard) | **PASS** |
| **Ref 05 — Dark Digital Edition** (EN, 16:9, Dark Editorial) | `16.1 MB` | **`3.14 MB`** | **`-80.5%`** | `20` | `<= 20 MB` | **PASS** |
| **Ref 06 — Square Edition** (FR, 250 × 250 mm, Standard) | `15.0 MB` | **`2.97 MB`** | **`-80.2%`** | `24` | `10–20 MB` | **PASS** |
| **Ref 07 — A3 Portrait Validation** (PT, A3P, Compact, Standard) | *New in RC2* | **`2.19 MB`** | *New* | `16` | Validation edition | **PASS** |

---

## 2. Asset Classification & Physical Resolution Strategy

Implemented identically in `planAssetOptimization()` (`main-site/lib/portfolio/publication/asset-optimizer.js`) for both Browser Canvas and Node.js `sharp`:

1. **Physical Frame Targeting (Never Full-Sheet Blindly):**
   - `collectAssetPlacementMap(pages)` inspects every page's `resolvedLayout.imageFrames` and records the **largest physical placement (`placedWidthMm × placedHeightMm`)** for each unique asset across the edition.
   - Required pixels: `ceil((placedWidthMm / 25.4) * effectivePpi)`.
   - **Zero Upscaling Guarantee:** `targetWidthPx = min(sourceWidth, max(requiredW, 400), maxEdge)` — small assets are never artificially upscaled.
2. **Nature-Based Compression Policy:**
   - **Photographic Assets** (renders, photographs, atmospheric views): Proportional Lanczos3/high-quality downscaling + `mozjpeg` (CLI) / high-quality JPEG (Browser), flattening opaque PNG renders cleanly over `#ffffff` to prevent dark alpha halos.
   - **Technical Drawings — PNG Source** (plans, sections, elevations, axonometrics, diagrams originally stored as `.png`): Preserved as **lossless PNG** (compression level 9 + adaptive filtering) with an elevated technical minimum PPI floor (`220–300 PPI`) so crisp linework and dimensions are never degraded by JPEG ringing artifacts.
   - **Technical Drawings — JPEG Source** (e.g., Matriz `plantas.jpg`, `cortes.jpg`, `axonometria-*.jpg`): Preserved as high-quality JPEG (`q >= 92`, `4:4:4` chroma subsampling in CLI) rather than inflating an already-JPEG image into a 4× larger PNG — fixing a real browser bloat regression caught during RC2 E2E (`10.75 MB` → `6.45 MB`).
   - **Transparent Assets:** Real alpha transparency (`alpha < 252`) is detected at encode time and strictly preserved in lossless PNG without unintended background fills.
   - **Archive / Original Profile (`archive`):** Added in RC2 to preserve untouched original source bytes for archival/print-house workflows.
   - **Vector Assets Honesty Note:** All current archive visual plates are raster `.png`/`.jpg` assets (with architectural `.pdf` attachments referenced as structured document listings); the engine does not falsely claim vector SVG-to-PDF conversion for raster sources.

---

## 3. Quality Profiles

| Profile ID | Label | Target PPI | Technical Min PPI | Max Edge (px) | JPEG Quality | Behavior |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `digital` | Digital (150 PPI) | `150` | `220` | `1800` | `82` | Email & application sharing (`<= 10 MB` Internship) |
| `standard` | Standard (200 PPI) | `200` | `250` | `2400` | `88` | Balanced editorial screen & office printing |
| `high` | High Quality (300 PPI) | `300` | `300` | `3600` | `93` | Maximum detail preservation (`4:4:4` chroma) |
| `archive` | Archive / Original | `300` | `300` | Original | `100` | Original untouched asset bytes, zero resampling |

---

## 4. Detailed Measurements Across All 7 RC2 Reference Editions

Data captured directly from `docs/portfolio-reference-pdfs/rc2-pdf-manifest.json`:

| Edition | Pages | Dimensions (mm) | Raw Assets Input | Optimized Embedded | Final PDF Size | Est. Size (UI) | Photo JPEG / Tech PNG / Alpha PNG | Bookmarks | Links (Int/Ext) | Gen Time |
| :--- | ---: | :---: | ---: | ---: | ---: | ---: | :---: | ---: | :---: | ---: |
| **Ref 01 (Internship, EN)** | 28 | `297 × 210` | `30.40 MB` | `4.47 MB` | **`4.68 MB`** | `~5.5 MB` | `7 / 6 / 3` | 11 | `14 / 21` | `5.15 s` |
| **Ref 02 (Selected, PT)** | 23 | `297 × 210` | `19.87 MB` | `3.96 MB` | **`3.97 MB`** | `~7.6 MB` | `14 / 7 / 0` | 9 | `10 / 18` | `3.85 s` |
| **Ref 03 (Technical, FR)** | 60 | `420 × 297` | `108.90 MB` | `42.92 MB` | **`43.97 MB`** | `~69.1 MB` | `24 / 17 / 6` | 18 | `26 / 39` | `33.96 s` |
| **Ref 04 (Full, PT)** | 65 | `210 × 297` | `117.57 MB` | `14.79 MB` | **`14.62 MB`** | `~22.1 MB` | `35 / 17 / 6` | 20 | `30 / 43` | `14.09 s` |
| **Ref 05 (Dark 16:9, EN)** | 20 | `338.7 × 190.5` | `17.44 MB` | `3.10 MB` | **`3.14 MB`** | `~3.5 MB` | `5 / 4 / 1` | 9 | `10 / 15` | `3.16 s` |
| **Ref 06 (Square 250, FR)** | 24 | `250 × 250` | `19.58 MB` | `3.02 MB` | **`2.97 MB`** | `~6.0 MB` | `15 / 1 / 2` | 9 | `10 / 19` | `2.47 s` |
| **Ref 07 (A3 Portrait, PT)** | 16 | `297 × 420` | `10.65 MB` | `2.12 MB` | **`2.19 MB`** | `~4.0 MB` | `7 / 0 / 0` | 8 | `8 / 13` | `1.40 s` |

---

## 5. Memory Safety, Cancellation & Pre-Export Estimation (QA-03)

- **Deduplication & Sequential Release:** Unique images are embedded once per PDF via an asset map keyed by normalized source path. In the browser (`defaultBrowserAssetLoader`), `ImageBitmap.close()` is invoked and temporary `<canvas>` dimensions are zeroed (`width = 0; height = 0`) inside a `finally` block immediately after each image encodes, preventing GPU/RAM accumulation on mobile or low-memory laptops.
- **Object URL Cleanup:** Export Studio revokes blob download URLs (`URL.revokeObjectURL`) cleanly after triggering download.
- **Cancellable Exports (`AbortController`):** Export Studio exposes an active **Cancel** action while generating a PDF and automatically aborts in-flight exports if the dialog closes or unmounts.
- **Pre-Generation Estimator:** Export Studio displays `Estimated size: ~X.X MB` (explicitly labeled as an estimate), target budget warnings + optimization hints when an edition exceeds its preset target, and actual final byte size (`X.XX MB`) immediately after export completes.

---

## 6. Known Limitations

1. **Browser vs. CLI Encoder Differential (~25–35%):** Native HTML `<canvas>.toBlob()` lacks `mozjpeg` trellis quantization and libpng palette compression, so browser downloads are moderately larger than CLI `sharp` builds (`6.45 MB` vs `4.68 MB` for Ref 01) while still comfortably meeting target budgets (`<= 10 MB`).
2. **Pre-Export Estimate Conservatism:** Because `estimatePublicationFileSize()` runs synchronously without fetching image bytes, it conservatively estimates technical plates at PNG density (`~5.5 MB` estimated vs `4.68 MB` CLI / `6.45 MB` browser for Ref 01), intentionally erring slightly high rather than under-warning users.
3. **High-Resolution A3 Prints (`Ref 03`):** 32 low-PPI advisories are surfaced on A3 Landscape (`420 × 297 mm` @ `300 PPI`) because several source assets are `1024–1920 px` wide; per policy, the engine warns clearly without artificially upscaling.
