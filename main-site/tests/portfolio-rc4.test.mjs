import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPortfolioDocument, buildSpreadsFromDocument } from '../lib/portfolio/index.js'
import { findPageIndexByAnchor } from '../lib/portfolio/engine/spread-builder.js'
import { PAGE, readerTier, resolveFrames } from '../lib/portfolio/engine/magazine-layout.js'
import { projects } from '../lib/projects.js'

for (const locale of ['pt', 'en', 'fr']) {
  test('RC4 · page identity, assets, text, protected spine and deep links · ' + locale, () => {
    const doc = buildPortfolioDocument({ locale })
    const snapshot = JSON.stringify(doc)
    const pairs = buildSpreadsFromDocument(doc)
    assert.equal(JSON.stringify(doc), snapshot)
    const pages = pairs.flatMap(pair => pair.pages)
    assert.equal(new Set(pages.map(page => page.id)).size, pages.length)
    pages.forEach((page, i) => {
      assert.equal(page.side, i % 2 ? 'right' : 'left')
      assert.equal(page.number, i + 1)
      assert.equal(findPageIndexByAnchor(pairs, page.anchorId), i)
      assert.equal(page.geometry.width / page.geometry.height, 210 / 297)
      assert.ok(page.geometry.inner > PAGE.spineSafe)
      if (page.fullBleed) {
        assert.equal(page.assets.length, 1)
        assert.ok(!page.assets[0].isTechnical && !page.assets[0].isResearch)
      }
    })
    for (const pair of pairs.filter(item => item.block)) {
      const expected = [...pair.block.media || [], ...pair.block.documents || []]
      const assets = pair.pages.flatMap(page => page.assets)
      assert.deepEqual(new Set(assets.map(a => a.id)), new Set(expected.map(a => a.id)))
      const prose = [pair.block.lead, ...pair.block.paragraphs || []].filter(Boolean)
      const normalize = text => text.join(' ').replace(/\s+/gu, ' ').trim()
      assert.equal(normalize(pair.pages.flatMap(page => page.frame.text || [])), normalize(prose))
    }
    assert.equal(pages[findPageIndexByAnchor(pairs, 'ed-solaris')].projectId, '2025-ed-solaris')
  })
}

test('RC4 · 120 projects, continuation pages, folio lookup and stable project position', () => {
  const sourceProjects = Array.from({ length: 120 }, (_, i) => ({
    ...projects[0], id: 1000 + i, slug: 'archive-' + i, year: 2026, title: 'Studio ' + i,
    gallery: [], description: 'Local studio.', content: '',
  }))
  const pairs = buildSpreadsFromDocument(buildPortfolioDocument({ sourceProjects, overrides: {} }))
  const index = pairs.filter(pair => pair.kind === 'index')
  assert.ok(pairs.length > 200 && index.length > 1)
  const entries = index.flatMap(pair => pair.tableOfContents.flatMap(chapter => chapter.projects))
  assert.equal(new Set(entries.map(entry => entry.anchorId)).size, 120)
  for (const entry of entries) assert.equal(+entry.folio, 1 + findPageIndexByAnchor(pairs, entry.anchorId))
  for (const page of index.flatMap(pair => pair.pages)) {
    assert.ok(page.frame.chapters.reduce((sum, chapter) => sum + chapter.projects.length + 2, 0) <= 14)
  }
  const anchor = entries.at(-1).anchorId + '~r'
  const reduced = buildSpreadsFromDocument(buildPortfolioDocument({ sourceProjects: sourceProjects.filter(
    item => anchor.includes('-' + item.slug + '~r')), overrides: {} }))
  const resolve = spreads => spreads.flatMap(s => s.pages)[findPageIndexByAnchor(spreads, anchor)]
  assert.equal(resolve(reduced).id, resolve(pairs).id)
  assert.notEqual(resolve(reduced).number, resolve(pairs).number)
})

test('RC4 · explicit bleed never overrides a technical plate and prose can continue', () => {
  const spread = { crossesSpine: true, block: { media: [{ type: 'image', isTechnical: true }] } }
  assert.equal(resolveFrames(spread)[0][1].role, 'plate')
  spread.block.paragraphs = ['Courtyard and public space. '.repeat(120)]
  assert.ok(resolveFrames(spread).length > 1)
})

test('RC4 · legibility depends on height, orientation and coarse pointer', () => {
  assert.equal(readerTier(1024, 768, true), 'desktop')
  assert.equal(readerTier(1366, 650, false), 'tablet')
  assert.equal(readerTier(1024, 1366, true), 'tablet')
  assert.equal(readerTier(844, 390, true), 'mobile')
  assert.equal(readerTier(390, 844, false), 'mobile')
})
