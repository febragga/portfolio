import {
  PDFArray,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNumber,
  rgb, pushGraphicsState, popGraphicsState, setCharacterSpacing, rectangle, clip, endPath,
} from 'pdf-lib'
import QRCode from 'qrcode'
import { getDictionary, localizePath } from '../../i18n/index.js'
import {
  collectAssetPlacementMap,
  defaultBrowserAssetLoader,
} from './asset-optimizer.js'
import {
  defaultBrowserFontLoader,
  embedPublicationFonts,
  mmToPt,
  normalizeEditorialText,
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
    // PDF hex strings preserve the exact URI supplied by the asset resolver,
    // including literal parentheses in filenames served by Next.js.
    const uri = Array.from(new TextEncoder().encode(url), byte => byte.toString(16).padStart(2, '0')).join('')
    const linkAnnot = pdfDoc.context.obj({
      Type: PDFName.of('Annot'),
      Subtype: PDFName.of('Link'),
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: PDFName.of('Action'),
        S: PDFName.of('URI'),
        URI: PDFHexString.of(uri),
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
          title: `${publicationDoc.config.showProjectCodes && proj.archiveCode ? `${proj.archiveCode} · ` : ''}${proj.title}`,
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
  pdfDoc.setProducer('Fernando Braga Editorial Publishing Engine V1.0-RC3')
  pdfDoc.setCreator('Fernando Braga Portfolio')
  pdfDoc.setCreationDate(new Date())

  // Embed subsetted Geist & Geist Mono static TTF fonts (FID-02)
  const fontBundle = await embedPublicationFonts(pdfDoc, { loadFontBytes })
  const txt = value => normalizeEditorialText(value, { winAnsiOnly: fontBundle.winAnsiOnly })
  const pageW = mm(format.pageWidthMm)
  const pageH = mm(format.pageHeightMm)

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
  if (pages.some(page => page.resolvedLayout.qrFrame)) {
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

  for (const [index, page] of pages.entries()) {
    checkAborted()
    report('rendering-pages', index + 1, pages.length)
    const pdfPage = pdfPages[index]
    const { imageFrames, textFrames, qrFrame } = page.resolvedLayout
    pdfPage.drawRectangle({ x: 0, y: 0, width: pageW, height: pageH, color: hexToRgb(theme.bg) })
    for (const frame of imageFrames) {
      const { x, y, w, h } = boxTopDownToPdf(frame)
      const embedded = imageCache.get(frame.assetSrc)
      if (!embedded) {
        const label = txt(frame.asset.alt || frame.asset.title || metadata.title)
        const font = fontBundle.fonts.sansRegular
        const size = Math.min(10, w / Math.max(1, font.widthOfTextAtSize(label, 1)))
        pdfPage.drawText(label, { x, y: y + h / 2, size, font, color: hexToRgb(theme.inkDim) })
        continue
      }
      if (frame.isMat) pdfPage.drawRectangle({ x, y, width: w, height: h, color: hexToRgb(theme.mat) })
      const scale = (frame.fit === 'cover' ? Math.max : Math.min)(w / embedded.width, h / embedded.height)
      const width = embedded.width * scale
      const height = embedded.height * scale
      pdfPage.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath())
      pdfPage.drawImage(embedded, { x: x + (w - width) / 2, y: y + (h - height) / 2, width, height })
      pdfPage.pushOperators(popGraphicsState())
    }
    for (const frame of textFrames) {
      const { x, y, w, h } = boxTopDownToPdf(frame)
      const { fontRole, sizePt, trackingEm, lineHeight } = frame.typeToken
      const font = fontBundle.fonts[fontRole]
      pdfPage.pushOperators(pushGraphicsState(), setCharacterSpacing(trackingEm * sizePt))
      frame.lines.forEach((line, row) => {
        const text = frame.href === 'mailto:' ? siteEmail : line
        pdfPage.drawText(txt(text), {
          x, y: y + h - mm(frame.baselineMm) - row * sizePt * lineHeight,
          size: sizePt, font, color: hexToRgb(theme[frame.ink]),
        })
      })
      pdfPage.pushOperators(popGraphicsState())
      const rect = [x, y, x + w, y + h]
      if (frame.target && addInternalGoToAnnotation(pdfDoc, pdfPage, rect, pageByNumber(frame.target), pageH)) {
        internalLinkCount += 1
      }
      if (frame.href) {
        const uri = frame.href === 'mailto:' ? 'mailto:' + siteEmail : new URL(frame.href, siteUrl).href
        if (addUriLinkAnnotation(pdfDoc, pdfPage, rect, uri)) externalLinkCount += 1
      }
    }
    if (qrEmbedded && qrFrame) {
      const { x, y, w, h } = boxTopDownToPdf(qrFrame)
      pdfPage.drawImage(qrEmbedded, { x, y, width: w, height: h })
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
