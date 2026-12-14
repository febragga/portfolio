import test from 'node:test'
import assert from 'node:assert/strict'
import { PDFDocument, PDFName } from 'pdf-lib'
import { projects as liveProjects } from '../lib/projects.js'
import {
  applyExportPreset,
  buildPortfolioDocument,
  buildPublicationDocument,
  buildSpreadsFromDocument,
  encodeAssetUrl,
  estimatePublicationFileSize,
  generatePortfolioPdfBytes,
  normalizeEditorialText,
  paginateParagraphsByMetrics,
  paginateSpecsByMetrics,
  planAssetOptimization,
  QUALITY_PROFILES,
} from '../lib/portfolio/index.js'
import {
  createNodeAssetLoader,
  createNodeFontLoader,
} from '../lib/portfolio/publication/node-image-adapter.js'

const loadImageBytes = createNodeAssetLoader()
const loadFontBytes = createNodeFontLoader()

test('FID-02 — Embedded Geist Typography, Subsetting & Full Unicode Preservation', async (t) => {
  await t.test('embeds subsetted Geist & Geist Mono preserving PT/EN/FR Unicode strings without WinAnsi loss', async () => {
    const unicodeSample = [
      'Arquitetura · São Paulo · Construção · Edifício',
      'Élévation · Façade · Étude · Œuvre · Cœur',
      'Section — 01 · 250 × 250 mm · ↗ → ←',
    ]

    const fixture = [
      {
        id: 701,
        slug: 'unicode-fidelity-study',
        title: 'Edifício Œuvre — Façade & Construção',
        image: '/img/arquitetura/05_EdConstrução/unnamed.jpg',
        heroMedia: { width: 1024, height: 572, fit: 'cover', kind: 'render', surface: 'auto' },
        category: 'arquitetura · étude',
        projectType: 'pesquisa',
        location: 'São Paulo — Cœur',
        year: 2026,
        status: 'concluído',
        description: unicodeSample.join(' '),
        content: unicodeSample.join('\n\n'),
        gallery: [],
      },
    ]

    // Verify normalizeEditorialText preserves all Unicode symbols without WinAnsi stripping
    for (const s of unicodeSample) {
      assert.equal(normalizeEditorialText(s, { winAnsiOnly: false }), s)
    }

    const pub = buildPublicationDocument({
      sourceProjects: fixture,
      config: {
        ...applyExportPreset('selected-works', { locale: 'fr' }),
        contentMode: 'all',
        format: 'square-250',
        quality: 'digital',
      },
    })

    const res = await generatePortfolioPdfBytes(pub, { loadImageBytes, loadFontBytes })
    assert.equal(res.fontMode, 'geist-embedded-subset')
    assert.equal(res.embeddedFonts.length, 5)
    assert.ok(res.bytes.length > 5000)

    const parsed = await PDFDocument.load(res.bytes)
    assert.equal(parsed.getPageCount(), pub.pages.length)
    assert.ok(parsed.getTitle().includes('PORTFOLIO'))
  })
})

