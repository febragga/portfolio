import { projects as defaultProjects } from '../../projects.js'
import { evaluatePrintResolution } from '../assets/asset-resolver.js'
import { buildPortfolioDocument } from '../engine/composition-engine.js'
import { EDITORIAL_LAYOUTS, PUBLICATION_FORMATS } from '../types.js'
import {
  buildPublicationFilename,
  createDefaultExportConfig,
  PUBLICATION_THEMES,
  QUALITY_PROFILES,
} from './presets.js'

/**
 * Estimates maximum comfortable character capacity per text page given physical
 * page dimensions so long prose or longer French/English translations are split
 * cleanly into continuation pages rather than clipped or shrunk to illegible sizes.
 */
function computePageTextBudget(formatSpec) {
  const printableW = formatSpec.pageWidthMm - formatSpec.marginOuterMm - formatSpec.marginInnerMm
  const printableH = formatSpec.pageHeightMm - formatSpec.marginTopMm - formatSpec.marginBottomMm
  const areaFactor = (printableW * printableH) / (174 * 263) // Normalized against A4 Portrait printable area
  return Math.max(700, Math.round(1350 * Math.min(areaFactor, 1.8)))
}

/**
 * Splits a list of paragraphs into page-safe chunks that never exceed `charBudget`.
 */
function splitParagraphsForOverflow(paragraphs, charBudget) {
  const chunks = []
  let current = []
  let runningLen = 0

  for (const rawParagraph of paragraphs) {
    const text = String(rawParagraph || '').trim()
    if (!text) continue

    if (runningLen + text.length <= charBudget || current.length === 0) {
      current.push(text)
      runningLen += text.length
    } else {
      chunks.push(current)
      current = [text]
      runningLen = text.length
    }
  }

  if (current.length > 0) {
    chunks.push(current)
  }
  return chunks
}

/**
 * Computes how many TOC entries fit cleanly on a single physical page.
 */
function computeTocCapacityPerPage(formatSpec) {
  const printableH = formatSpec.pageHeightMm - formatSpec.marginTopMm - formatSpec.marginBottomMm
  // Reserve top header (~42mm), each entry row ~10mm
  return Math.max(8, Math.floor((printableH - 44) / 10))
}

