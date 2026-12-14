# PORTFOLIO — Magazine Design System (V2.0)

**Visual Ethos:** International Typographic Style · Contemporary Architectural Monographs (*El Croquis*, *a+u*, *DETAIL*, *Domus*, *AV Monografías*)  
**Stylesheets:** `main-site/styles/portfolio.css`, `main-site/styles/portfolio-publication.css`, `main-site/styles/ui-system.css`

---

## 1. Publication Proportions & Format Evaluation

Three canonical physical formats were evaluated for Magazine Mode and Publication Export:

| Format | Single Page | Spread | Evaluation |
| :--- | :---: | :---: | :--- |
| **Magazine Portrait** | 210 × 297 mm | **420 × 297 mm** (`1.414:1`) | **Selected default for Magazine Mode.** Vertical single pages compose into balanced horizontal spreads that fit 16:9 / 16:10 desktop viewports comfortably while keeping prose columns legible and architectural plates generous. |
| **Square Edition** | 250 × 250 mm | 500 × 250 mm (`2:1`) | Available in Export Studio (`square-250`). Ideal for monograph portfolios mixing portrait elevations and landscape renders. |
| **Architectural Landscape** | 297 × 210 mm | 594 × 210 mm | Available in Export Studio (`a4-landscape`, `a3-landscape`, `digital-16-9`). Optimal for wide panoramas, competition boards, and screen presentations. |

---

## 2. Editorial Grid & Spine Architecture

- **Desktop Magazine Spread (`>= 1025px`):** 12-column editorial grid divided into two 6-column pages separated by a subtle `1px` structural spine centerline (`.pf-mag-folio__spine`).
- **Single Page Mode (Portrait Tablet / Narrow Desktop `641px–1024px`):** 6-column single-page vertical folio (`.pf-mag-shell--single`), reflowing spread compositions cleanly into single vertical pages without shrinking typography to illegible scales.
- **Reading Mode 2.0 (Continuous Scroll & Mobile Default `<= 640px`):** Full responsive reflow across 12 columns (desktop), 8 columns (tablet), and 4 columns (mobile), with `0px` horizontal overflow.

### Design Tokens (`portfolio.css`)
- `--pf-max-width: min(100%, 1680px)`
- `--pf-margin: clamp(1.25rem, 4.2vw, 4.5rem)`
- `--pf-gutter: clamp(1rem, 2vw, 2.25rem)`
- `--pf-chapter-space: clamp(5.5rem, 11vw, 11rem)`
- `--pf-project-space: clamp(4.5rem, 9vw, 9rem)`
- `--pf-block-space: clamp(2.75rem, 5.5vw, 5.5rem)`
- `--pf-toolbar-height: 48px`
- Type scale: `--pf-type-monograph`, `--pf-type-chapter`, `--pf-type-project`, `--pf-type-lead`, `--pf-type-body`.

---

## 3. Typography & Color Restraint

Preserves the repository's Swiss architectural identity without generic cards, glassmorphism, or decorative shadows:

- **Primary Sans:** `Geist` (headings with tight negative tracking `-0.04em` to `-0.06em`, crisp body copy).
- **Technical Metadata:** `Geist Mono` (`.technical-label`, uppercase `0.09em–0.1em` tracking, tabular numerals for folios, archive codes `PRJ—01`, plate numbers `PRANCHA 01` / `FIG. 02.1`, and percentages).
- **Surface Hierarchy:**
  - Dark Mode (default): `#0C0D0E` ground, `#17191A` / `#202223` surfaces, `#343637` `1px` rules, `#B5DAF2` ice-blue accent (`#89C8FA` interactive).
  - Light Mode: Warm architectural paper tones (`#F6F5F1` ground, `#FDFDFB` surface, `#242627` ink, `#24668B` deep architectural blue accent).
  - Technical Drawing Mat (`--media-mat`): Neutral light drafting mat preserved across both Dark and Light modes so CAD linework, plans, and sections are never inverted or obscured.

---

## 4. Three Reading Modes & Responsive Adaptation

| Viewport Tier | Default Mode | Available Modes | Rationale |
| :--- | :--- | :--- | :--- |
| **Desktop (`>= 1025px`)** | **Magazine Mode** (2-page spread) | Magazine · Single Page · Reading | Full horizontal spread publication with spine centerline, keyboard navigation, scrubbable progress, and thumbnail overview. |
| **Tablet (`641px–1024px`)** | **Single Page Mode** | Single Page · Reading | Comfortable single-page editorial reading without tiny zoomed-out spreads. |
| **Mobile (`<= 640px`)** | **Reading Mode 2.0** | Reading | True vertical editorial reflow optimized for thumb scrolling and full-width plates. |

All three modes consume the identical `PortfolioDocument`, synchronize logical position (switching from Magazine to Reading on *Edifício Solaris* lands directly on `#2025-ed-solaris` and vice versa), persist view preferences locally (`localStorage`), and support `?view=magazine|single|reading` query parameters and stable deep links (`/portfolio#2026`, `/portfolio#ed-solaris`, `/portfolio#2025-ed-solaris`).

---

## 5. Discrete Editorial Chrome & Navigation

1. **Sticky Editorial Toolbar (`.pf-toolbar`):** Single-row Flexbox layout (`flex: 1 1 0` left context + `flex: 0 1 190px` progress indicator on wide desktop + `flex: 0 0 auto` controls) ensuring zero overlap across `1440px`, `768px`, and `390px` viewports.
2. **Magazine Footer Bar (`.pf-mag-bar`):** Previous/Next spread buttons, chapter/project jump controls, live location (`2025 / Edifício Solaris`), folio indicator (`067–068`), and a keyboard-accessible scrubbable progress bar.
3. **Interactive Visual Thumbnail Overview (`thumbnails-drawer.jsx`):** Built on `@base-ui/react/dialog`, displaying miniature `420:297` spread cards with spine indicator, family code (`S01`–`S14`), and folio numbers for rapid visual jumping across all 66 spreads.
4. **Architectural Drawing Lightbox (`portfolio-lightbox.jsx`):** Full-resolution zoom (`100%`–`400%`), pointer drag pan, keyboard controls (`+`, `-`, `0`, `Escape`, arrows), and fullscreen inspection preserving original aspect ratios.
5. **Motion Discipline:** Composite-only transitions (`transform`, `opacity`), crisp `var(--ease-out)` timing, zero skeuomorphic page-curl animations, and full `prefers-reduced-motion` compliance.
