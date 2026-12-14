/**
 * Portfolio Editorial Overrides Registry (V2.0)
 *
 * Optional manual curation layer keyed by project `slug`.
 *
 * Supported keys (zero content duplication from `lib/projects.js`):
 *   enabled?: boolean
 *   featured?: boolean
 *   order?: number
 *   preset?: 'automatic' | 'standard' | 'photographic' | 'technical' | 'research' | 'minimal'
 *   presentationMode?: 'automatic' | 'curated'
 *   presentationLength?: 'compact' | 'standard' | 'extended'
 *   heroAssetId?: string
 *   assetOrder?: string[]
 *   excludedAssetIds?: string[]
 *   preferredLayouts?: string[]        // e.g. ['S04', 'S05', 'S06', 'S11']
 *   manualSpreads?: Array<Object>      // explicit curated spread sequence
 *   introduction?: string | { pt?: string, en?: string, fr?: string }
 *   captions?: Record<string, string | { pt?: string, en?: string, fr?: string }>
 *   cropBehavior?: 'contain' | 'cover'
 *
 * See `PORTFOLIO_EDITORIAL_GUIDE.md` for full curation recipes.
 */
export const PORTFOLIO_EDITORIAL_OVERRIDES = {
  matriz: {
    featured: true,
    order: 1,
    preset: 'standard',
    presentationLength: 'extended',
  },

  'biblioteca-aml': {
    order: 2,
    preset: 'research',
    presentationLength: 'standard',
  },

  'projeto-da-paisagem': {
    order: 3,
    preset: 'technical',
    presentationLength: 'standard',
  },

  'casa-do-lago': {
    order: 4,
    preset: 'photographic',
    presentationLength: 'standard',
  },

  'objetos-3d': {
    order: 1,
    preset: 'photographic',
    presentationLength: 'standard',
  },
}

export function getEditorialOverride(slug, registry = PORTFOLIO_EDITORIAL_OVERRIDES) {
  if (!slug || !registry) return null
  return registry[slug] || null
}
