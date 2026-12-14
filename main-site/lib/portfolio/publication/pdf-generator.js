import {
  PDFArray,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFString,
  rgb,
} from 'pdf-lib'
import QRCode from 'qrcode'
import { getDictionary, localizePath } from '../../i18n/index.js'
import { EDITORIAL_LAYOUTS } from '../types.js'
import {
  collectAssetPlacementMap,
  defaultBrowserAssetLoader,
} from './asset-optimizer.js'
import {
  defaultBrowserFontLoader,
  embedPublicationFonts,
  mmToPt,
  normalizeEditorialText,
  PUBLICATION_TYPE_SCALE,
  wrapEditorialLines,
} from './typography.js'

const mm = mmToPt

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
 * Backward-compatible text normalizer exported by `lib/portfolio/index.js`.
 * Preserves full Unicode PT/EN/FR/typographic characters when embedded Geist is active.
 */
export function sanitizePdfText(input, { winAnsiOnly = false } = {}) {
  return normalizeEditorialText(input, { winAnsiOnly })
}

/**
 * Encodes a Unicode string as UTF-16BE PDFHexString (`FEFF...`) so PDF Outline
 * bookmarks display Portuguese & French diacritics (`Edifício`, `Construção`, `Élévation`, `Œuvre`)
 * faithfully across Adobe Acrobat, Chrome PDF Viewer, Preview, and PDF.js.
 */
function encodePdfUnicodeTitle(text) {
  const clean = normalizeEditorialText(text)
  const hex = ['FEFF']
  for (let i = 0; i < clean.length; i += 1) {
    hex.push(clean.charCodeAt(i).toString(16).toUpperCase().padStart(4, '0'))
  }
  return PDFHexString.of(hex.join(''))
}

/**
 * Appends an annotation ref cleanly onto a PDFPage's `/Annots` array.
 */
function appendAnnotation(pdfDoc, page, annotDict) {
  const annotRef = pdfDoc.context.register(annotDict)
  const existing = page.node.get(PDFName.of('Annots'))
  if (existing && typeof existing.push === 'function') {
    existing.push(annotRef)
  } else {
    page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([annotRef]))
  }
}

/**
 * Adds a clickable external URI link annotation (`/URI`) on a PDF page.
 */
function addUriLinkAnnotation(pdfDoc, page, rect, url) {
  if (!url) return false
  try {
    const linkAnnot = pdfDoc.context.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: PDFName.of('Action'),
        S: PDFName.of('URI'),
        URI: PDFString.of(url),
      },
    })
    appendAnnotation(pdfDoc, page, linkAnnot)
    return true
  } catch {
    return false
  }
}

/**
 * Adds a clickable internal page-jump link annotation (`/GoTo`) on a PDF page.
 */
function addInternalGoToAnnotation(pdfDoc, page, rect, targetPage, targetPageHeight) {
  if (!targetPage) return false
  try {
    const dest = PDFArray.withContext(pdfDoc.context)
    dest.push(targetPage.ref)
    dest.push(PDFName.of('XYZ'))
    dest.push(pdfDoc.context.obj(null))
    dest.push(PDFNumber.of(Math.round(targetPageHeight)))
    dest.push(pdfDoc.context.obj(null))

    const linkAnnot = pdfDoc.context.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: PDFName.of('Action'),
        S: PDFName.of('GoTo'),
        D: dest,
      },
    })
    appendAnnotation(pdfDoc, page, linkAnnot)
    return true
  } catch {
    return false
  }
}

/**
 * Builds a standards-compliant hierarchical PDF Outline Tree (`/Outlines`) with
 * chapter groups and nested project bookmarks pointing to exact final PDF pages (PDF-02).
 *
 * @returns {number} Total outline bookmark nodes created.
 */
function attachPdfOutlineTree(pdfDoc, pdfPages, publicationDoc, dict) {
  const { pages, portfolioDocument, metadata } = publicationDoc
  const p = dict.portfolio
  const pageH = mm(publicationDoc.format.pageHeightMm)

  const pageByNumber = (n) => (n && n >= 1 && n <= pdfPages.length ? pdfPages[n - 1] : null)

  // Construct logical outline tree nodes: { title, pageNumber, children?: [] }
  const tree = []
  const coverPage = pages.find((pg) => pg.kind === 'cover')
  if (coverPage) {
    tree.push({ title: `${metadata.title} — ${metadata.author}`, pageNumber: coverPage.pageNumber })
  }
  const firstToc = pages.find((pg) => pg.kind === 'toc')
  if (firstToc) {
    tree.push({ title: p.tocTitle, pageNumber: firstToc.pageNumber })
  }

  for (const chapter of portfolioDocument.chapters || []) {
    const chPageNum = publicationDoc.navigationMap?.chapters?.[chapter.id]
    const children = []
    for (const proj of chapter.projects || []) {
      const projPageNum = publicationDoc.navigationMap?.projects?.[proj.id]
      if (projPageNum) {
        children.push({
          title: `${proj.archiveCode ? `${proj.archiveCode} · ` : ''}${proj.title}`,
          pageNumber: projPageNum,
        })
      }
    }
    if (chPageNum) {
      tree.push({
        title: `${chapter.indexLabel} — ${chapter.title}`,
        pageNumber: chPageNum,
        children,
      })
    } else if (children.length > 0) {
      tree.push(...children)
    }
  }

  const colophonPageNum = publicationDoc.navigationMap?.colophon
  if (colophonPageNum) {
    tree.push({ title: p.colophon.title, pageNumber: colophonPageNum })
  }

  if (tree.length === 0) return 0

  const outlinesDict = pdfDoc.context.obj({ Type: PDFName.of('Outlines') })
  const outlinesRef = pdfDoc.context.register(outlinesDict)

  let totalNodes = 0

  const buildLevel = (nodes, parentRef) => {
    const entries = nodes
      .map((node) => {
        const target = pageByNumber(node.pageNumber)
        if (!target) return null
        const dest = PDFArray.withContext(pdfDoc.context)
        dest.push(target.ref)
        dest.push(PDFName.of('XYZ'))
        dest.push(pdfDoc.context.obj(null))
        dest.push(PDFNumber.of(Math.round(pageH)))
        dest.push(pdfDoc.context.obj(null))

        const itemDict = pdfDoc.context.obj({
          Title: encodePdfUnicodeTitle(node.title),
          Parent: parentRef,
          Dest: dest,
        })
        const itemRef = pdfDoc.context.register(itemDict)
        totalNodes += 1
        return { node, itemDict, itemRef }
      })
      .filter(Boolean)

    let visibleCount = entries.length

    for (let i = 0; i < entries.length; i += 1) {
      const { node, itemDict, itemRef } = entries[i]
      if (i > 0) itemDict.set(PDFName.of('Prev'), entries[i - 1].itemRef)
      if (i < entries.length - 1) itemDict.set(PDFName.of('Next'), entries[i + 1].itemRef)

      if (node.children && node.children.length > 0) {
        const childResult = buildLevel(node.children, itemRef)
        if (childResult.firstRef) {
          itemDict.set(PDFName.of('First'), childResult.firstRef)
          itemDict.set(PDFName.of('Last'), childResult.lastRef)
          itemDict.set(PDFName.of('Count'), PDFNumber.of(childResult.visibleCount))
          visibleCount += childResult.visibleCount
        }
      }
    }

    return {
      firstRef: entries[0]?.itemRef || null,
      lastRef: entries[entries.length - 1]?.itemRef || null,
      visibleCount,
    }
  }

  const rootLevel = buildLevel(tree, outlinesRef)
  if (rootLevel.firstRef) {
    outlinesDict.set(PDFName.of('First'), rootLevel.firstRef)
    outlinesDict.set(PDFName.of('Last'), rootLevel.lastRef)
    outlinesDict.set(PDFName.of('Count'), PDFNumber.of(rootLevel.visibleCount))
    pdfDoc.catalog.set(PDFName.of('Outlines'), outlinesRef)
    pdfDoc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'))
  }

  return totalNodes
}

