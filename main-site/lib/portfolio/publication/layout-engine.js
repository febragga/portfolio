import { EDITORIAL_LAYOUTS } from '../types.js'
import { PUBLICATION_TYPE_SCALE, ptToMm } from './typography.js'

/**
 * Unified Resolved Publication Layout Engine (FID-01)
 *
 * Computes exact physical millimeter (`mm`) geometry and typographic roles for every
 * `PublicationPage`. Consumed identically by:
 *   • HTML Live Preview (`PublicationPageView` isPreview)
 *   • Dedicated Print Route (`/portfolio/print`)
 *   • Binary PDF Renderer (`pdf-generator.js`)
 *   • Intelligent Asset Optimizer (computes exact placed physical frame width for target PPI)
 */

const RUNNING_HEAD_MM = 7.5
const RUNNING_FOOT_MM = 7.5
const CHROME_GAP_MM = 3.5
const CAPTION_HEIGHT_MM = 5.2
const GUTTER_MM = 6.0

/**
 * Computes the actual rendered image box inside a frame box given `contain` vs `cover`
 * and the asset's intrinsic aspect ratio. Used for true physical PPI calculation (PDF-01).
 */
export function computeActualPlacedImageMm(frameWidthMm, frameHeightMm, asset, fit = 'contain') {
  const safeW = Math.max(10, frameWidthMm)
  const safeH = Math.max(10, frameHeightMm)
  const ratio = asset?.width && asset?.height
    ? asset.width / asset.height
    : (asset?.aspectRatio || 16 / 10)

  if (fit === 'cover') {
    return { widthMm: safeW, heightMm: safeH }
  }

  const frameRatio = safeW / safeH
  if (ratio >= frameRatio) {
    return { widthMm: safeW, heightMm: safeW / ratio }
  }
  return { widthMm: safeH * ratio, heightMm: safeH }
}

/**
 * Computes the page-level millimeter bounding boxes for margins, running header,
 * running footer, and usable content frame.
 */
export function computePageGeometry(formatSpec, { isCover = false, includePageNumbers = true } = {}) {
  const widthMm = formatSpec.pageWidthMm
  const heightMm = formatSpec.pageHeightMm
  const mTop = formatSpec.marginTopMm
  const mBot = formatSpec.marginBottomMm
  const mInner = formatSpec.marginInnerMm
  const mOuter = formatSpec.marginOuterMm

  const contentX = mInner
  const contentW = widthMm - mInner - mOuter

  const headReserve = isCover ? 0 : RUNNING_HEAD_MM + CHROME_GAP_MM
  const footReserve = isCover || !includePageNumbers ? 0 : RUNNING_FOOT_MM + CHROME_GAP_MM

  const contentY = mTop + headReserve
  const contentH = Math.max(40, heightMm - mTop - mBot - headReserve - footReserve)

  return {
    pageWidthMm: widthMm,
    pageHeightMm: heightMm,
    marginsMm: { top: mTop, bottom: mBot, inner: mInner, outer: mOuter },
    runningHeadMm: isCover
      ? null
      : { x: contentX, y: mTop, width: contentW, height: RUNNING_HEAD_MM },
    runningFootMm: isCover || !includePageNumbers
      ? null
      : { x: contentX, y: heightMm - mBot - RUNNING_FOOT_MM, width: contentW, height: RUNNING_FOOT_MM },
    contentBoundsMm: {
      x: contentX,
      y: contentY,
      width: contentW,
      height: contentH,
    },
    gutterMm: GUTTER_MM,
    captionHeightMm: CAPTION_HEIGHT_MM,
    orientation: formatSpec.orientation,
  }
}

/**
 * Computes exact millimeter frames for every image and text slot on a given PublicationPage.
 * Attaching this resolved layout to each page guarantees HTML Preview, Print, and PDF
 * share exact proportions, image fit modes, typography scale, and physical PPI calculations.
 */
