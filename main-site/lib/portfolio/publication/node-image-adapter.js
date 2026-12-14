/**
 * Node.js CLI Asset & Font Adapter (PDF-01 & FID-02)
 *
 * Uses `node:fs` and the already-installed `sharp` binary to provide exact
 * Browser/CLI parity for `planAssetOptimization()` and Geist font loading.
 *
 * IMPORTANT: Never imported by client/browser components! Used only by Node CLI
 * scripts (`generate-reference-pdfs.mjs`) and automated tests (`tests/*.test.mjs`).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { planAssetOptimization } from './asset-optimizer.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, '../../../public')

/**
 * Creates a Node.js font byte loader reading static Geist `.ttf` files from `public/fonts/`.
 */
export function createNodeFontLoader(publicDir = DEFAULT_PUBLIC_DIR) {
  const cache = new Map()
  return async (fontSpec) => {
    if (cache.has(fontSpec.id)) return cache.get(fontSpec.id)
    const filePath = path.join(publicDir, 'fonts', fontSpec.fileName)
    if (!fs.existsSync(filePath)) return null
    const bytes = new Uint8Array(fs.readFileSync(filePath))
    cache.set(fontSpec.id, bytes)
    return bytes
  }
}

/**
 * Inspects whether a sharp image buffer contains meaningful non-opaque alpha pixels (< 252).
 */
async function detectAlphaWithSharp(sharpInstance, metadata) {
  if (!metadata.hasAlpha) return false
  try {
    const { data } = await sharpInstance
      .clone()
      .resize({ width: 128, height: 128, fit: 'inside', withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 252) return true
    }
    return false
  } catch {
    return Boolean(metadata.hasAlpha)
  }
}

/**
 * Creates a Node.js `sharp`-powered asset loader implementing exact parity with
 * `defaultBrowserAssetLoader` and `planAssetOptimization()`:
 *   - Photographic assets -> proportional resize (no upscale) + mozjpeg compression
 *   - Technical drawings -> proportional resize (no upscale) + lossless compressed PNG
 *   - Transparent assets -> preserves alpha channel in PNG with zero halos
 *   - Archive profile -> preserves exact original bytes untouched
 */
export function createNodeAssetLoader(publicDir = DEFAULT_PUBLIC_DIR) {
  const optimizedCache = new Map()

  return async (asset, qualityProfile, { placement = null } = {}) => {
    const rel = (asset.rawSrc || asset.originalSrc || asset.src || '').replace(/^\/+/, '')
    const abs = path.join(publicDir, rel)
    if (!fs.existsSync(abs)) return null

    const plan = planAssetOptimization(asset, placement, qualityProfile)
    const cacheKey = `${abs}|${qualityProfile?.id}|${plan.targetWidthPx}x${plan.targetHeightPx}|${plan.preferredFormat}`
    if (optimizedCache.has(cacheKey)) {
      return optimizedCache.get(cacheKey)
    }

    const originalBytes = new Uint8Array(fs.readFileSync(abs))
    const isPng = originalBytes.length >= 4 && originalBytes[0] === 0x89 && originalBytes[1] === 0x50
    const isJpg = originalBytes.length >= 2 && originalBytes[0] === 0xff && originalBytes[1] === 0xd8

    if (plan.preserveOriginal) {
      const result = {
        bytes: originalBytes,
        kind: isPng ? 'png' : isJpg ? 'jpg' : 'png',
        plan,
        originalBytes: originalBytes.length,
        optimizedBytes: originalBytes.length,
      }
      optimizedCache.set(cacheKey, result)
      return result
    }

    try {
      const img = sharp(originalBytes)
      const meta = await img.metadata()
      const hasRealAlpha = isPng ? await detectAlphaWithSharp(img, meta) : false
      const usePng = (plan.assetKind === 'technical' && !isJpg) || hasRealAlpha

      let pipeline = img.rotate() // Respect EXIF orientation cleanly
      if (plan.shouldResize && plan.targetWidthPx && plan.targetHeightPx) {
        pipeline = pipeline.resize({
          width: plan.targetWidthPx,
          height: plan.targetHeightPx,
          fit: 'inside',
          withoutEnlargement: true,
          kernel: plan.assetKind === 'technical' ? sharp.kernel.lanczos3 : sharp.kernel.lanczos3,
        })
      }

      let outBuf
      if (usePng) {
        outBuf = await pipeline
          .png({
            compressionLevel: 9,
            adaptiveFiltering: true,
            palette: plan.assetKind === 'technical' && !hasRealAlpha && qualityProfile?.id === 'digital',
            quality: 92,
          })
          .toBuffer()
      } else {
        const jpgQuality = plan.assetKind === 'technical'
          ? Math.max(plan.jpegQuality || 88, 92)
          : (plan.jpegQuality || 88)
        outBuf = await pipeline
          .flatten({ background: '#ffffff' })
          .jpeg({
            quality: jpgQuality,
            mozjpeg: true,
            chromaSubsampling: qualityProfile?.id === 'high' || plan.assetKind === 'technical' ? '4:4:4' : '4:2:0',
          })
          .toBuffer()
      }

      const outBytes = new Uint8Array(outBuf)
      // Never emit a larger buffer if format matches original
      const keepOriginal = (usePng && isPng && outBytes.length >= originalBytes.length)
        || (!usePng && isJpg && outBytes.length >= originalBytes.length)

      const finalBytes = keepOriginal ? originalBytes : outBytes
      const finalKind = keepOriginal ? (isPng ? 'png' : 'jpg') : (usePng ? 'png' : 'jpg')

      const result = {
        bytes: finalBytes,
        kind: finalKind,
        plan,
        originalBytes: originalBytes.length,
        optimizedBytes: finalBytes.length,
        preservedAlpha: hasRealAlpha,
      }
      optimizedCache.set(cacheKey, result)
      return result
    } catch {
      const fallback = isPng
        ? { bytes: originalBytes, kind: 'png', plan, originalBytes: originalBytes.length, optimizedBytes: originalBytes.length }
        : isJpg
          ? { bytes: originalBytes, kind: 'jpg', plan, originalBytes: originalBytes.length, optimizedBytes: originalBytes.length }
          : null
      if (fallback) optimizedCache.set(cacheKey, fallback)
      return fallback
    }
  }
}
