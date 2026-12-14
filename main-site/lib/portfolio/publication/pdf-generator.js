import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'
import { getDictionary, localizePath } from '../../i18n/index.js'
import { EDITORIAL_LAYOUTS } from '../types.js'

const MM_TO_PT = 72 / 25.4
const mm = (val) => val * MM_TO_PT

/**
 * Converts a CSS hex color (`#141618`) to pdf-lib `rgb(r, g, b)`.
 */
function hexToRgb(hex) {
  const clean = String(hex || '#141618').replace('#', '').trim()
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6)
  const r = parseInt(full.slice(0, 2), 16) / 255
  const g = parseInt(full.slice(2, 4), 16) / 255
  const b = parseInt(full.slice(4, 6), 16) / 255
  return rgb(r, g, b)
}

/**
 * Normalizes text to safe Windows-1252 / WinAnsi characters supported natively by
 * Standard Helvetica in PDF (preserves all PT/FR diacritics: á à â ã ç é è ê í ó ô õ ú ü œ — – ·).
 */
export function sanitizePdfText(input) {
  return String(input ?? '')
    .normalize('NFC')
    .replace(/\u2197/g, '->') // ↗
    .replace(/\u2192/g, '->') // →
    .replace(/\u2190/g, '<-') // ←
    .replace(/\u2605/g, '*')  // ★
    .replace(/\u2014/g, '—')
    .replace(/\u2013/g, '–')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x20-\x7E\xA0-\xFF\u0152\u0153\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Wraps text into lines that fit cleanly within `maxWidthPt` using exact font metrics.
 */
function wrapText(text, font, fontSize, maxWidthPt) {
  const safe = sanitizePdfText(text)
  if (!safe) return []
  const words = safe.split(' ')
  const lines = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidthPt) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Adds a clickable external URI link annotation on a PDF page.
 */
function addLinkAnnotation(pdfDoc, page, rect, url) {
  if (!url) return
  try {
    const linkAnnotation = pdfDoc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: 'Action',
        S: 'URI',
        URI: PDFString.of(url),
      },
    })
    const existing = page.node.get(PDFName.of('Annots'))
    if (existing) {
      existing.push(pdfDoc.context.register(linkAnnotation))
    } else {
      page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([pdfDoc.context.register(linkAnnotation)]))
    }
  } catch {
    // Non-fatal: PDF remains valid even if annotation fails
  }
}

/**
 * Default browser asset loader (fetches encoded public image URL and optionally
 * converts unsupported formats or respects quality max-edge via canvas if needed).
 */
