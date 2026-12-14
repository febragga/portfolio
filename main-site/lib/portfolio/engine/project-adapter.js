import {
  DEFAULT_LOCALE,
  getDictionary,
  localizePath,
  localizeProject,
  resolveLocale,
  translateTaxonomyValue,
} from '../../i18n/index.js'
import { isMeaningfulValue } from '../../projects.js'
import {
  classifyAspectOrientation,
  inferEditorialMediaKind,
  resolveEditorialAsset,
  resolveHeroWithFallback,
} from '../assets/asset-resolver.js'
import { UNPUBLISHED_STATUSES, VISUAL_MEDIA_KINDS } from '../types.js'

/**
 * Deterministic string hash (FNV-1a 32-bit) for repeatable editorial variety.
 */
export function stableHash(input = '') {
  let hash = 2166136261
  const text = String(input)
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Parses a project's year strictly without inventing dates.
 */
export function parseProjectYear(rawYear) {
  if (rawYear === null || rawYear === undefined) {
    return { year: null, isDated: false }
  }
  const text = String(rawYear).trim()
  if (!text || !isMeaningfulValue(text)) {
    return { year: null, isDated: false }
  }
  const match = text.match(/^(19|20)\d{2}$/)
  if (!match) {
    return { year: null, isDated: false }
  }
  const numeric = Number(match[0])
  if (!Number.isInteger(numeric) || numeric < 1900 || numeric > 2150) {
    return { year: null, isDated: false }
  }
  return { year: numeric, isDated: true }
}

/**
 * Checks whether a project is eligible for automatic public publication.
 */
export function isProjectPubliclyEligible(project) {
  if (!project || typeof project !== 'object') return false
  if (!project.slug || !project.title) return false
  if (project.published === false) return false
  if (project.draft === true) return false
  if (project.private === true) return false
  if (project.hidden === true) return false

  const visibility = String(project.visibility || '').trim().toLowerCase()
  if (visibility && ['private', 'draft', 'unlisted', 'internal'].includes(visibility)) {
    return false
  }

  const normalizedStatus = String(project.status || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

  if (normalizedStatus && UNPUBLISHED_STATUSES.has(normalizedStatus)) {
    return false
  }

  return true
}

export const inferMediaKind = inferEditorialMediaKind
export const classifyOrientation = classifyAspectOrientation

export function normalizeMediaAsset(raw, { projectSlug, projectTitle, isHero = false, fallbackIndex = 0 }) {
  return resolveEditorialAsset(raw, {
    projectSlug,
    projectTitle,
    isHero,
    order: fallbackIndex,
  })
}

/**
 * Splits a long narrative body into well-paced editorial paragraphs when no explicit
 * paragraph breaks exist, without altering a single word of source text.
 */
export function splitEditorialParagraphs(text) {
  const cleaned = String(text || '').trim()
  if (!cleaned) return []

  const explicit = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  if (explicit.length > 1) return explicit

  if (cleaned.length < 440) return [cleaned]

  const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g)
  if (!sentences || sentences.length < 3) return [cleaned]

  const target = cleaned.length / 2
  let running = 0
  let splitIndex = -1
  let bestDelta = Infinity

  for (let index = 0; index < sentences.length - 1; index += 1) {
    running += sentences[index].length
    const delta = Math.abs(running - target)
    if (delta < bestDelta) {
      bestDelta = delta
      splitIndex = index + 1
    }
  }

  if (splitIndex <= 0 || splitIndex >= sentences.length) return [cleaned]
  const first = sentences.slice(0, splitIndex).join('').trim()
  const second = sentences.slice(splitIndex).join('').trim()
  return [first, second].filter(Boolean)
}

/**
 * Adapts a single project from the existing Projects database via the Unified Asset Resolver.
 */
export function adaptProjectForPortfolio(rawProject, locale = DEFAULT_LOCALE) {
  if (!isProjectPubliclyEligible(rawProject)) return null

  const safeLocale = resolveLocale(locale)
  const dict = getDictionary(safeLocale)
  const localized = rawProject.localizedSearchKeywords
    ? rawProject
    : localizeProject(rawProject, safeLocale)

  const { year, isDated } = parseProjectYear(localized.year)
  const yearLabel = isDated ? String(year) : dict.projectDetail.archiveYearFallback

  const rawHeroMeta = localized.heroMedia || {}
  const heroCandidate = localized.image
    ? resolveEditorialAsset(
        {
          id: `${localized.slug}-hero`,
          type: 'image',
          src: localized.image,
          thumbnail: localized.thumbnail || localized.image,
          width: rawHeroMeta.width,
          height: rawHeroMeta.height,
          mediaKind: rawHeroMeta.kind,
          fit: rawHeroMeta.fit,
          surface: rawHeroMeta.surface,
          focalPoint: rawHeroMeta.focalPoint,
          title: localized.title,
          broken: Boolean(rawHeroMeta.broken),
        },
        { projectSlug: localized.slug, projectTitle: localized.title, isHero: true, order: 0 },
      )
    : null

  const seenCanonical = new Set()
  if (heroCandidate?.rawSrc) {
    seenCanonical.add(heroCandidate.rawSrc)
  }

  const galleryAssets = []
  let enrichedHero = heroCandidate
  let deduplicatedCount = 0

  ;(localized.gallery || []).forEach((item, index) => {
    const normalized = resolveEditorialAsset(item, {
      projectSlug: localized.slug,
      projectTitle: localized.title,
      isHero: false,
      order: index + 1,
    })
    if (!normalized) return

    if (enrichedHero && normalized.rawSrc === enrichedHero.rawSrc) {
      deduplicatedCount += 1
      const mergedWidth = enrichedHero.width || normalized.width
      const mergedHeight = enrichedHero.height || normalized.height
      const mergedRatio = mergedWidth && mergedHeight ? mergedWidth / mergedHeight : normalized.aspectRatio
      enrichedHero = {
        ...enrichedHero,
        title: normalized.title || enrichedHero.title,
        alt: normalized.alt || enrichedHero.alt,
        caption: normalized.caption || enrichedHero.caption,
        width: mergedWidth,
        height: mergedHeight,
        hasKnownDimensions: Boolean(mergedWidth && mergedHeight),
        aspectRatio: mergedRatio,
        orientation: classifyAspectOrientation(mergedRatio),
      }
      return
    }

    if (seenCanonical.has(normalized.rawSrc)) {
      deduplicatedCount += 1
      return
    }
    seenCanonical.add(normalized.rawSrc)
    galleryAssets.push(normalized)
  })

  // Apply 5-level intelligent hero fallback
  const heroResolution = resolveHeroWithFallback({
    primaryHero: enrichedHero,
    galleryAssets,
  })
  const finalHero = heroResolution.hero
  const finalGallery = heroResolution.remainingGallery

  const allMedia = [
    ...(finalHero ? [finalHero] : []),
    ...finalGallery,
  ]

  const imageAssets = allMedia.filter((asset) => asset.type === 'image' && !asset.broken)
  const visualAssets = finalGallery.filter((asset) => asset.type === 'image' && !asset.broken && VISUAL_MEDIA_KINDS.has(asset.mediaKind))
  const technicalAssets = finalGallery.filter((asset) => asset.type === 'image' && !asset.broken && asset.isTechnical)
  const researchAssets = finalGallery.filter((asset) => asset.type === 'image' && !asset.broken && asset.isResearch)
  const videoAssets = finalGallery.filter((asset) => asset.type === 'video')
  const pdfAssets = finalGallery.filter((asset) => asset.type === 'pdf')

  const description = String(localized.description || '').trim()
  const content = String(localized.content || '').trim()
  const subtitle = String(localized.subtitle || '').trim()

  const location = isMeaningfulValue(localized.location)
    ? translateTaxonomyValue('location', localized.location, safeLocale)
    : null
  const category = isMeaningfulValue(localized.category)
    ? translateTaxonomyValue('category', localized.category, safeLocale)
    : ''
  const projectType = isMeaningfulValue(localized.projectType)
    ? translateTaxonomyValue('projectType', localized.projectType, safeLocale)
    : ''
  const status = isMeaningfulValue(localized.status)
    ? translateTaxonomyValue('status', localized.status, safeLocale)
    : ''

  const collaboration = isMeaningfulValue(localized.collaboration)
    ? String(localized.collaboration).trim()
    : (isMeaningfulValue(localized.collaborators) ? String(localized.collaborators).trim() : null)
  const authorship = isMeaningfulValue(localized.author)
    ? String(localized.author).trim()
    : (isMeaningfulValue(localized.role) ? String(localized.role).trim() : null)
  const competition = isMeaningfulValue(localized.competition)
    ? String(localized.competition).trim()
    : null

  const specs = [
    projectType ? { key: 'projectType', label: dict.projectDetail.metadataLabels.projectType, value: projectType } : null,
    category ? { key: 'category', label: dict.projectDetail.metadataLabels.category, value: category } : null,
    competition ? { key: 'competition', label: dict.projectDetail.metadataLabels.competition, value: competition } : null,
    { key: 'year', label: dict.projectDetail.metadataLabels.year, value: yearLabel },
    location ? { key: 'location', label: dict.projectDetail.metadataLabels.location, value: location } : null,
    status ? { key: 'status', label: dict.projectDetail.metadataLabels.status, value: status } : null,
    authorship ? { key: 'authorship', label: dict.portfolio?.specLabels?.authorship || 'Authorship', value: authorship } : null,
    collaboration ? { key: 'collaboration', label: dict.portfolio?.specLabels?.collaboration || 'Collaboration', value: collaboration } : null,
  ].filter(Boolean)

  const hasOnlyTechnicalImages = imageAssets.length > 0 && imageAssets.every((asset) => asset.isTechnical || asset.isResearch)
  const totalTextLength = description.length + content.length

  let contentProfile = 'standard'
  if (imageAssets.length <= 1 && pdfAssets.length === 0 && videoAssets.length === 0) {
    contentProfile = 'minimal-study'
  } else if (hasOnlyTechnicalImages) {
    contentProfile = researchAssets.length > technicalAssets.length ? 'research-process' : 'technical-dossier'
  } else if (researchAssets.length >= 2) {
    contentProfile = 'research-process'
  } else if (technicalAssets.length >= 2) {
    contentProfile = 'technical-dossier'
  } else if (visualAssets.length >= 3) {
    contentProfile = 'photographic'
  }

  const assetWarnings = imageAssets
    .filter((asset) => asset.printResolution?.warning)
    .map((asset) => ({
      assetId: asset.id,
      title: asset.title,
      warning: asset.printResolution.warning,
      ppi: asset.printResolution.ppi,
    }))

  return {
    sourceProjectId: String(localized.id ?? localized.slug),
    numericId: Number.isFinite(Number(localized.id)) ? Number(localized.id) : 0,
    slug: String(localized.slug),
    archiveCode: `PRJ—${String(localized.id ?? 0).padStart(2, '0')}`,
    title: String(localized.title),
    baseTitle: String(localized.baseTitle || localized.title),
    subtitle,
    description,
    content,
    paragraphs: splitEditorialParagraphs(content),
    year,
    isDated,
    yearLabel,
    publishedAt: localized.publishedAt || localized.completedAt || null,
    category,
    rawCategory: localized.category || '',
    projectType,
    rawProjectType: localized.projectType || '',
    status,
    location,
    competition,
    authorship,
    collaboration,
    specs,
    heroMedia: finalHero,
    galleryMedia: finalGallery,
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
      totalImages: imageAssets.length,
      galleryImages: finalGallery.filter((a) => a.type === 'image' && !a.broken).length,
      technicalCount: imageAssets.filter((a) => a.isTechnical).length,
      researchCount: imageAssets.filter((a) => a.isResearch).length,
      visualCount: imageAssets.filter((a) => VISUAL_MEDIA_KINDS.has(a.mediaKind)).length,
      pdfCount: pdfAssets.length,
      videoCount: videoAssets.length,
      hasDescription: description.length > 0,
      hasContent: content.length > 0,
      totalTextLength,
      hasOnlyTechnicalImages,
    },
    assetHealth: {
      heroFallbackLevel: heroResolution.fallbackLevel,
      deduplicatedCount,
      warnings: assetWarnings,
    },
    contentProfile,
    seed: stableHash(localized.slug),
    sourceUrl: localizePath(safeLocale, `/projetos/${localized.slug}`),
  }
}
