import test from 'node:test'
import assert from 'node:assert/strict'
import {
  applyExportPreset, buildPublicationDocument, EXPORT_PRESETS, generatePortfolioPdfBytes,
  normalizeEditorialText, parseExportConfigFromQuery, PUBLICATION_FORMATS, serializeExportConfigToQuery,
} from '../lib/portfolio/index.js'
import { createNodeFontLoader } from '../lib/portfolio/publication/node-image-adapter.js'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const application = applyExportPreset('internship-application', { locale: 'en' })
const fixture = {
  id: 1234, slug: 'example', title: 'A house', year: 2025, projectType: 'Academic',
  image: '/hero.png', heroMedia: { width: 2400, height: 800, kind: 'plan' },
  description: 'A courtyard study.', content: 'Brief.', author: 'A. Architect', collaborators: 'B. Architect',
  gallery: [{ type: 'pdf', src: '/drawing (1).pdf', title: 'Construction set' }],
}
function publication(source = fixture, config = {}, overrides = {}) {
  return buildPublicationDocument({ sourceProjects: [source], config, overrides })
}
function assertWithin(page) {
  const { imageFrames, textFrames, qrFrame } = page.resolvedLayout
  const frames = [...imageFrames, ...textFrames, qrFrame].filter(Boolean)
  for (const f of frames) {
    const id = page.id + ' ' + f.slotId
    assert.ok(f.xMm >= -0.01 && f.yMm >= -0.01, id)
    assert.ok(f.xMm + f.widthMm <= page.widthMm + 0.01, id + ' width')
    assert.ok(f.yMm + f.heightMm <= page.heightMm + 0.01, id + ' height')
    for (const other of frames) {
      if (f === other) continue
      const right = a => a.xMm + (a.naturalWidthMm || a.widthMm)
      const dx = Math.min(right(f), right(other)) - Math.max(f.xMm, other.xMm)
      const dy = Math.min(f.yMm + f.heightMm, other.yMm + other.heightMm) - Math.max(f.yMm, other.yMm)
      assert.ok(dx < 0.05 || dy < 0.05, id + ' overlaps ' + other.slotId)
    }
  }
}

test('single technical image integrates copy, credits, short specs and PDF on the opening', () => {
  const pages = publication().pages.filter(page => page.projectSlug)
  assert.equal(pages.length, 1)
  const [page] = pages
  assert.equal(page.layoutId, 'P13')
  assert.ok(page.blocks.length >= 2)
  const { textFrames, imageFrames } = page.resolvedLayout
  assert.equal(imageFrames[0].fit, 'contain')
  assert.ok(textFrames.some(f => f.href?.endsWith('.pdf')))
  for (const value of ['A. Architect', 'B. Architect', 'Brief.']) {
    assert.ok(textFrames.flatMap(f => f.lines).join(' ').includes(value))
  }
})

test('large mixed galleries, vertical and panoramic plates and lengthy text survive pagination', () => {
  const gallery = Array.from({ length: 17 }, (_, n) => ({
    type: 'image', src: '/p' + n + '.png', width: n % 2 ? 700 : 3300, height: 1100,
    mediaKind: n % 3 ? 'render' : 'section', title: 'View ' + n,
  }))
  const content = Array.from({ length: 300 }, (_, n) => 'Unit ' + n + ' in the continuous urban fabric.').join(' ')
  const doc = publication({ ...fixture, content, gallery }, { format: 'a4-portrait' })
  const pages = doc.pages.filter(page => page.projectSlug)
  pages.forEach(assertWithin)
  const frames = pages.flatMap(page => page.resolvedLayout.imageFrames)
  assert.equal(new Set(frames.map(f => f.assetSrc)).size, 18)
  const body = pages.flatMap(page => page.resolvedLayout.textFrames).filter(f => f.slotId === 'body')
  assert.equal(body.flatMap(f => f.lines).join(' '), content)
  assert.ok(body.every(f => f.lines.length >= 2))
})

test('covers honor selected projects, manual style and technical fallback', () => {
  for (const [coverStyle, layout] of Object.entries({ typographic: 'P01', image: 'P02', architectural: 'P03' })) {
    const config = { ...application, selectedProjectSlugs: ['matriz'], coverStyle }
    const doc = buildPublicationDocument({ config })
    const cover = doc.pages[0]
    const selected = doc.pages.filter(page => page.projectSlug === 'matriz')
      .flatMap(page => page.resolvedLayout.imageFrames.map(frame => frame.assetSrc))
    assert.equal(cover.layoutId, layout)
    for (const frame of cover.resolvedLayout.imageFrames) assert.ok(selected.includes(frame.assetSrc))
  }
  assert.equal(publication(fixture, { coverStyle: 'image' }).pages[0].layoutId, 'P01')
})