/**
 * Real Physical-MM Multi-Pass Publication Paginator (V0.6)
 *
 * Flow:
 *   1. Build filtered `PortfolioDocument` from Single Source of Truth.
 *   2. Paginate Cover, TOC placeholder(s), Chapters, Projects (with overflow splitting), and Colophon.
 *   3. Resolve real physical page numbers for every chapter & project.
 *   4. Re-paginate TOC if TOC entry count spans multiple pages (multi-pass convergence, bounded to 4 passes).
 *   5. Audit every placed image's effective PPI against the exact target mm size on this format.
 *
 * Returns a complete `PublicationDocument` consumed identically by:
 *   • Export Preview UI
 *   • Dedicated Print Route (`/portfolio/print`)
 *   • Real Binary PDF Exporter (`pdf-generator.js`)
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

  const textBudget = computePageTextBudget(formatSpec)
  const tocCapacity = computeTocCapacityPerPage(formatSpec)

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
  }) => ({
    id,
    pageNumber: 0, // resolved during multi-pass numbering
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
  })

  // Build ordered page sequence (multi-pass safe)
  let pages = []
  let chapterPageMap = new Map()
  let projectPageMap = new Map()
  let passes = 0
  let stable = false

  while (!stable && passes < 4) {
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

    // 3. Chapters & Projects (with overflow protection!)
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
            // Attach closing metadata cleanly onto the preceding project page if it's from the same project
            const prevPage = nextPages[nextPages.length - 1]
            if (prevPage && prevPage.projectId === project.id) {
              prevPage.closingBlock = block
            }
            continue
          }

          if (block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION) {
            const leadLen = (block.lead || '').length
            const paraChunks = splitParagraphsForOverflow(block.paragraphs || [], Math.max(420, textBudget - leadLen))
            if (paraChunks.length <= 1) {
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
                blocks: [config.includeSpecs ? block : { ...block, specs: [] }],
              }))
            } else {
              // Automatic overflow pagination: split long prose cleanly across continuation pages!
              paraChunks.forEach((chunk, chunkIdx) => {
                nextPages.push(makePage({
                  id: `pub-${block.id}-p${chunkIdx + 1}`,
                  kind: 'project-block',
                  layoutId: chunkIdx === 0 ? 'S03-INTRO' : 'S10-CONTINUATION',
                  chapterId: chapter.id,
                  chapterLabel: chapter.label,
                  projectId: project.id,
                  projectSlug: project.slug,
                  projectTitle: project.title,
                  archiveCode: project.archiveCode,
                  project,
                  blocks: [{
                    ...block,
                    lead: chunkIdx === 0 ? block.lead : undefined,
                    specs: chunkIdx === 0 && config.includeSpecs ? block.specs : [],
                    paragraphs: chunk,
                    media: chunkIdx === paraChunks.length - 1 ? block.media : [],
                  }],
                }))
              })
            }
            continue
          }

          // For dense editorial grids (4+ images) on portrait pages, split into 2+2 to avoid tiny unreadable plates
          if (
            block.layout === EDITORIAL_LAYOUTS.EDITORIAL_GRID
            && formatSpec.orientation === 'portrait'
            && (block.media?.length || 0) >= 4
          ) {
            const firstHalf = block.media.slice(0, 2)
            const secondHalf = block.media.slice(2)
            nextPages.push(makePage({
              id: `pub-${block.id}-a`,
              kind: 'project-block',
              layoutId: 'S05-DIPTYCH',
              chapterId: chapter.id,
              chapterLabel: chapter.label,
              projectId: project.id,
              projectSlug: project.slug,
              projectTitle: project.title,
              archiveCode: project.archiveCode,
              project,
              blocks: [{ ...block, layout: EDITORIAL_LAYOUTS.DIPTYCH, variant: 'balanced', media: firstHalf }],
            }))
            nextPages.push(makePage({
              id: `pub-${block.id}-b`,
              kind: 'project-block',
              layoutId: 'S05-DIPTYCH',
              chapterId: chapter.id,
              chapterLabel: chapter.label,
              projectId: project.id,
              projectSlug: project.slug,
              projectTitle: project.title,
              archiveCode: project.archiveCode,
              project,
              blocks: [{ ...block, layout: EDITORIAL_LAYOUTS.DIPTYCH, variant: 'balanced', media: secondHalf }],
            }))
            continue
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

    nextPages.forEach((page, idx) => {
      page.pageNumber = idx + 1
      if (page.kind === 'chapter' && page.chapterId && !nextChapterMap.has(page.chapterId)) {
        nextChapterMap.set(page.chapterId, page.pageNumber)
      }
      if (page.projectId && !nextProjectMap.has(page.projectId)) {
        nextProjectMap.set(page.projectId, page.pageNumber)
      }
    })

    // Check convergence: did every chapter & project page number match the previous pass?
    const mapsEqual = (a, b) => a.size === b.size && [...a.entries()].every(([k, v]) => b.get(k) === v)
    stable = passes > 1 && mapsEqual(chapterPageMap, nextChapterMap) && mapsEqual(projectPageMap, nextProjectMap)
    chapterPageMap = nextChapterMap
    projectPageMap = nextProjectMap
    pages = nextPages
  }

  // Audit effective print PPI for every placed image at its actual physical width on this format
  const printableWidthMm = formatSpec.pageWidthMm - formatSpec.marginOuterMm - formatSpec.marginInnerMm
  const printWarnings = []
  const seenWarningKey = new Set()

  for (const page of pages) {
    for (const block of page.blocks || []) {
      const imageList = (block.media || []).filter((m) => m.type === 'image')
      const slotWidthMm = imageList.length >= 2 ? (printableWidthMm - 8) / 2 : printableWidthMm

      for (const asset of imageList) {
        const res = evaluatePrintResolution(asset.width, asset.height, slotWidthMm)
        if (res.ppi !== null && res.ppi < qualitySpec.targetPpi) {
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
              effectivePpi: res.ppi,
              targetPpi: qualitySpec.targetPpi,
              severity: res.ppi < 120 ? 'high' : 'advisory',
            })
          }
        }
      }
    }
  }

  const filename = buildPublicationFilename(config, portfolioDoc.metadata.latestYear)

  return {
    config,
    format: formatSpec,
    theme: themeSpec,
    quality: qualitySpec,
    filename,
    metadata: {
      ...portfolioDoc.metadata,
      totalPages: pages.length,
      paginationPasses: passes,
      generatedAt: new Date().toISOString(),
    },
    pages,
    printWarnings,
    portfolioDocument: portfolioDoc,
  }
}
