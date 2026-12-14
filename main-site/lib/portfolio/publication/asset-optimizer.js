/**
 * Intelligent Publication Asset Optimization Engine (PDF-01)
 *
 * Shared pure-JS planning, classification, resolution targeting, file-size estimation,
 * and Browser Canvas adapter (zero Node dependencies — 100% browser bundle safe).
 *
 * Node CLI uses the companion `node-image-adapter.js` (powered by `sharp`) applying
 * the exact same `planAssetOptimization()` contract for Browser/CLI parity.
 */

const MM_PER_INCH = 25.4

/**
 * Classifies an editorial asset by visual nature so drawings are never degraded
 * with indiscriminate JPEG compression while photographic renders compress cleanly.
 *
 * @param {Record<string, any>} asset
 * @returns {'technical' | 'photographic'}
 */
export function classifyAssetOptimizationKind(asset) {
  if (!asset) return 'photographic'
  if (
    asset.isTechnical
    || asset.isResearch
    || ['plan', 'section', 'elevation', 'axonometric', 'drawing', 'diagram'].includes(asset.mediaKind)
  ) {
    return 'technical'
  }
  return 'photographic'
}

/**
 * Computes exact target pixel dimensions and encoding policy for an asset given
 * its largest physical placement in the publication (`placedWidthMm × placedHeightMm`)
 * and the selected quality profile (`digital` | `standard` | `high` | `archive`).
 *
 * Guarantees:
 *   - NEVER upscales beyond intrinsic source dimensions (`sourceWidth`, `sourceHeight`).
 *   - Technical drawings preserve lossless PNG and a higher minimum PPI floor.
 *   - Photographic renders/photos use proportional downscaling + high-quality JPEG.
 *   - Transparent assets preserve alpha in PNG (verified at encode time).
 */