test('empty selection stays empty in print, technical-only automatic cover stays in scope', () => {
  const config = { ...application, selectedProjectSlugs: [] }
  const parsed = parseExportConfigFromQuery(new URLSearchParams(serializeExportConfigToQuery(config)), 'en')
  const doc = buildPublicationDocument({ config: parsed })
  assert.equal(doc.metadata.totalProjects, 0)
  assert.equal(doc.pages.flatMap(p => p.resolvedLayout.imageFrames).length, 0)
  assert.equal(publication().pages[0].layoutId, 'P03')
})

test('all presets converge with integrated or separate chapter destinations and no isolated links', () => {
  for (const id of Object.keys(EXPORT_PRESETS)) {
    const config = applyExportPreset(id, { locale: 'fr' })
    const pub = buildPublicationDocument({ config })
    assert.ok(pub.metadata.tocStabilized)
    for (const page of pub.pages) {
      for (const entry of page.tocEntries || []) {
        const target = pub.pages[entry.pageNumber - 1]
        assert.equal(entry.kind === 'project' ? target.projectId : target.chapterId, entry.id)
      }
      if (page.projectId) assert.ok(page.resolvedLayout.imageFrames.length ||
        page.resolvedLayout.textFrames.some(f => ['body', 'projectTitle', 'introLead'].includes(f.slotId)))
    }
  }
})

for (const format of Object.keys(PUBLICATION_FORMATS)) {
  test('physical frame bounds, deterministic print query and complete prose in ' + format, () => {
    for (const locale of ['pt', 'en', 'fr']) {
      const config = {
        ...applyExportPreset('full-portfolio', { locale }), format, showProjectCodes: true,
        theme: locale === 'en' ? 'dark-editorial' : 'white-editorial',
        chapterDividers: 'integrated', coverStyle: 'architectural',
      }
      const doc = buildPublicationDocument({ config })
      const parsed = parseExportConfigFromQuery(new URLSearchParams(serializeExportConfigToQuery(config)), locale)
      const print = buildPublicationDocument({ config: parsed })
      assert.deepEqual(doc.pages.map(p => p.resolvedLayout), print.pages.map(p => p.resolvedLayout))
      doc.pages.forEach(assertWithin)
      for (const project of doc.portfolioDocument.chapters.flatMap(c => c.projects)) {
        const pages = doc.pages.filter(p => p.projectId === project.id)
        const body = pages.flatMap(p => p.resolvedLayout.textFrames).filter(f => f.slotId === 'body')
        assert.equal(body.flatMap(f => f.lines).join(' '), normalizeEditorialText(project.content), project.slug)
        const images = pages.flatMap(p => p.resolvedLayout.imageFrames)
        assert.deepEqual(images.map(f => f.assetSrc), project.blocks.flatMap(b => b.media || [])
          .filter(a => a.type === 'image').map(a => a.rawSrc))
      }
    }
  })
}

test('long second passage stays with its site diagram in Selected Works', () => {
  const config = { ...applyExportPreset('selected-works', { locale: 'pt' }), selectedProjectSlugs: ['matriz'] }
  const doc = buildPublicationDocument({ config })
  const page = doc.pages.find(p => p.layoutId === 'P08')
  assert.equal(page.resolvedLayout.imageFrames[0].asset.mediaKind, 'diagram')
  assert.ok(page.resolvedLayout.textFrames.some(f => f.slotId === 'body'))
})

test('binary pages reproduce resolved text, bookmarks, internal destinations and document links', async () => {
  const doc = publication(fixture, { chapterDividers: 'integrated', locale: 'en' })
  const result = await generatePortfolioPdfBytes(doc, {
    loadImageBytes: async () => null, loadFontBytes: createNodeFontLoader('public'),
  })
  const task = getDocument({ data: result.bytes })
  try {
    const pdf = await task.promise
    assert.equal(pdf.numPages, doc.pages.length)
    assert.ok((await pdf.getOutline()).some(entry => entry.items.some(child => child.title.includes('A house'))))
    const project = doc.pages.find(page => page.projectSlug)
    const pg = await pdf.getPage(project.pageNumber)
    const text = (await pg.getTextContent()).items.map(item => item.str).join('').replace(/\s/g, '')
    for (const frame of project.resolvedLayout.textFrames) {
      for (const line of frame.lines) assert.ok(text.includes(line.replace(/\s/g, '')), line)
    }
    assert.ok((await pg.getAnnotations()).some(a => a.url?.endsWith('/drawing%20(1).pdf')))
    const index = await pdf.getPage(2)
    for (const link of await index.getAnnotations()) {
      assert.equal(await pdf.getPageIndex(link.dest[0]), project.pageNumber - 1)
    }
  } finally {
    await task.destroy()
  }
})
