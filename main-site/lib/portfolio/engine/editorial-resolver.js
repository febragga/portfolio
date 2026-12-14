import { DEFAULT_LOCALE, resolveLocale } from '../../i18n/index.js'
import { PORTFOLIO_EDITORIAL_OVERRIDES, getEditorialOverride } from '../config/editorial-overrides.js'
import { LAYOUT_PRESETS, VISUAL_MEDIA_KINDS } from '../types.js'
import { splitEditorialParagraphs } from './project-adapter.js'

/**
 * Resolves a string or localized text map `{ pt, en, fr }` using website fallback semantics.
 *
 * @param {import('../types.js').LocalizedText | undefined} value
 * @param {import('../types.js').LocaleCode} locale
 * @returns {string | null}
 */
export function resolveLocalizedText(value, locale = DEFAULT_LOCALE) {
  if (!value) return null
  if (typeof value === 'string') return value.trim() || null
  if (typeof value === 'object') {
    const safeLocale = resolveLocale(locale)
    const candidate = value[safeLocale] || value[DEFAULT_LOCALE] || value.en || value.fr || Object.values(value)[0]
    return typeof candidate === 'string' ? (candidate.trim() || null) : null
  }
  return null
}

/**
 * Finds a media asset by either its `id` or exact `src` path.
 *
 * @param {import('../types.js').EditorialMediaAsset[]} pool
 * @param {string} identifier
 */
function findMediaByIdentifier(pool, identifier) {
  if (!identifier) return null
  return pool.find((asset) => asset.id === identifier || asset.src === identifier) || null
}

/**
 * Applies optional manual Editorial Overrides to an adapted project without
 * mutating the source project database.
 *
 * Returns `null` if the project has been explicitly disabled (`enabled: false`).
 *
 * @param {Record<string, any>} adaptedProject
 * @param {Object} [options]
 * @param {import('../types.js').LocaleCode} [options.locale]
 * @param {Record<string, import('../types.js').PortfolioEditorialConfig>} [options.overrides]
 * @returns {Record<string, any> | null}
 */
export function resolveEditorialProject(
  adaptedProject,
  { locale = DEFAULT_LOCALE, overrides = PORTFOLIO_EDITORIAL_OVERRIDES } = {},
) {
  if (!adaptedProject) return null

  const safeLocale = resolveLocale(locale)
  const config = getEditorialOverride(adaptedProject.slug, overrides)

  if (config?.enabled === false) {
    return null
  }

  // Start from adapted media pool
  let heroMedia = adaptedProject.heroMedia
  let galleryMedia = [...adaptedProject.galleryMedia]
  const fullPool = [...adaptedProject.allMedia]

  // 1. Optional exclusion list
  if (Array.isArray(config?.excludedImages) && config.excludedImages.length > 0) {
    const excludedSet = new Set(config.excludedImages)
    galleryMedia = galleryMedia.filter((asset) => !excludedSet.has(asset.id) && !excludedSet.has(asset.src))
    if (heroMedia && (excludedSet.has(heroMedia.id) || excludedSet.has(heroMedia.src))) {
      heroMedia = galleryMedia.find((asset) => asset.type === 'image') || null
      if (heroMedia) {
        galleryMedia = galleryMedia.filter((asset) => asset.src !== heroMedia.src)
      }
    }
  }

  // 2. Optional heroImage override
  if (config?.heroImage) {
    const chosenHero = findMediaByIdentifier(fullPool, config.heroImage)
    if (chosenHero && chosenHero.type === 'image') {
      const previousHero = heroMedia
      heroMedia = { ...chosenHero, isHero: true }
      galleryMedia = galleryMedia.filter((asset) => asset.src !== chosenHero.src)
      if (previousHero && previousHero.src !== chosenHero.src) {
        const excludedSet = new Set(config.excludedImages || [])
        if (!excludedSet.has(previousHero.id) && !excludedSet.has(previousHero.src)) {
          galleryMedia = [{ ...previousHero, isHero: false }, ...galleryMedia]
        }
      }
    }
  }

  // 3. Optional explicit imageOrder
  if (Array.isArray(config?.imageOrder) && config.imageOrder.length > 0) {
    const ordered = []
    const usedSrc = new Set()

    for (const ref of config.imageOrder) {
      const match = findMediaByIdentifier(galleryMedia, ref)
      if (match && !usedSrc.has(match.src)) {
        ordered.push(match)
        usedSrc.add(match.src)
      }
    }

    // Append remaining non-excluded gallery items in original order so nothing is silently dropped
    for (const asset of galleryMedia) {
      if (!usedSrc.has(asset.src)) {
        ordered.push(asset)
        usedSrc.add(asset.src)
      }
    }

    galleryMedia = ordered
  }

  // 4. Optional introduction text override
  const introOverride = resolveLocalizedText(config?.introduction, safeLocale)
  const description = introOverride || adaptedProject.description
  const paragraphs = adaptedProject.paragraphs.length
    ? adaptedProject.paragraphs
    : splitEditorialParagraphs(adaptedProject.content)

  // Recompute derived media buckets after overrides
  const allMedia = [
    ...(heroMedia ? [heroMedia] : []),
    ...galleryMedia,
  ]
  const imageAssets = allMedia.filter((asset) => asset.type === 'image')
  const visualAssets = galleryMedia.filter((asset) => asset.type === 'image' && VISUAL_MEDIA_KINDS.has(asset.mediaKind))
  const technicalAssets = galleryMedia.filter((asset) => asset.type === 'image' && asset.isTechnical)
  const researchAssets = galleryMedia.filter((asset) => asset.type === 'image' && asset.isResearch)
  const videoAssets = galleryMedia.filter((asset) => asset.type === 'video')
  const pdfAssets = galleryMedia.filter((asset) => asset.type === 'pdf')

  const requestedPreset = config?.layoutPreset && LAYOUT_PRESETS.includes(config.layoutPreset)
    ? config.layoutPreset
    : null

  const presentationMode = config?.presentationMode === 'curated' && Array.isArray(config?.sections) && config.sections.length > 0
    ? 'curated'
    : 'automatic'

  const hasOnlyTechnicalImages = imageAssets.length > 0 && imageAssets.every((asset) => asset.isTechnical || asset.isResearch)

  return {
    ...adaptedProject,
    description,
    paragraphs,
    heroMedia,
    galleryMedia,
    allMedia,
    mediaBuckets: {
      images: imageAssets,
      visual: visualAssets,
      technical: technicalAssets,
      research: researchAssets,
      videos: videoAssets,
      pdfs: pdfAssets,
    },
    metrics: {
      ...adaptedProject.metrics,
      totalImages: imageAssets.length,
      galleryImages: galleryMedia.filter((asset) => asset.type === 'image').length,
      technicalCount: imageAssets.filter((asset) => asset.isTechnical).length,
      researchCount: imageAssets.filter((asset) => asset.isResearch).length,
      visualCount: imageAssets.filter((asset) => VISUAL_MEDIA_KINDS.has(asset.mediaKind)).length,
      pdfCount: pdfAssets.length,
      videoCount: videoAssets.length,
      hasDescription: description.length > 0,
      totalTextLength: description.length + adaptedProject.content.length,
      hasOnlyTechnicalImages,
    },
    editorial: {
      hasOverride: Boolean(config),
      featured: Boolean(config?.featured),
      order: Number.isFinite(Number(config?.order)) ? Number(config.order) : null,
      presentationMode,
      layoutPreset: requestedPreset,
      curatedSections: presentationMode === 'curated' ? config.sections : null,
    },
  }
}