export function resolvePageLayout(page, formatSpec, config) {
  const isCover = page.kind === 'cover'
  const geom = computePageGeometry(formatSpec, {
    isCover,
    includePageNumbers: config.includePageNumbers,
  })
  const { x, y, width, height } = geom.contentBoundsMm
  const isPortrait = formatSpec.orientation === 'portrait'
  const captionH = config.includeCaptions ? CAPTION_HEIGHT_MM : 0
  const imageFrames = []
  const textFrames = []

  const pushImageFrame = (slotId, asset, boxX, boxY, boxW, boxH) => {
    if (!asset || asset.type !== 'image') return
    const isMat = Boolean(
      asset.isTechnical || asset.isResearch || asset.surface === 'mat' || asset.surface === 'paper',
    )
    const fit = isMat ? 'contain' : 'contain'
    const innerPad = isMat ? 2.2 : 0
    const imgBoxW = Math.max(10, boxW - innerPad * 2)
    const imgBoxH = Math.max(10, boxH - captionH - innerPad * 2)
    const placed = computeActualPlacedImageMm(imgBoxW, imgBoxH, asset, fit)

    imageFrames.push({
      slotId,
      assetId: asset.id || asset.rawSrc,
      assetSrc: asset.rawSrc || asset.src,
      xMm: boxX,
      yMm: boxY,
      widthMm: boxW,
      heightMm: Math.max(12, boxH - captionH),
      captionBoxMm: captionH > 0
        ? { xMm: boxX, yMm: boxY + Math.max(12, boxH - captionH) + 1.0, widthMm: boxW, heightMm: captionH }
        : null,
      placedWidthMm: placed.widthMm,
      placedHeightMm: placed.heightMm,
      fit,
      isMat,
      surface: isMat ? 'mat' : 'surface',
    })
  }

  const block = page.blocks?.[0]

  if (page.kind === 'cover') {
    const topBandH = 8.5
    const bodyY = y + topBandH + 5
    const bodyH = Math.max(40, height - topBandH - 5)
    const coverAsset = block?.media?.[0] || null

    if (isPortrait) {
      const textH = Math.min(bodyH * 0.44, 108)
      const imgY = bodyY + textH + 6
      const imgH = Math.max(40, bodyH - textH - 6)
      textFrames.push({
        slotId: 'cover-text',
        xMm: x,
        yMm: bodyY,
        widthMm: width,
        heightMm: textH,
        typeToken: PUBLICATION_TYPE_SCALE.coverTitle,
      })
      if (coverAsset) {
        pushImageFrame('cover-plate', coverAsset, x, imgY, width, imgH)
      }
    } else {
      const leftW = width * 0.43
      const rightW = width - leftW - GUTTER_MM * 1.3
      textFrames.push({
        slotId: 'cover-text',
        xMm: x,
        yMm: bodyY,
        widthMm: leftW,
        heightMm: bodyH,
        typeToken: PUBLICATION_TYPE_SCALE.coverTitle,
      })
      if (coverAsset) {
        pushImageFrame('cover-plate', coverAsset, x + leftW + GUTTER_MM * 1.3, bodyY, rightW, bodyH)
      }
    }
  } else if (page.kind === 'project-block' && block) {
    if (block.layout === EDITORIAL_LAYOUTS.HERO_SPREAD) {
      const headerH = 22
      textFrames.push({
        slotId: 'hero-header',
        xMm: x,
        yMm: y,
        widthMm: width,
        heightMm: headerH,
        typeToken: PUBLICATION_TYPE_SCALE.projectTitle,
      })
      if (block.media?.[0]) {
        pushImageFrame('hero-plate', block.media[0], x, y + headerH + 4, width, height - headerH - 4)
      } else {
        textFrames.push({
          slotId: 'hero-typographic-lead',
          xMm: x,
          yMm: y + headerH + 10,
          widthMm: Math.min(width, 138),
          heightMm: height - headerH - 12,
          typeToken: PUBLICATION_TYPE_SCALE.introLead,
        })
      }
    } else if (block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION) {
      const hasSpecs = Boolean(config.includeSpecs && block.specs?.length > 0)
      if (isPortrait || !hasSpecs) {
        const specsH = hasSpecs ? Math.min(height * 0.34, 72) : 0
        if (hasSpecs) {
          textFrames.push({
            slotId: 'intro-specs',
            xMm: x,
            yMm: y,
            widthMm: width,
            heightMm: specsH,
            typeToken: PUBLICATION_TYPE_SCALE.specValue,
          })
        }
        const proseY = y + (hasSpecs ? specsH + 6 : 0)
        const remainingH = height - (hasSpecs ? specsH + 6 : 0)
        const hasCompanion = Boolean(block.media?.[0])
        const proseH = hasCompanion ? remainingH * 0.52 : remainingH
        textFrames.push({
          slotId: 'intro-prose',
          xMm: x,
          yMm: proseY,
          widthMm: width,
          heightMm: proseH,
          typeToken: PUBLICATION_TYPE_SCALE.body,
        })
        if (hasCompanion) {
          pushImageFrame('intro-companion', block.media[0], x, proseY + proseH + 5, width, remainingH - proseH - 5)
        }
      } else {
        const leftW = width * 0.34
        const rightW = width - leftW - GUTTER_MM * 1.4
        const rightX = x + leftW + GUTTER_MM * 1.4
        textFrames.push({
          slotId: 'intro-specs',
          xMm: x,
          yMm: y,
          widthMm: leftW,
          heightMm: height,
          typeToken: PUBLICATION_TYPE_SCALE.specValue,
        })
        const hasCompanion = Boolean(block.media?.[0])
        const proseH = hasCompanion ? height * 0.52 : height
        textFrames.push({
          slotId: 'intro-prose',
          xMm: rightX,
          yMm: y,
          widthMm: rightW,
          heightMm: proseH,
          typeToken: PUBLICATION_TYPE_SCALE.body,
        })
        if (hasCompanion) {
          pushImageFrame('intro-companion', block.media[0], rightX, y + proseH + 5, rightW, height - proseH - 5)
        }
      }
    } else {
      const eyebrowH = block.eyebrow ? ptToMm(PUBLICATION_TYPE_SCALE.monoMeta.sizePt * 1.4) + 3.5 : 0
      const images = (block.media || []).filter((m) => m.type === 'image').slice(0, 4)
      const hasParagraphs = Boolean(block.paragraphs?.length > 0)

      if (hasParagraphs && images.length === 1 && !isPortrait) {
        // Side-by-side Text & Image geometry shared across HTML & PDF
        const copyW = width * 0.38
        const mediaW = width - copyW - GUTTER_MM * 1.2
        const topY = y + eyebrowH
        const innerH = height - eyebrowH
        const imageLeft = block.variant === 'image-left'
        textFrames.push({
          slotId: 'section-copy',
          xMm: imageLeft ? x + mediaW + GUTTER_MM * 1.2 : x,
          yMm: topY,
          widthMm: copyW,
          heightMm: innerH,
          typeToken: PUBLICATION_TYPE_SCALE.body,
        })
        pushImageFrame(
          'plate-0',
          images[0],
          imageLeft ? x : x + copyW + GUTTER_MM * 1.2,
          topY,
          mediaW,
          innerH,
        )
      } else {
        const copyH = hasParagraphs ? Math.min(height * 0.28, 42) : 0
        if (hasParagraphs) {
          textFrames.push({
            slotId: 'section-copy',
            xMm: x,
            yMm: y + eyebrowH,
            widthMm: width,
            heightMm: copyH,
            typeToken: PUBLICATION_TYPE_SCALE.body,
          })
        }
        const gridY = y + eyebrowH + (hasParagraphs ? copyH + 4 : 0)
        const gridH = Math.max(24, height - eyebrowH - (hasParagraphs ? copyH + 4 : 0))

        if (images.length === 1) {
          pushImageFrame('plate-0', images[0], x, gridY, width, gridH)
        } else if (images.length === 2) {
          if (isPortrait) {
            const cellH = (gridH - GUTTER_MM) / 2
            pushImageFrame('plate-0', images[0], x, gridY, width, cellH)
            pushImageFrame('plate-1', images[1], x, gridY + cellH + GUTTER_MM, width, cellH)
          } else {
            const cellW = (width - GUTTER_MM) / 2
            pushImageFrame('plate-0', images[0], x, gridY, cellW, gridH)
            pushImageFrame('plate-1', images[1], x + cellW + GUTTER_MM, gridY, cellW, gridH)
          }
        } else if (images.length === 3) {
          if (isPortrait) {
            const topH = gridH * 0.56
            const botH = gridH - topH - GUTTER_MM
            const cellW = (width - GUTTER_MM) / 2
            pushImageFrame('plate-0', images[0], x, gridY, width, topH)
            pushImageFrame('plate-1', images[1], x, gridY + topH + GUTTER_MM, cellW, botH)
            pushImageFrame('plate-2', images[2], x + cellW + GUTTER_MM, gridY + topH + GUTTER_MM, cellW, botH)
          } else {
            const cellW = (width - GUTTER_MM * 2) / 3
            images.forEach((img, idx) => {
              pushImageFrame(`plate-${idx}`, img, x + idx * (cellW + GUTTER_MM), gridY, cellW, gridH)
            })
          }
        } else if (images.length >= 4) {
          const cellW = (width - GUTTER_MM) / 2
          const cellH = (gridH - GUTTER_MM) / 2
          images.slice(0, 4).forEach((img, idx) => {
            const col = idx % 2
            const row = Math.floor(idx / 2)
            pushImageFrame(
              `plate-${idx}`,
              img,
              x + col * (cellW + GUTTER_MM),
              gridY + row * (cellH + GUTTER_MM),
              cellW,
              cellH,
            )
          })
        }
      }
    }
  } else {
    // TOC, Chapter, or Colophon text area
    textFrames.push({
      slotId: `${page.kind}-body`,
      xMm: x,
      yMm: y,
      widthMm: width,
      heightMm: height,
      typeToken: PUBLICATION_TYPE_SCALE.body,
    })
  }

  return {
    ...geom,
    typeScale: PUBLICATION_TYPE_SCALE,
    textFrames,
    imageFrames,
  }
}
