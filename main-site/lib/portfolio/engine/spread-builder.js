import { assemblePages, contentsPairs, resolveFrames } from './magazine-layout.js'
import { EDITORIAL_LAYOUTS, SPREAD_FAMILIES } from '../types.js'

/**
 * Derives true architectural two-page spreads (420×297 mm ratio, 6+6 columns)
 * AND single vertical pages directly from the canonical `PortfolioDocument`.
 *
 * Guarantees:
 * - Technical drawings with dimensions/annotations are NEVER split across the central spine.
 * - Full Bleed (S04) and Panoramic Opening (S02) spreads may intentionally cross the spine.
 * - Every spread carries exact folio numbers (`001—002`), anchor IDs (`#2026`, `#ed-solaris`,
 *   `#2026-ed-solaris`), and diagnostic metadata for Editorial Preview.
 */
export function buildSpreadsFromDocument(document) {
  if (!document) return []

  const spreads = []
  let spreadCounter = 0

  const append = (spread, frames, part) => {
    const suffix = part ? `-part-${part + 1}` : ''
    const index = spreadCounter
    spreadCounter += 1
    const pageLeft = index * 2 + 1
    const pageRight = index * 2 + 2
    const familyInfo = SPREAD_FAMILIES[spread.spreadFamily] || SPREAD_FAMILIES.S11

    const pair = {
      ...spread,
      spreadIndex: index,
      pageLeft,
      pageRight,
      folioLeft: String(pageLeft).padStart(3, '0'),
      folioRight: String(pageRight).padStart(3, '0'),
      spreadFamilyLabel: familyInfo.label,
      id: spread.id + suffix,
      anchorId: spread.anchorId + suffix,
      crossesSpine: frames[0].role === 'panorama',
    }
    pair.pages = assemblePages(pair, frames)
    spreads.push(pair)
  }

  const pushSpread = (spread) => {
    const pairs = resolveFrames(spread)
    pairs.forEach((frames, part) => append({
      ...spread, closingBlock: part === pairs.length - 1 ? spread.closingBlock : null,
    }, frames, part))
  }

  // Spread 0: Monograph Cover (Left: Title Page / Masthead | Right: Cover Plate)
  pushSpread({
    id: 'spread-cover',
    kind: 'cover',
    spreadFamily: 'S01',
    anchorId: 'cover',
    chapterId: null,
    chapterLabel: document.metadata.chronologicalRange,
    projectSlug: null,
    projectTitle: null,
    crossesSpine: false,
    blockIds: document.cover.map((block) => block.id),
    blocks: document.cover,
    thumbnailAsset: document.cover?.[0]?.media?.[0] || null,
    diagnostics: {
      templateId: 'S01-COVER',
      ruleReason: document.cover?.[0]?.ruleReason || 'Monograph cover spread',
      overridesApplied: false,
      warnings: [],
    },
  })

  // Spread 1: Editorial Index & Contents (S13 — with real spread page numbers resolved below!)
  const indexPairs = contentsPairs(document.tableOfContents)
  indexPairs.forEach((groups, part) => append({
    id: 'spread-index',
    kind: 'index',
    spreadFamily: 'S13',
    anchorId: 'index',
    chapterId: null,
    chapterLabel: document.metadata.editionLabel,
    projectSlug: null,
    projectTitle: null,
    crossesSpine: false,
    blockIds: ['portfolio-index'],
    tableOfContents: groups.flat(),
    thumbnailAsset: null,
    diagnostics: {
      templateId: 'S13-INDEX',
      ruleReason: 'Automatic editorial index with synchronized folio numbers',
      overridesApplied: false,
      warnings: [],
    },
  }, groups.map(chapters => ({ role: 'index', chapters })), part))

  // Chapters & Projects
  for (const chapter of document.chapters) {
    // S01 Chapter Opening spread (Left: Monumental year & negative space | Right: Chapter manifest)
    pushSpread({
      id: `spread-${chapter.anchorId}`,
      kind: 'chapter',
      spreadFamily: 'S01',
      anchorId: chapter.anchorId,
      chapterId: chapter.id,
      chapterLabel: chapter.label,
      chapterIndexLabel: chapter.indexLabel,
      projectSlug: null,
      projectTitle: null,
      crossesSpine: false,
      blockIds: [chapter.dividerBlock.id],
      chapter,
      blocks: [chapter.dividerBlock],
      thumbnailAsset: chapter.projects[0]?.heroMedia || null,
      diagnostics: {
        templateId: `S01-${chapter.isUndated ? 'ARCHIVE' : 'ANNUAL'}`,
        ruleReason: chapter.dividerBlock.ruleReason,
        overridesApplied: false,
        warnings: [],
      },
    })

    for (const project of chapter.projects) {
      const blocks = project.blocks || []
      const contentBlocks = blocks.filter((block) => block.layout !== EDITORIAL_LAYOUTS.PROJECT_CLOSING)
      const closingBlock = blocks.find((block) => block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING) || null

      if (contentBlocks.length === 0 && closingBlock) {
        pushSpread({
          id: `spread-${project.anchorId}-closing`,
          kind: 'block',
          spreadFamily: 'S12',
          anchorId: project.anchorId,
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterIndexLabel: chapter.indexLabel,
          projectSlug: project.slug,
          projectTitle: project.title,
          projectAnchorId: project.anchorId,
          projectOrderLabel: String(project.chapterProjectIndex).padStart(2, '0'),
          archiveCode: project.archiveCode,
          crossesSpine: false,
          blockIds: [closingBlock.id],
          block: closingBlock,
          closingBlock: null,
          project,
          thumbnailAsset: project.heroMedia || null,
          diagnostics: {
            templateId: 'S12-CLOSING',
            ruleReason: closingBlock.ruleReason,
            overridesApplied: Boolean(project.editorial?.hasOverride),
            warnings: project.assetHealth?.warnings || [],
          },
        })
        continue
      }

      contentBlocks.forEach((block, blockIndex) => {
        const isFirstBlock = blockIndex === 0
        const isLastBlock = blockIndex === contentBlocks.length - 1
        const attachedClosing = isLastBlock ? closingBlock : null
        const primaryAsset = block.media?.[0] || null
        const crossesSpine = (
          (block.spreadFamily === 'S04' && block.variant !== 'motion-plate' && !primaryAsset?.isTechnical)
          || (block.spreadFamily === 'S02' && block.variant === 'full-bleed' && primaryAsset?.orientation === 'panoramic')
        )

        pushSpread({
          id: `spread-${block.id}`,
          kind: 'block',
          spreadFamily: block.spreadFamily || 'S11',
          anchorId: isFirstBlock ? project.anchorId : block.id,
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterIndexLabel: chapter.indexLabel,
          projectSlug: project.slug,
          projectTitle: project.title,
          projectAnchorId: project.anchorId,
          projectOrderLabel: String(project.chapterProjectIndex).padStart(2, '0'),
          archiveCode: project.archiveCode,
          crossesSpine,
          blockIds: attachedClosing ? [block.id, attachedClosing.id] : [block.id],
          block,
          closingBlock: attachedClosing,
          project,
          thumbnailAsset: primaryAsset || project.heroMedia || null,
          diagnostics: {
            templateId: `${block.spreadFamily || 'S11'}:${block.variant || 'default'}`,
            ruleReason: block.ruleReason || 'Automatic composition',
            overridesApplied: Boolean(project.editorial?.hasOverride),
            preset: project.preset,
            presentationLength: project.presentationLength,
            assetCount: (block.media?.length || 0) + (block.documents?.length || 0),
            warnings: (block.media || [])
              .filter((m) => m.printResolution?.warning)
              .map((m) => `${m.id}: ${m.printResolution.warning} (${m.printResolution.ppi ?? '?'} PPI)`),
          },
        })
      })
    }
  }

  // Final Spread: S14 Colophon
  pushSpread({
    id: 'spread-colophon',
    kind: 'colophon',
    spreadFamily: 'S14',
    anchorId: 'colophon',
    chapterId: null,
    chapterLabel: document.metadata.chronologicalRange,
    projectSlug: null,
    projectTitle: null,
    crossesSpine: false,
    blockIds: document.colophon.map((block) => block.id),
    blocks: document.colophon,
    thumbnailAsset: null,
    diagnostics: {
      templateId: 'S14-COLOPHON',
      ruleReason: 'Publication closing colophon & metadata',
      overridesApplied: false,
      warnings: [],
    },
  })

  // Second pass: enrich TOC spread with exact folio page references for every chapter & project
  const chapterFolioMap = new Map()
  const projectFolioMap = new Map()
  for (const spread of spreads) {
    if (spread.kind === 'chapter' && !chapterFolioMap.has(spread.anchorId)) {
      chapterFolioMap.set(spread.anchorId, spread.folioLeft)
    }
    if (spread.projectAnchorId && !projectFolioMap.has(spread.projectAnchorId)) {
      projectFolioMap.set(spread.projectAnchorId, spread.folioLeft)
    }
  }

  for (const pair of spreads.filter(item => item.kind === 'index')) {
    for (const page of pair.pages) {
      page.frame.chapters = page.frame.chapters.map(chapter => ({
        ...chapter,
        folio: chapterFolioMap.get(chapter.anchorId),
        projects: chapter.projects.map(project => ({
          ...project, folio: projectFolioMap.get(project.anchorId),
        })),
      }))
    }
    pair.tableOfContents = pair.pages.flatMap(page => page.frame.chapters)
  }

  return spreads
}

