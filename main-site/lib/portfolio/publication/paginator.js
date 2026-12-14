import { projects as defaultProjects } from '../../projects.js'
import { evaluatePrintResolution } from '../assets/asset-resolver.js'
import { buildPortfolioDocument } from '../engine/composition-engine.js'
import { PUBLICATION_FORMATS } from '../types.js'
import { estimatePublicationFileSize } from './asset-optimizer.js'
import { composeProject } from './composition.js'
import { chooseCover, computePageGeometry, resolvePageLayout } from './layout-engine.js'
import {
  buildPublicationFilename,
  createDefaultExportConfig,
  EXPORT_PRESETS,
  PUBLICATION_THEMES,
  QUALITY_PROFILES,
} from './presets.js'
import {
  PUBLICATION_TYPE_SCALE,
  ptToMm,
} from './typography.js'

/**
 * Computes exact TOC entry row capacity per page from real physical mm height
 * and Geist line-height metrics (PAG-01).
 */
function computeMetricTocCapacity(formatSpec) {
  const geom = computePageGeometry(formatSpec, { isCover: false, includePageNumbers: true })
  const headerReserveMm = ptToMm(PUBLICATION_TYPE_SCALE.monoMeta.sizePt * 1.4)
    + ptToMm(PUBLICATION_TYPE_SCALE.sectionHeading.sizePt * 1.15)
    + 10
  const usableListH = Math.max(40, geom.contentBoundsMm.height - headerReserveMm)
  // Average entry row (project ~6.8mm, chapter ~9.2mm -> conservative 8.0mm pitch prevents clipping)
  return Math.max(8, Math.floor(usableListH / 8.0))
}

/**
 * Real Physical-MM Metric-Based Multi-Pass Publication Paginator (V1.0-RC3 · PAG-01 & FID-01)
 *
 * Flow:
 *   1. Build filtered `PortfolioDocument` from Single Source of Truth.
 *   2. Paginate Cover, TOC placeholder(s), Chapters, Projects (using exact Geist metric
 *      line wrapping, orphan/widow guards, and spec-table splitting), and Colophon.
 *   3. Resolve exact unified `resolvedLayout` geometry (mm) on every page.
 *   4. Resolve real physical page numbers for every chapter & project with bounded
 *      multi-pass convergence (`maxPasses = 6`, explicit `tocStabilized` diagnostic).
 *   5. Audit every placed image's effective PPI against its ACTUAL placed physical width
 *      (`frame.placedWidthMm` from `resolvedLayout`, NOT full paper width).
 *   6. Compute transparent pre-export file-size estimate (`sizeEstimate`).
 */