export function planAssetOptimization(asset, placedFrameMm, qualityProfile) {
  const kind = classifyAssetOptimizationKind(asset)
  const sourceW = Number(asset?.width) || null
  const sourceH = Number(asset?.height) || null

  if (qualityProfile?.preserveOriginal) {
    return {
      assetKind: kind,
      preserveOriginal: true,
      targetPpi: qualityProfile.targetPpi || 300,
      targetWidthPx: sourceW,
      targetHeightPx: sourceH,
      shouldResize: false,
      preferredFormat: /\.jpe?g(\?|#|$)/i.test(asset?.rawSrc || asset?.src || '') ? 'jpg' : 'png',
      jpegQuality: 100,
      placedWidthMm: placedFrameMm?.placedWidthMm ?? 180,
      placedHeightMm: placedFrameMm?.placedHeightMm ?? 120,
    }
  }

  const basePpi = qualityProfile?.targetPpi || 200
  const effectivePpi = kind === 'technical'
    ? Math.max(basePpi, qualityProfile?.technicalMinPpi || 220)
    : basePpi

  const placedW = Math.max(20, placedFrameMm?.placedWidthMm || 180)
  const placedH = Math.max(20, placedFrameMm?.placedHeightMm || 120)

  const requiredW = Math.ceil((placedW / MM_PER_INCH) * effectivePpi)
  const requiredH = Math.ceil((placedH / MM_PER_INCH) * effectivePpi)
  const maxEdge = qualityProfile?.maxImageEdgePx || 2600

  let targetW = sourceW ? Math.min(sourceW, Math.max(requiredW, 400), maxEdge) : Math.min(requiredW, maxEdge)
  let targetH = sourceH ? Math.min(sourceH, Math.max(requiredH, 400), maxEdge) : Math.min(requiredH, maxEdge)

  // Maintain exact intrinsic aspect ratio when both source dimensions are known (zero distortion, zero upscale)
  if (sourceW && sourceH) {
    const scaleW = targetW / sourceW
    const scaleH = targetH / sourceH
    const scale = Math.min(1, Math.max(scaleW, scaleH))
    targetW = Math.max(1, Math.round(sourceW * scale))
    targetH = Math.max(1, Math.round(sourceH * scale))
  }

  // Only resize if downscaling saves >10% linear pixels (avoid needless resampling)
  const shouldResize = Boolean(sourceW && sourceH && (targetW < sourceW * 0.9 || targetH < sourceH * 0.9))

  return {
    assetKind: kind,
    preserveOriginal: false,
    targetPpi: effectivePpi,
    targetWidthPx: targetW,
    targetHeightPx: targetH,
    shouldResize,
    preferredFormat: kind === 'technical' ? 'png' : 'jpg',
    jpegQuality: qualityProfile?.jpegQuality || 88,
    placedWidthMm: placedW,
    placedHeightMm: placedH,
  }
}

/**
 * Collects the largest placed physical frame (mm) for every unique image across all pages
 * of a `PublicationDocument` so each unique image is optimized once at its maximum needed size.
 */
export function collectAssetPlacementMap(pages) {
  const map = new Map()
  for (const page of pages || []) {
    const frames = page.resolvedLayout?.imageFrames || []
    for (const frame of frames) {
      const key = frame.assetSrc
      if (!key) continue
      const prev = map.get(key)
      if (!prev || frame.placedWidthMm > prev.placedWidthMm) {
        map.set(key, {
          placedWidthMm: frame.placedWidthMm,
          placedHeightMm: frame.placedHeightMm,
          pageNumber: page.pageNumber,
        })
      }
    }
  }
  return map
}

/**
 * Estimates final PDF file size prior to export (clearly labeled as an estimate in UI).
 * Accounts for embedded Geist subset fonts (~65 KB), page vector/text streams (~3.5 KB/page),
 * and each deduplicated image's planned pixel budget & compression class.
 */
export function estimatePublicationFileSize(publicationDoc) {
  const { pages, quality, config, preset } = publicationDoc
  const placementMap = collectAssetPlacementMap(pages)
  const seen = new Set()

  let estimatedImageBytes = 0
  let photographicCount = 0
  let technicalCount = 0

  for (const page of pages || []) {
    for (const block of page.blocks || []) {
      for (const asset of block.media || []) {
        if (asset.type !== 'image') continue
        const key = asset.rawSrc || asset.src
        if (!key || seen.has(key)) continue
        seen.add(key)

        const placement = placementMap.get(key)
        const plan = planAssetOptimization(asset, placement, quality)
        const pixels = (plan.targetWidthPx || 1600) * (plan.targetHeightPx || 1000)

        if (plan.assetKind === 'technical') {
          technicalCount += 1
          // Compressed technical PNGs average ~0.36–0.48 bytes/pixel depending on density
          const bpp = plan.preserveOriginal ? 1.1 : (quality.id === 'digital' ? 0.36 : 0.44)
          estimatedImageBytes += pixels * bpp
        } else {
          photographicCount += 1
          // High-quality JPEG averages ~0.16 (q82), ~0.23 (q88), ~0.34 (q93) bytes/pixel
          const bpp = plan.preserveOriginal
            ? 1.4
            : quality.id === 'digital'
              ? 0.16
              : quality.id === 'standard'
                ? 0.23
                : 0.34
          estimatedImageBytes += pixels * bpp
        }
      }
    }
  }

  const fontOverheadBytes = 75 * 1024 // 5 subsetted Geist/Geist Mono weights
  const pageStreamBytes = (pages?.length || 0) * 4 * 1024
  const qrOverheadBytes = config?.includeQrCode ? 8 * 1024 : 0
  const estimatedBytes = Math.round(fontOverheadBytes + pageStreamBytes + qrOverheadBytes + estimatedImageBytes)
  const estimatedMb = +(estimatedBytes / (1024 * 1024)).toFixed(1)

  const targetSizeMb = quality?.id === 'archive' || quality?.id === 'high'
    ? null
    : (preset?.targetSizeMb ?? null)

  const exceedsTarget = Boolean(targetSizeMb && estimatedMb > targetSizeMb)
  const suggestions = []
  if (exceedsTarget) {
    if (quality?.id !== 'digital') suggestions.push('switch-quality-digital')
    if (config?.presentationLength !== 'compact') suggestions.push('switch-length-compact')
    if (config?.contentMode === 'all') suggestions.push('select-curated-projects')
  }

  return {
    isEstimate: true,
    estimatedBytes,
    estimatedMb,
    targetSizeMb,
    exceedsTarget,
    uniqueImages: seen.size,
    photographicCount,
    technicalCount,
    suggestions,
  }
}

/**
 * Checks whether an RGBA pixel buffer actually contains non-opaque alpha pixels (< 252).
 * Samples cleanly across the buffer to keep browser CPU cost negligible (< 2ms).
 */
function hasMeaningfulTransparency(rgbaBytes) {
  if (!rgbaBytes || rgbaBytes.length < 4) return false
  const step = Math.max(4, Math.floor(rgbaBytes.length / (4 * 4096)) * 4)
  for (let i = 3; i < rgbaBytes.length; i += step) {
    if (rgbaBytes[i] < 252) return true
  }
  return false
}

/**
 * Browser-safe intelligent image optimizer & loader (zero Node imports).
 * Releases temporary canvases and ImageBitmaps immediately to keep mobile memory low (QA-03).
 */
export async function defaultBrowserAssetLoader(asset, qualityProfile, { placement = null, signal = null } = {}) {
  if (signal?.aborted) {
    throw new DOMException('Export cancelled', 'AbortError')
  }

  const url = asset.encodedSrc || asset.src
  const response = await fetch(url, { signal })
  if (!response.ok) return null

  const contentType = (response.headers.get('content-type') || '').toLowerCase()
  const arrayBuffer = await response.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)

  const isPng = contentType.includes('png') || (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50)
  const isJpg = contentType.includes('jpeg') || contentType.includes('jpg') || (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8)

  const plan = planAssetOptimization(asset, placement, qualityProfile)
  if (plan.preserveOriginal || typeof window === 'undefined' || typeof document === 'undefined') {
    if (isPng) return { bytes, kind: 'png', plan }
    if (isJpg) return { bytes, kind: 'jpg', plan }
    return null
  }

  const needsReencode = plan.shouldResize || (plan.preferredFormat === 'jpg' && isPng) || (!isPng && !isJpg)
  if (!needsReencode) {
    return { bytes, kind: isPng ? 'png' : 'jpg', plan }
  }

  let bitmap = null
  let canvas = null
  try {
    const blob = new Blob([bytes], { type: contentType || (isPng ? 'image/png' : 'image/jpeg') })
    bitmap = await createImageBitmap(blob)

    const srcW = bitmap.width
    const srcH = bitmap.height
    const outW = plan.shouldResize && plan.targetWidthPx ? Math.min(srcW, plan.targetWidthPx) : srcW
    const scale = outW / srcW
    const outH = Math.max(1, Math.round(srcH * scale))

    canvas = document.createElement('canvas')
    canvas.width = outW
    canvas.height = outH
    const ctx = canvas.getContext('2d', { willReadFrequently: isPng })
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, outW, outH)

    // Detect real alpha transparency on PNGs before deciding JPEG vs PNG
    let preserveAlpha = false
    if (isPng) {
      const sample = ctx.getImageData(0, 0, outW, outH).data
      preserveAlpha = hasMeaningfulTransparency(sample)
    }

    const usePng = (plan.assetKind === 'technical' && !isJpg) || preserveAlpha
    const outMime = usePng ? 'image/png' : 'image/jpeg'
    const technicalJpgQuality = plan.assetKind === 'technical' ? Math.max(plan.jpegQuality || 88, 92) : (plan.jpegQuality || 88)
    const outQuality = usePng ? undefined : Math.max(0.65, Math.min(0.96, technicalJpgQuality / 100))

    // If converting opaque photographic PNG to JPEG, composite cleanly over white paper first
    if (!usePng && isPng) {
      ctx.globalCompositeOperation = 'destination-over'
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, outW, outH)
      ctx.globalCompositeOperation = 'source-over'
    }

    const outBlob = await new Promise((resolve) => canvas.toBlob(resolve, outMime, outQuality))
    if (!outBlob) {
      return isPng ? { bytes, kind: 'png', plan } : isJpg ? { bytes, kind: 'jpg', plan } : null
    }
    const outBytes = new Uint8Array(await outBlob.arrayBuffer())

    // Never output a larger file than the original if formats match
    if ((usePng && isPng && outBytes.length >= bytes.length) || (!usePng && isJpg && outBytes.length >= bytes.length)) {
      return { bytes, kind: isPng ? 'png' : 'jpg', plan }
    }

    return {
      bytes: outBytes,
      kind: usePng ? 'png' : 'jpg',
      plan,
      optimizedWidth: outW,
      optimizedHeight: outH,
      preservedAlpha: preserveAlpha,
    }
  } catch {
    if (isPng) return { bytes, kind: 'png', plan }
    if (isJpg) return { bytes, kind: 'jpg', plan }
    return null
  } finally {
    bitmap?.close?.()
    if (canvas) {
      canvas.width = 0
      canvas.height = 0
      canvas = null
    }
  }
}
