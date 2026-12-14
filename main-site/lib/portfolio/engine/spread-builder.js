import { EDITORIAL_LAYOUTS } from '../types.js'

/**
 * Derives Spread Mode pages (two-page horizontal magazine spreads) directly
 * from the unified `PortfolioDocument`, without duplicating content or editorial logic.
 *
 * Each spread preserves references to `anchorId`, `chapterId`, `projectSlug`,
 * and `blockIds` so switching between Reading Mode and Spread Mode keeps the
 * reader's exact logical position.
 *
 * @param {import('../types.js').PortfolioDocument} document
 * @returns {Array<Record<string, any>>}
 */
export function buildSpreadsFromDocument(document) {
  if (!document) return []

  const spreads = []
  let spreadCounter = 0

  const pushSpread = (spread) => {
    const index = spreadCounter
    spreadCounter += 1
    spreads.push({
      ...spread,
      spreadIndex: index,
      folioLeft: String(index * 2 + 1).padStart(3, '0'),
      folioRight: String(index * 2 + 2).padStart(3, '0'),
    })
  }

  // Spread 0: Cover
  pushSpread({
    id: 'spread-cover',
    kind: 'cover',
    anchorId: 'cover',
    chapterId: null,
    chapterLabel: document.metadata.chronologicalRange,
    projectSlug: null,
    projectTitle: null,
    blockIds: document.cover.map((block) => block.id),
    blocks: document.cover,
  })

  // Spread 1: Editorial Index / Table of Contents
  pushSpread({
    id: 'spread-index',
    kind: 'index',
    anchorId: 'index',
    chapterId: null,
    chapterLabel: document.metadata.editionLabel,
    projectSlug: null,
    projectTitle: null,
    blockIds: ['portfolio-index'],
    tableOfContents: document.tableOfContents,
  })

  // Chapters & Projects
  for (const chapter of document.chapters) {
    // Chapter opener spread
    pushSpread({
      id: `spread-${chapter.anchorId}`,
      kind: 'chapter',
      anchorId: chapter.anchorId,
      chapterId: chapter.id,
      chapterLabel: chapter.label,
      chapterIndexLabel: chapter.indexLabel,
      projectSlug: null,
      projectTitle: null,
      blockIds: [chapter.dividerBlock.id],
      chapter,
      blocks: [chapter.dividerBlock],
    })

    for (const project of chapter.projects) {
      const blocks = project.blocks || []

      // Fold Layout J (Project Closing) onto the preceding content spread so Spread Mode
      // stays crisp and editorial without sparse single-line closing spreads.
      const contentBlocks = blocks.filter((block) => block.layout !== EDITORIAL_LAYOUTS.PROJECT_CLOSING)
      const closingBlock = blocks.find((block) => block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING) || null

      if (contentBlocks.length === 0 && closingBlock) {
        pushSpread({
          id: `spread-${project.anchorId}-closing`,
          kind: 'block',
          anchorId: project.anchorId,
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterIndexLabel: chapter.indexLabel,
          projectSlug: project.slug,
          projectTitle: project.title,
          projectAnchorId: project.anchorId,
          archiveCode: project.archiveCode,
          blockIds: [closingBlock.id],
          block: closingBlock,
          closingBlock: null,
          project,
        })
        continue
      }

      contentBlocks.forEach((block, blockIndex) => {
        const isFirstBlock = blockIndex === 0
        const isLastBlock = blockIndex === contentBlocks.length - 1
        const attachedClosing = isLastBlock ? closingBlock : null

        pushSpread({
          id: `spread-${block.id}`,
          kind: 'block',
          anchorId: isFirstBlock ? project.anchorId : block.id,
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterIndexLabel: chapter.indexLabel,
          projectSlug: project.slug,
          projectTitle: project.title,
          projectAnchorId: project.anchorId,
          archiveCode: project.archiveCode,
          blockIds: attachedClosing ? [block.id, attachedClosing.id] : [block.id],
          block,
          closingBlock: attachedClosing,
          project,
        })
      })
    }
  }

  // Final Spread: Colophon
  pushSpread({
    id: 'spread-colophon',
    kind: 'colophon',
    anchorId: 'colophon',
    chapterId: null,
    chapterLabel: document.metadata.chronologicalRange,
    projectSlug: null,
    projectTitle: null,
    blockIds: document.colophon.map((block) => block.id),
    blocks: document.colophon,
  })

  return spreads
}

/**
 * Finds the best matching spread index for a given anchor ID, chapter ID, or project slug.
 *
 * @param {Array<Record<string, any>>} spreads
 * @param {string} targetAnchor
 * @returns {number}
 */
export function findSpreadIndexByAnchor(spreads, targetAnchor) {
  if (!targetAnchor || !spreads.length) return 0
  const clean = String(targetAnchor).replace(/^#/, '').trim()
  if (!clean) return 0

  const exactIndex = spreads.findIndex(
    (spread) => spread.anchorId === clean || spread.blockIds?.includes(clean),
  )
  if (exactIndex >= 0) return exactIndex

  const byProject = spreads.findIndex(
    (spread) => spread.projectAnchorId === clean || spread.projectSlug === clean,
  )
  if (byProject >= 0) return byProject

  const byChapter = spreads.findIndex(
    (spread) => spread.chapterId === clean || spread.chapterLabel === clean,
  )
  return byChapter >= 0 ? byChapter : 0
}
