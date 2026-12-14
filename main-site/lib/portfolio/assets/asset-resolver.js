/**
 * Unified Asset Resolver — Single shared asset resolution layer for:
 *   • Projects Archive & Detail Pages (`/projetos`, `/projetos/[slug]`)
 *   • Portfolio Editorial Engine (`/portfolio` — Magazine, Single Page, Reading)
 *   • Publication & PDF Export Engine (`/portfolio/print`, PDF Binary Export)
 *
 * Prevents Next.js `/_next/image` optimizer failures on Unicode/accented/spaced
 * public paths (such as `05_EdConstrução/unnamed.jpg` for Edifício Solaris),
 * normalizes URL encoding cleanly for Linux/Vercel deployments, computes exact
 * print PPI suitability, and enforces the 5-level editorial fallback hierarchy.
 */

import { RESEARCH_MEDIA_KINDS, TECHNICAL_MEDIA_KINDS } from '../types.js'

const NON_ASCII_OR_UNSAFE_PATTERN = /[^\x20-\x7E]|[\s()]/

/**
 * Known rewrite aliases from `next.config.js` so filesystem/PDF resolution
 * resolves to the actual file on disk while keeping public URLs intact.
 */
export const ASSET_REWRITE_MAP = Object.freeze({
  '/img/arquitetura/07_Escola/conjunto1.pdf': '/img/arquitetura/07_Escola/base_reading/conjunto1.pdf',
})

/**
 * Safely decodes a URI component without throwing on malformed percent sequences.
 *
 * @param {string} segment
 * @returns {string}
 */
function safeDecodeSegment(segment) {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/**
 * Normalizes a public asset path to Unicode NFC and percent-encodes each path
 * segment cleanly (preserving leading `/` and path separators).
 *
 * Example:
 *   `/img/arquitetura/05_EdConstrução/unnamed.jpg`
 *   -> `/img/arquitetura/05_EdConstru%C3%A7%C3%A3o/unnamed.jpg`
 *
 * @param {string | null | undefined} rawPath
 * @returns {string}
 */
export function encodeAssetUrl(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return ''
  const trimmed = rawPath.trim()
  if (!trimmed) return ''

  // Leave external URLs, data URIs, and blob URLs untouched
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed
  }

  const normalized = trimmed.normalize('NFC')
  const [pathPart, suffix = ''] = normalized.split(/(?=[?#])/)
  const encodedPath = pathPart
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(safeDecodeSegment(segment)) : ''))
    .join('/')

  return `${encodedPath}${suffix}`
}

/**
 * Resolves a public path to its canonical unencoded relative disk path (accounting
 * for `next.config.js` rewrites).
 *
 * @param {string | null | undefined} rawPath
 * @returns {string}
 */
export function resolveCanonicalDiskPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return ''
  const trimmed = rawPath.trim().normalize('NFC')
  return ASSET_REWRITE_MAP[trimmed] || trimmed
}

/**
 * Determines whether an asset path must bypass Next.js `/_next/image` optimization
 * and be served directly from `public/` (encoded RFC-3986 URL).
 *
 * Next.js image optimization on Linux/Vercel can fail with 400/404 on non-ASCII
 * Unicode paths (`ç`, `ã`, `ú`, `í`, `é`) or filenames containing spaces/parentheses.
 *
 * @param {string | null | undefined} rawPath
 * @returns {boolean}
 */
