import { wrapEditorialLines } from '../publication/typography.js'

export const PAGE = Object.freeze({
  width: 630, height: 891, columns: 6, gutter: 16,
  outer: 46, inner: 56, top: 44, bottom: 42, spineSafe: 32,
})

export function readerTier(width, height, coarse) {
  if (width < 640 || (coarse && Math.min(width, height) < 510)) return 'mobile'
  const scale = Math.min((width - 48) / (PAGE.width * 2), (height - 208) / PAGE.height)
  return width / height >= 1.14 && scale >= 0.58 ? 'desktop' : 'tablet'
}

function chunks(items, count) {
  const parts = []
  for (let i = 0; i < items.length; i += count) parts.push(items.slice(i, i + count))
  return parts.length ? parts : [[]]
}

// Keep a chapter heading and its projects together. Repeat the heading on continuation pages.
export function contentsPairs(chapters) {
  const groups = chapters.flatMap(chapter => chunks(chapter.projects, 10)
    .map(projects => ({ ...chapter, projects })))
  const pages = []
  let used = 0
  for (const group of groups) {
    const cost = group.projects.length + 2
    if (!pages.length || used + cost > 14) {
      pages.push([])
      used = 0
    }
    pages.at(-1).push(group)
    used += cost
  }
  if (pages.length % 2 && pages.at(-1).length > 1) {
    pages.push(pages.at(-1).splice(Math.ceil(pages.at(-1).length / 2)))
  }
  return chunks(pages, 2).map(([left, right]) => [left || [], right || []])
}

function textPages(block) {
  const text = [block.lead, ...(block.paragraphs || (block.body ? [block.body] : []))].filter(Boolean)
  const pages = [[]]
  let remaining = block.title ? 14 : 20
  for (const paragraph of text) {
    const lines = wrapEditorialLines(paragraph, { maxWidthPt: 512, fontSizePt: 20 })
    while (lines.length) {
      if (remaining < 3) {
        pages.push([])
        remaining = 20
      }
      const count = lines.length === remaining + 1 ? remaining - 1 : remaining
      const slice = lines.splice(0, count)
      pages.at(-1).push(slice.join(' '))
      remaining -= slice.length + 1
    }
  }
  return pages
}

// Frames are semantic slots on a fixed six-column page. Only an explicit image may span two.
export function resolveFrames(spread) {
  const { kind, chapter, block } = spread
  if (kind === 'cover') return [[{ role: 'cover' }, { role: 'plate', assets: spread.blocks[0].media }]]
  if (kind === 'colophon') return [[{ role: 'colophon' }, { role: 'credits' }]]
  if (kind === 'chapter') return chunks(chapter.projects, 10).map(projects =>
    [{ role: 'chapter' }, { role: 'manifest', projects }])
  const media = block.media || []
  const docs = block.documents || []
  const text = textPages(block)
  const specs = chunks(block.specs || [], 9)
  const primary = media[0]
  const panorama = spread.crossesSpine && media.length === 1 && primary.type === 'image'
    && !primary.isTechnical && !primary.isResearch && !block.title && !docs.length && !text[0].length && !block.specs?.length
  const plates = assets => ({ role: 'plate', assets })
  const opening = { role: 'opening', specs: specs[0], text: text[0] }
  const pairs = []
  const assetPair = group => {
    const split = Math.ceil(group.length / 2)
    return group.length < 2
      ? [{ role: 'legend', subject: group[0] }, plates(group)]
      : [plates(group.slice(0, split)), plates(group.slice(split))]
  }
  if (panorama) {
    pairs.push([{ role: 'panorama', assets: media }, { role: 'panorama', assets: media }])
  } else if (spread.spreadFamily === 'S03') {
    pairs.push([{ role: 'facts', specs: specs[0], assets: media.slice(0, 1) }, { role: 'prose', text: text[0] }])
  } else if (spread.spreadFamily === 'S02' || text[0].length || block.title || specs[0].length) {
    const copy = spread.spreadFamily === 'S02' ? opening : { ...opening, role: 'prose' }
    const pair = [copy, primary ? plates([primary]) : { role: 'facts', specs: spread.project.specs }]
    pairs.push(block.variant === 'image-left' ? pair.reverse() : pair)
  } else {
    const assets = [...media, ...docs]
    // Two drawings with two documents get one drawing and its link on each side.
    if (media.length === 2 && docs.length === 2) {
      pairs.push(media.map((asset, i) => plates([asset, docs[i]])))
    } else {
      for (const group of chunks(assets, 4)) pairs.push(assetPair(group))
    }
  }
  if (pairs[0].some(frame => ['opening', 'facts', 'prose'].includes(frame.role))) {
    const rest = [...media.slice(1), ...docs]
    for (let i = 0; i < rest.length; i += 4) {
      pairs.push(assetPair(rest.slice(i, i + 4)))
    }
  }
  const continuation = [
    ...specs.slice(1).map(items => ({ role: 'facts', specs: items })),
    ...text.slice(1).map(paragraphs => ({ role: 'prose', text: paragraphs, continued: true })),
  ]
  for (let i = 0; i < continuation.length; i += 2) {
    pairs.push([continuation[i], continuation[i + 1] || { role: 'legend', subject: primary }])
  }
  return pairs
}

export function assemblePages(spread, frames) {
  return frames.map((frame, side) => ({
    id: spread.id + (side ? '-right' : '-left'),
    anchorId: spread.anchorId + (side ? '~r' : ''),
    projectId: spread.projectAnchorId || null,
    number: spread.pageLeft + side,
    side: side ? 'right' : 'left',
    geometry: PAGE,
    spreadIndex: spread.spreadIndex,
    frame,
    assets: frame.assets || [],
    fullBleed: frame.role === 'panorama',
  }))
}
