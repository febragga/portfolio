# PORTFOLIO — Asset Health Report (V0.2.1)

**Generated:** 2026-12-14T19:17:30.449Z  
**Command:** `npm run audit:assets` (`main-site/scripts/audit-portfolio-assets.mjs`)  
**Source of Truth:** `main-site/lib/projects.js` → `main-site/public/`

---

## 1. Summary Metrics

| Metric | Count | Status |
| :--- | ---: | :--- |
| Total public projects | 13 | Verified |
| Total asset references (images, videos, PDFs) | 81 | Audited |
| Image references | 64 | Audited |
| Valid exact-case assets on disk | 81 / 81 | PASS |
| Broken references | 0 | PASS |
| Linux case-sensitivity mismatches | 0 | PASS |
| Duplicate hero/gallery references (deduplicated by engine) | 6 | Handled automatically |
| Images missing declared dimensions | 0 | PASS |
| Projects without hero image | 0 | PASS |
| Unicode / spaced paths routed via Unified Asset Resolver (bypassing `/_next/image`) | 11 | Protected |
| Images below 180 PPI at full A4 printable width (180 mm) | 2 | Flagged in Export Preview |

---

## 2. Root Cause Analysis: Edifício Solaris & Unicode Paths

- **Affected Project:** `ed-solaris` (*Edifício Solaris*, hero `/img/arquitetura/05_EdConstrução/unnamed.jpg`, 1024×572 JPEG, 163 KB).
- **Root Cause Confirmed:** The file exists on disk with exact case, but its folder name contains non-ASCII Unicode characters (`ç`, `ã`). Passing raw Unicode paths through Next.js Image Optimization (`/_next/image`) fails intermittently or permanently on Linux/Vercel edge deployments, triggering `onError` and causing the baseline UI to render an empty `"Imagem indisponível"` rectangle.
- **Other Affected Unicode/Spaced Image Paths:** `estudio-a` (`01_Estúdio_A/*.png`, 4 images), `projeto-2` (`implantação.1.png`, `Santa_Cecília.png`), and `projeto-da-paisagem` (`PROJETO PROPOSTA AREA 4-*.png`, 2 images with spaces).
- **Permanent Fix Applied:**
  1. Implemented **Unified Asset Resolver** (`main-site/lib/portfolio/assets/asset-resolver.js`) shared across Projects, Portfolio Editorial Engine, and Publication/PDF Engine.
  2. Automatically NFC-normalizes and RFC-3986 percent-encodes path segments (`05_EdConstru%C3%A7%C3%A3o/unnamed.jpg`) and bypasses `/_next/image` (`unoptimized: true`) for all Unicode, spaced, or parenthesized paths.
  3. Fixed the Linux case-sensitivity mismatch in `casa-do-lago` (`06_Casa_do_Lago` → `06_casa_do_lago`) and backfilled exact binary dimensions on all `objetos-3d` and `escola-lele` images.
  4. Implemented runtime self-healing retry + 5-level intelligent editorial fallback so no broken reference can ever render an empty placeholder box.

---

## 3. Protected Unicode & Spaced Image Assets

| Project | Role | Path | Actual Dimensions | Print PPI (180 mm) | Resolution Strategy |
| :--- | :--- | :--- | :--- | ---: | :--- |
| `estudio-a` | hero | `/img/arquitetura/01_Estúdio_A/render_04.png` | 3840×2160 | 542 | Encoded direct public URL |
| `estudio-a` | gallery:img-01 | `/img/arquitetura/01_Estúdio_A/lines.png` | 6000×3169 | 847 | Encoded direct public URL |
| `estudio-a` | gallery:img-02 | `/img/arquitetura/01_Estúdio_A/render_test.png` | 3840×2160 | 542 | Encoded direct public URL |
| `estudio-a` | gallery:img-03 | `/img/arquitetura/01_Estúdio_A/render_02.png` | 3840×2160 | 542 | Encoded direct public URL |
| `projeto-2` | gallery:img-02 | `/img/arquitetura/04_Projeto2/implantação.1.png` | 2288×1533 | 323 | Encoded direct public URL |
| `projeto-2` | gallery:img-04 | `/img/arquitetura/04_Projeto2/Santa_Cecília.png` | 1129×1743 | 159 | Encoded direct public URL |
| `ed-solaris` | hero | `/img/arquitetura/05_EdConstrução/unnamed.jpg` | 1024×572 | 144 | Encoded direct public URL |
| `escola-lele` | gallery:img-03 | `/img/arquitetura/08_lele/Image(1).png` | 2160×1215 | 305 | Encoded direct public URL |
| `projeto-da-paisagem` | hero | `/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png` | 3840×2160 | 542 | Encoded direct public URL |
| `projeto-da-paisagem` | gallery:img-01 | `/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-PLANTA.png` | 3840×2160 | 542 | Encoded direct public URL |
| `projeto-da-paisagem` | gallery:img-02 | `/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png` | 3840×2160 | 542 | Encoded direct public URL |

---

## 4. Print Resolution Advisories (< 180 PPI at Full A4 Width)

| Project | Role | Dimensions | Effective PPI (180 mm) | Recommendation |
| :--- | :--- | :--- | ---: | :--- |
| `projeto-2` | gallery:img-04 | 1129×1743 | 159 PPI | Suitable for digital / half-page print; surfaced as warning in Export Preview |
| `ed-solaris` | hero | 1024×572 | 144 PPI | Suitable for digital / half-page print; surfaced as warning in Export Preview |

---

## 5. Deduplicated References (Handled by Editorial Adapter)

| Project | First Role | Duplicate Role | Path |
| :--- | :--- | :--- | :--- |
| `casa-do-lago` | thumbnail | gallery:img-03 | `/img/arquitetura/06_casa_do_lago/2_ips.png` |
| `desenhos` | hero | gallery:img-01 | `/img/desenhos/Untitled-1.png` |
| `desenhos` | thumbnail | gallery:img-04 | `/img/desenhos/Untitled-2.png` |
| `objetos-3d` | hero | gallery:red-blue-chair-cover | `/img/objetos/02_REDblueChair/render_5.jpg` |
| `biblioteca-aml` | hero | gallery:img-01 | `/img/arquitetura/09_Biblioteca_AML/desenho_geral.png` |
| `projeto-da-paisagem` | hero | gallery:img-02 | `/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-CORTE_POS_EDT.png` |
