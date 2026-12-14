export {
  EDITORIAL_LAYOUTS,
  GROUPING_MODES,
  LAYOUT_PRESETS,
  PRESENTATION_LENGTHS,
  PUBLICATION_FORMATS,
  RESEARCH_MEDIA_KINDS,
  SPREAD_FAMILIES,
  TECHNICAL_MEDIA_KINDS,
  UNPUBLISHED_STATUSES,
  VISUAL_MEDIA_KINDS,
} from './types.js'
export {
  ASSET_REWRITE_MAP,
  classifyAspectOrientation,
  encodeAssetUrl,
  evaluatePrintResolution,
  inferEditorialMediaKind,
  resolveCanonicalDiskPath,
  resolveEditorialAsset,
  resolveHeroWithFallback,
  resolveRenderableImageSource,
  shouldBypassImageOptimizer,
} from './assets/asset-resolver.js'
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
export {
  applyExportPreset,
  buildPublicationFilename,
  createDefaultExportConfig,
  EXPORT_PRESETS,
  parseExportConfigFromQuery,
  PUBLICATION_THEMES,
  QUALITY_PROFILES,
  serializeExportConfigToQuery,
} from './publication/presets.js'
export {
  classifyAssetOptimizationKind,
  collectAssetPlacementMap,
  defaultBrowserAssetLoader,
  estimatePublicationFileSize,
  planAssetOptimization,
} from './publication/asset-optimizer.js'
export {
  computeActualPlacedImageMm,
  computePageGeometry,
  resolvePageLayout,
} from './publication/layout-engine.js'
export {
  embedPublicationFonts,
  measureTextBlockMm,
  measureTextWidthPt,
  normalizeEditorialText,
  paginateParagraphsByMetrics,
  paginateSpecsByMetrics,
  PUBLICATION_FONT_FILES,
  PUBLICATION_TYPE_SCALE,
  wrapEditorialLines,
} from './publication/typography.js'
export { buildPublicationDocument } from './publication/paginator.js'
export { generatePortfolioPdfBytes, sanitizePdfText } from './publication/pdf-generator.js'
