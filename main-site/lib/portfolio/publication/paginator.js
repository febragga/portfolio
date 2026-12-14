import { projects as defaultProjects } from '../../projects.js'
import { evaluatePrintResolution } from '../assets/asset-resolver.js'
import { buildPortfolioDocument } from '../engine/composition-engine.js'
import { EDITORIAL_LAYOUTS, PUBLICATION_FORMATS } from '../types.js'
import { estimatePublicationFileSize } from './asset-optimizer.js'
import { computePageGeometry, resolvePageLayout } from './layout-engine.js'
import {
  buildPublicationFilename,
  createDefaultExportConfig,
  EXPORT_PRESETS,
  PUBLICATION_THEMES,
  QUALITY_PROFILES,
} from './presets.js'
import {
  measureTextBlockMm,
  paginateParagraphsByMetrics,
  paginateSpecsByMetrics,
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
 * Real Physical-MM Metric-Based Multi-Pass Publication Paginator (V1.0-RC2 · PAG-01 & FID-01)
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

  const portfolioDoc = buildPortfolioDocument({
    sourceProjects,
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
  const isPortrait = formatSpec.orientation === 'portrait'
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
  }) => {
    const page = {
      id,
      pageNumber: 0,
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
    page.resolvedLayout = resolvePageLayout(page, formatSpec, config)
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
    passes += 1
    const nextPages = []

    // 1. Cover
    if (config.includeCover) {
      nextPages.push(makePage({
        id: 'pub-cover',
        kind: 'cover',
        layoutId: 'S01-COVER',
        blocks: portfolioDoc.cover,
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
          layoutId: 'S13-TOC',
          tocEntries: slice,
        }))
      }
    }

    // 3. Chapters & Projects (metric-based overflow splitting + widow/orphan protection)
    const { width: contentW, height: contentH } = pageGeom.contentBoundsMm

    for (const chapter of portfolioDoc.chapters) {
      nextPages.push(makePage({
        id: `pub-chapter-${chapter.anchorId}`,
        kind: 'chapter',
        layoutId: 'S01-CHAPTER',
        chapterId: chapter.id,
        chapterLabel: chapter.label,
        chapter,
        blocks: [chapter.dividerBlock],
      }))

      for (const project of chapter.projects) {
        const projectBlocks = project.blocks || []

        for (const block of projectBlocks) {
          if (block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING) {
            const prevPage = nextPages[nextPages.length - 1]
            if (prevPage && prevPage.projectId === project.id) {
              prevPage.closingBlock = block
            }
            continue
          }

          if (block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION) {
            const specsList = config.includeSpecs ? (block.specs || []) : []
            const hasSpecs = specsList.length > 0
            const hasCompanion = Boolean(block.media?.[0])

            const specColW = isPortrait ? contentW : (hasSpecs ? contentW * 0.34 : 0)
            const proseColW = isPortrait || !hasSpecs
              ? contentW
              : contentW - specColW - pageGeom.gutterMm * 1.4

            // Measure specs & split cleanly if technical specs exceed available column height
            const maxSpecHeightMm = isPortrait ? Math.min(contentH * 0.32, 68) : (contentH - 12)
            const specChunks = hasSpecs
              ? paginateSpecsByMetrics(specsList, {
                  maxHeightMm: maxSpecHeightMm,
                  maxWidthMm: Math.max(40, specColW),
                  fontSizePt: PUBLICATION_TYPE_SCALE.specValue.sizePt,
                  lineHeight: PUBLICATION_TYPE_SCALE.specValue.lineHeight,
                })
              : [[]]

            // Measure lead height in mm
            const leadMeasured = block.lead
              ? measureTextBlockMm(block.lead, {
                  fontRole: PUBLICATION_TYPE_SCALE.introLead.fontRole,
                  fontSizePt: PUBLICATION_TYPE_SCALE.introLead.sizePt,
                  lineHeight: PUBLICATION_TYPE_SCALE.introLead.lineHeight,
                  maxWidthMm: proseColW,
                })
              : { heightMm: 0 }

            const firstPageSpecReserveMm = isPortrait && hasSpecs ? (maxSpecHeightMm + 7) : 0
            const companionReserveMm = hasCompanion ? Math.min(contentH * 0.42, 68) : 0
            const firstPageProseAvailMm = Math.max(
              24,
              contentH - firstPageSpecReserveMm - leadMeasured.heightMm - (block.lead ? 5 : 0) - companionReserveMm - 8,
            )
            const continuationProseAvailMm = Math.max(36, contentH - 16)

            const paraChunks = paginateParagraphsByMetrics(block.paragraphs || [], {
              firstPageHeightMm: firstPageProseAvailMm,
              continuationHeightMm: continuationProseAvailMm,
              maxWidthMm: proseColW,
              fontRole: PUBLICATION_TYPE_SCALE.body.fontRole,
              fontSizePt: PUBLICATION_TYPE_SCALE.body.sizePt,
              lineHeight: PUBLICATION_TYPE_SCALE.body.lineHeight,
              paragraphGapMm: 3.4,
              minLinesPerFragment: 2,
            })

            const totalIntroPages = Math.max(1, paraChunks.length, specChunks.length)
            if (totalIntroPages === 1) {
              nextPages.push(makePage({
                id: `pub-${block.id}`,
                kind: 'project-block',
                layoutId: `${block.spreadFamily || 'S03'}-INTRO`,
                chapterId: chapter.id,
                chapterLabel: chapter.label,
                projectId: project.id,
                projectSlug: project.slug,
                projectTitle: project.title,
                archiveCode: project.archiveCode,
                project,
                blocks: [{
                  ...block,
                  specs: specChunks[0] || [],
                  paragraphs: paraChunks[0] || [],
                }],
              }))
            } else {
              for (let idx = 0; idx < totalIntroPages; idx += 1) {
                nextPages.push(makePage({
                  id: `pub-${block.id}-p${idx + 1}`,
                  kind: 'project-block',
                  layoutId: idx === 0 ? 'S03-INTRO' : 'S10-CONTINUATION',
                  chapterId: chapter.id,
                  chapterLabel: chapter.label,
                  projectId: project.id,
                  projectSlug: project.slug,
                  projectTitle: project.title,
                  archiveCode: project.archiveCode,
                  project,
                  isContinuation: idx > 0,
                  blocks: [{
                    ...block,
                    lead: idx === 0 ? block.lead : undefined,
                    specs: specChunks[idx] || [],
                    paragraphs: paraChunks[idx] || [],
                    media: idx === totalIntroPages - 1 ? block.media : [],
                  }],
                }))
              }
            }
            continue
          }

          // Protect dense grids (4+ plates) on portrait formats & oversized drawing suites (>4)
          const imageMedia = (block.media || []).filter((m) => m.type === 'image')
          if (
            (block.layout === EDITORIAL_LAYOUTS.EDITORIAL_GRID && isPortrait && imageMedia.length >= 4)
            || imageMedia.length > 4
          ) {
            for (let offset = 0; offset < imageMedia.length; offset += 2) {
              const pair = imageMedia.slice(offset, offset + 2)
              nextPages.push(makePage({
                id: `pub-${block.id}-s${offset / 2 + 1}`,
                kind: 'project-block',
                layoutId: pair.length === 1 ? 'S04-PLATE' : 'S05-DIPTYCH',
                chapterId: chapter.id,
                chapterLabel: chapter.label,
                projectId: project.id,
                projectSlug: project.slug,
                projectTitle: project.title,
                archiveCode: project.archiveCode,
                project,
                isContinuation: offset > 0,
                blocks: [{
                  ...block,
                  layout: pair.length === 1 ? EDITORIAL_LAYOUTS.FULL_BLEED : EDITORIAL_LAYOUTS.DIPTYCH,
                  variant: 'balanced',
                  media: pair,
                  paragraphs: offset === 0 ? block.paragraphs : [],
                  documents: offset === 0 ? block.documents : [],
                }],
              }))
            }
            continue
          }

          // Protect text-image blocks with long prose via metric measurement
          if (block.paragraphs?.length > 0 && block.layout === EDITORIAL_LAYOUTS.TEXT_IMAGE) {
            const copyWidthMm = isPortrait ? contentW : contentW * 0.38
            const copyAvailMm = isPortrait ? Math.min(contentH * 0.28, 48) : (contentH - 18)
            const chunks = paginateParagraphsByMetrics(block.paragraphs, {
              firstPageHeightMm: copyAvailMm,
              continuationHeightMm: contentH - 18,
              maxWidthMm: copyWidthMm,
              fontRole: PUBLICATION_TYPE_SCALE.body.fontRole,
              fontSizePt: PUBLICATION_TYPE_SCALE.body.sizePt,
              lineHeight: PUBLICATION_TYPE_SCALE.body.lineHeight,
              paragraphGapMm: 3.2,
              minLinesPerFragment: 2,
            })
            if (chunks.length > 1) {
              chunks.forEach((chunk, chunkIdx) => {
                nextPages.push(makePage({
                  id: `pub-${block.id}-t${chunkIdx + 1}`,
                  kind: 'project-block',
                  layoutId: chunkIdx === 0 ? 'S10-TEXTIMAGE' : 'S10-CONTINUATION',
                  chapterId: chapter.id,
                  chapterLabel: chapter.label,
                  projectId: project.id,
                  projectSlug: project.slug,
                  projectTitle: project.title,
                  archiveCode: project.archiveCode,
                  project,
                  isContinuation: chunkIdx > 0,
                  blocks: [{
                    ...block,
                    paragraphs: chunk,
                    media: chunkIdx === 0 ? block.media : [],
                  }],
                }))
              })
              continue
            }
          }

          nextPages.push(makePage({
            id: `pub-${block.id}`,
            kind: 'project-block',
            layoutId: `${block.spreadFamily || 'S06'}-${(block.variant || 'STD').toUpperCase()}`,
            chapterId: chapter.id,
            chapterLabel: chapter.label,
            projectId: project.id,
            projectSlug: project.slug,
            projectTitle: project.title,
            archiveCode: project.archiveCode,
            project,
            blocks: [block],
          }))
        }
      }
    }

    // 4. Colophon
    if (config.includeColophon) {
      nextPages.push(makePage({
        id: 'pub-colophon',
        kind: 'colophon',
        layoutId: 'S14-COLOPHON',
        blocks: portfolioDoc.colophon,
      }))
    }

    // Assign sequential 1-based physical page numbers
    const nextChapterMap = new Map()
    const nextProjectMap = new Map()
    const nextProjectSlugMap = new Map()
    let nextColophonPage = null

    nextPages.forEach((page, idx) => {
      page.pageNumber = idx + 1
      if (page.kind === 'chapter' && page.chapterId && !nextChapterMap.has(page.chapterId)) {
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