async function defaultBrowserAssetLoader(asset, qualityProfile) {
  const url = asset.encodedSrc || asset.src
  const response = await fetch(url)
  if (!response.ok) return null
  const contentType = (response.headers.get('content-type') || '').toLowerCase()
  const arrayBuffer = await response.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)

  // If running in browser and image is very large for 'digital' quality, downscale cleanly
  // (never upscale!) to keep PDF file size nimble for internship/email applications.
  const maxEdge = qualityProfile?.maxImageEdgePx || 2600
  const needsDownscale = (
    typeof window !== 'undefined'
    && typeof document !== 'undefined'
    && !asset.isTechnical
    && qualityProfile?.id === 'digital'
    && asset.width
    && asset.height
    && Math.max(asset.width, asset.height) > maxEdge
  )

  if (needsDownscale) {
    try {
      const blob = new Blob([bytes], { type: contentType || 'image/jpeg' })
      const bitmap = await createImageBitmap(blob)
      const scale = maxEdge / Math.max(bitmap.width, bitmap.height)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(bitmap.width * scale)
      canvas.height = Math.round(bitmap.height * scale)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close?.()
      const dataUrl = canvas.toDataURL('image/jpeg', qualityProfile.jpegQuality || 0.84)
      const base64 = dataUrl.split(',')[1]
      const binary = atob(base64)
      const out = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i)
      return { bytes: out, kind: 'jpg' }
    } catch {
      // Fallback to original bytes if canvas is unavailable
    }
  }

  const isPng = contentType.includes('png') || /\.png(\?|#|$)/i.test(asset.rawSrc || url)
  const isJpg = contentType.includes('jpeg') || contentType.includes('jpg') || /\.jpe?g(\?|#|$)/i.test(asset.rawSrc || url)
  if (isPng) return { bytes, kind: 'png' }
  if (isJpg) return { bytes, kind: 'jpg' }
  return null
}

/**
 * Generates a genuine, selectable-text, exact-millimeter binary `.pdf` directly
 * from a `PublicationDocument` using `pdf-lib`.
 *
 * Works identically in:
 *   • Browser (client-side Download PDF — zero server limits/timeouts on Vercel!)
 *   • Node.js (generates real reference PDFs for automated & visual QA!)
 *
 * @param {Record<string, any>} publicationDoc - Output of `buildPublicationDocument()`
 * @param {Object} [options]
 * @param {(asset: any, quality: any) => Promise<{ bytes: Uint8Array, kind: 'png' | 'jpg' } | null>} [options.loadImageBytes]
 * @param {(stage: { phase: string, current: number, total: number }) => void} [options.onProgress]
 * @param {string} [options.siteUrl]
 * @returns {Promise<{ bytes: Uint8Array, filename: string, pageCount: number, sizeBytes: number }>}
 */
export async function generatePortfolioPdfBytes(
  publicationDoc,
  {
    loadImageBytes = defaultBrowserAssetLoader,
    onProgress = null,
    siteUrl = 'https://www.fernandobragaportfolio.com.br',
  } = {},
) {
  const { config, format, theme, quality, pages, metadata, filename } = publicationDoc
  const dict = getDictionary(config.locale)
  const p = dict.portfolio

  const report = (phase, current, total) => {
    if (typeof onProgress === 'function') {
      onProgress({ phase, current, total })
    }
  }

  report('initializing', 0, pages.length)

  const pdfDoc = await PDFDocument.create()
  const portfolioUrl = `${siteUrl}${localizePath(config.locale, '/portfolio')}`

  // Set full PDF document metadata
  pdfDoc.setTitle(`${metadata.author} — ${metadata.title} (${metadata.chronologicalRange})`)
  pdfDoc.setAuthor(metadata.author)
  pdfDoc.setSubject(`${metadata.discipline} · ${metadata.editionLabel}`)
  pdfDoc.setKeywords(['architecture', 'urbanism', 'portfolio', metadata.author, metadata.chronologicalRange])
  pdfDoc.setLanguage(config.locale === 'pt' ? 'pt-BR' : config.locale)
  pdfDoc.setProducer('Fernando Braga Editorial Publishing Engine V1.0')
  pdfDoc.setCreator('Fernando Braga Portfolio')
  pdfDoc.setCreationDate(new Date())

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier)

  const cBg = hexToRgb(theme.bg)
  const cSurface = hexToRgb(theme.surface)
  const cMat = hexToRgb(theme.mat)
  const cInk = hexToRgb(theme.ink)
  const cDim = hexToRgb(theme.inkDim)
  const cFaint = hexToRgb(theme.inkFaint)
  const cBorder = hexToRgb(theme.border)
  const cAccent = hexToRgb(theme.accent)

  const pageW = mm(format.pageWidthMm)
  const pageH = mm(format.pageHeightMm)
  const mTop = mm(format.marginTopMm)
  const mBot = mm(format.marginBottomMm)
  const mLeft = mm(format.marginInnerMm)
  const mRight = mm(format.marginOuterMm)
  const contentW = pageW - mLeft - mRight
  const contentH = pageH - mTop - mBot

  // Pre-embed unique images once (deduplicated cache so PDF stays lightweight!)
  const imageCache = new Map()
  const uniqueImages = []
  const seenSrc = new Set()

  for (const page of pages) {
    for (const block of page.blocks || []) {
      for (const asset of block.media || []) {
        if (asset.type === 'image' && !seenSrc.has(asset.rawSrc || asset.src)) {
          seenSrc.add(asset.rawSrc || asset.src)
          uniqueImages.push(asset)
        }
      }
    }
  }

  for (let i = 0; i < uniqueImages.length; i += 1) {
    const asset = uniqueImages[i]
    report('loading-assets', i + 1, uniqueImages.length)
    try {
      const loaded = await loadImageBytes(asset, quality)
      if (loaded?.bytes?.length) {
        const embedded = loaded.kind === 'png'
          ? await pdfDoc.embedPng(loaded.bytes)
          : await pdfDoc.embedJpg(loaded.bytes)
        imageCache.set(asset.rawSrc || asset.src, embedded)
      }
    } catch {
      // Asset unavailable -> draw clean typographic note instead of failing export
    }
  }

  // Optional QR code pointing to online portfolio
  let qrEmbedded = null
  if (config.includeQrCode) {
    try {
      const qrDataUrl = await QRCode.toDataURL(portfolioUrl, {
        width: 240,
        margin: 1,
        color: { dark: '#141618', light: '#ffffff' },
      })
      const base64 = qrDataUrl.split(',')[1]
      const qrBytes = typeof Buffer !== 'undefined'
        ? Uint8Array.from(Buffer.from(base64, 'base64'))
        : Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
      qrEmbedded = await pdfDoc.embedPng(qrBytes)
    } catch {
      qrEmbedded = null
    }
  }

  // Helper: draw image inside box preserving aspect ratio (technical drawings always uncropped on mat!)
  const drawAssetInBox = (pdfPage, asset, boxX, boxY, boxW, boxH) => {
    const embedded = imageCache.get(asset.rawSrc || asset.src)
    const isMat = asset.isTechnical || asset.isResearch || asset.surface === 'mat' || asset.surface === 'paper'

    if (!embedded) {
      // Typographic fallback (never empty ugly box)
      pdfPage.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: isMat ? cMat : cSurface,
        borderColor: cBorder,
        borderWidth: 0.6,
      })
      pdfPage.drawText(sanitizePdfText(asset.caption || asset.title || metadata.title), {
        x: boxX + 12,
        y: boxY + boxH / 2,
        size: 9,
        font: fontRegular,
        color: cDim,
      })
      return
    }

    const pad = isMat ? mm(4) : 0
    const innerW = Math.max(10, boxW - pad * 2)
    const innerH = Math.max(10, boxH - pad * 2)
    const imgRatio = embedded.width / embedded.height
    const boxRatio = innerW / innerH

    let drawW = innerW
    let drawH = innerH
    if (imgRatio > boxRatio) {
      drawH = innerW / imgRatio
    } else {
      drawW = innerH * imgRatio
    }

    const offsetX = boxX + pad + (innerW - drawW) / 2
    const offsetY = boxY + pad + (innerH - drawH) / 2

    if (isMat) {
      // Architectural drawing mat preserves legible paper backing (including Dark Editorial)
      pdfPage.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: cMat,
        borderColor: cBorder,
        borderWidth: 0.6,
      })
    } else {
      // Photographic plate: tight hairline frame around exact aspect ratio — no dead letterbox bars
      pdfPage.drawRectangle({
        x: offsetX,
        y: offsetY,
        width: drawW,
        height: drawH,
        color: cSurface,
        borderColor: cBorder,
        borderWidth: 0.6,
      })
    }

    pdfPage.drawImage(embedded, {
      x: offsetX,
      y: offsetY,
      width: drawW,
      height: drawH,
    })
  }

  // Helper: running header & footer folio numbers
  const drawRunningChrome = (pdfPage, pageObj) => {
    if (pageObj.kind === 'cover') return

    const headerY = pageH - mTop + mm(5)
    const leftText = sanitizePdfText(`${metadata.author.toUpperCase()} · ${metadata.title}`)
    const rightText = sanitizePdfText(
      pageObj.projectTitle
        ? `${pageObj.chapterLabel || ''} / ${pageObj.projectTitle}`
        : (pageObj.chapterLabel || metadata.chronologicalRange),
    )

    pdfPage.drawText(leftText, { x: mLeft, y: headerY, size: 7, font: fontMono, color: cFaint })
    const rightW = fontMono.widthOfTextAtSize(rightText, 7)
    pdfPage.drawText(rightText, { x: pageW - mRight - rightW, y: headerY, size: 7, font: fontMono, color: cFaint })

    pdfPage.drawLine({
      start: { x: mLeft, y: pageH - mTop + mm(2) },
      end: { x: pageW - mRight, y: pageH - mTop + mm(2) },
      thickness: 0.5,
      color: cBorder,
    })

    if (config.includePageNumbers) {
      const footerY = mBot - mm(7)
      pdfPage.drawLine({
        start: { x: mLeft, y: mBot - mm(2.5) },
        end: { x: pageW - mRight, y: mBot - mm(2.5) },
        thickness: 0.5,
        color: cBorder,
      })

      const pageStr = `${String(pageObj.pageNumber).padStart(3, '0')} / ${String(pages.length).padStart(3, '0')}`
      const numW = fontMono.widthOfTextAtSize(pageStr, 7.5)
      pdfPage.drawText(pageStr, {
        x: pageW - mRight - numW,
        y: footerY,
        size: 7.5,
        font: fontMono,
        color: cDim,
      })

      if (pageObj.archiveCode) {
        pdfPage.drawText(sanitizePdfText(pageObj.archiveCode), {
          x: mLeft,
          y: footerY,
          size: 7.5,
          font: fontMono,
          color: cAccent,
        })
      }
    }
  }

  // Render every physical PublicationPage
  for (let idx = 0; idx < pages.length; idx += 1) {
    const pageObj = pages[idx]
    report('rendering-pages', idx + 1, pages.length)

    const pdfPage = pdfDoc.addPage([pageW, pageH])
    pdfPage.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: cBg })
    drawRunningChrome(pdfPage, pageObj)

    const topY = pageH - mTop - mm(4)
    const bottomY = mBot + mm(2)
    const bodyH = topY - bottomY

    // --- COVER PAGE ---
    if (pageObj.kind === 'cover') {
      const coverBlock = pageObj.blocks?.[0]
      const coverAsset = coverBlock?.media?.[0] || null
      const isLandscape = pageW >= pageH

      // Masthead rule
      pdfPage.drawText(sanitizePdfText(p.coverEyebrow.toUpperCase()), {
        x: mLeft,
        y: topY,
        size: 8,
        font: fontMono,
        color: cAccent,
      })
      const edStr = sanitizePdfText(`${metadata.editionLabel} · ${metadata.chronologicalRange}`)
      pdfPage.drawText(edStr, {
        x: pageW - mRight - fontMono.widthOfTextAtSize(edStr, 8),
        y: topY,
        size: 8,
        font: fontMono,
        color: cFaint,
      })
      pdfPage.drawLine({
        start: { x: mLeft, y: topY - mm(4) },
        end: { x: pageW - mRight, y: topY - mm(4) },
        thickness: 0.6,
        color: cBorder,
      })

      const titleSize = isLandscape ? 46 : 42
      const leftColW = isLandscape ? contentW * 0.44 : contentW
      const titleY = isLandscape ? topY - mm(34) : topY - mm(28)

      pdfPage.drawText(sanitizePdfText(metadata.title), {
        x: mLeft,
        y: titleY,
        size: titleSize,
        font: fontBold,
        color: cInk,
      })
      pdfPage.drawText(sanitizePdfText(metadata.author), {
        x: mLeft,
        y: titleY - mm(12),
        size: 14,
        font: fontRegular,
        color: cInk,
      })
      pdfPage.drawText(sanitizePdfText(metadata.discipline.toUpperCase()), {
        x: mLeft,
        y: titleY - mm(18),
        size: 8,
        font: fontMono,
        color: cFaint,
      })

      const subLines = wrapText(p.coverSubtitle, fontRegular, 10.5, leftColW)
      subLines.forEach((line, li) => {
        pdfPage.drawText(line, {
          x: mLeft,
          y: titleY - mm(30) - li * 15,
          size: 10.5,
          font: fontRegular,
          color: cDim,
        })
      })

      // Stats strip at bottom-left
      const statsY = bottomY + mm(14)
      const statLine = sanitizePdfText(
        `${String(metadata.totalChapters).padStart(2, '0')} ${p.tocChaptersLabel}   ·   `
        + `${String(metadata.totalProjects).padStart(2, '0')} ${p.tocProjectsLabel}   ·   `
        + `${String(pages.length).padStart(2, '0')} pp.`,
      )
      pdfPage.drawText(statLine, { x: mLeft, y: statsY, size: 8, font: fontMono, color: cFaint })

      if (config.includeWebsiteLink) {
        const urlY = bottomY + mm(5)
        pdfPage.drawText(sanitizePdfText(portfolioUrl), { x: mLeft, y: urlY, size: 7.5, font: fontMono, color: cAccent })
        addLinkAnnotation(pdfDoc, pdfPage, [mLeft, urlY - 2, mLeft + 210, urlY + 10], portfolioUrl)
      }

      if (coverAsset) {
        if (isLandscape) {
          const imgX = mLeft + contentW * 0.48
          const imgW = contentW * 0.52
          const imgH = bodyH - mm(16)
          drawAssetInBox(pdfPage, coverAsset, imgX, bottomY + mm(4), imgW, imgH)
        } else {
          const imgH = bodyH * 0.5
          drawAssetInBox(pdfPage, coverAsset, mLeft, bottomY + mm(24), contentW, imgH)
        }
      }

      if (qrEmbedded) {
        const qrSize = mm(20)
        pdfPage.drawImage(qrEmbedded, {
          x: pageW - mRight - qrSize,
          y: bottomY,
          width: qrSize,
          height: qrSize,
        })
      }
      continue
    }

    // --- TABLE OF CONTENTS PAGE ---
    if (pageObj.kind === 'toc') {
      pdfPage.drawText(sanitizePdfText(p.tocEyebrow.toUpperCase()), {
        x: mLeft,
        y: topY - mm(4),
        size: 8,
        font: fontMono,
        color: cAccent,
      })
      pdfPage.drawText(sanitizePdfText(p.tocTitle), {
        x: mLeft,
        y: topY - mm(15),
        size: 22,
        font: fontBold,
        color: cInk,
      })

      let cursorY = topY - mm(28)
      for (const entry of pageObj.tocEntries || []) {
        if (cursorY < bottomY + mm(8)) break

        if (entry.kind === 'chapter') {
          cursorY -= mm(3)
          pdfPage.drawLine({
            start: { x: mLeft, y: cursorY + mm(5) },
            end: { x: pageW - mRight, y: cursorY + mm(5) },
            thickness: 0.7,
            color: cBorder,
          })
          const chLabel = sanitizePdfText(`${entry.indexLabel}  —  ${entry.title}`)
          pdfPage.drawText(chLabel, { x: mLeft, y: cursorY, size: 11, font: fontBold, color: cInk })
          if (entry.pageNumber) {
            const pStr = String(entry.pageNumber).padStart(3, '0')
            pdfPage.drawText(pStr, {
              x: pageW - mRight - fontMono.widthOfTextAtSize(pStr, 8.5),
              y: cursorY,
              size: 8.5,
              font: fontMono,
              color: cAccent,
            })
          }
          cursorY -= mm(8)
        } else {
          const titleStr = sanitizePdfText(entry.title)
          const metaStr = sanitizePdfText(entry.category || '')
          pdfPage.drawText(sanitizePdfText(entry.archiveCode || ''), {
            x: mLeft + mm(4),
            y: cursorY,
            size: 7.5,
            font: fontMono,
            color: cFaint,
          })
          pdfPage.drawText(titleStr, {
            x: mLeft + mm(24),
            y: cursorY,
            size: 9.5,
            font: fontRegular,
            color: cInk,
          })
          if (metaStr) {
            pdfPage.drawText(metaStr, {
              x: pageW - mRight - mm(54),
              y: cursorY,
              size: 7.5,
              font: fontMono,
              color: cFaint,
            })
          }
          if (entry.pageNumber) {
            const pStr = String(entry.pageNumber).padStart(3, '0')
            pdfPage.drawText(pStr, {
              x: pageW - mRight - fontMono.widthOfTextAtSize(pStr, 8),
              y: cursorY,
              size: 8,
              font: fontMono,
              color: cDim,
            })
          }
          cursorY -= mm(7.5)
        }
      }
      continue
    }

    // --- CHAPTER OPENING PAGE ---
    if (pageObj.kind === 'chapter') {
      const ch = pageObj.chapter
      pdfPage.drawText(sanitizePdfText(`${p.chapterPrefix.toUpperCase()} ${ch.indexLabel}`), {
        x: mLeft,
        y: topY - mm(8),
        size: 8.5,
        font: fontMono,
        color: cAccent,
      })

      const bigTitle = sanitizePdfText(ch.isUndated ? ch.label : String(ch.year))
      pdfPage.drawText(bigTitle, {
        x: mLeft,
        y: topY - mm(44),
        size: ch.isUndated ? 44 : 74,
        font: fontBold,
        color: cInk,
      })

      pdfPage.drawLine({
        start: { x: mLeft, y: topY - mm(54) },
        end: { x: pageW - mRight, y: topY - mm(54) },
        thickness: 0.7,
        color: cBorder,
      })

      let listY = topY - mm(66)
      ch.projects.forEach((proj, pIdx) => {
        if (listY < bottomY + mm(8)) return
        const ord = String(pIdx + 1).padStart(2, '0')
        pdfPage.drawText(ord, { x: mLeft, y: listY, size: 8, font: fontMono, color: cAccent })
        pdfPage.drawText(sanitizePdfText(proj.title), { x: mLeft + mm(10), y: listY, size: 10.5, font: fontRegular, color: cInk })
        const cat = sanitizePdfText(proj.category || proj.projectType || '')
        pdfPage.drawText(cat, {
          x: pageW - mRight - fontMono.widthOfTextAtSize(cat, 7.5),
          y: listY,
          size: 7.5,
          font: fontMono,
          color: cFaint,
        })
        listY -= mm(9)
      })
      continue
    }

    // --- COLOPHON PAGE ---
    if (pageObj.kind === 'colophon') {
      const col = p.colophon
      pdfPage.drawText(sanitizePdfText(col.eyebrow.toUpperCase()), {
        x: mLeft,
        y: topY - mm(8),
        size: 8,
        font: fontMono,
        color: cAccent,
      })
      pdfPage.drawText(sanitizePdfText(col.title), {
        x: mLeft,
        y: topY - mm(20),
        size: 24,
        font: fontBold,
        color: cInk,
      })

      const stLines = wrapText(col.statement, fontRegular, 10, contentW * 0.65)
      stLines.forEach((line, li) => {
        pdfPage.drawText(line, { x: mLeft, y: topY - mm(34) - li * 14, size: 10, font: fontRegular, color: cDim })
      })

      const specs = [
        [col.authorLabel, col.authorValue],
        [col.affiliationLabel, col.affiliationValue],
        [col.locationsLabel, col.locationsValue],
        [col.editionLabel, `${metadata.editionLabel} · ${metadata.chronologicalRange}`],
        [col.typographyLabel, col.typographyValue],
        ...(config.includeWebsiteLink ? [[col.websiteLabel, portfolioUrl]] : []),
        ...(config.includeContact ? [[col.contactLabel, 'contato@fernandobragaportfolio.com.br']] : []),
      ]

      let specY = topY - mm(62)
      for (const [label, value] of specs) {
        if (specY < bottomY + mm(10)) break
        pdfPage.drawText(sanitizePdfText(label.toUpperCase()), { x: mLeft, y: specY, size: 7.5, font: fontMono, color: cFaint })
        pdfPage.drawText(sanitizePdfText(value), { x: mLeft + mm(42), y: specY, size: 9.5, font: fontRegular, color: cInk })
        if (String(value).startsWith('http')) {
          addLinkAnnotation(pdfDoc, pdfPage, [mLeft + mm(42), specY - 2, mLeft + mm(140), specY + 10], value)
        }
        specY -= mm(9)
      }

      if (qrEmbedded) {
        const qrSize = mm(24)
        pdfPage.drawImage(qrEmbedded, {
          x: pageW - mRight - qrSize,
          y: bottomY + mm(4),
          width: qrSize,
          height: qrSize,
        })
      }
      continue
    }

    // --- PROJECT BLOCK PAGES ---
    const block = pageObj.blocks?.[0]
    if (!block) continue
    const proj = pageObj.project

    // Layout A / S02: Project Opening
    if (block.layout === EDITORIAL_LAYOUTS.HERO_SPREAD) {
      const eyebrow = sanitizePdfText(`${proj.archiveCode} · ${proj.projectType || ''} · ${proj.yearLabel}`)
      pdfPage.drawText(eyebrow, { x: mLeft, y: topY - mm(4), size: 7.5, font: fontMono, color: cAccent })
      pdfPage.drawText(sanitizePdfText(block.title || proj.title), {
        x: mLeft,
        y: topY - mm(17),
        size: 24,
        font: fontBold,
        color: cInk,
      })

      const metaLine = sanitizePdfText([proj.category, proj.location].filter(Boolean).join(' · '))
      if (metaLine) {
        pdfPage.drawText(metaLine, {
          x: pageW - mRight - fontMono.widthOfTextAtSize(metaLine, 7.5),
          y: topY - mm(15),
          size: 7.5,
          font: fontMono,
          color: cFaint,
        })
      }

      const heroAsset = block.media?.[0]
      if (heroAsset) {
        const capSpace = config.includeCaptions ? mm(8) : 0
        const boxTop = topY - mm(24)
        const boxH = Math.max(mm(40), boxTop - bottomY - capSpace)
        drawAssetInBox(pdfPage, heroAsset, mLeft, bottomY + capSpace, contentW, boxH)

        if (config.includeCaptions) {
          const cap = sanitizePdfText(`${p.platePrefix} 01 · ${heroAsset.caption || heroAsset.title}`)
          pdfPage.drawText(cap, { x: mLeft, y: bottomY + mm(1.5), size: 7.5, font: fontMono, color: cFaint })
        }
      } else if (block.lead) {
        // Typographic Level-5 Fallback Opening (no image)
        const lines = wrapText(block.lead, fontRegular, 13, contentW * 0.78)
        lines.forEach((line, li) => {
          pdfPage.drawText(line, { x: mLeft, y: topY - mm(40) - li * 19, size: 13, font: fontRegular, color: cDim })
        })
      }
      continue
    }

    // Layout B / S03: Project Introduction
    if (block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION) {
      const isLandscape = pageW >= pageH
      const specsColW = isLandscape ? contentW * 0.30 : contentW
      const narrativeX = isLandscape ? mLeft + contentW * 0.34 : mLeft
      const narrativeW = isLandscape ? contentW * 0.66 : contentW

      let specCursorY = topY - mm(6)
      pdfPage.drawText(sanitizePdfText((block.eyebrow || p.sections.introduction).toUpperCase()), {
        x: mLeft,
        y: specCursorY,
        size: 7.5,
        font: fontMono,
        color: cAccent,
      })
      specCursorY -= mm(8)

      if (config.includeSpecs && block.specs?.length) {
        for (const spec of block.specs) {
          if (specCursorY < bottomY + mm(10)) break
          pdfPage.drawText(sanitizePdfText(spec.label.toUpperCase()), {
            x: mLeft,
            y: specCursorY,
            size: 6.8,
            font: fontMono,
            color: cFaint,
          })
          const valLines = wrapText(spec.value, fontRegular, 8.8, specsColW - mm(2))
          valLines.forEach((vl, vli) => {
            pdfPage.drawText(vl, {
              x: mLeft,
              y: specCursorY - mm(3.8) - vli * 10.5,
              size: 8.8,
              font: fontRegular,
              color: cInk,
            })
          })
          specCursorY -= mm(10.5) + (valLines.length - 1) * 10.5
        }
      }

      let textY = isLandscape ? topY - mm(6) : Math.min(specCursorY - mm(6), topY - mm(48))
      if (block.lead) {
        const leadLines = wrapText(block.lead, fontBold, 11.5, narrativeW)
        for (const line of leadLines) {
          if (textY < bottomY + mm(12)) break
          pdfPage.drawText(line, { x: narrativeX, y: textY, size: 11.5, font: fontBold, color: cInk })
          textY -= 16
        }
        textY -= mm(4)
      }

      for (const para of block.paragraphs || []) {
        const pLines = wrapText(para, fontRegular, 9.4, narrativeW)
        for (const line of pLines) {
          if (textY < bottomY + mm(10)) break
          pdfPage.drawText(line, { x: narrativeX, y: textY, size: 9.4, font: fontRegular, color: cDim })
          textY -= 13.5
        }
        textY -= mm(3.5)
      }

      const companion = block.media?.[0]
      if (companion && textY - bottomY > mm(42)) {
        drawAssetInBox(pdfPage, companion, narrativeX, bottomY + mm(6), narrativeW, textY - bottomY - mm(10))
      }
      continue
    }

    // All other visual / technical / research / text-image / grid / diptych pages
    const images = (block.media || []).filter((m) => m.type === 'image')
    const documents = block.documents || []
    let cursorTop = topY - mm(4)

    if (block.eyebrow) {
      pdfPage.drawText(sanitizePdfText(block.eyebrow.toUpperCase()), {
        x: mLeft,
        y: cursorTop,
        size: 7.5,
        font: fontMono,
        color: cAccent,
      })
      cursorTop -= mm(7)
    }

    if (block.paragraphs?.length) {
      for (const para of block.paragraphs) {
        const lines = wrapText(para, fontRegular, 9.2, contentW * 0.78)
        for (const line of lines) {
          if (cursorTop < bottomY + mm(40)) break
          pdfPage.drawText(line, { x: mLeft, y: cursorTop, size: 9.2, font: fontRegular, color: cDim })
          cursorTop -= 13
        }
        cursorTop -= mm(3)
      }
    }

    const capReserve = config.includeCaptions ? mm(7) : mm(2)
    const availH = Math.max(mm(36), cursorTop - bottomY - capReserve)

    if (images.length === 1) {
      drawAssetInBox(pdfPage, images[0], mLeft, bottomY + capReserve, contentW, availH)
      if (config.includeCaptions) {
        const cap = sanitizePdfText(`${p.figurePrefix} ${String(block.order).padStart(2, '0')} · ${images[0].caption || images[0].title}`)
        pdfPage.drawText(cap, { x: mLeft, y: bottomY + mm(1.5), size: 7.2, font: fontMono, color: cFaint })
      }
    } else if (images.length === 2) {
      const gap = mm(6)
      const colW = (contentW - gap) / 2
      images.forEach((img, imgIdx) => {
        const x = mLeft + imgIdx * (colW + gap)
        drawAssetInBox(pdfPage, img, x, bottomY + capReserve, colW, availH)
        if (config.includeCaptions) {
          const cap = sanitizePdfText(`${p.figurePrefix} ${String(block.order).padStart(2, '0')}.${imgIdx + 1} · ${img.caption || img.title}`)
          pdfPage.drawText(cap.slice(0, 56), { x, y: bottomY + mm(1.5), size: 7, font: fontMono, color: cFaint })
        }
      })
    } else if (images.length >= 3) {
      const gap = mm(5)
      const cols = images.length === 3 ? 3 : 2
      const rows = Math.ceil(images.length / cols)
      const cellW = (contentW - gap * (cols - 1)) / cols
      const cellH = (availH - gap * (rows - 1)) / rows

      images.slice(0, 4).forEach((img, imgIdx) => {
        const col = imgIdx % cols
        const row = Math.floor(imgIdx / cols)
        const x = mLeft + col * (cellW + gap)
        const y = cursorTop - (row + 1) * cellH - row * gap
        drawAssetInBox(pdfPage, img, x, y, cellW, cellH - mm(4))
        if (config.includeCaptions) {
          const cap = sanitizePdfText(img.caption || img.title).slice(0, 42)
          pdfPage.drawText(cap, { x, y: y - mm(3.2), size: 6.5, font: fontMono, color: cFaint })
        }
      })
    } else if (documents.length > 0) {
      let docY = cursorTop - mm(4)
      documents.forEach((doc, dIdx) => {
        if (docY < bottomY + mm(18)) return
        pdfPage.drawRectangle({
          x: mLeft,
          y: docY - mm(14),
          width: contentW,
          height: mm(16),
          color: cSurface,
          borderColor: cBorder,
          borderWidth: 0.6,
        })
        pdfPage.drawText(sanitizePdfText(`DOC ${String(dIdx + 1).padStart(2, '0')} · PDF`), {
          x: mLeft + mm(4),
          y: docY - mm(4.5),
          size: 7,
          font: fontMono,
          color: cAccent,
        })
        pdfPage.drawText(sanitizePdfText(doc.title), {
          x: mLeft + mm(4),
          y: docY - mm(10.5),
          size: 10,
          font: fontBold,
          color: cInk,
        })
        const docUrl = `${siteUrl}${doc.encodedSrc || doc.src}`
        addLinkAnnotation(pdfDoc, pdfPage, [mLeft, docY - mm(14), mLeft + contentW, docY + mm(2)], docUrl)
        docY -= mm(20)
      })
    }
  }

  report('finalizing', pages.length, pages.length)
  const pdfBytes = await pdfDoc.save()
  report('done', pages.length, pages.length)

  return {
    bytes: pdfBytes,
    filename,
    pageCount: pages.length,
    sizeBytes: pdfBytes.byteLength,
  }
}
