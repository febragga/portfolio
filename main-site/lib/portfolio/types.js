/**
 * Portfolio Editorial & Publishing System — Core Data Contracts (V2.0)
 *
 * Single Source of Truth: `main-site/lib/projects.js` + `main-site/lib/i18n/projects-i18n.js`
 * Unified consumers:
 *   • Magazine Mode (two-page spreads, 420×297 mm ratio default)
 *   • Single Page Mode (one vertical page at a time for portrait tablets)
 *   • Reading Mode 2.0 (continuous vertical editorial narrative)
 *   • Publication Mode (Print route `/portfolio/print` + real PDF Export Engine)
 */

/**
 * Reading Mode & canonical block layout identifiers (Layouts A–J).
 */
export const EDITORIAL_LAYOUTS = Object.freeze({
  HERO_SPREAD: 'hero-spread',                         // Layout A
  PROJECT_INTRODUCTION: 'project-introduction',       // Layout B
  DIPTYCH: 'diptych',                                 // Layout C
  TECHNICAL_DOCUMENTATION: 'technical-documentation', // Layout D
  FULL_BLEED: 'full-bleed',                           // Layout E
  EDITORIAL_GRID: 'editorial-grid',                   // Layout F
  TEXT_IMAGE: 'text-image',                           // Layout G
  PROCESS_RESEARCH: 'process-research',               // Layout H
  CHAPTER_DIVIDER: 'chapter-divider',                 // Layout I
  PROJECT_CLOSING: 'project-closing',                 // Layout J
})

/**
 * Editorial Composition Engine 2.0 — 14 Spread Families (S01–S14).
 */
export const SPREAD_FAMILIES = Object.freeze({
  S01: { id: 'S01', slug: 'chapter-opening', label: 'Chapter Opening' },
  S02: { id: 'S02', slug: 'project-opening', label: 'Project Opening' },
  S03: { id: 'S03', slug: 'editorial-introduction', label: 'Editorial Introduction' },
  S04: { id: 'S04', slug: 'full-bleed', label: 'Full Bleed' },
  S05: { id: 'S05', slug: 'photographic-diptych', label: 'Photographic Diptych' },
  S06: { id: 'S06', slug: 'architectural-documentation', label: 'Architectural Documentation' },
  S07: { id: 'S07', slug: 'technical-atlas', label: 'Technical Atlas' },
  S08: { id: 'S08', slug: 'research-analysis', label: 'Research & Analysis' },
  S09: { id: 'S09', slug: 'process-sequence', label: 'Process Sequence' },
  S10: { id: 'S10', slug: 'text-image', label: 'Text & Image' },
  S11: { id: 'S11', slug: 'visual-essay', label: 'Visual Essay' },
  S12: { id: 'S12', slug: 'project-closing', label: 'Project Closing' },
  S13: { id: 'S13', slug: 'index-contents', label: 'Index & Contents' },
  S14: { id: 'S14', slug: 'colophon', label: 'Colophon' },
})

export const LAYOUT_PRESETS = Object.freeze([
  'automatic',
  'standard',
  'photographic',
  'technical',
  'research',
  'minimal',
])

export const PRESENTATION_LENGTHS = Object.freeze([
  'compact',
  'standard',
  'extended',
])

export const GROUPING_MODES = Object.freeze([
  'chronological',
  'projectType',
  'category',
])

/**
 * Editorial publication proportions for Magazine Mode & Print/PDF Export.
 * Default Magazine Mode candidate: Magazine Portrait (210×297mm single page -> 420×297mm horizontal spread).
 */
export const PUBLICATION_FORMATS = Object.freeze({
  'a4-portrait': {
    id: 'a4-portrait',
    label: 'A4 Portrait',
    pageWidthMm: 210,
    pageHeightMm: 297,
    spreadWidthMm: 420,
    spreadHeightMm: 297,
    orientation: 'portrait',
    marginOuterMm: 16,
    marginInnerMm: 20,
    marginTopMm: 16,
    marginBottomMm: 18,
  },
  'a4-landscape': {
    id: 'a4-landscape',
    label: 'A4 Landscape',
    pageWidthMm: 297,
    pageHeightMm: 210,
    spreadWidthMm: 594,
    spreadHeightMm: 210,
    orientation: 'landscape',
    marginOuterMm: 16,
    marginInnerMm: 18,
    marginTopMm: 14,
    marginBottomMm: 16,
  },
  'a3-portrait': {
    id: 'a3-portrait',
    label: 'A3 Portrait',
    pageWidthMm: 297,
    pageHeightMm: 420,
    spreadWidthMm: 594,
    spreadHeightMm: 420,
    orientation: 'portrait',
    marginOuterMm: 20,
    marginInnerMm: 24,
    marginTopMm: 20,
    marginBottomMm: 22,
  },
  'a3-landscape': {
    id: 'a3-landscape',
    label: 'A3 Landscape',
    pageWidthMm: 420,
    pageHeightMm: 297,
    spreadWidthMm: 840,
    spreadHeightMm: 297,
    orientation: 'landscape',
    marginOuterMm: 20,
    marginInnerMm: 22,
    marginTopMm: 18,
    marginBottomMm: 20,
  },
  'square-250': {
    id: 'square-250',
    label: 'Square 250 × 250 mm',
    pageWidthMm: 250,
    pageHeightMm: 250,
    spreadWidthMm: 500,
    spreadHeightMm: 250,
    orientation: 'square',
    marginOuterMm: 18,
    marginInnerMm: 20,
    marginTopMm: 16,
    marginBottomMm: 18,
  },
  'digital-16-9': {
    id: 'digital-16-9',
    label: 'Digital 16:9',
    pageWidthMm: 338.67,
    pageHeightMm: 190.5,
    spreadWidthMm: 338.67,
    spreadHeightMm: 190.5,
    orientation: 'landscape',
    marginOuterMm: 16,
    marginInnerMm: 16,
    marginTopMm: 14,
    marginBottomMm: 15,
  },
})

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
