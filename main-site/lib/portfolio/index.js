export {
  EDITORIAL_LAYOUTS,
  GROUPING_MODES,
  LAYOUT_PRESETS,
  RESEARCH_MEDIA_KINDS,
  TECHNICAL_MEDIA_KINDS,
  UNPUBLISHED_STATUSES,
  VISUAL_MEDIA_KINDS,
} from './types.js'
export { PORTFOLIO_EDITORIAL_OVERRIDES, getEditorialOverride } from './config/editorial-overrides.js'
export {
  adaptProjectForPortfolio,
  classifyOrientation,
  inferMediaKind,
  isProjectPubliclyEligible,
  normalizeMediaAsset,
  parseProjectYear,
  splitEditorialParagraphs,
  stableHash,
} from './engine/project-adapter.js'
export { resolveEditorialProject, resolveLocalizedText } from './engine/editorial-resolver.js'
export { buildChapters, buildProjectAnchorId, compareChapterProjects } from './engine/chapter-builder.js'
export {
  planMediaSequence,
  resolveEffectivePreset,
  selectDiptychVariant,
  selectGridVariant,
  selectHeroVariant,
  selectTextImageVariant,
} from './engine/layout-selector.js'
export { buildPortfolioDocument } from './engine/composition-engine.js'
export { buildSpreadsFromDocument, findSpreadIndexByAnchor } from './engine/spread-builder.js'