test('PAG-01 & FID-01 — Metric-Based Pagination, Widow/Orphan Protection & Unified Resolved Layout', async (t) => {
  await t.test('splits long multi-paragraph prose cleanly without leaving single-line orphans or widows', () => {
    const longParagraph = 'A implantação do edifício articula a topografia existente com percursos públicos cobertos, estabelecendo continuidade entre a praça urbana e os espaços internos de convivência. '.repeat(14)
    const chunks = paginateParagraphsByMetrics([longParagraph, longParagraph], {
      firstPageHeightMm: 48,
      continuationHeightMm: 120,
      maxWidthMm: 110,
      fontRole: 'sansRegular',
      fontSizePt: 9.2,
      lineHeight: 1.56,
      minLinesPerFragment: 2,
    })

    assert.ok(chunks.length >= 2, 'long prose must split across continuation pages')
    for (const pageChunk of chunks) {
      assert.ok(pageChunk.length >= 1)
      assert.ok(pageChunk.join(' ').trim().length > 40, 'no tiny 1-line widow chunk')
    }
  })

  await t.test('splits extensive technical specification tables cleanly across pages', () => {
    const specs = Array.from({ length: 16 }, (_, idx) => ({
      key: `spec-${idx}`,
      label: `Parâmetro Técnico ${idx + 1}`,
      value: 'Estrutura mista aço-madeira laminada colada com vãos de 18 metros e brises móveis',
    }))
    const chunks = paginateSpecsByMetrics(specs, { maxHeightMm: 62, maxWidthMm: 80 })
    assert.ok(chunks.length >= 2, 'tall spec table must split cleanly')
    assert.equal(chunks.flat().length, 16, 'zero spec rows lost during splitting')
  })

  await t.test('attaches unified resolvedLayout geometry to every page and converges multi-pass TOC', () => {
    const pub = buildPublicationDocument({
      config: { ...applyExportPreset('full-portfolio', { locale: 'pt' }), format: 'a4-portrait' },
    })
    assert.equal(pub.metadata.tocStabilized, true)
    assert.ok(pub.metadata.paginationPasses >= 2 && pub.metadata.paginationPasses <= 6)
    for (const page of pub.pages) {
      assert.ok(page.resolvedLayout, `page ${page.id} must have resolvedLayout`)
      assert.equal(page.resolvedLayout.pageWidthMm, 210)
      assert.equal(page.resolvedLayout.pageHeightMm, 297)
      assert.ok(page.resolvedLayout.contentBoundsMm.width > 100)
      assert.ok(page.resolvedLayout.contentBoundsMm.height > 150)
    }
  })
})

test('PDF-01 & PDF-02 — Intelligent Asset Optimization, Bookmarks, Links & AbortSignal', async (t) => {
  await t.test('differentiates photographic vs technical optimization and never upscales small assets', () => {
    const smallRender = { width: 1024, height: 572, mediaKind: 'render', isTechnical: false }
    const largePlan = { width: 6000, height: 3169, mediaKind: 'plan', isTechnical: true }

    const smallPlan = planAssetOptimization(
      smallRender,
      { placedWidthMm: 260, placedHeightMm: 160 },
      QUALITY_PROFILES.high,
    )
    assert.ok(smallPlan.targetWidthPx <= 1024, 'must NEVER upscale below-target photographic assets')
    assert.equal(smallPlan.preferredFormat, 'jpg')

    const techPlan = planAssetOptimization(
      largePlan,
      { placedWidthMm: 220, placedHeightMm: 120 },
      QUALITY_PROFILES.digital,
    )
    assert.equal(techPlan.assetKind, 'technical')
    assert.equal(techPlan.preferredFormat, 'png', 'technical drawings must preserve PNG format')
    assert.ok(techPlan.targetPpi >= 200, 'technical drawings keep elevated PPI floor')
    assert.ok(techPlan.targetWidthPx < 6000, 'oversized drawing scales down cleanly for digital target')

    const archivePlan = planAssetOptimization(
      largePlan,
      { placedWidthMm: 220, placedHeightMm: 120 },
      QUALITY_PROFILES.archive,
    )
    assert.equal(archivePlan.preserveOriginal, true)
    assert.equal(archivePlan.shouldResize, false)
  })

  await t.test('generates compact Internship PDF (<= 10 MB) with Outlines, internal /GoTo links, and external /URI links', async () => {
    const pub = buildPublicationDocument({
      config: {
        ...applyExportPreset('internship-application', { locale: 'en' }),
        format: 'a4-landscape',
        quality: 'digital',
      },
    })

    const estimate = estimatePublicationFileSize(pub)
    assert.equal(estimate.isEstimate, true)
    assert.ok(estimate.estimatedMb > 0)

    const res = await generatePortfolioPdfBytes(pub, { loadImageBytes, loadFontBytes })
    const actualMb = res.sizeBytes / (1024 * 1024)
    assert.ok(actualMb <= 10, `Internship Digital PDF should be <= 10 MB, got ${actualMb.toFixed(2)} MB`)
    assert.equal(res.fontMode, 'geist-embedded-subset')
    assert.ok(res.bookmarkCount >= 8, 'must create hierarchical PDF outline bookmarks')
    assert.ok(res.internalLinkCount >= 8, 'must attach internal TOC /GoTo links')
    assert.ok(res.externalLinkCount >= 6, 'must attach external website, project, and mailto links')

    const parsed = await PDFDocument.load(res.bytes)
    assert.ok(parsed.catalog.get(PDFName.of('Outlines')), 'PDF catalog must contain /Outlines dictionary')
    assert.equal(parsed.getPageCount(), pub.pages.length)
  })

  await t.test('respects AbortSignal cancellation cleanly without throwing unexpected errors', async () => {
    const pub = buildPublicationDocument({
      config: {
        ...applyExportPreset('selected-works', { locale: 'pt' }),
        selectedProjectSlugs: ['ed-solaris'],
      },
    })
    const controller = new AbortController()
    controller.abort()

    await assert.rejects(
      () => generatePortfolioPdfBytes(pub, { loadImageBytes, loadFontBytes, signal: controller.signal }),
      (err) => err?.name === 'AbortError',
    )
  })
})

