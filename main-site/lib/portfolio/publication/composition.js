import { splitEditorialParagraphs } from '../engine/project-adapter.js'
import { EDITORIAL_LAYOUTS } from '../types.js'
import { localizePath } from '../../i18n/index.js'
import { computePageGeometry, textFrame, plate, ratio, isDrawing } from './layout-engine.js'
import { normalizeEditorialText } from './typography.js'

const gap = 5
const box = (x, y, width, height) => ({ x, y, width, height })

// Compact editions use the editor's selection. Longer editions can have prose
// without a corresponding magazine plate, e.g. the final paragraph of Escola.
function analyze(project, config) {
  const blocks = project.blocks
  const curated = project.presentationMode === 'curated'
  const images = []
  const documents = []
  const copy = []
  const add = (role, value, href) => {
    const text = normalizeEditorialText(value)
    if (text) copy.push({ role, text, href })
  }
  for (const block of blocks) {
    for (const asset of block.media || []) {
      if (asset.type === 'image') images.push(asset)
      else documents.push(asset)
    }
    documents.push(...block.documents || [])
  }
  const identity = [project.yearLabel, project.projectType, project.category].filter(Boolean)
  if (config.showProjectCodes) identity.unshift(project.archiveCode)
  add('monoMeta', identity.join('   /   '))
  add('projectTitle', project.title, localizePath(config.locale, project.sourceUrl || '/projetos/' + project.slug))
  add('specValue', project.location)
  if (curated) {
    for (const block of blocks) {
      if (block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING && !block.body) continue
      add('monoMeta', block.eyebrow)
      if (block.title !== project.title) add('introLead', block.title)
      add('body', block.body)
      add('caption', block.caption)
    }
  } else {
    add('introLead', project.description)
    let paragraphs = project.presentationLength === 'compact'
      ? blocks.flatMap(block => block.paragraphs || [])
      : splitEditorialParagraphs(project.content)
    if (project.presentationLength !== 'compact' &&
        normalizeEditorialText(paragraphs.join(' ')) !== normalizeEditorialText(project.content)) {
      paragraphs = [project.content]
    }
    for (const paragraph of paragraphs) {
      if (paragraph !== project.description || paragraphs.length > 1) add('body', paragraph)
    }
  }
  if (config.includeSpecs) {
    for (const spec of project.specs || []) {
      if (!['year', 'projectType', 'category', 'location'].includes(spec.key)) {
        add('specValue', spec.label + '   /   ' + spec.value)
      }
    }
  }
  return { images, documents, copy }
}

// Consume the same lines that will be printed. A split paragraph leaves at
// least two lines on each side, and an indivisible short item moves as a unit.
function flowCopy(items, columns, scale) {
  const rest = items.slice()
  const frames = []
  for (const col of columns) {
    let y = col.y
    while (rest.length) {
      const item = rest[0]
      const space = y === col.y ? 0 : item.role === 'specValue' ? 1.6 : item.role === 'introLead' ? 6 : 3.4
      const frame = textFrame(item.role, item.text, col.x, y + space, col.width, scale, {
        href: item.href,
        fit: item.role === 'monoMeta' && item.text.length < 56,
      })
      const pitch = frame.heightMm / frame.lines.length
      let count = Math.floor((col.y + col.height - y - space + 0.001) / pitch)
      if (count < frame.lines.length) {
        count = Math.min(count, frame.lines.length - 2)
        if (count < 2) break
        rest[0] = { ...item, text: frame.lines.slice(count).join(' ') }
        frame.lines = frame.lines.slice(0, count)
        frame.heightMm = count * pitch
        frames.push(frame)
        break
      }
      frames.push(frame)
      rest.shift()
      y = frame.yMm + frame.heightMm
    }
  }
  return { frames, rest }
}

function openingCandidates(bounds, asset, portrait, flip) {
  const { x, y, width, height } = bounds
  const candidates = []
  const column = (width - gap) / 2
  if (!asset) {
    return [{ name: 'columns', columns: [box(x, y, column, height), box(x + column + gap, y, column, height)] }]
  }
  for (const fraction of [0.31, 0.36, 0.41, 0.46]) {
    const copyW = width * fraction
    const mediaW = width - gap - copyW
    candidates.push({
      name: 'side',
      columns: [box(flip ? x + mediaW + gap : x, y, copyW, height)],
      media: box(flip ? x : x + copyW + gap, y, mediaW, height),
      preference: portrait ? -18 : 6,
    })
  }
  for (const fraction of [0.68, 0.6, 0.52, 0.44, 0.36]) {
    const mediaH = height * fraction
    const copyY = y + mediaH + gap
    const copyH = height - mediaH - gap
    candidates.push({
      name: 'stack',
      media: box(x, y, width, mediaH),
      columns: [box(x, copyY, column, copyH), box(x + column + gap, copyY, column, copyH)],
      preference: portrait ? 12 : 0,
    })
  }
  return candidates
}