export function buildPublicationDocument({
  sourceProjects = defaultProjects,
  config: rawConfig = {},
  overrides,
} = {}) {
  const config = {
    ...createDefaultExportConfig(rawConfig.locale),
    ...rawConfig,
  }

  const formatSpec = PUBLICATION_FORMATS[config.format] || PUBLICATION_FORMATS['a4-landscape']
  const themeSpec = PUBLICATION_THEMES[config.theme] || PUBLICATION_THEMES['white-editorial']
  const qualitySpec = QUALITY_PROFILES[config.quality] || QUALITY_PROFILES.standard
  const presetSpec = EXPORT_PRESETS[config.presetId] || EXPORT_PRESETS['full-portfolio']

  const emptySelection = (config.contentMode === 'selected' && !config.selectedProjectSlugs?.length)
    || (config.contentMode === 'chapters' && !config.selectedYears?.length)
  const portfolioDoc = buildPortfolioDocument({
    sourceProjects: emptySelection ? [] : sourceProjects,
    locale: config.locale,
    overrides,
    presentationLength: config.presentationLength,
    selectedProjectSlugs: config.contentMode === 'selected' ? config.selectedProjectSlugs : null,
    selectedYears: config.contentMode === 'chapters' ? config.selectedYears : null,
    yearRange: (config.yearFrom || config.yearTo)
      ? { from: config.yearFrom ?? -Infinity, to: config.yearTo ?? Infinity }
      : null,
    customProjectOrder: config.customProjectOrder,
  })

  const pageGeom = computePageGeometry(formatSpec, {
    isCover: false,
    includePageNumbers: config.includePageNumbers,
  })
  const cover = chooseCover(portfolioDoc, formatSpec, config)
  const tocCapacity = computeMetricTocCapacity(formatSpec)

  // Flatten TOC rows so multi-page TOCs paginate deterministically without overflow
  const flatTocEntries = []
  for (const chapter of portfolioDoc.chapters) {
    flatTocEntries.push({
      kind: 'chapter',
      id: chapter.id,
      anchorId: chapter.anchorId,
      indexLabel: chapter.indexLabel,
      title: chapter.title,
      projectCount: chapter.projectCount,
    })
    for (const project of chapter.projects) {
      flatTocEntries.push({
        kind: 'project',
        id: project.id,
        anchorId: project.anchorId,
        slug: project.slug,
        thumbnail: project.blocks.flatMap(block => block.media || []).find(asset => asset.type === 'image'),
        title: project.title,
        category: project.category || project.projectType,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
      })
    }
  }

  const tocPageCount = config.includeToc && flatTocEntries.length > 0
    ? Math.max(1, Math.ceil(flatTocEntries.length / tocCapacity))
    : 0

  let pageIndex = 0
  const makePage = ({
    id,
    kind,
    layoutId,
    chapterId = null,
    chapterLabel = null,
    projectId = null,
    projectSlug = null,
    projectTitle = null,
    archiveCode = null,
    blocks = [],
    tocEntries = null,
    chapter = null,
    project = null,
    isContinuation = false,
    composition, variant, closingBlock,
  }) => {
    const page = {
      id,
      pageNumber: ++pageIndex,
      composition, variant, closingBlock,
      kind,
      layoutId,
      chapterId,
      chapterLabel,
      projectId,
      projectSlug,
      projectTitle,
      archiveCode,
      widthMm: formatSpec.pageWidthMm,
      heightMm: formatSpec.pageHeightMm,
      marginsMm: {
        top: formatSpec.marginTopMm,
        bottom: formatSpec.marginBottomMm,
        outer: formatSpec.marginOuterMm,
        inner: formatSpec.marginInnerMm,
      },
      blocks,
      tocEntries,
      chapter,
      project,
      isContinuation,
    }
    page.resolvedLayout = resolvePageLayout(page, formatSpec, config, portfolioDoc.metadata)
    delete page.composition
    return page
  }

  // Bounded multi-pass TOC & pagination solver
  const MAX_PASSES = 6
  let pages = []
  let chapterPageMap = new Map()
  let projectPageMap = new Map()
  let projectSlugPageMap = new Map()
  let colophonPageNumber = null
  let passes = 0
  let stable = false

  while (!stable && passes < MAX_PASSES) {
    pageIndex = 0
    passes += 1
    const nextPages = []

    // 1. Cover
    if (config.includeCover) {
      nextPages.push(makePage({
        id: 'pub-cover',
        kind: 'cover',
        ...cover,
      }))
    }

    // 2. TOC pages (populated with page numbers from previous pass)
    if (tocPageCount > 0) {
      for (let tocIdx = 0; tocIdx < tocPageCount; tocIdx += 1) {
        const slice = flatTocEntries
          .slice(tocIdx * tocCapacity, (tocIdx + 1) * tocCapacity)
          .map((entry) => ({
            ...entry,
            pageNumber: entry.kind === 'chapter'
              ? (chapterPageMap.get(entry.id) ?? null)
              : (projectPageMap.get(entry.id) ?? null),
          }))

        nextPages.push(makePage({
          id: `pub-toc-${tocIdx + 1}`,
          kind: 'toc',
          layoutId: 'P04',
          tocEntries: slice,
          blocks: [{ media: slice.length <= 9 ? slice.map(entry => entry.thumbnail).filter(Boolean) : [] }],
        }))
      }
    }

    const separate = config.chapterDividers === 'full' || (
      config.chapterDividers === 'automatic' && config.presentationLength !== 'compact'
      && ['full-portfolio', 'print-edition', 'academic-portfolio'].includes(config.presetId)
    )
    for (const chapter of portfolioDoc.chapters) {
      if (separate) nextPages.push(makePage({
        id: 'pub-chapter-' + chapter.anchorId,
        kind: 'chapter',
        layoutId: 'P05',
        chapterId: chapter.id,
        chapterLabel: chapter.label,
        chapter,
        blocks: [chapter.dividerBlock],
      }))
      for (const project of chapter.projects) {
        const plans = composeProject(project, formatSpec, config)
        plans.forEach((plan, index) => nextPages.push(makePage({
          ...plan,
          id: 'pub-' + project.anchorId + '-' + (index + 1),
          kind: 'project-block',
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          projectId: project.id,
          projectSlug: project.slug,
          projectTitle: project.title,
          archiveCode: project.archiveCode,
          project,
        })))
      }
    }

    // 4. Colophon
    if (config.includeColophon) {
      nextPages.push(makePage({
        id: 'pub-colophon',
        kind: 'colophon',
        layoutId: 'P15',
        blocks: portfolioDoc.colophon,
      }))
    }

    // Assign sequential 1-based physical page numbers
    const nextChapterMap = new Map()
    const nextProjectMap = new Map()
    const nextProjectSlugMap = new Map()
    let nextColophonPage = null

    nextPages.forEach((page) => {
      if (page.chapterId && !nextChapterMap.has(page.chapterId)) {
        nextChapterMap.set(page.chapterId, page.pageNumber)
      }
      if (page.projectId && !nextProjectMap.has(page.projectId)) {
        nextProjectMap.set(page.projectId, page.pageNumber)
      }
      if (page.projectSlug && !nextProjectSlugMap.has(page.projectSlug)) {
        nextProjectSlugMap.set(page.projectSlug, page.pageNumber)
      }
      if (page.kind === 'colophon') {
        nextColophonPage = page.pageNumber
      }
    })

    const mapsEqual = (a, b) => a.size === b.size && [...a.entries()].every(([k, v]) => b.get(k) === v)
    stable = passes > 1
      && mapsEqual(chapterPageMap, nextChapterMap)
      && mapsEqual(projectPageMap, nextProjectMap)
      && colophonPageNumber === nextColophonPage
    chapterPageMap = nextChapterMap
    projectPageMap = nextProjectMap
    projectSlugPageMap = nextProjectSlugMap
    colophonPageNumber = nextColophonPage
    pages = nextPages
  }

  // Audit effective print PPI for every placed image using its ACTUAL placed physical width
  // (`frame.placedWidthMm` from `resolvedLayout`, NOT full paper width!)
  const printWarnings = []
  const seenWarningKey = new Set()

  for (const page of pages) {
    const frameBySrc = new Map(
      (page.resolvedLayout?.imageFrames || []).map((f) => [f.assetSrc, f]),
    )
    for (const block of page.blocks || []) {
      const imageList = (block.media || []).filter((m) => m.type === 'image')
      for (const asset of imageList) {
        const frame = frameBySrc.get(asset.rawSrc || asset.src)
        const placedWidthMm = frame?.placedWidthMm || pageGeom.contentBoundsMm.width
        const res = evaluatePrintResolution(asset.width, asset.height, placedWidthMm)
        const effectiveTargetPpi = asset.isTechnical
          ? Math.max(qualitySpec.targetPpi, qualitySpec.technicalMinPpi || 200)
          : qualitySpec.targetPpi

        if (res.ppi !== null && res.ppi < effectiveTargetPpi) {
          const key = `${page.projectSlug || 'cover'}:${asset.id}`
          if (!seenWarningKey.has(key)) {
            seenWarningKey.add(key)
            printWarnings.push({
              pageNumber: page.pageNumber,
              projectSlug: page.projectSlug,
              projectTitle: page.projectTitle || portfolioDoc.metadata.title,
              assetId: asset.id,
              assetTitle: asset.title,
              actualDimensions: asset.width && asset.height ? `${asset.width}×${asset.height}` : 'unknown',
              placedWidthMm: Math.round(placedWidthMm),
              effectivePpi: res.ppi,
              targetPpi: effectiveTargetPpi,
              severity: res.ppi < 120 ? 'high' : 'advisory',
            })
          }
        }
      }
    }
  }

  const filename = buildPublicationFilename(config, portfolioDoc.metadata.latestYear)

  const publicationDoc = {
    config,
    preset: presetSpec,
    format: formatSpec,
    theme: themeSpec,
    quality: qualitySpec,
    filename,
    metadata: {
      ...portfolioDoc.metadata,
      totalPages: pages.length,
      paginationPasses: passes,
      tocStabilized: stable,
      colophonPageNumber,
      generatedAt: new Date().toISOString(),
    },
    navigationMap: {
      chapters: Object.fromEntries(chapterPageMap),
      projects: Object.fromEntries(projectPageMap),
      projectSlugs: Object.fromEntries(projectSlugPageMap),
      colophon: colophonPageNumber,
    },
    pages,
    printWarnings,
    portfolioDocument: portfolioDoc,
  }

  publicationDoc.sizeEstimate = estimatePublicationFileSize(publicationDoc)

  return publicationDoc
}