export function shouldBypassImageOptimizer(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return true
  const trimmed = rawPath.trim()
  if (!trimmed) return true
  if (/^(data:|blob:)/i.test(trimmed)) return true
  if (/\.(svg|gif|pdf|mp4|webm)(\?|#|$)/i.test(trimmed)) return true
  return NON_ASCII_OR_UNSAFE_PATTERN.test(trimmed)
}

/**
 * Returns the browser-ready URL and optimization strategy for any image src.
 * Can be called directly by Projects Page components (`ProjectPreview`,
 * `ProjetoDetailClient`, `ProjectGallery`) and Portfolio components alike.
 *
 * @param {string | null | undefined} rawSrc
 * @returns {{ src: string, rawSrc: string, unoptimized: boolean }}
 */
export function resolveRenderableImageSource(rawSrc) {
  if (!rawSrc || typeof rawSrc !== 'string') {
    return { src: '', rawSrc: '', unoptimized: true }
  }
  const canonical = resolveCanonicalDiskPath(rawSrc)
  const unoptimized = shouldBypassImageOptimizer(canonical)
  return {
    src: unoptimized ? encodeAssetUrl(canonical) : canonical,
    rawSrc: canonical,
    unoptimized,
  }
}

/**
 * Computes effective print PPI for an image placed at a given physical width in mm.
 * Standard A4 printable content width is ~180 mm (7.09 in).
 *
 * @param {number | null} widthPx
 * @param {number | null} heightPx
 * @param {number} [targetWidthMm]
 * @returns {{ ppi: number | null, digitalReady: boolean, standardPrintReady: boolean, highQualityPrintReady: boolean, warning: string | null }}
 */
export function evaluatePrintResolution(widthPx, heightPx, targetWidthMm = 180) {
  if (!Number.isFinite(widthPx) || !Number.isFinite(heightPx) || widthPx <= 0 || heightPx <= 0) {
    return {
      ppi: null,
      digitalReady: true,
      standardPrintReady: false,
      highQualityPrintReady: false,
      warning: 'missing-dimensions',
    }
  }

  const widthInches = targetWidthMm / 25.4
  const ppi = Math.round(widthPx / widthInches)

  return {
    ppi,
    digitalReady: ppi >= 120,
    standardPrintReady: ppi >= 180,
    highQualityPrintReady: ppi >= 280,
    warning: ppi < 120 ? 'low-resolution-digital' : (ppi < 180 ? 'below-standard-print-ppi' : null),
  }
}

const TECHNICAL_PATTERNS = {
  plan: /(planta|implanta[çc][ãa]o|site plan|floor plan|plan de masse|plan d)/i,
  section: /(corte|section|coupe|transversal)/i,
  elevation: /(eleva[çc][ãa]o|fachada|elevation|fa[çc]ade|front view|left view|right view)/i,
  axonometric: /(axom[eé]tr|axonom[eé]tr|explodid|isom[eé]tr|iso view)/i,
  diagram: /(diagram|an[áa]lise|termo|solar|grasshopper|script|inser[çc][ãa]o|mapa|localiza[çc][ãa]o bairro|tensogen_gh|building_3d)/i,
  drawing: /(desenho|drawing|dessin|rascunho|sketch|perspectiva conceitual|croqui)/i,
  photo: /(build\.jpg|foto|photo|obra|montagem|maquete real)/i,
}

/**
 * Infers semantic media kind from explicit metadata or reliable naming rules.
 * Never guesses wildly when no reliable clue exists.
 *
 * @param {Record<string, any>} item
 * @returns {import('../types.js').MediaKind}
 */
export function inferEditorialMediaKind(item) {
  if (!item) return 'render'
  if (item.type === 'pdf') return 'pdf'
  if (item.type === 'video') return 'video'

  const explicit = String(item.mediaKind || item.kind || '').trim().toLowerCase()
  if (explicit) return /** @type {import('../types.js').MediaKind} */ (explicit)

  const haystack = `${item.title || ''} ${item.src || ''}`
  if (TECHNICAL_PATTERNS.plan.test(haystack)) return 'plan'
  if (TECHNICAL_PATTERNS.section.test(haystack)) return 'section'
  if (TECHNICAL_PATTERNS.axonometric.test(haystack)) return 'axonometric'
  if (TECHNICAL_PATTERNS.elevation.test(haystack)) return 'elevation'
  if (TECHNICAL_PATTERNS.diagram.test(haystack)) return 'diagram'
  if (TECHNICAL_PATTERNS.drawing.test(haystack)) return 'drawing'
  if (TECHNICAL_PATTERNS.photo.test(haystack)) return 'photo'

  return 'render'
}

/**
 * Classifies aspect ratio into orientation categories.
 *
 * @param {number} ratio
 * @returns {import('../types.js').MediaOrientation}
 */
export function classifyAspectOrientation(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) return 'landscape'
  if (ratio >= 1.88) return 'panoramic'
  if (ratio <= 0.88) return 'portrait'
  if (ratio > 0.88 && ratio < 1.15) return 'square'
  return 'landscape'
}

/**
 * Resolves a raw media object into a unified, print- and web-ready EditorialMediaAsset.
 *
 * @param {Record<string, any>} raw
 * @param {Object} context
 * @param {string} context.projectSlug
 * @param {string} context.projectTitle
 * @param {boolean} [context.isHero]
 * @param {number} [context.order]
 * @returns {Record<string, any> | null}
 */
export function resolveEditorialAsset(raw, { projectSlug, projectTitle, isHero = false, order = 0 }) {
  if (!raw || typeof raw.src !== 'string' || !raw.src.trim()) return null

  const type = raw.type === 'pdf' || raw.type === 'video' ? raw.type : 'image'
  const canonicalRawSrc = resolveCanonicalDiskPath(raw.src)
  const encodedSrc = encodeAssetUrl(canonicalRawSrc)
  const bypassOptimizer = type !== 'image' || shouldBypassImageOptimizer(canonicalRawSrc)
  const mediaKind = inferEditorialMediaKind({ ...raw, type })

  const width = Number.isFinite(Number(raw.width)) && Number(raw.width) > 0 ? Number(raw.width) : null
  const height = Number.isFinite(Number(raw.height)) && Number(raw.height) > 0 ? Number(raw.height) : null
  const hasKnownDimensions = Boolean(width && height)
  const aspectRatio = hasKnownDimensions ? width / height : (type === 'pdf' ? 1.414 : 16 / 10)
  const isTechnical = type === 'image' && TECHNICAL_MEDIA_KINDS.has(mediaKind)
  const isResearch = type === 'image' && RESEARCH_MEDIA_KINDS.has(mediaKind)
  const hasAlpha = type === 'image' && /\.(png|webp|svg)(\?|#|$)/i.test(canonicalRawSrc)

  const defaultFit = isTechnical || isResearch ? 'contain' : (raw.fit || 'cover')
  const surface = raw.surface || (isTechnical ? 'mat' : 'auto')
  const printResolution = type === 'image'
    ? evaluatePrintResolution(width, height)
    : { ppi: null, digitalReady: true, standardPrintReady: true, highQualityPrintReady: true, warning: null }

  const editorialCategory = isTechnical
    ? 'technical'
    : isResearch
      ? 'research'
      : type === 'pdf'
        ? 'document'
        : type === 'video'
          ? 'motion'
          : 'visual'

  const rawThumb = raw.thumbnail || (type === 'image' ? canonicalRawSrc : raw.poster || null)
  const rawPoster = raw.poster || raw.thumbnail || null

  return {
    id: raw.id || (isHero ? `${projectSlug}-hero` : `${projectSlug}-media-${String(order + 1).padStart(2, '0')}`),
    originalSrc: raw.src,
    rawSrc: canonicalRawSrc,
    src: bypassOptimizer ? encodedSrc : canonicalRawSrc,
    encodedSrc,
    thumbnail: rawThumb ? encodeAssetUrl(resolveCanonicalDiskPath(rawThumb)) : null,
    poster: rawPoster ? encodeAssetUrl(resolveCanonicalDiskPath(rawPoster)) : null,
    bypassOptimizer,
    type,
    mediaKind,
    editorialCategory,
    title: String(raw.title || projectTitle || '').trim(),
    alt: String(raw.alt || raw.title || projectTitle || '').trim(),
    caption: raw.caption ? String(raw.caption).trim() : String(raw.title || '').trim(),
    width,
    height,
    hasKnownDimensions,
    aspectRatio,
    orientation: classifyAspectOrientation(aspectRatio),
    hasAlpha,
    isTechnical,
    isResearch,
    isHero,
    order,
    surface,
    fit: defaultFit,
    focalPoint: raw.focalPoint || 'center',
    documentLang: raw.documentLang || null,
    duration: Number.isFinite(Number(raw.duration)) ? Number(raw.duration) : null,
    printResolution,
    broken: Boolean(raw.broken),
  }
}

/**
 * 5-Level Intelligent Fallback Hierarchy for selecting a project's opening hero asset:
 *   1. Manual editorial override (`heroAssetId` / `heroImage`) if valid
 *   2. Valid primary project image (`primaryHero`)
 *   3. First valid visual/suitable gallery image
 *   4. Any other valid image asset from the same project
 *   5. `null` -> triggers intentional typographic composition (never empty placeholder box,
 *      never substitutes another project's image)
 *
 * @param {Object} params
 * @param {Record<string, any> | null} params.primaryHero
 * @param {Record<string, any>[]} params.galleryAssets
 * @param {string | null} [params.manualHeroRef]
 * @param {Set<string>} [params.excludedRefs]
 * @returns {{ hero: Record<string, any> | null, remainingGallery: Record<string, any>[], fallbackLevel: 1 | 2 | 3 | 4 | 5 }}
 */
export function resolveHeroWithFallback({
  primaryHero,
  galleryAssets = [],
  manualHeroRef = null,
  excludedRefs = new Set(),
}) {
  const isUsableImage = (asset) => (
    Boolean(asset)
    && asset.type === 'image'
    && !asset.broken
    && !excludedRefs.has(asset.id)
    && !excludedRefs.has(asset.originalSrc)
    && !excludedRefs.has(asset.rawSrc)
    && !excludedRefs.has(asset.encodedSrc)
  )

  const pool = [
    ...(primaryHero ? [primaryHero] : []),
    ...galleryAssets,
  ]

  // Level 1: Manual editorial override
  if (manualHeroRef) {
    const manualMatch = pool.find(
      (asset) => isUsableImage(asset) && (
        asset.id === manualHeroRef
        || asset.originalSrc === manualHeroRef
        || asset.rawSrc === manualHeroRef
        || asset.encodedSrc === manualHeroRef
      ),
    )
    if (manualMatch) {
      const remaining = pool
        .filter((asset) => asset.rawSrc !== manualMatch.rawSrc && !excludedRefs.has(asset.id) && !excludedRefs.has(asset.originalSrc) && !excludedRefs.has(asset.rawSrc))
        .map((asset) => ({ ...asset, isHero: false }))
      return { hero: { ...manualMatch, isHero: true }, remainingGallery: remaining, fallbackLevel: 1 }
    }
  }

  // Level 2: Valid primary project image
  if (isUsableImage(primaryHero)) {
    const remaining = galleryAssets
      .filter((asset) => asset.rawSrc !== primaryHero.rawSrc && !excludedRefs.has(asset.id) && !excludedRefs.has(asset.originalSrc) && !excludedRefs.has(asset.rawSrc))
      .map((asset) => ({ ...asset, isHero: false }))
    return { hero: { ...primaryHero, isHero: true }, remainingGallery: remaining, fallbackLevel: 2 }
  }

  // Level 3: First valid landscape/visual image from gallery
  const preferredGallery = galleryAssets.find(
    (asset) => isUsableImage(asset) && asset.editorialCategory === 'visual',
  )
  if (preferredGallery) {
    const remaining = galleryAssets
      .filter((asset) => asset.rawSrc !== preferredGallery.rawSrc && !excludedRefs.has(asset.id) && !excludedRefs.has(asset.originalSrc) && !excludedRefs.has(asset.rawSrc))
      .map((asset) => ({ ...asset, isHero: false }))
    return { hero: { ...preferredGallery, isHero: true }, remainingGallery: remaining, fallbackLevel: 3 }
  }

  // Level 4: Any other valid image asset from the same project (e.g. drawing/plan/diagram)
  const anyGalleryImage = galleryAssets.find((asset) => isUsableImage(asset))
  if (anyGalleryImage) {
    const remaining = galleryAssets
      .filter((asset) => asset.rawSrc !== anyGalleryImage.rawSrc && !excludedRefs.has(asset.id) && !excludedRefs.has(asset.originalSrc) && !excludedRefs.has(asset.rawSrc))
      .map((asset) => ({ ...asset, isHero: false }))
    return { hero: { ...anyGalleryImage, isHero: true }, remainingGallery: remaining, fallbackLevel: 4 }
  }

  // Level 5: No valid image available -> intentional typographic composition
  const remainingNonImages = galleryAssets.filter(
    (asset) => !excludedRefs.has(asset.id) && !excludedRefs.has(asset.originalSrc) && !excludedRefs.has(asset.rawSrc),
  )
  return { hero: null, remainingGallery: remainingNonImages, fallbackLevel: 5 }
}