/**
 * Generates a genuine, searchable, Geist-embedded, exact-millimeter binary `.pdf`
 * directly from a `PublicationDocument` using `pdf-lib` + `@pdf-lib/fontkit`.
 *
 * Implements:
 *   • FID-01: Consumes unified `resolvedLayout` geometry from `layout-engine.js`
 *   • FID-02: Embeds subsetted Geist (`300`/`400`/`500`) & Geist Mono (`400`/`500`) with full Unicode
 *   • PDF-01: Applies intelligent photographic vs technical/transparent optimization at exact placed PPI
 *   • PDF-02: Attaches hierarchical PDF Bookmarks (`/Outlines`), internal TOC `/GoTo` links,
 *             clickable website/project/mailto links, and full PDF metadata
 *   • QA-03: Deduplicated image embedding + `AbortSignal` cancellation
 */
export async function generatePortfolioPdfBytes(
  publicationDoc,
  {
    loadImageBytes = defaultBrowserAssetLoader,
    loadFontBytes = defaultBrowserFontLoader,
    onProgress = null,
    signal = null,
    siteUrl = 'https://www.fernandobragaportfolio.com.br',
    siteEmail = 'contato@fernandobragaportfolio.com.br',
  } = {},
) {
  const startedAt = Date.now()
  const { config, format, theme, quality, pages, metadata, filename } = publicationDoc
  const dict = getDictionary(config.locale)
  const p = dict.portfolio

  const checkAborted = () => {
    if (signal?.aborted) {
      throw new DOMException('PDF export cancelled by user', 'AbortError')
    }
  }

  const report = (phase, current, total) => {
    if (typeof onProgress === 'function') {
      onProgress({ phase, current, total })
    }
  }

  checkAborted()
  report('initializing', 0, pages.length)

  const pdfDoc = await PDFDocument.create()
  const portfolioUrl = `${siteUrl}${localizePath(config.locale, '/portfolio')}`

  // Full Unicode PDF Metadata
  pdfDoc.setTitle(`${metadata.author} — ${metadata.title} (${metadata.chronologicalRange})`)
  pdfDoc.setAuthor(metadata.author)
  pdfDoc.setSubject(`${metadata.discipline} · ${metadata.editionLabel}`)
  pdfDoc.setKeywords(['architecture', 'urbanism', 'portfolio', metadata.author, metadata.chronologicalRange])
  pdfDoc.setLanguage(config.locale === 'pt' ? 'pt-BR' : config.locale)
  pdfDoc.setProducer('Fernando Braga Editorial Publishing Engine V1.0-RC2')
  pdfDoc.setCreator('Fernando Braga Portfolio')
  pdfDoc.setCreationDate(new Date())

  // Embed subsetted Geist & Geist Mono static TTF fonts (FID-02)
  const fontBundle = await embedPublicationFonts(pdfDoc, { loadFontBytes })
  const { sansLight, sansRegular, sansMedium, monoRegular, monoMedium } = fontBundle.fonts
  const winAnsiOnly = fontBundle.winAnsiOnly
  const txt = (val) => normalizeEditorialText(val, { winAnsiOnly })

  const fontForRole = (role) => {
    if (role === 'sansLight') return sansLight
    if (role === 'sansMedium') return sansMedium
    if (role === 'monoRegular') return monoRegular
    if (role === 'monoMedium') return monoMedium
    return sansRegular
  }

  const wrap = (input, { fontRole = 'sansRegular', sizePt = 9.2, maxWidthPt = 280, trackingEm = 0 }) => wrapEditorialLines(
    input,
    {
      fontRole,
      fontSizePt: sizePt,
      maxWidthPt,
      trackingEm,
      pdfFont: fontForRole(fontRole),
      winAnsiOnly,
    },
  )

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

  // Pre-collect exact maximum placed frame dimensions (mm) for every unique image (PDF-01)
  const placementMap = collectAssetPlacementMap(pages)
  const imageCache = new Map()
  const uniqueImages = []
  const seenSrc = new Set()

  for (const page of pages) {
    for (const block of page.blocks || []) {
      for (const asset of block.media || []) {
        const key = asset.rawSrc || asset.src
        if (asset.type === 'image' && key && !seenSrc.has(key)) {
          seenSrc.add(key)
          uniqueImages.push(asset)
        }
      }
    }
  }

  const assetStats = {
    uniqueImages: uniqueImages.length,
    embeddedImages: 0,
    photographicJpeg: 0,
    technicalPng: 0,
    preservedAlphaPng: 0,
    totalOriginalBytes: 0,
    totalOptimizedBytes: 0,
  }

  for (let i = 0; i < uniqueImages.length; i += 1) {
    checkAborted()
    const asset = uniqueImages[i]
    const key = asset.rawSrc || asset.src
    report('loading-assets', i + 1, uniqueImages.length)
    try {
      const placement = placementMap.get(key) || null
      const loaded = await loadImageBytes(asset, quality, { placement, signal })
      if (loaded?.bytes?.length) {
        const embedded = loaded.kind === 'png'
          ? await pdfDoc.embedPng(loaded.bytes)
          : await pdfDoc.embedJpg(loaded.bytes)
        imageCache.set(key, embedded)
        assetStats.embeddedImages += 1
        assetStats.totalOriginalBytes += loaded.originalBytes || loaded.bytes.length
        assetStats.totalOptimizedBytes += loaded.optimizedBytes || loaded.bytes.length
        if (loaded.kind === 'jpg') assetStats.photographicJpeg += 1
        else if (loaded.preservedAlpha) assetStats.preservedAlphaPng += 1
        else assetStats.technicalPng += 1
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      // Asset unavailable -> clean typographic fallback rendered on plate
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

  // Pre-allocate all PDF pages so internal `/GoTo` TOC links & `/Outlines` point to exact refs
  const pdfPages = pages.map(() => pdfDoc.addPage([pageW, pageH]))
  const pageByNumber = (n) => (n && n >= 1 && n <= pdfPages.length ? pdfPages[n - 1] : null)

  let internalLinkCount = 0
  let externalLinkCount = 0

  // Convert top-down mm coordinates (from `resolvedLayout`) to PDF bottom-up points
  const boxTopDownToPdf = (frame) => ({
    x: mm(frame.xMm),
    y: pageH - mm(frame.yMm + frame.heightMm),
    w: mm(frame.widthMm),
    h: mm(frame.heightMm),
  })

  // Helper: draw image inside exact frame preserving aspect ratio (drawings uncropped on neutral mat)
  const drawAssetInBox = (pdfPage, asset, boxX, boxY, boxW, boxH, captionLabel = null) => {
    const embedded = imageCache.get(asset.rawSrc || asset.src)
    const isMat = Boolean(
      asset.isTechnical || asset.isResearch || asset.surface === 'mat' || asset.surface === 'paper',
    )

    if (!embedded) {
      pdfPage.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: isMat ? cMat : cSurface,
        borderColor: cBorder,
        borderWidth: 0.6,
      })
      const fallbackLines = wrap(asset.caption || asset.title || metadata.title, {
        fontRole: 'sansRegular',
        sizePt: 9,
        maxWidthPt: Math.max(40, boxW - 24),
      })
      fallbackLines.slice(0, 3).forEach((line, li) => {
        pdfPage.drawText(line, {
          x: boxX + 12,
          y: boxY + boxH / 2 - li * 12,
          size: 9,
          font: sansRegular,
          color: cDim,
        })
      })
      return
    }

    const pad = isMat ? mm(3.2) : 0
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
      pdfPage.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: cMat,
        borderColor: cBorder,
        borderWidth: 0.55,
      })
    } else {
      pdfPage.drawRectangle({
        x: offsetX,
        y: offsetY,
        width: drawW,
        height: drawH,
        color: cSurface,
        borderColor: cBorder,
        borderWidth: 0.55,
      })
    }

    pdfPage.drawImage(embedded, {
      x: offsetX,
      y: offsetY,
      width: drawW,
      height: drawH,
    })

    if (config.includeCaptions && (captionLabel || asset.caption || asset.title)) {
      const capY = Math.max(mBot + mm(2), (isMat ? boxY : offsetY) - mm(3.8))
      const leftCap = txt((captionLabel || p.mediaKinds[asset.mediaKind] || asset.mediaKind).toUpperCase())
      const rightCap = txt(asset.caption || asset.title)
      const capLeftX = isMat ? boxX : offsetX
      const capMaxW = isMat ? boxW : drawW

      pdfPage.drawText(leftCap, {
        x: capLeftX,
        y: capY,
        size: PUBLICATION_TYPE_SCALE.caption.sizePt,
        font: monoMedium,
        color: cAccent,
      })
      const leftCapW = monoMedium.widthOfTextAtSize(leftCap, PUBLICATION_TYPE_SCALE.caption.sizePt) + 8
      if (rightCap && capMaxW - leftCapW > 40) {
        const rightLines = wrap(rightCap, {
          fontRole: 'monoRegular',
          sizePt: PUBLICATION_TYPE_SCALE.caption.sizePt,
          maxWidthPt: capMaxW - leftCapW,
        })
        if (rightLines[0]) {
          pdfPage.drawText(rightLines[0], {
            x: capLeftX + leftCapW,
            y: capY,
            size: PUBLICATION_TYPE_SCALE.caption.sizePt,
            font: monoRegular,
            color: cFaint,
          })
        }
      }
    }
  }

  // Helper: running header & footer folio numbers (shared coordinates with `resolvedLayout`)
  const drawRunningChrome = (pdfPage, pageObj) => {
    if (pageObj.kind === 'cover') return

    const headerY = pageH - mTop - mm(3.2)
    const leftText = txt(`${metadata.author.toUpperCase()} · ${metadata.title}`)
    const rightText = txt(
      pageObj.projectTitle
        ? `${pageObj.chapterLabel || ''} / ${pageObj.projectTitle}`
        : (pageObj.chapterLabel || metadata.chronologicalRange),
    )

    pdfPage.drawText(leftText, {
      x: mLeft,
      y: headerY,
      size: PUBLICATION_TYPE_SCALE.runningChrome.sizePt,
      font: monoRegular,
      color: cFaint,
    })
    const rightW = monoRegular.widthOfTextAtSize(rightText, PUBLICATION_TYPE_SCALE.runningChrome.sizePt)
    pdfPage.drawText(rightText, {
      x: pageW - mRight - rightW,
      y: headerY,
      size: PUBLICATION_TYPE_SCALE.runningChrome.sizePt,
      font: monoRegular,
      color: cFaint,
    })

    pdfPage.drawLine({
      start: { x: mLeft, y: pageH - mTop - mm(6.5) },
      end: { x: pageW - mRight, y: pageH - mTop - mm(6.5) },
      thickness: 0.5,
      color: cBorder,
    })

    if (config.includePageNumbers) {
      const ruleY = mBot + mm(6.8)
      const footerY = mBot + mm(2.2)
      pdfPage.drawLine({
        start: { x: mLeft, y: ruleY },
        end: { x: pageW - mRight, y: ruleY },
        thickness: 0.5,
        color: cBorder,
      })

      const pageStr = `${String(pageObj.pageNumber).padStart(3, '0')} / ${String(pages.length).padStart(3, '0')}`
      const numW = monoRegular.widthOfTextAtSize(pageStr, 7.2)
      pdfPage.drawText(pageStr, {
        x: pageW - mRight - numW,
        y: footerY,
        size: 7.2,
        font: monoRegular,
        color: cDim,
      })

      if (pageObj.archiveCode) {
        pdfPage.drawText(txt(pageObj.archiveCode), {
          x: mLeft,
          y: footerY,
          size: 7.2,
          font: monoMedium,
          color: cAccent,
        })
      }
    }
  }

  // Render every physical PublicationPage
  for (let idx = 0; idx < pages.length; idx += 1) {
    checkAborted()
    const pageObj = pages[idx]
    report('rendering-pages', idx + 1, pages.length)

    const pdfPage = pdfPages[idx]
    pdfPage.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: cBg })
    drawRunningChrome(pdfPage, pageObj)

    const geom = pageObj.resolvedLayout
    const contentTopY = pageH - mm(geom.contentBoundsMm.y)
    const contentBottomY = pageH - mm(geom.contentBoundsMm.y + geom.contentBoundsMm.height)
    const isPortrait = format.orientation === 'portrait'

    // --- COVER PAGE ---
    if (pageObj.kind === 'cover') {
      const coverBlock = pageObj.blocks?.[0]
      const coverAsset = coverBlock?.media?.[0] || null
      const coverPlateFrame = geom.imageFrames.find((f) => f.slotId === 'cover-plate')
      const coverTextFrame = geom.textFrames.find((f) => f.slotId === 'cover-text')

      // Top masthead bar
      const mastY = contentTopY - mm(3.5)
      pdfPage.drawText(txt(p.coverEyebrow.toUpperCase()), {
        x: mLeft,
        y: mastY,
        size: 7.6,
        font: monoMedium,
        color: cAccent,
      })
      const edStr = txt(`${metadata.editionLabel} · ${metadata.chronologicalRange}`)
      pdfPage.drawText(edStr, {
        x: pageW - mRight - monoRegular.widthOfTextAtSize(edStr, 7.6),
        y: mastY,
        size: 7.6,
        font: monoRegular,
        color: cFaint,
      })
      pdfPage.drawLine({
        start: { x: mLeft, y: mastY - mm(3.5) },
        end: { x: pageW - mRight, y: mastY - mm(3.5) },
        thickness: 0.55,
        color: cBorder,
      })

      const textBox = coverTextFrame
        ? boxTopDownToPdf(coverTextFrame)
        : { x: mLeft, y: contentBottomY, w: isPortrait ? contentW : contentW * 0.43, h: contentTopY - contentBottomY - mm(14) }

      const titleSize = isPortrait ? 38 : 42
      let curY = textBox.y + textBox.h - mm(14)

      pdfPage.drawText(txt(metadata.title), {
        x: textBox.x,
        y: curY,
        size: titleSize,
        font: sansLight,
        color: cInk,
      })
      curY -= mm(11.5)
      pdfPage.drawText(txt(metadata.author), {
        x: textBox.x,
        y: curY,
        size: PUBLICATION_TYPE_SCALE.coverAuthor.sizePt,
        font: sansMedium,
        color: cInk,
      })
      curY -= mm(5.8)
      pdfPage.drawText(txt(metadata.discipline.toUpperCase()), {
        x: textBox.x,
        y: curY,
        size: 7.6,
        font: monoRegular,
        color: cFaint,
      })
      curY -= mm(9.5)

      const subLines = wrap(p.coverSubtitle, {
        fontRole: 'sansRegular',
        sizePt: PUBLICATION_TYPE_SCALE.coverSubtitle.sizePt,
        maxWidthPt: textBox.w,
      })
      subLines.slice(0, 4).forEach((line, li) => {
        pdfPage.drawText(line, {
          x: textBox.x,
          y: curY - li * 14,
          size: PUBLICATION_TYPE_SCALE.coverSubtitle.sizePt,
          font: sansRegular,
          color: cDim,
        })
      })

      // Bottom footer block inside left/top text column (strictly never overlapping plate or QR)
      const qrSize = qrEmbedded ? mm(17) : 0
      const footerTopY = textBox.y + Math.max(mm(20), qrSize + mm(3))
      const statLine = txt(
        `${String(metadata.totalChapters).padStart(2, '0')} ${p.tocChaptersLabel} · `
        + `${String(metadata.totalProjects).padStart(2, '0')} ${p.tocProjectsLabel} · `
        + `${String(pages.length).padStart(2, '0')} pp.`,
      )
      pdfPage.drawText(statLine, {
        x: textBox.x,
        y: footerTopY,
        size: 7.4,
        font: monoRegular,
        color: cFaint,
      })
      pdfPage.drawLine({
        start: { x: textBox.x, y: footerTopY - mm(3.2) },
        end: { x: textBox.x + textBox.w, y: footerTopY - mm(3.2) },
        thickness: 0.45,
        color: cBorder,
      })

      if (config.includeWebsiteLink) {
        const displayUrl = portfolioUrl.replace(/^https?:\/\//, '')
        const urlMaxW = Math.max(80, textBox.w - (qrSize ? qrSize + mm(4) : 0))
        const urlSize = monoRegular.widthOfTextAtSize(displayUrl, 7.0) <= urlMaxW ? 7.0 : 6.1
        const urlLines = wrap(displayUrl, {
          fontRole: 'monoRegular',
          sizePt: urlSize,
          maxWidthPt: urlMaxW,
        })
        const urlY = textBox.y + mm(3.5)
        urlLines.slice(0, 2).forEach((line, li) => {
          pdfPage.drawText(line, {
            x: textBox.x,
            y: urlY + (urlLines.length > 1 ? (1 - li) * 9.0 : 0),
            size: urlSize,
            font: monoRegular,
            color: cAccent,
          })
        })
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [textBox.x, urlY - 2, textBox.x + urlMaxW, urlY + 18], portfolioUrl)) {
          externalLinkCount += 1
        }
      }

      if (qrEmbedded) {
        const qrX = textBox.x + textBox.w - qrSize
        const qrY = textBox.y + mm(1.5)
        pdfPage.drawRectangle({
          x: qrX - 2,
          y: qrY - 2,
          width: qrSize + 4,
          height: qrSize + 4,
          color: rgb(1, 1, 1),
          borderColor: cBorder,
          borderWidth: 0.45,
        })
        pdfPage.drawImage(qrEmbedded, { x: qrX, y: qrY, width: qrSize, height: qrSize })
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [qrX, qrY, qrX + qrSize, qrY + qrSize], portfolioUrl)) {
          externalLinkCount += 1
        }
      }

      if (coverAsset && coverPlateFrame) {
        const pBox = boxTopDownToPdf(coverPlateFrame)
        drawAssetInBox(pdfPage, coverAsset, pBox.x, pBox.y, pBox.w, pBox.h, p.coverFeaturedPlateLabel)
      }
      continue
    }

    // --- TABLE OF CONTENTS PAGE (with live clickable internal `/GoTo` links!) ---
    if (pageObj.kind === 'toc') {
      let curY = contentTopY - mm(3)
      pdfPage.drawText(txt(p.tocEyebrow.toUpperCase()), {
        x: mLeft,
        y: curY,
        size: 7.5,
        font: monoMedium,
        color: cAccent,
      })
      curY -= mm(9.5)
      pdfPage.drawText(txt(p.tocTitle), {
        x: mLeft,
        y: curY,
        size: PUBLICATION_TYPE_SCALE.sectionHeading.sizePt,
        font: sansLight,
        color: cInk,
      })
      curY -= mm(8.5)

      for (const entry of pageObj.tocEntries || []) {
        const targetPdfPage = pageByNumber(entry.pageNumber)
        const pageStr = entry.pageNumber ? String(entry.pageNumber).padStart(3, '0') : '—'

        if (entry.kind === 'chapter') {
          curY -= mm(3.2)
          const rowTopY = curY + 9
          const rowBotY = curY - 4
          pdfPage.drawText(txt(entry.indexLabel), {
            x: mLeft,
            y: curY,
            size: 8.5,
            font: monoMedium,
            color: cAccent,
          })
          pdfPage.drawText(txt(entry.title), {
            x: mLeft + mm(12),
            y: curY,
            size: PUBLICATION_TYPE_SCALE.tocChapter.sizePt,
            font: sansMedium,
            color: cInk,
          })
          const numW = monoMedium.widthOfTextAtSize(pageStr, 8.5)
          pdfPage.drawText(pageStr, {
            x: pageW - mRight - numW,
            y: curY,
            size: 8.5,
            font: monoMedium,
            color: cAccent,
          })
          pdfPage.drawLine({
            start: { x: mLeft, y: curY - mm(2.2) },
            end: { x: pageW - mRight, y: curY - mm(2.2) },
            thickness: 0.65,
            color: cBorder,
          })
          if (addInternalGoToAnnotation(pdfDoc, pdfPage, [mLeft, rowBotY, pageW - mRight, rowTopY], targetPdfPage, pageH)) {
            internalLinkCount += 1
          }
          curY -= mm(6.8)
        } else {
          const rowTopY = curY + 8
          const rowBotY = curY - 3.5
          pdfPage.drawText(txt(entry.archiveCode || ''), {
            x: mLeft + mm(4),
            y: curY,
            size: 7.4,
            font: monoRegular,
            color: cFaint,
          })
          pdfPage.drawText(txt(entry.title), {
            x: mLeft + mm(24),
            y: curY,
            size: PUBLICATION_TYPE_SCALE.tocProject.sizePt,
            font: sansRegular,
            color: cInk,
          })
          if (entry.category) {
            const catText = txt(entry.category.toUpperCase())
            const catW = monoRegular.widthOfTextAtSize(catText, 6.8)
            pdfPage.drawText(catText, {
              x: pageW - mRight - mm(14) - catW,
              y: curY + 0.5,
              size: 6.8,
              font: monoRegular,
              color: cFaint,
            })
          }
          const numW = monoRegular.widthOfTextAtSize(pageStr, 8)
          pdfPage.drawText(pageStr, {
            x: pageW - mRight - numW,
            y: curY,
            size: 8,
            font: monoRegular,
            color: cDim,
          })
          pdfPage.drawLine({
            start: { x: mLeft + mm(4), y: curY - mm(1.8) },
            end: { x: pageW - mRight, y: curY - mm(1.8) },
            thickness: 0.35,
            color: cBorder,
          })
          if (addInternalGoToAnnotation(pdfDoc, pdfPage, [mLeft + mm(4), rowBotY, pageW - mRight, rowTopY], targetPdfPage, pageH)) {
            internalLinkCount += 1
          }
          curY -= mm(6.2)
        }
      }
      continue
    }

    // --- CHAPTER OPENING PAGE ---
    if (pageObj.kind === 'chapter' && pageObj.chapter) {
      const ch = pageObj.chapter
      let curY = contentTopY - mm(10)
      pdfPage.drawText(txt(`${p.chapterPrefix.toUpperCase()} ${ch.indexLabel}`), {
        x: mLeft,
        y: curY,
        size: 8,
        font: monoMedium,
        color: cAccent,
      })
      curY -= mm(24)
      pdfPage.drawText(txt(ch.isUndated ? ch.label : String(ch.year)), {
        x: mLeft,
        y: curY,
        size: PUBLICATION_TYPE_SCALE.chapterYear.sizePt,
        font: sansLight,
        color: cInk,
      })
      curY -= mm(10)
      pdfPage.drawLine({
        start: { x: mLeft, y: curY },
        end: { x: pageW - mRight, y: curY },
        thickness: 0.65,
        color: cBorder,
      })
      curY -= mm(9)

      ch.projects.forEach((proj, pi) => {
        if (curY < contentBottomY + mm(8)) return
        const projPageNum = publicationDoc.navigationMap?.projects?.[proj.id]
        const targetPdfPage = pageByNumber(projPageNum)
        const numLabel = String(pi + 1).padStart(2, '0')
        pdfPage.drawText(numLabel, { x: mLeft, y: curY, size: 8, font: monoMedium, color: cAccent })
        pdfPage.drawText(txt(proj.title), { x: mLeft + mm(12), y: curY, size: 11, font: sansRegular, color: cInk })
        const metaStr = txt((proj.category || proj.projectType || '').toUpperCase())
        const metaW = monoRegular.widthOfTextAtSize(metaStr, 7.2)
        pdfPage.drawText(metaStr, { x: pageW - mRight - mm(14) - metaW, y: curY + 1, size: 7.2, font: monoRegular, color: cFaint })
        if (projPageNum) {
          const pStr = String(projPageNum).padStart(3, '0')
          const pW = monoRegular.widthOfTextAtSize(pStr, 7.8)
          pdfPage.drawText(pStr, { x: pageW - mRight - pW, y: curY + 0.5, size: 7.8, font: monoRegular, color: cDim })
          if (addInternalGoToAnnotation(pdfDoc, pdfPage, [mLeft, curY - 3, pageW - mRight, curY + 10], targetPdfPage, pageH)) {
            internalLinkCount += 1
          }
        }
        curY -= mm(8.2)
      })
      continue
    }

    // --- COLOPHON PAGE (with clickable website & mailto links + safe QR positioning) ---
    if (pageObj.kind === 'colophon') {
      let curY = contentTopY - mm(6)
      pdfPage.drawText(txt(p.colophon.eyebrow.toUpperCase()), {
        x: mLeft,
        y: curY,
        size: 7.8,
        font: monoMedium,
        color: cAccent,
      })
      curY -= mm(9.5)
      pdfPage.drawText(txt(p.colophon.title), {
        x: mLeft,
        y: curY,
        size: PUBLICATION_TYPE_SCALE.sectionHeading.sizePt,
        font: sansLight,
        color: cInk,
      })
      curY -= mm(9)

      const stmtLines = wrap(p.colophon.statement, {
        fontRole: 'sansRegular',
        sizePt: 9.8,
        maxWidthPt: Math.min(contentW, mm(155)),
      })
      stmtLines.forEach((line) => {
        pdfPage.drawText(line, { x: mLeft, y: curY, size: 9.8, font: sansRegular, color: cDim })
        curY -= 14.5
      })

      curY -= mm(6)
      pdfPage.drawLine({
        start: { x: mLeft, y: curY },
        end: { x: pageW - mRight, y: curY },
        thickness: 0.55,
        color: cBorder,
      })
      curY -= mm(7)

      const rows = [
        { label: p.colophon.authorLabel, value: p.colophon.authorValue },
        { label: p.colophon.affiliationLabel, value: p.colophon.affiliationValue },
        { label: p.colophon.locationsLabel, value: p.colophon.locationsValue },
        { label: p.colophon.editionLabel, value: `${metadata.editionLabel} · ${metadata.chronologicalRange}` },
        { label: p.colophon.typographyLabel, value: p.colophon.typographyValue },
        ...(config.includeWebsiteLink ? [{ label: p.colophon.websiteLabel, value: portfolioUrl, href: portfolioUrl }] : []),
        ...(config.includeContact && siteEmail ? [{ label: p.colophon.contactLabel, value: siteEmail, href: `mailto:${siteEmail}` }] : []),
      ]

      const colW = isPortrait ? contentW : (contentW - mm(12)) / 2
      rows.forEach((row, ri) => {
        const col = isPortrait ? 0 : ri % 2
        const rIdx = isPortrait ? ri : Math.floor(ri / 2)
        const rx = mLeft + col * (colW + mm(12))
        const ry = curY - rIdx * mm(13)
        if (ry < contentBottomY + mm(24)) return

        pdfPage.drawText(txt(row.label.toUpperCase()), {
          x: rx,
          y: ry,
          size: 6.8,
          font: monoRegular,
          color: cFaint,
        })
        const valText = txt(row.value)
        pdfPage.drawText(valText, {
          x: rx,
          y: ry - mm(4.2),
          size: 8.8,
          font: sansRegular,
          color: row.href ? cAccent : cInk,
        })
        if (row.href) {
          const valW = Math.min(colW, sansRegular.widthOfTextAtSize(valText, 8.8) + 4)
          if (addUriLinkAnnotation(pdfDoc, pdfPage, [rx, ry - mm(5.5), rx + valW, ry - mm(1)], row.href)) {
            externalLinkCount += 1
          }
        }
      })

      if (qrEmbedded) {
        const qrSize = mm(20)
        const qrX = pageW - mRight - qrSize
        const qrY = contentBottomY + mm(2)
        pdfPage.drawRectangle({
          x: qrX - 2,
          y: qrY - 2,
          width: qrSize + 4,
          height: qrSize + 4,
          color: rgb(1, 1, 1),
          borderColor: cBorder,
          borderWidth: 0.45,
        })
        pdfPage.drawImage(qrEmbedded, { x: qrX, y: qrY, width: qrSize, height: qrSize })
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [qrX, qrY, qrX + qrSize, qrY + qrSize], portfolioUrl)) {
          externalLinkCount += 1
        }
      }
      continue
    }

    // --- PROJECT BLOCK PAGES (aligned with unified `resolvedLayout`) ---
    const block = pageObj.blocks?.[0]
    if (!block) continue

    if (block.layout === EDITORIAL_LAYOUTS.HERO_SPREAD) {
      const projectUrl = `${siteUrl}${localizePath(config.locale, `/projetos/${pageObj.project.slug}`)}`
      const headTopY = contentTopY - mm(3)
      pdfPage.drawText(
        txt(`${pageObj.project.archiveCode} · ${pageObj.project.projectType.toUpperCase()} · ${pageObj.project.yearLabel}`),
        { x: mLeft, y: headTopY, size: 7.4, font: monoMedium, color: cAccent },
      )
      const titleY = headTopY - mm(8.5)
      const titleText = txt(block.title || pageObj.project.title)
      pdfPage.drawText(titleText, {
        x: mLeft,
        y: titleY,
        size: PUBLICATION_TYPE_SCALE.projectTitle.sizePt,
        font: sansLight,
        color: cInk,
      })

      // Clickable link on project title -> original project page on website (PDF-02)
      if (config.includeWebsiteLink) {
        const titleW = Math.min(contentW * 0.72, sansLight.widthOfTextAtSize(titleText, PUBLICATION_TYPE_SCALE.projectTitle.sizePt))
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [mLeft, titleY - 3, mLeft + titleW, titleY + 20], projectUrl)) {
          externalLinkCount += 1
        }
        const linkBadge = txt(`${p.viewFullProject} ↗`)
        const badgeW = monoRegular.widthOfTextAtSize(linkBadge, 6.8)
        pdfPage.drawText(linkBadge, {
          x: pageW - mRight - badgeW,
          y: headTopY,
          size: 6.8,
          font: monoRegular,
          color: cAccent,
        })
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [pageW - mRight - badgeW - 2, headTopY - 2, pageW - mRight, headTopY + 9], projectUrl)) {
          externalLinkCount += 1
        }
      }

      const metaLine = txt([pageObj.project.category, pageObj.project.location].filter(Boolean).join(' · ').toUpperCase())
      if (metaLine) {
        const metaW = monoRegular.widthOfTextAtSize(metaLine, 7.0)
        pdfPage.drawText(metaLine, {
          x: pageW - mRight - metaW,
          y: titleY + 3,
          size: 7.0,
          font: monoRegular,
          color: cFaint,
        })
      }

      const heroFrame = geom.imageFrames.find((f) => f.slotId === 'hero-plate')
      if (block.media?.[0] && heroFrame) {
        const pBox = boxTopDownToPdf(heroFrame)
        drawAssetInBox(pdfPage, block.media[0], pBox.x, pBox.y, pBox.w, pBox.h, `${p.platePrefix} 01`)
      } else {
        const leadLines = wrap(block.lead || pageObj.project.description, {
          fontRole: 'sansMedium',
          sizePt: 11.5,
          maxWidthPt: Math.min(contentW, mm(140)),
        })
        leadLines.forEach((line, li) => {
          pdfPage.drawText(line, {
            x: mLeft,
            y: titleY - mm(14) - li * 16,
            size: 11.5,
            font: sansMedium,
            color: cDim,
          })
        })
      }
      continue
    }

    if (block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION) {
      const specsFrame = geom.textFrames.find((f) => f.slotId === 'intro-specs')
      const proseFrame = geom.textFrames.find((f) => f.slotId === 'intro-prose')
      const companionFrame = geom.imageFrames.find((f) => f.slotId === 'intro-companion')

      // Specs column
      if (specsFrame && config.includeSpecs && block.specs?.length > 0) {
        const sBox = boxTopDownToPdf(specsFrame)
        let sy = sBox.y + sBox.h - mm(3)
        pdfPage.drawText(txt((block.eyebrow || p.sections.introduction).toUpperCase()), {
          x: sBox.x,
          y: sy,
          size: 7.4,
          font: monoMedium,
          color: cAccent,
        })
        sy -= mm(5.5)

        for (const spec of block.specs) {
          if (sy < sBox.y + mm(4)) break
          pdfPage.drawLine({
            start: { x: sBox.x, y: sy + mm(2) },
            end: { x: sBox.x + sBox.w, y: sy + mm(2) },
            thickness: 0.4,
            color: cBorder,
          })
          pdfPage.drawText(txt(spec.label.toUpperCase()), {
            x: sBox.x,
            y: sy - mm(1.5),
            size: 6.6,
            font: monoRegular,
            color: cFaint,
          })
          const valLines = wrap(spec.value, {
            fontRole: 'sansRegular',
            sizePt: PUBLICATION_TYPE_SCALE.specValue.sizePt,
            maxWidthPt: sBox.w,
          })
          valLines.forEach((line, li) => {
            pdfPage.drawText(line, {
              x: sBox.x,
              y: sy - mm(5.0) - li * 11.4,
              size: PUBLICATION_TYPE_SCALE.specValue.sizePt,
              font: sansRegular,
              color: cInk,
            })
          })
          sy -= mm(9.6) + Math.max(0, valLines.length - 1) * 11.4
        }
      }

      // Prose column (metric-verified to fit strictly inside `proseFrame`!)
      if (proseFrame) {
        const tBox = boxTopDownToPdf(proseFrame)
        let py = tBox.y + tBox.h - mm(3)
        if (!specsFrame) {
          pdfPage.drawText(txt((block.eyebrow || p.sections.introduction).toUpperCase()), {
            x: tBox.x,
            y: py,
            size: 7.4,
            font: monoMedium,
            color: cAccent,
          })
          py -= mm(6.5)
        }

        if (block.lead) {
          const leadLines = wrap(block.lead, {
            fontRole: 'sansMedium',
            sizePt: PUBLICATION_TYPE_SCALE.introLead.sizePt,
            maxWidthPt: tBox.w,
          })
          for (const line of leadLines) {
            if (py < tBox.y + 4) break
            pdfPage.drawText(line, {
              x: tBox.x,
              y: py,
              size: PUBLICATION_TYPE_SCALE.introLead.sizePt,
              font: sansMedium,
              color: cInk,
            })
            py -= PUBLICATION_TYPE_SCALE.introLead.sizePt * PUBLICATION_TYPE_SCALE.introLead.lineHeight
          }
          py -= mm(3.2)
        }

        for (const para of block.paragraphs || []) {
          const lines = wrap(para, {
            fontRole: 'sansRegular',
            sizePt: PUBLICATION_TYPE_SCALE.body.sizePt,
            maxWidthPt: tBox.w,
          })
          for (const line of lines) {
            if (py < tBox.y + 2) break
            pdfPage.drawText(line, {
              x: tBox.x,
              y: py,
              size: PUBLICATION_TYPE_SCALE.body.sizePt,
              font: sansRegular,
              color: cDim,
            })
            py -= PUBLICATION_TYPE_SCALE.body.sizePt * PUBLICATION_TYPE_SCALE.body.lineHeight
          }
          py -= mm(3.0)
        }
      }

      if (companionFrame && block.media?.[0]) {
        const cBox = boxTopDownToPdf(companionFrame)
        drawAssetInBox(
          pdfPage,
          block.media[0],
          cBox.x,
          cBox.y,
          cBox.w,
          cBox.h,
          `${p.figurePrefix} ${String(block.order || 1).padStart(2, '0')}`,
        )
      }
      continue
    }

    // --- GENERAL PLATES / DIPTYCH / TECHNICAL / RESEARCH / TEXT-IMAGE PAGES ---
    if (block.eyebrow) {
      pdfPage.drawText(txt(block.eyebrow.toUpperCase()), {
        x: mLeft,
        y: contentTopY - mm(3),
        size: 7.4,
        font: monoMedium,
        color: cAccent,
      })
    }

    const copyFrame = geom.textFrames.find((f) => f.slotId === 'section-copy')
    if (copyFrame && block.paragraphs?.length > 0) {
      const cBox = boxTopDownToPdf(copyFrame)
      let py = cBox.y + cBox.h - mm(3)
      for (const para of block.paragraphs) {
        const lines = wrap(para, {
          fontRole: 'sansRegular',
          sizePt: PUBLICATION_TYPE_SCALE.body.sizePt,
          maxWidthPt: cBox.w,
        })
        for (const line of lines) {
          if (py < cBox.y + 2) break
          pdfPage.drawText(line, {
            x: cBox.x,
            y: py,
            size: PUBLICATION_TYPE_SCALE.body.sizePt,
            font: sansRegular,
            color: cDim,
          })
          py -= PUBLICATION_TYPE_SCALE.body.sizePt * PUBLICATION_TYPE_SCALE.body.lineHeight
        }
        py -= mm(2.8)
      }
    }

    const images = (block.media || []).filter((m) => m.type === 'image').slice(0, 4)
    geom.imageFrames.forEach((frame, fIdx) => {
      const asset = images[fIdx]
      if (!asset) return
      const pBox = boxTopDownToPdf(frame)
      drawAssetInBox(
        pdfPage,
        asset,
        pBox.x,
        pBox.y,
        pBox.w,
        pBox.h,
        `${p.figurePrefix} ${String(block.order || 1).padStart(2, '0')}.${fIdx + 1}`,
      )
    })

    if (block.documents?.length > 0 && images.length === 0) {
      let dy = contentTopY - mm(14)
      for (let dIdx = 0; dIdx < block.documents.length; dIdx += 1) {
        const docItem = block.documents[dIdx]
        if (dy < contentBottomY + mm(14)) break
        const cardH = mm(14)
        pdfPage.drawRectangle({
          x: mLeft,
          y: dy - cardH,
          width: contentW,
          height: cardH,
          color: cSurface,
          borderColor: cBorder,
          borderWidth: 0.5,
        })
        pdfPage.drawText(txt(`DOC ${String(dIdx + 1).padStart(2, '0')} · PDF`), {
          x: mLeft + mm(4),
          y: dy - mm(5),
          size: 7.0,
          font: monoMedium,
          color: cAccent,
        })
        pdfPage.drawText(txt(docItem.title), {
          x: mLeft + mm(4),
          y: dy - mm(10.5),
          size: 9.2,
          font: sansRegular,
          color: cInk,
        })
        const docUrl = `${siteUrl}${docItem.encodedSrc || docItem.src}`
        if (addUriLinkAnnotation(pdfDoc, pdfPage, [mLeft, dy - cardH, mLeft + contentW, dy], docUrl)) {
          externalLinkCount += 1
        }
        dy -= cardH + mm(3.5)
      }
    }
  }

  // Attach Hierarchical PDF Outline Tree / Bookmarks (PDF-02)
  const bookmarkCount = attachPdfOutlineTree(pdfDoc, pdfPages, publicationDoc, dict)

  checkAborted()
  report('finalizing', pages.length, pages.length)
  const bytes = await pdfDoc.save({ useObjectStreams: true })

  return {
    bytes,
    filename,
    pageCount: pages.length,
    sizeBytes: bytes.length,
    fontMode: fontBundle.mode,
    embeddedFonts: fontBundle.embeddedFontNames,
    bookmarkCount,
    internalLinkCount,
    externalLinkCount,
    assetStats,
    durationMs: Date.now() - startedAt,
  }
}
