import { getDictionary, localizePath } from '../../i18n/index.js'
import { measureTextWidthPt, mmToPt, ptToMm, PUBLICATION_TYPE_SCALE, wrapEditorialLines } from './typography.js'

export const isDrawing = asset => Boolean(asset.isTechnical || asset.isResearch)
export const ratio = asset => (asset.width && asset.height ? asset.width / asset.height : asset.aspectRatio || 1.6)

export function computeActualPlacedImageMm(width, height, asset, fit = 'contain') {
  const aspect = ratio(asset || {})
  const widthMm = fit === 'cover' ? Math.max(width, height * aspect) : Math.min(width, height * aspect)
  return { widthMm, heightMm: widthMm / aspect }
}

function formatScale(format) {
  const large = format.pageHeightMm >= 297 && format.pageWidthMm >= 297
  const screen = format.id === 'digital-16-9'
  const scale = { ...PUBLICATION_TYPE_SCALE }
  const sizes = large
    ? { coverTitle: 96, chapterYear: 126, projectTitle: 46, introLead: 16, body: 12, caption: 9, monoMeta: 10, specValue: 10 }
    : screen ? { projectTitle: 38, introLead: 14, body: 11, caption: 8.5 } : {}
  for (const [role, sizePt] of Object.entries(sizes)) scale[role] = { ...scale[role], sizePt }
  return scale
}

export function computePageGeometry(format, { isCover = false, includePageNumbers = true } = {}) {
  const { pageWidthMm, pageHeightMm, marginTopMm: top, marginBottomMm: bottom,
    marginInnerMm: inner, marginOuterMm: outer } = format
  const width = pageWidthMm - inner - outer
  const height = pageHeightMm - top - bottom - (isCover ? 0 : 8)
  return {
    pageWidthMm, pageHeightMm, marginsMm: { top, bottom, inner, outer },
    runningHeadMm: null,
    runningFootMm: isCover || !includePageNumbers ? null : { x: inner, y: pageHeightMm - bottom, width, height: 5 },
    contentBoundsMm: { x: inner, y: top, width, height },
    gutterMm: 5, captionHeightMm: 5, orientation: format.orientation, typeScale: formatScale(format),
  }
}

// Lines and baseline offsets are resolved once in physical units. Neither
// renderer may choose a different wrap point or discard an overflowing line.
export function textFrame(role, text, x, y, width, scale, options = {}) {
  const typeToken = { ...scale[role], ...options.type }
  const { fontRole, trackingEm, lineHeight } = typeToken
  const measure = value => measureTextWidthPt(value, { fontRole, fontSizePt: typeToken.sizePt, trackingEm })
  if (options.fit) typeToken.sizePt *= Math.min(1, mmToPt(width) * 0.96 / Math.max(1, measure(text)))
  if (role === 'projectTitle') {
    const longest = Math.max(...text.split(' ').map(measure))
    typeToken.sizePt *= Math.min(1, mmToPt(width) * 0.96 / longest)
  }
  const lines = wrapEditorialLines(text, {
    fontRole, trackingEm, fontSizePt: typeToken.sizePt, maxWidthPt: mmToPt(width) * 0.97,
  })
  const pitch = ptToMm(typeToken.sizePt * lineHeight)
  return {
    slotId: role, xMm: x, yMm: y, widthMm: width, heightMm: lines.length * pitch,
    naturalWidthMm: ptToMm(Math.max(0, ...lines.map(measure))),
    typeToken, lines, baselineMm: pitch / 2 + ptToMm(typeToken.sizePt * 0.36),
    ink: options.ink || (['caption', 'specValue', 'monoMeta'].includes(role) ? 'inkDim' : 'ink'),
    href: options.href, target: options.target,
  }
}

export function plate(asset, bounds, scale, config, caption = true) {
  const label = caption && config.includeCaptions && (asset.caption || asset.title)
  const fit = !isDrawing(asset) && asset.fit === 'cover' && config.explicitCrop ? 'cover' : 'contain'
  const { x, y, width, height } = bounds
  let cap = label ? textFrame('caption', label, x, y, width, scale) : null
  const available = Math.max(1, height - (cap ? cap.heightMm + 2 : 0))
  const placed = computeActualPlacedImageMm(width, available, asset, fit)
  const w = Math.min(width, placed.widthMm)
  const h = Math.min(available, placed.heightMm)
  const xMm = x + (width - w) / 2
  const yMm = y + (available - h) / 2
  if (cap) {
    const left = Math.min(xMm, x + width - cap.naturalWidthMm)
    cap = { ...cap, xMm: left, widthMm: x + width - left, yMm: yMm + h + 2 }
  }
  return {
    slotId: asset.id, assetId: asset.id, assetSrc: asset.rawSrc || asset.src, asset,
    xMm, yMm, widthMm: w, heightMm: h, placedWidthMm: placed.widthMm, placedHeightMm: placed.heightMm,
    fit, isMat: isDrawing(asset) && config.theme === 'dark-editorial', captionBoxMm: cap,
  }
}