/**
 * Resolves a deep link anchor (chapter year `#2026`, project anchor `#2026-matriz`,
 * bare project slug `#ed-solaris`, block ID, `#index`, or `#colophon`) to its spread index.
 * Stable across pagination changes because lookup targets semantic identifiers, not page numbers.
 */
export function findSpreadIndexByAnchor(spreads, targetAnchor) {
  if (!targetAnchor || !spreads.length) return 0
  const clean = String(targetAnchor).replace(/^#/, '').trim().toLowerCase().replace(/~r$/, '')
  if (!clean) return 0

  const exactIndex = spreads.findIndex(
    (spread) => spread.anchorId?.toLowerCase() === clean
      || spread.blockIds?.some((id) => id.toLowerCase() === clean),
  )
  if (exactIndex >= 0) return exactIndex

  const byProject = spreads.findIndex(
    (spread) => spread.projectAnchorId?.toLowerCase() === clean
      || spread.projectSlug?.toLowerCase() === clean,
  )
  if (byProject >= 0) return byProject

  const byChapter = spreads.findIndex(
    (spread) => spread.chapterId?.toLowerCase() === clean
      || String(spread.chapterLabel || '').toLowerCase() === clean,
  )
  return byChapter >= 0 ? byChapter : 0
}


export function findPageIndexByAnchor(spreads, anchor) {
  const index = findSpreadIndexByAnchor(spreads, anchor)
  return (spreads[index]?.pageLeft || 1) - 1 + (String(anchor).endsWith('~r') ? 1 : 0)
}