// Compare occupied area, reproduction size, editorial hierarchy and the
// cost of a continuation. Source order is the final deterministic tie break.
function chooseOpening(items, asset, bounds, scale, config, flip) {
  const portrait = bounds.height >= bounds.width
  const candidates = openingCandidates(bounds, asset, portrait, flip)
  let best
  for (const candidate of candidates) {
    const { frames, rest } = flowCopy(items, candidate.columns, scale)
    if (!frames.length) continue
    const picture = asset && plate(asset, candidate.media, scale, config)
    const fraction = picture ? picture.widthMm * picture.heightMm / (bounds.width * bounds.height) : 0
    const minPpi = asset && isDrawing(asset) ? 200 : 120
    const small = picture && asset.width / picture.placedWidthMm * 25.4 < minPpi
    const title = frames.find(frame => frame.slotId === 'projectTitle')
    const lateral = candidate.name === 'side' && !portrait && (flip || !isDrawing(asset))
    const usedColumns = frames.some(frame => frame.xMm === candidate.columns[1]?.x)
    const unbalanced = candidate.name === 'stack' && !usedColumns && frames.length >= 4
    const score = (lateral ? 14 : 0) - (unbalanced ? 6 : 0) + fraction * 100 + (candidate.preference || 0) - (small ? 9 : 0)
      - (rest.length ? 50 + rest.length * 5 : 0) - (title ? title.lines.length * 2 : 0)
    if (!best || score > best.score) best = { ...candidate, frames, rest, picture, score }
  }
  if (best.name === 'side') {
    const last = best.frames.at(-1)
    const free = bounds.y + bounds.height - last.yMm - last.heightMm
    const shift = Math.max(0, Math.min(free / 2, best.picture.yMm - bounds.y))
    for (const frame of best.frames) frame.yMm += shift
  }
  return best
}

function splitBox(bounds, horizontal, fraction) {
  const { x, y, width, height } = bounds
  if (horizontal) {
    const first = (width - gap) * fraction
    return [box(x, y, first, height), box(x + first + gap, y, width - first - gap, height)]
  }
  const first = (height - gap) * fraction
  return [box(x, y, width, first), box(x, y + first + gap, width, height - first - gap)]
}

function grids(bounds, assets) {
  if (assets.length === 1) return [{ name: 'solo', cells: [bounds] }]
  const layouts = []
  for (const horizontal of [true, false]) {
    const name = horizontal ? 'across' : 'down'
    const weights = assets.map(asset => horizontal ? ratio(asset) : 1 / ratio(asset))
    const total = weights.reduce((sum, weight) => sum + weight, 0)
    const cells = []
    let remaining = bounds
    let left = total
    for (const weight of weights.slice(0, -1)) {
      const [cell, next] = splitBox(remaining, horizontal, Math.min(0.7, Math.max(0.22, weight / left)))
      cells.push(cell)
      remaining = next
      left -= weight
    }
    layouts.push({ name, cells: [...cells, remaining] })
    if (assets.length === 3) {
      for (const fraction of [0.55, 0.66]) {
        const [hero, pair] = splitBox(bounds, horizontal, fraction)
        layouts.push({ name: 'dominant-' + name, cells: [hero, ...splitBox(pair, !horizontal, 0.5)] })
      }
    }
  }
  return layouts
}

function chooseGallery(assets, bounds, scale, config, previous) {
  const technical = config.presetId === 'technical-portfolio'
  const compact = config.presentationLength === 'compact'
  const screen = config.format === 'digital-16-9'
  let best
  for (let count = 1; count <= Math.min(3, assets.length); count++) {
    const group = assets.slice(0, count)
    const drawings = group.filter(isDrawing).length
    for (const grid of grids(bounds, group)) {
      const pictures = group.map((asset, i) => plate(asset, grid.cells[i], scale, config))
      const area = pictures.reduce((sum, f) => sum + f.widthMm * f.heightMm, 0)
      const minWidth = Math.min(...pictures.map(f => f.widthMm))
      const tooSmall = drawings && minWidth < bounds.width * (technical ? 0.55 : 0.34)
      const pairedStudy = count === 2 && group.every(a => a.isResearch) && !technical
      const pairedViews = count === 2 && group.every(a => !isDrawing(a)) && compact
      const score = (pairedStudy ? 28 : 0) + (pairedViews && grid.name === 'across' ? 14 : 0) + area / (bounds.width * bounds.height) * 75
        + (count - 1) * (compact ? 24 : screen ? 6 : 12)
        - (tooSmall ? 35 : 0) - (grid.name === previous ? 4 : 0)
        - (drawings && drawings < count ? 7 : 0)
        + (count === assets.length ? 8 : 0)
      if (!best || score > best.score) {
        let layoutId = count === 1 ? 'P07' : 'P11'
        if (drawings) layoutId = drawings < count ? 'P12' : group.every(a => a.isResearch) ? 'P10' : 'P09'
        best = { score, pictures, name: grid.name, layoutId }
      }
    }
  }
  return best
}