export function chooseCover(document, format, config) {
  const technical = config.presetId === 'technical-portfolio'
  const style = config.coverStyle === 'automatic' ? (technical ? 'architectural' : 'image') : config.coverStyle
  const candidates = []
  if (style !== 'typographic') {
    for (const chapter of document.chapters) {
      for (const project of chapter.projects) {
        for (const asset of project.blocks.flatMap(block => block.media || [])) {
          if (asset.type !== 'image' || asset.broken || isDrawing(asset) !== (style === 'architectural')) continue
          const aim = format.pageWidthMm / (format.pageHeightMm - 44)
          const ppi = (asset.width || 0) * 25.4 / format.pageWidthMm
          const lowResolution = ppi < 120 ? 2.5 : 0
          // Favor a curated hero over pale secondary studies on a dark page.
          const heroWeight = config.theme === 'dark-editorial' ? 3 : 1
          const score = Math.min(1, ppi / 165) * 3 - lowResolution
            - Math.abs(Math.log(aim / ratio(asset))) * 3 + (asset.isHero ? heroWeight : 0)
            + (project.featured ? 1 : 0) + (asset.mediaKind === 'axonometric' ? 2 : 0)
          candidates.push({ asset, score })
        }
      }
    }
  }
  if (!candidates.length && config.coverStyle === 'automatic' && style === 'image') {
    return chooseCover(document, format, { ...config, coverStyle: 'architectural' })
  }
  const asset = candidates.sort((a, b) => b.score - a.score)[0]?.asset
  return {
    layoutId: !asset ? 'P01' : isDrawing(asset) ? 'P03' : 'P02',
    blocks: [{
      ...document.cover[0], media: asset ? [asset] : [],
      variant: asset ? style : 'typographic',
      ruleReason: asset ? asset.title : 'Typographic cover',
    }],
  }
}

