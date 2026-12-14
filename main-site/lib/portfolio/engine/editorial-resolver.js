import { DEFAULT_LOCALE, resolveLocale } from '../../i18n/index.js'
import { resolveHeroWithFallback } from '../assets/asset-resolver.js'
import { PORTFOLIO_EDITORIAL_OVERRIDES, getEditorialOverride } from '../config/editorial-overrides.js'
import { LAYOUT_PRESETS, PRESENTATION_LENGTHS, VISUAL_MEDIA_KINDS } from '../types.js'
import { splitEditorialParagraphs } from './project-adapter.js'

/**
 * Resolves a string or localized text map `{ pt, en, fr }` using website fallback semantics.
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

function findMediaByIdentifier(pool, identifier) {
  if (!identifier) return null
  return pool.find(
    (asset) => asset.id === identifier
      || asset.originalSrc === identifier
      || asset.rawSrc === identifier
      || asset.src === identifier
      || asset.encodedSrc === identifier,
  ) || null
}

/**
 * Applies optional Editorial Overrides (V2 contract + V1 compatibility aliases)
 * and presentationLength curation (`compact` | `standard` | `extended`) without
 * mutating the source project database.
 */
export function resolveEditorialProject(
  adaptedProject,
  {
    locale = DEFAULT_LOCALE,
    overrides = PORTFOLIO_EDITORIAL_OVERRIDES,
    globalPresentationLength = null,
  } = {},
) {
  if (!adaptedProject) return null

  const safeLocale = resolveLocale(locale)
  const config = getEditorialOverride(adaptedProject.slug, overrides)

  if (config?.enabled === false) {
    return null
  }

  // Unified V1 + V2 exclusion / hero / ordering keys
  const excludedList = config?.excludedAssetIds || config?.excludedImages || []
  const excludedSet = new Set(excludedList)
  const manualHeroRef = config?.heroAssetId || config?.heroImage || null
  const orderedRefs = config?.assetOrder || config?.imageOrder || null

  const heroResolution = resolveHeroWithFallback({
    primaryHero: adaptedProject.heroMedia,
    galleryAssets: adaptedProject.galleryMedia,
    manualHeroRef,
    excludedRefs: excludedSet,
  })

  let heroMedia = heroResolution.hero
  let galleryMedia = [...heroResolution.remainingGallery]

  // Optional cropBehavior override (`contain` | `cover`) for non-technical plates
  if (config?.cropBehavior && (config.cropBehavior === 'contain' || config.cropBehavior === 'cover')) {
    if (heroMedia && !heroMedia.isTechnical) {
      heroMedia = { ...heroMedia, fit: config.cropBehavior }
    }
    galleryMedia = galleryMedia.map((asset) => (
      asset.type === 'image' && !asset.isTechnical
        ? { ...asset, fit: config.cropBehavior }
        : asset
    ))
  }

  // Optional caption overrides map `{ [assetId]: LocalizedText }`
  if (config?.captions && typeof config.captions === 'object') {
    const applyCaption = (asset) => {
      if (!asset) return asset
      const custom = resolveLocalizedText(config.captions[asset.id] || config.captions[asset.rawSrc], safeLocale)
      return custom ? { ...asset, caption: custom } : asset
    }
    heroMedia = applyCaption(heroMedia)
    galleryMedia = galleryMedia.map(applyCaption)
  }

  // Optional explicit asset ordering
  if (Array.isArray(orderedRefs) && orderedRefs.length > 0) {
    const ordered = []
    const usedRaw = new Set()
    for (const ref of orderedRefs) {
      const match = findMediaByIdentifier(galleryMedia, ref)
      if (match && !usedRaw.has(match.rawSrc)) {
        ordered.push(match)
        usedRaw.add(match.rawSrc)
      }
    }
    for (const asset of galleryMedia) {
      if (!usedRaw.has(asset.rawSrc)) {
        ordered.push(asset)
        usedRaw.add(asset.rawSrc)
      }
    }
    galleryMedia = ordered
  }

  // Determine effective presentationLength (`compact` | `standard` | `extended`)
  const rawLength = globalPresentationLength || config?.presentationLength || 'standard'
  const presentationLength = PRESENTATION_LENGTHS.includes(rawLength) ? rawLength : 'standard'

  // Compact length trims secondary visual repetition while keeping hero, essential text & top 2 plates
  if (presentationLength === 'compact') {
    const imageItems = galleryMedia.filter((item) => item.type === 'image' && !item.broken)
    const nonImages = galleryMedia.filter((item) => item.type !== 'image')
    // Prefer up to 1 technical drawing + 1 visual plate (max 2 secondary plates)
    const topTechnical = imageItems.find((item) => item.isTechnical || item.isResearch)
    const topVisual = imageItems.find((item) => VISUAL_MEDIA_KINDS.has(item.mediaKind))
    const picked = [topVisual, topTechnical].filter(Boolean)
    if (picked.length < 2) {
      for (const item of imageItems) {
        if (picked.length >= 2) break
        if (!picked.some((p) => p.rawSrc === item.rawSrc)) {
          picked.push(item)
        }
      }
    }
    galleryMedia = [...picked, ...nonImages.slice(0, 1)]
  }

  // Optional introduction override
  const introOverride = resolveLocalizedText(config?.introduction, safeLocale)
  const description = introOverride || adaptedProject.description
  const fullParagraphs = adaptedProject.paragraphs.length
    ? adaptedProject.paragraphs
    : splitEditorialParagraphs(adaptedProject.content)
  const paragraphs = presentationLength === 'compact'
    ? fullParagraphs.slice(0, 1)
    : fullParagraphs

  const allMedia = [
    ...(heroMedia ? [heroMedia] : []),
    ...galleryMedia,
  ]
  const imageAssets = allMedia.filter((asset) => asset.type === 'image' && !asset.broken)
  const visualAssets = galleryMedia.filter((asset) => asset.type === 'image' && !asset.broken && VISUAL_MEDIA_KINDS.has(asset.mediaKind))
  const technicalAssets = galleryMedia.filter((asset) => asset.type === 'image' && !asset.broken && asset.isTechnical)
  const researchAssets = galleryMedia.filter((asset) => asset.type === 'image' && !asset.broken && asset.isResearch)
  const videoAssets = galleryMedia.filter((asset) => asset.type === 'video')
  const pdfAssets = galleryMedia.filter((asset) => asset.type === 'pdf')

  const rawPreset = config?.preset || config?.layoutPreset || null
  const requestedPreset = rawPreset && rawPreset !== 'automatic' && LAYOUT_PRESETS.includes(rawPreset)
    ? rawPreset
    : null

  const manualSections = config?.manualSpreads || config?.sections || null
  const presentationMode = (config?.presentationMode === 'curated' || Array.isArray(config?.manualSpreads))
    && Array.isArray(manualSections)
    && manualSections.length > 0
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
      galleryImages: galleryMedia.filter((asset) => asset.type === 'image' && !asset.broken).length,
      technicalCount: imageAssets.filter((asset) => asset.isTechnical).length,
      researchCount: imageAssets.filter((asset) => asset.isResearch).length,
      visualCount: imageAssets.filter((asset) => VISUAL_MEDIA_KINDS.has(asset.mediaKind)).length,
      pdfCount: pdfAssets.length,
      videoCount: videoAssets.length,
      hasDescription: description.length > 0,
      totalTextLength: description.length + adaptedProject.content.length,
      hasOnlyTechnicalImages,
    },
    assetHealth: {
      ...adaptedProject.assetHealth,
      heroFallbackLevel: heroResolution.fallbackLevel,
    },
    editorial: {
      hasOverride: Boolean(config),
      featured: Boolean(config?.featured),
      order: Number.isFinite(Number(config?.order)) ? Number(config.order) : null,
      presentationMode,
      presentationLength,
      layoutPreset: requestedPreset,
      cropBehavior: config?.cropBehavior,
      preferredLayouts: Array.isArray(config?.preferredLayouts) ? config.preferredLayouts : [],
      curatedSections: presentationMode === 'curated' ? manualSections : null,
    },
  }
}
