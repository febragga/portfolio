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
  RESEARCH_MEDIA_KINDS,
  TECHNICAL_MEDIA_KINDS,
  UNPUBLISHED_STATUSES,
  VISUAL_MEDIA_KINDS,
} from '../types.js'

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
 * Deterministic string hash (FNV-1a 32-bit) for repeatable editorial variety.
 *
 * @param {string} input
 * @returns {number}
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
 *
 * @param {unknown} rawYear
 * @returns {{ year: number | null, isDated: boolean }}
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
 * Checks whether a project is eligible for automatic publication.
 * Drafts, private entries, or explicitly unpublished entries are excluded.
 *
 * @param {Record<string, any>} project
 * @returns {boolean}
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

/**
 * Infers a semantic architectural mediaKind when the source item omits one.
 *
 * @param {Record<string, any>} item
 * @returns {import('../types.js').MediaKind}
 */
export function inferMediaKind(item) {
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
 * Classifies aspect ratio into orientation categories for layout pairing.
 *
 * @param {number} ratio
 * @returns {import('../types.js').MediaOrientation}
 */
export function classifyOrientation(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) return 'landscape'
  if (ratio >= 1.88) return 'panoramic'
  if (ratio <= 0.88) return 'portrait'
  if (ratio > 0.88 && ratio < 1.15) return 'square'
  return 'landscape'
}

/**
 * Normalizes a hero or gallery media record into an EditorialMediaAsset.
 *
 * @param {Record<string, any>} raw
 * @param {Object} context
 * @param {string} context.projectSlug
 * @param {string} context.projectTitle
 * @param {boolean} [context.isHero]
 * @param {number} [context.fallbackIndex]
 * @returns {import('../types.js').EditorialMediaAsset | null}
 */
export function normalizeMediaAsset(raw, { projectSlug, projectTitle, isHero = false, fallbackIndex = 0 }) {
  if (!raw || !raw.src) return null

  const type = raw.type === 'pdf' || raw.type === 'video' ? raw.type : 'image'
  const mediaKind = inferMediaKind({ ...raw, type })
  const width = Number.isFinite(Number(raw.width)) && Number(raw.width) > 0 ? Number(raw.width) : null
  const height = Number.isFinite(Number(raw.height)) && Number(raw.height) > 0 ? Number(raw.height) : null
  const aspectRatio = width && height ? width / height : (type === 'pdf' ? 1.414 : 16 / 10)
  const isTechnical = type === 'image' && TECHNICAL_MEDIA_KINDS.has(mediaKind)
  const isResearch = type === 'image' && RESEARCH_MEDIA_KINDS.has(mediaKind)

  const defaultFit = isTechnical || isResearch ? 'contain' : (raw.fit || 'cover')
  const surface = raw.surface || (isTechnical ? 'mat' : 'auto')

  return {
    id: raw.id || (isHero ? `${projectSlug}-hero` : `${projectSlug}-media-${String(fallbackIndex + 1).padStart(2, '0')}`),
    src: String(raw.src),
    thumbnail: raw.thumbnail || (type === 'image' ? String(raw.src) : raw.poster || null),
    poster: raw.poster || raw.thumbnail || null,
    type,
    mediaKind,
    title: String(raw.title || projectTitle || '').trim(),
    caption: raw.caption ? String(raw.caption).trim() : String(raw.title || '').trim(),
    width,
    height,
    aspectRatio,
    orientation: classifyOrientation(aspectRatio),
    isTechnical,
    isResearch,
    isHero,
    surface,
    fit: defaultFit,
    focalPoint: raw.focalPoint || 'center',
    documentLang: raw.documentLang || null,
    duration: Number.isFinite(Number(raw.duration)) ? Number(raw.duration) : null,
  }
}

/**
 * Splits a long narrative body into well-paced editorial paragraphs when no explicit
 * paragraph breaks exist, without altering a single word of source text.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function splitEditorialParagraphs(text) {
  const cleaned = String(text || '').trim()
  if (!cleaned) return []

  const explicit = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  if (explicit.length > 1) return explicit

  if (cleaned.length < 480) return [cleaned]

  // Split long single-block prose cleanly at a sentence boundary near the midpoint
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
 * Adapts a single project from the existing Projects database into a normalized
 * intermediate editorial source object.
 *
 * @param {Record<string, any>} rawProject
 * @param {import('../types.js').LocaleCode} [locale]
 * @returns {Record<string, any> | null}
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

  // Build hero asset from source project image + heroMedia metadata
  const rawHeroMeta = localized.heroMedia || {}
  const heroCandidate = localized.image
    ? normalizeMediaAsset(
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
        },
        { projectSlug: localized.slug, projectTitle: localized.title, isHero: true },
      )
    : null

  // Normalize gallery items and deduplicate against hero image while preserving richer metadata
  const seenSources = new Set()
  if (heroCandidate?.src) {
    seenSources.add(heroCandidate.src)
  }

  const galleryAssets = []
  let enrichedHero = heroCandidate

  ;(localized.gallery || []).forEach((item, index) => {
    const normalized = normalizeMediaAsset(item, {
      projectSlug: localized.slug,
      projectTitle: localized.title,
      isHero: false,
      fallbackIndex: index,
    })
    if (!normalized) return

    if (enrichedHero && normalized.src === enrichedHero.src) {
      // Merge richer gallery metadata onto hero rather than duplicating the image
      enrichedHero = {
        ...enrichedHero,
        title: normalized.title || enrichedHero.title,
        caption: normalized.caption || enrichedHero.caption,
        width: enrichedHero.width || normalized.width,
        height: enrichedHero.height || normalized.height,
        aspectRatio: enrichedHero.width && enrichedHero.height
          ? enrichedHero.width / enrichedHero.height
          : normalized.aspectRatio,
        orientation: classifyOrientation(
          enrichedHero.width && enrichedHero.height
            ? enrichedHero.width / enrichedHero.height
            : normalized.aspectRatio,
        ),
      }
      return
    }

    if (seenSources.has(normalized.src)) return
    seenSources.add(normalized.src)
    galleryAssets.push(normalized)
  })

  // Fallback hero if project has no `image` field but has gallery images
  if (!enrichedHero) {
    const firstImageIndex = galleryAssets.findIndex((asset) => asset.type === 'image')
    if (firstImageIndex >= 0) {
      enrichedHero = { ...galleryAssets[firstImageIndex], isHero: true }
      galleryAssets.splice(firstImageIndex, 1)
    }
  }

  const allMedia = [
    ...(enrichedHero ? [enrichedHero] : []),
    ...galleryAssets,
  ]

  const imageAssets = allMedia.filter((asset) => asset.type === 'image')
  const visualAssets = galleryAssets.filter((asset) => asset.type === 'image' && VISUAL_MEDIA_KINDS.has(asset.mediaKind))
  const technicalAssets = galleryAssets.filter((asset) => asset.type === 'image' && asset.isTechnical)
  const researchAssets = galleryAssets.filter((asset) => asset.type === 'image' && asset.isResearch)
  const videoAssets = galleryAssets.filter((asset) => asset.type === 'video')
  const pdfAssets = galleryAssets.filter((asset) => asset.type === 'pdf')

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
    heroMedia: enrichedHero,
    galleryMedia: galleryAssets,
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
      galleryImages: galleryAssets.filter((a) => a.type === 'image').length,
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
    contentProfile,
    seed: stableHash(localized.slug),
    sourceUrl: localizePath(safeLocale, `/projetos/${localized.slug}`),
  }
}
