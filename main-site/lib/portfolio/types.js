/**
 * Portfolio Editorial System — Core Data Contracts & Constants
 *
 * All editorial structures are derived from the Single Source of Truth
 * (`main-site/lib/projects.js` + `main-site/lib/i18n/projects-i18n.js`).
 * Both Reading Mode, Spread Mode, and future PDF exporters consume
 * the same intermediate `PortfolioDocument`.
 */

/**
 * Editorial layout identifiers corresponding to Layouts A–J.
 */
export const EDITORIAL_LAYOUTS = Object.freeze({
  HERO_SPREAD: 'hero-spread',                   // Layout A — Dominant opening image + essential metadata
  PROJECT_INTRODUCTION: 'project-introduction', // Layout B — Asymmetric intro text, technical specs, optional plate
  DIPTYCH: 'diptych',                           // Layout C — Two paired images (horizontal or vertical)
  TECHNICAL_DOCUMENTATION: 'technical-documentation', // Layout D — Plans, sections, elevations, axonometrics, PDFs
  FULL_BLEED: 'full-bleed',                     // Layout E — Immersive full-width visual plate
  EDITORIAL_GRID: 'editorial-grid',             // Layout F — Three or more images on a Swiss editorial grid
  TEXT_IMAGE: 'text-image',                     // Layout G — Balanced text and image with lateral alternation
  PROCESS_RESEARCH: 'process-research',         // Layout H — Diagrams, simulations, scripts, process studies
  CHAPTER_DIVIDER: 'chapter-divider',           // Layout I — Annual chapter opening with monumental typography
  PROJECT_CLOSING: 'project-closing',           // Layout J — Quiet project closing & transition
})

export const LAYOUT_PRESETS = Object.freeze([
  'standard',
  'photographic',
  'technical',
  'research',
  'minimal',
])

export const GROUPING_MODES = Object.freeze([
  'chronological',
  'projectType',
  'category',
])

export const TECHNICAL_MEDIA_KINDS = new Set([
  'plan',
  'section',
  'elevation',
  'axonometric',
  'drawing',
])

export const RESEARCH_MEDIA_KINDS = new Set([
  'diagram',
  'model',
])

export const VISUAL_MEDIA_KINDS = new Set([
  'render',
  'photo',
])

export const UNPUBLISHED_STATUSES = new Set([
  'rascunho',
  'draft',
  'privado',
  'private',
  'arquivado',
  'archived',
  'oculto',
  'hidden',
  'unpublished',
])