test('ASSET-01 & DATA-01 — Encoding Idempotency & Full Publishing Regression Suite', async (t) => {
  await t.test('prevents double-encoding and normalizes NFD Unicode paths to NFC', () => {
    const nfdPath = '/img/arquitetura/05_EdConstruc\u0327a\u0303o/unnamed.jpg'
    const once = encodeAssetUrl(nfdPath)
    const twice = encodeAssetUrl(once)
    assert.equal(once, '/img/arquitetura/05_EdConstru%C3%A7%C3%A3o/unnamed.jpg')
    assert.equal(twice, once, 'encodeAssetUrl must be strictly idempotent (zero double-encoding)')
  })

  await t.test('synchronizes magazine, TOC, and publication when slug changes, project is removed, or drafts exist', () => {
    const modified = liveProjects
      .filter((p) => p.slug !== 'terracota')
      .map((p) => (p.slug === 'ed-solaris' ? { ...p, slug: 'edificio-solaris-renamed' } : p))
      .concat([
        { id: 9901, slug: 'secret-draft', title: 'Secret Draft', year: 2026, draft: true, image: '/img/none.png', gallery: [] },
        { id: 9902, slug: 'private-client', title: 'Private Client', year: 2026, private: true, image: '/img/none.png', gallery: [] },
        { id: 9903, slug: 'unpublished-work', title: 'Unpublished', year: 2026, published: false, image: '/img/none.png', gallery: [] },
      ])

    const doc = buildPortfolioDocument({ sourceProjects: modified, locale: 'pt' })
    const spreads = buildSpreadsFromDocument(doc)
    const pub = buildPublicationDocument({ sourceProjects: modified, config: { locale: 'pt' } })

    const serializedDoc = JSON.stringify(doc)
    const serializedPub = JSON.stringify(pub)

    // Excluded / draft / private projects must NEVER leak into serialized public data
    for (const forbidden of ['secret-draft', 'private-client', 'unpublished-work', 'terracota']) {
      assert.ok(!serializedDoc.includes(forbidden), `PortfolioDocument must exclude ${forbidden}`)
      assert.ok(!serializedPub.includes(forbidden), `PublicationDocument must exclude ${forbidden}`)
    }

    // Renamed slug must propagate cleanly across spreads, TOC, and Publication navigationMap
    assert.ok(spreads.some((s) => s.projectSlug === 'edificio-solaris-renamed'))
    assert.ok(pub.pages.some((p) => p.projectSlug === 'edificio-solaris-renamed'))
    assert.ok(pub.navigationMap.projectSlugs['edificio-solaris-renamed'] > 0)
  })
})
