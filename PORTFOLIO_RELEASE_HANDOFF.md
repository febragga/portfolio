# PORTFOLIO — V1.0-RC2 Release Handoff & Homologation Guide

**Date:** December 14, 2026  
**Status:** `V1.0-RC2 — Stable Publishing Candidate (Pending Human Review & Remote Preview Homologation)`  
**Branch:** `feat/portfolio-publishing-system` (not merged to `main`, not deployed to production)

---

## 1. Local Artifacts Ready for Human Inspection

All heavy binary PDFs, contact sheets, and screenshots are generated locally under gitignored folders (`docs/portfolio-reference-pdfs/` and `docs/portfolio-rc2-evidence/`):

### A. Real Reference PDFs (`c:\Site\docs\portfolio-reference-pdfs\`)
1. `Reference_01_Internship_Application_A4L_EN.pdf` — `28 pp` · `297 × 210 mm` · **`4.68 MB`** · EN · Compact · Digital
2. `Reference_02_Selected_Works_A4L_PT.pdf` — `23 pp` · `297 × 210 mm` · **`3.97 MB`** · PT · Standard · White Editorial
3. `Reference_03_Technical_Portfolio_A3L_FR.pdf` — `60 pp` · `420 × 297 mm` · **`43.97 MB`** · FR · Extended · High Quality (300 PPI)
4. `Reference_04_Full_Portfolio_A4P_PT.pdf` — `65 pp` · `210 × 297 mm` · **`14.62 MB`** · PT · Standard · All 13 Projects
5. `Reference_05_Dark_Digital_16_9_EN.pdf` — `20 pp` · `338.7 × 190.5 mm` · **`3.14 MB`** · EN · Compact · Dark Editorial
6. `Reference_06_Square_250_FR.pdf` — `24 pp` · `250 × 250 mm` · **`2.97 MB`** · FR · Standard · Square Edition
7. `Reference_07_A3_Portrait_PT.pdf` — `16 pp` · `297 × 420 mm` · **`2.19 MB`** · PT · Compact · A3 Portrait Validation
8. `rc2-pdf-manifest.json` — Complete programmatic telemetry manifest

### B. Browser-Generated PDFs, Contact Sheets & Visual Evidence (`c:\Site\docs\portfolio-rc2-evidence\`)
- **Live Browser Download PDF:** `browser-download-Fernando_Braga_Internship_Portfolio_2026_EN.pdf` (`28 pp` · `6.45 MB` · Geist subset embedded)
- **Live Chromium Print PDF:** `browser-print-selected-works-a4l-pt.pdf` (`23 pp` · `15.77 MB`)
- **3-Way Visual Fidelity Comparisons (HTML Preview | Browser Print PDF | Binary PDF):**
  - `fidelity-3way-page-01-cover.png`
  - `fidelity-3way-page-02-toc.png`
  - `fidelity-3way-page-23-colophon.png`
- **Full Publication Contact Sheets:**
  - `contact-sheet-ref01-internship-binary-pdf.png` (28 pages)
  - `contact-sheet-ref02-selected-works-binary-pdf.png` (23 pages)
  - `contact-sheet-ref04-full-portfolio-binary-pdf.png` (65 pages)
  - `contact-sheet-selected-works-pt.png` (HTML `/portfolio/print`, 23 pages)
  - `contact-sheet-browser-print-selected-works.png` (Browser Print PDF, 23 pages)
- **Magazine & Studio Screenshots:**
  - `viewport-desktop-1440.png` (Magazine Mode cover spread)
  - `viewport-tablet-768.png` (Single Page Mode)
  - `viewport-mobile-390.png` (Reading Mode)
  - `magazine-ed-solaris.png` (Edifício Solaris panoramic spread)
  - `export-studio-en.png` (Export Portfolio Studio with size estimate & resolution advisories)
- **JSON QA Reports:**
  - `rc2-e2e-results.json`
  - `rc2-pdf-inspection-report.json`

---

## 2. Human Homologation Checklist (Before Merging to `main`)

1. **Open Real PDFs in Desktop Readers (Adobe Acrobat / macOS Preview / Edge / Chrome):**
   - Open `Reference_01_Internship_Application_A4L_EN.pdf` and `Reference_02_Selected_Works_A4L_PT.pdf`.
   - Expand the PDF **Bookmarks / Outline** sidebar and click a chapter (`2026`, `2025`) and project (`Edifício Solaris`, `Matriz`) to verify instant page jumps.
   - Click TOC page rows (`Page 02`) to verify internal `/GoTo` jumps.
   - Click `View full project ↗` / `Ver projeto completo ↗` and the colophon email/website links to confirm external `/URI` and `mailto:` navigation.
   - Select & copy Portuguese/French accented text (`São Paulo`, `Edifício Solaris`, `Bibliothèque`) to verify crisp Unicode copy/paste.
2. **Inspect Contact Sheets & 3-Way Comparison Plates:**
   - Review `contact-sheet-ref04-full-portfolio-binary-pdf.png` and `fidelity-3way-page-*.png` for editorial pacing and typography.
3. **Browser Print Guidance (User-Controlled Browser Settings):**
   - When printing from `/portfolio/print` using `Ctrl+P` / `Cmd+P`:
     - Enable **"Background graphics"** (required for Dark Editorial / subtle architectural plate frames).
     - Disable **"Headers and footers"** (the publication already renders architectural running headers and folios).
     - Set **Margins: None / Default** (margins are physically built into each `.pub-page`).
   - Browser pop-up blockers may intercept opening `/portfolio/print` in a new tab; Export Studio displays an inline direct link fallback whenever a pop-up is blocked.

---

## 3. Reproducible Verification Commands

From `c:\Site\main-site`:

```powershell
npm run audit:assets      # Disk asset health & exact-case verification (81/81)
npm run lint              # Next.js app ESLint (--max-warnings=0)
npx eslint lib scripts tests --max-warnings=0
npm test                  # 39 automated unit, integration, scale & regression tests
npm run build             # Production Next.js build (72/72 static pages)
npm run generate:pdfs     # Regenerate all 7 RC2 reference PDFs + manifest

# Live production server verification (in separate terminal: npx next start -p 3102):
npm run audit:network -- --origin=http://localhost:3102
npm run qa:e2e -- --url=http://localhost:3102
npm run qa:pdfs
```

---

## 4. Vercel Preview & Production Deploy Procedure (Gate F Completion)

1. Push `feat/portfolio-publishing-system` (after human review) to trigger a **Vercel Preview Deployment**.
2. Run remote network asset validation against the live Vercel Preview URL (confirming Linux case-sensitivity, CDN headers, `/fonts/Geist-*.ttf` HTTP `200`, and `ed-solaris` Unicode path resolution):
   ```powershell
   npm run audit:network -- --origin=https://<preview-url>.vercel.app
   ```
3. Perform a quick browser check on the Preview URL:
   - Open `/portfolio#ed-solaris`, `/en/portfolio`, `/fr/portfolio`.
   - Download an Internship Application PDF from Export Studio and verify embedded Geist fonts.
   - Verify no regressions on `/`, `/projetos`, `/projetos/ed-solaris`, `/sobre`, `/built-ins`.
4. Only after Gate F passes on Preview and explicit user authorization is granted:
   - Merge `feat/portfolio-publishing-system` → `main` and deploy to `https://www.fernandobragaportfolio.com.br/`.
   - Re-run `npm run audit:network -- --origin=https://www.fernandobragaportfolio.com.br` to promote status from `V1.0-RC2` to **`V1.0 Stable`**.