/**
 * @typedef {'pt' | 'en' | 'fr'} LocaleCode
 *
 * @typedef {string | { pt?: string, en?: string, fr?: string }} LocalizedText
 *
 * @typedef {'image' | 'video' | 'pdf'} MediaType
 *
 * @typedef {'render' | 'photo' | 'plan' | 'section' | 'elevation' | 'axonometric' | 'diagram' | 'drawing' | 'model' | 'video' | 'pdf'} MediaKind
 *
 * @typedef {'landscape' | 'portrait' | 'square' | 'panoramic'} MediaOrientation
 *
 * @typedef {Object} EditorialMediaAsset
 * @property {string} id
 * @property {string} src
 * @property {string} [thumbnail]
 * @property {string} [poster]
 * @property {MediaType} type
 * @property {MediaKind} mediaKind
 * @property {string} title
 * @property {string} [caption]
 * @property {number | null} width
 * @property {number | null} height
 * @property {number} aspectRatio
 * @property {MediaOrientation} orientation
 * @property {boolean} isTechnical
 * @property {boolean} isResearch
 * @property {boolean} isHero
 * @property {string} surface
 * @property {'contain' | 'cover'} fit
 * @property {string} focalPoint
 * @property {string | null} documentLang
 * @property {number | null} duration
 *
 * @typedef {Object} EditorialSectionOverride
 * @property {string} layout - One of EDITORIAL_LAYOUTS values
 * @property {string[]} [media] - Media IDs or src paths to place in this block
 * @property {LocalizedText} [eyebrow]
 * @property {LocalizedText} [title]
 * @property {LocalizedText} [text]
 * @property {LocalizedText} [caption]
 * @property {string} [variant]
 *
 * @typedef {Object} PortfolioEditorialConfig
 * @property {boolean} [enabled] - Exclude project from portfolio when false
 * @property {boolean} [featured] - Elevate prominence within its chapter
 * @property {number} [order] - Explicit manual sort position within its chapter
 * @property {'automatic' | 'curated'} [presentationMode]
 * @property {'standard' | 'photographic' | 'technical' | 'research' | 'minimal'} [layoutPreset]
 * @property {string} [heroImage] - Src or media ID to promote as editorial hero
 * @property {string[]} [imageOrder] - Ordered media IDs or srcs for body composition
 * @property {string[]} [excludedImages] - Media IDs or srcs to exclude from magazine
 * @property {LocalizedText} [introduction] - Optional editorial intro override
 * @property {EditorialSectionOverride[]} [sections] - Curated manual layout sequence
 *
 * @typedef {Object} EditorialBlock
 * @property {string} id
 * @property {string} layout - One of EDITORIAL_LAYOUTS values
 * @property {string} [variant]
 * @property {number} order
 * @property {string} [eyebrow]
 * @property {string} [title]
 * @property {string} [subtitle]
 * @property {string} [lead]
 * @property {string} [body]
 * @property {string[]} [paragraphs]
 * @property {Array<{ key: string, label: string, value: string }>} [specs]
 * @property {EditorialMediaAsset[]} [media]
 * @property {EditorialMediaAsset[]} [documents]
 * @property {Object} [meta]
 *
 * @typedef {Object} PortfolioProject
 * @property {string} id
 * @property {string} sourceProjectId
 * @property {number} numericId
 * @property {string} slug
 * @property {string} anchorId
 * @property {string} chapterId
 * @property {number | null} year
 * @property {string} yearLabel
 * @property {number} chapterProjectIndex
 * @property {number} globalProjectIndex
 * @property {string} archiveCode
 * @property {string} title
 * @property {string} baseTitle
 * @property {string} [subtitle]
 * @property {string} description
 * @property {string} content
 * @property {string} category
 * @property {string} projectType
 * @property {string} status
 * @property {string | null} location
 * @property {string | null} competition
 * @property {boolean} featured
 * @property {string} preset
 * @property {string} presentationMode
 * @property {EditorialMediaAsset | null} heroMedia
 * @property {EditorialMediaAsset[]} allMedia
 * @property {EditorialBlock[]} blocks
 * @property {string} sourceUrl
 *
 * @typedef {Object} PortfolioChapter
 * @property {string} id
 * @property {string} anchorId
 * @property {string} indexLabel
 * @property {number} index
 * @property {number | null} year
 * @property {boolean} isUndated
 * @property {string} label
 * @property {string} title
 * @property {number} projectCount
 * @property {EditorialBlock} dividerBlock
 * @property {PortfolioProject[]} projects
 *
 * @typedef {Object} PortfolioMetadata
 * @property {string} title
 * @property {string} author
 * @property {string} discipline
 * @property {LocaleCode} locale
 * @property {string} groupingMode
 * @property {number | null} earliestYear
 * @property {number | null} latestYear
 * @property {string} chronologicalRange
 * @property {string} editionLabel
 * @property {number} totalChapters
 * @property {number} datedChapters
 * @property {number} totalProjects
 * @property {number} totalPlates
 * @property {number} totalTechnicalDrawings
 *
 * @typedef {Object} PortfolioDocument
 * @property {PortfolioMetadata} metadata
 * @property {EditorialBlock[]} cover
 * @property {Array<{ id: string, anchorId: string, indexLabel: string, label: string, year: number | null, isUndated: boolean, projectCount: number, projects: Array<{ slug: string, anchorId: string, title: string, category: string, projectType: string, archiveCode: string, featured: boolean }> }>} tableOfContents
 * @property {PortfolioChapter[]} chapters
 * @property {EditorialBlock[]} colophon
 * @property {EditorialMediaAsset[]} lightboxIndex
 */