export function composeProject(project, format, config) {
  const { images, documents, copy } = analyze(project, config)
  config = { ...config, explicitCrop: project.editorial?.cropBehavior === 'cover' }
  const { contentBoundsMm: bounds, typeScale: scale } = computePageGeometry(format, config)
  const notes = documents.map(asset => ({
    text: (asset.type === 'video' ? 'Video' : 'PDF') + '  /  ' + asset.title + ' ↗',
    role: 'caption',
    href: asset.encodedSrc || asset.src,
  }))
  // Fit document notes in the footer before scoring any layout. Exceptionally
  // long bibliographies continue as measured text, alongside the project copy.
  const references = []
  const maxWidth = bounds.width - 18
  let rowX = 0
  let rowY = 0
  let rowH = 0
  for (const note of notes) {
    const frame = textFrame(note.role, note.text, bounds.x, 0, maxWidth, scale, { href: note.href })
    const width = Math.min(maxWidth, frame.naturalWidthMm + 2)
    if (rowX && rowX + width > maxWidth) {
      rowY += rowH + 1.5
      rowH = 0
      rowX = 0
    }
    references.push({ ...frame, xMm: bounds.x + rowX, yMm: rowY, widthMm: width })
    rowH = Math.max(rowH, frame.heightMm)
    rowX += width + 5
  }
  const height = rowY + rowH
  if (height > bounds.height * 0.22) {
    copy.push(...notes)
    references.length = 0
  } else if (height) {
    bounds.height -= Math.max(0, height - 4)
    for (const frame of references) frame.yMm += bounds.y + bounds.height + 3
  }
  // Reserve long second passages for their companion drawing. This also
  // restores a useful scale to an opening that would otherwise shrink the hero.
  const second = copy.filter(item => item.role === 'body')[1]
  const companion = images[1] && project.blocks.find(block =>
    block.media?.includes(images[1]) && block.paragraphs?.includes(second?.text))
  const defer = companion && second && textFrame('body', second.text, 0, 0, bounds.width * 0.36, scale).lines.length >= 9
  const pages = []
  let pending = defer ? copy.filter(item => item !== second) : copy
  let previous
  let offset = 0
  while (pending.length || offset < images.length || !pages.length) {
    const opening = pages.length === 0
    const remaining = images.slice(offset, offset + 4)
    const asset = remaining[0]
    const flip = (project.globalProjectIndex + pages.length) % 2 === 0
    const text = pending.length > 0
    const plan = text
      ? chooseOpening(pending, asset, bounds, scale, config, flip)
      : chooseGallery(remaining, bounds, scale, config, previous)
    const pictures = text ? [plan.picture].filter(Boolean) : plan.pictures
    const media = remaining.slice(0, pictures.length)
    offset += pictures.length
    pending = plan.rest || []
    if (opening && defer) pending.push(second)
    previous = plan.name
    if (opening && asset && pictures[0].captionBoxMm?.lines.join(' ') === project.title) {
      pictures[0].captionBoxMm = null
    }
    const layoutId = opening ? (images.length <= 1 ? 'P13' : 'P06') : (text ? 'P08' : plan.layoutId)
    const sources = project.blocks.filter(block => block.media?.some(item => media.includes(item))
      || (opening && block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION))
    pages.push({
      layoutId, variant: plan.name, isContinuation: !opening,
      blocks: sources.map(block => ({ ...block, media: block.media?.filter(item => media.includes(item)), documents: [] })),
      composition: { textFrames: plan.frames || [], imageFrames: pictures },
    })
  }
  const last = pages.at(-1)
  const closing = project.blocks.find(block => block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING)
  if (closing) last.closingBlock = { ...closing, layoutId: 'P14' }
  if (notes.length) {
    last.composition.textFrames.push(...references)
    last.blocks.push({ id: project.anchorId + '-references', media: [], documents })
  }
  return pages
}