export function resolvePageLayout(page, format, config, metadata = {}) {
  const geom = computePageGeometry(format, { ...config, isCover: page.kind === 'cover' })
  const { pageWidthMm: w, pageHeightMm: h, typeScale: scale } = geom
  const { x, y, width, height } = geom.contentBoundsMm
  const p = getDictionary(config.locale).portfolio
  const imageFrames = [...page.composition?.imageFrames || []]
  const textFrames = [...page.composition?.textFrames || []]
  const add = (role, value, left, top, span, opts) => {
    const frame = textFrame(role, value, left, top, span, scale, opts)
    textFrames.push(frame)
    return frame
  }
  const portfolioPath = localizePath(config.locale, '/portfolio')
  let qrFrame = null
  if (page.kind === 'cover') {
    const asset = page.blocks[0]?.media?.[0]
    const portrait = geom.orientation !== 'landscape'
    const naturalBand = asset ? h - w / ratio(asset) : 0
    const minBand = format.pageWidthMm >= 400 ? 59 : 42
    const band = portrait ? Math.max(80, y + w * 0.2 + 25) : naturalBand >= minBand && naturalBand < h * 0.33 ? naturalBand : Math.max(minBand, 48)
    if (asset) {
      const bounds = { x: 0, y: band, width: w, height: h - band }
      const frame = plate(asset, bounds, scale, config, false)
      frame.yMm = h - frame.heightMm
      imageFrames.push(frame)
    }
    const titleW = portrait || !asset ? width : width * 0.65
    const title = add('coverTitle', metadata.title, x, y - 4, titleW, {
      fit: true, type: { sizePt: asset && !portrait ? scale.coverTitle.sizePt : w * 0.53, fontRole: 'sansMedium' },
    })
    const authorX = asset && !portrait ? x + width * 0.68 : x
    const authorY = !asset ? h * 0.68 : portrait
      ? Math.max(title.yMm + title.heightMm + 4, imageFrames[0].yMm - 35)
      : y
    const span = width + x - authorX
    const author = add('coverAuthor', metadata.author, authorX, authorY, span, { type: { sizePt: asset ? 20 : 34 } })
    add('coverSubtitle', metadata.discipline, authorX, authorY + author.heightMm + 1, span)
    add('monoMeta', metadata.chronologicalRange, authorX, authorY + author.heightMm + 7, span)
  } else if (page.kind === 'toc') {
    const narrow = geom.orientation === 'portrait'
    const listX = narrow ? x : x + width * 0.29
    const listY = narrow ? y + 36 : y
    const span = x + width - listX
    const heading = { pt: 'Índice', en: 'Contents', fr: 'Sommaire' }
    add('sectionHeading', heading[config.locale], x, y, narrow ? width : width * 0.26, { fit: true })
    const pitch = Math.min(36, (y + height - listY) / page.tocEntries.length)
    page.tocEntries.forEach((entry, index) => {
      const top = listY + index * pitch
      const chapter = entry.kind === 'chapter'
      const sizePt = Math.min(chapter ? 16 : 24, mmToPt(pitch * 0.61))
      const showImage = page.tocEntries.length <= 9 && entry.thumbnail
      const start = listX + (chapter ? 0 : span * (showImage ? 0.21 : 0.1))
      if (showImage) {
        const cell = { x: listX, y: top, width: span * 0.17, height: pitch * 0.8 }
        imageFrames.push(plate(entry.thumbnail, cell, scale, config, false))
      }
      const rowY = showImage ? top + (pitch * 0.8 - ptToMm(sizePt * 1.2)) / 2 : top
      add(chapter ? 'tocChapter' : 'tocProject', entry.title, start, rowY, x + width - start - 20, {
        fit: true, target: entry.pageNumber, ink: chapter ? 'accent' : 'ink', type: { sizePt },
      })
      if (!chapter) add('monoMeta', String(entry.pageNumber || 0).padStart(2, '0'), x + width - 11, rowY + 1, 11, {
        target: entry.pageNumber, type: { sizePt: 10 },
      })
    })
  } else if (page.kind === 'chapter') {
    add('chapterYear', page.chapter.title, x, y, width, { fit: true })
    add('monoMeta', p.chapterPrefix + ' ' + page.chapter.indexLabel, x, y + height - 7, width * 0.25)
    const names = page.chapter.projects.map(project => project.title).join('   /   ')
    const list = add('tocProject', names, x + width * 0.27, y, width * 0.73)
    if (list.heightMm > height * 0.55) {
      // The complete project list is already present in the index.
      textFrames.pop()
    } else {
      list.yMm = y + height - list.heightMm
    }
  } else if (page.kind === 'colophon') {
    const col = p.colophon
    add('sectionHeading', metadata.author, x, y, width, { type: { sizePt: 54 }, fit: true })
    add('coverAuthor', col.affiliationValue, x, y + 30, width)
    add('coverSubtitle', col.locationsValue, x, y + 38, width)
    const start = y + height * 0.57
    if (config.includeContact) add('tocProject', 'contato@fernandobragaportfolio.com.br', x, start, width - 36, { href: 'mailto:', fit: true })
    if (config.includeWebsiteLink) add('tocProject', 'fernandobragaportfolio.com.br', x, start + 11, width - 36, { href: portfolioPath, fit: true })
    if (config.includeQrCode) qrFrame = { xMm: x + width - 29, yMm: start, widthMm: 29, heightMm: 29 }
    add('monoMeta', [metadata.discipline, metadata.chronologicalRange, metadata.editionLabel, col.typographyValue].join('   /   '), x, y + height - 6, width - 12)
  }
  if (page.isContinuation && page.projectTitle) {
    add('monoMeta', page.projectTitle, x, y - 8, width, { fit: true })
  }
  if (geom.runningFootMm) {
    add('monoMeta', String(page.pageNumber).padStart(2, '0'), x + width - 8, h - format.marginBottomMm - 1, 10).slotId = 'folio'
  }
  for (const frame of imageFrames) {
    if (frame.captionBoxMm) textFrames.push(frame.captionBoxMm)
  }
  if (config.presetId === 'print-edition' && page.pageNumber % 2 === 0) {
    const delta = format.marginOuterMm - format.marginInnerMm
    geom.contentBoundsMm.x += delta
    for (const frame of [...imageFrames, ...textFrames, qrFrame].filter(Boolean)) {
      if (frame.xMm >= x) frame.xMm += delta
    }
  }
  return { ...geom, imageFrames, textFrames, qrFrame }
}
