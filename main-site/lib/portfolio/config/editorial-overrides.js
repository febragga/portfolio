/**
 * Portfolio Editorial Overrides Registry
 *
 * Optional manual curation layer keyed by project `slug`.
 *
 * Principles:
 * - Zero duplication: never copy project titles, descriptions, or media arrays from `lib/projects.js`.
 * - Automatic by default: any project omitted from this registry is composed automatically.
 * - Surgical control: override only presentation details (featured status, order, preset,
 *   hero image selection, excluded/reordered images, localized editorial intro, or curated sections).
 *
 * See `PORTFOLIO_EDITORIAL_GUIDE.md` for full curation documentation.
 *
 * @type {Record<string, import('../types.js').PortfolioEditorialConfig>}
 */
export const PORTFOLIO_EDITORIAL_OVERRIDES = {
  // Featured competition flagship in 2026 — automatic composition with elevated prominence
  matriz: {
    featured: true,
    order: 1,
    presentationMode: 'automatic',
    layoutPreset: 'standard',
  },

  // Technical environmental simulation study — prioritize research & technical spreads
  'biblioteca-aml': {
    order: 2,
    presentationMode: 'automatic',
    layoutPreset: 'research',
  },

  // Computational landscape proposal — emphasize drawings & parametric process
  'projeto-da-paisagem': {
    order: 3,
    presentationMode: 'automatic',
    layoutPreset: 'technical',
  },

  // Lakeside residential study — photographic visual rhythm
  'casa-do-lago': {
    order: 4,
    presentationMode: 'automatic',
    layoutPreset: 'photographic',
  },

  // Undated 3D object archive — photographic study rhythm
  'objetos-3d': {
    order: 1,
    presentationMode: 'automatic',
    layoutPreset: 'photographic',
  },
}

/**
 * Retrieves the optional editorial override for a given project slug.
 *
 * @param {string} slug
 * @param {Record<string, import('../types.js').PortfolioEditorialConfig>} [registry]
 * @returns {import('../types.js').PortfolioEditorialConfig | null}
 */
export function getEditorialOverride(slug, registry = PORTFOLIO_EDITORIAL_OVERRIDES) {
  if (!slug || !registry) return null
  return registry[slug] || null
}
