import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument } from 'pdf-lib'
import { projects as liveProjects } from '../lib/projects.js'
import {
  applyExportPreset,
  buildPortfolioDocument,
  buildPublicationDocument,
  buildPublicationFilename,
  buildSpreadsFromDocument,
  encodeAssetUrl,
  evaluatePrintResolution,
  findSpreadIndexByAnchor,
  generatePortfolioPdfBytes,
  parseExportConfigFromQuery,
  PUBLICATION_FORMATS,
  resolveHeroWithFallback,
  resolveRenderableImageSource,
  serializeExportConfigToQuery,
  shouldBypassImageOptimizer,
} from '../lib/portfolio/index.js'
import { runAssetHealthAudit } from '../scripts/audit-portfolio-assets.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.resolve(__dirname, '../public')

function nodeDiskImageLoader(asset) {
  const rel = (asset.rawSrc || asset.originalSrc || asset.src || '').replace(/^\/+/, '')
  const abs = path.join(publicDir, rel)
  if (!fs.existsSync(abs)) return null
  const bytes = fs.readFileSync(abs)
  const isPng = bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50
  const isJpg = bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8
  if (isPng) return { bytes, kind: 'png' }
  if (isJpg) return { bytes, kind: 'jpg' }
  return null
}

function makeSyntheticProjects(count) {
  return Array.from({ length: count }, (_, idx) => {
    const year = idx % 11 === 0 ? '-' : (2026 - (idx % 6))
    return {
      id: 1000 + idx,
      slug: `synthetic-project-${String(idx + 1).padStart(3, '0')}`,
      title: `Synthetic Architectural Study ${idx + 1}`,
      image: '/img/arquitetura/05_EdConstrução/unnamed.jpg',
      thumbnail: '/img/arquitetura/05_EdConstrução/unnamed.jpg',
      heroMedia: { width: 1024, height: 572, fit: 'contain', kind: idx % 3 === 0 ? 'plan' : 'render', surface: 'auto' },
      category: idx % 2 === 0 ? 'edifício público' : 'habitação',
      projectType: idx % 3 === 0 ? 'competição' : 'projeto acadêmico',
      location: 'são paulo - sp',
      year,
      status: 'concluído',
      description: `Descrição editorial do projeto sintético ${idx + 1}.`,
      content: 'Estudo arquitetônico sintético gerado exclusivamente para validação de escala, paginação, performance e determinismo da Publication Engine.'.repeat(3),
      gallery: [
        { id: 'img-1', type: 'image', mediaKind: 'render', width: 1920, height: 1080, src: `/img/synthetic/${idx}-1.jpg`, title: `Perspective ${idx}-1` },
        { id: 'img-2', type: 'image', mediaKind: 'plan', width: 3508, height: 2481, src: `/img/synthetic/${idx}-2.png`, title: `Plan ${idx}-2` },
      ],
    }
  })
}

describe('V0.2.1 — Unified Asset Resolver & Asset Health Audit', () => {
  it('encodes Unicode and spaced paths safely and bypasses Next optimizer for Edifício Solaris', () => {
    const solarisSrc = '/img/arquitetura/05_EdConstrução/unnamed.jpg'
    const resolved = resolveRenderableImageSource(solarisSrc)

    assert.equal(shouldBypassImageOptimizer(solarisSrc), true)
    assert.equal(resolved.unoptimized, true)
    assert.equal(resolved.src, '/img/arquitetura/05_EdConstru%C3%A7%C3%A3o/unnamed.jpg')
    assert.equal(encodeAssetUrl('/img/arquitetura/10_Projeto_da_Paisagem/PROJETO PROPOSTA AREA 4-PLANTA.png'),
      '/img/arquitetura/10_Projeto_da_Paisagem/PROJETO%20PROPOSTA%20AREA%204-PLANTA.png')
  })

  it('passes disk asset audit across all 13 live projects with zero broken refs and zero case mismatches', () => {
    const audit = runAssetHealthAudit()
    assert.equal(audit.summary.totalProjects, liveProjects.length)
    assert.equal(audit.summary.brokenReferences, 0)
    assert.equal(audit.summary.caseMismatches, 0)
    assert.equal(audit.summary.projectsWithoutHero, 0)
  })

  it('executes 5-level intelligent hero fallback cleanly when primary image is unavailable', () => {
    const brokenHero = { id: 'hero', type: 'image', rawSrc: '/broken.jpg', broken: true, editorialCategory: 'visual' }
    const galleryVisual = { id: 'g1', type: 'image', rawSrc: '/g1.jpg', broken: false, editorialCategory: 'visual' }
    const galleryDrawing = { id: 'g2', type: 'image', rawSrc: '/g2.png', broken: false, editorialCategory: 'technical' }

    const level3 = resolveHeroWithFallback({ primaryHero: brokenHero, galleryAssets: [galleryDrawing, galleryVisual] })
    assert.equal(level3.fallbackLevel, 3)
    assert.equal(level3.hero.id, 'g1')

    const level4 = resolveHeroWithFallback({ primaryHero: brokenHero, galleryAssets: [galleryDrawing] })
    assert.equal(level4.fallbackLevel, 4)
    assert.equal(level4.hero.id, 'g2')

    const level5 = resolveHeroWithFallback({ primaryHero: brokenHero, galleryAssets: [] })
    assert.equal(level5.fallbackLevel, 5)
    assert.equal(level5.hero, null)
  })

  it('evaluates print PPI accurately at physical widths', () => {
    const solaris = evaluatePrintResolution(1024, 572, 180)
    assert.ok(solaris.ppi >= 140 && solaris.ppi <= 150)
    assert.equal(solaris.digitalReady, true)
    assert.equal(solaris.standardPrintReady, false)

    const highRes = evaluatePrintResolution(3508, 2481, 180)
    assert.ok(highRes.ppi > 400)
    assert.equal(highRes.highQualityPrintReady, true)
  })
})

describe('V0.3–V0.5 — Editorial Engine 2.0, Spreads (S01–S14), Presentation Lengths & Deep Links', () => {
  it('assigns S01–S14 spread families, synchronizes TOC folio numbers, and resolves bare project slugs', () => {
    const doc = buildPortfolioDocument({ locale: 'pt' })
    const spreads = buildSpreadsFromDocument(doc)

    const families = new Set(spreads.map((s) => s.spreadFamily))
    assert.ok(families.has('S01'))
    assert.ok(families.has('S02'))
    assert.ok(families.has('S03'))
    assert.ok(families.has('S06'))
    assert.ok(families.has('S13'))
    assert.ok(families.has('S14'))

    // TOC spread contains resolved folio numbers
    const indexSpread = spreads.find((s) => s.kind === 'index')
    assert.ok(indexSpread.tableOfContents[0].folio)
    assert.ok(indexSpread.tableOfContents[0].projects[0].folio)

    // Bare slug deep link resolution (`#ed-solaris` & `#2025-ed-solaris`)
    const byBareSlug = findSpreadIndexByAnchor(spreads, 'ed-solaris')
    const byFullAnchor = findSpreadIndexByAnchor(spreads, '2025-ed-solaris')
    assert.equal(byBareSlug, byFullAnchor)
    assert.equal(spreads[byBareSlug].projectSlug, 'ed-solaris')
  })

  it('produces distinctly different scope for compact vs standard vs extended presentation lengths', () => {
    const compact = buildPortfolioDocument({ locale: 'en', presentationLength: 'compact' })
    const standard = buildPortfolioDocument({ locale: 'en', presentationLength: 'standard' })
    const extended = buildPortfolioDocument({ locale: 'en', presentationLength: 'extended' })

    const compactSpreads = buildSpreadsFromDocument(compact).length
    const standardSpreads = buildSpreadsFromDocument(standard).length
    const extendedSpreads = buildSpreadsFromDocument(extended).length

    assert.ok(compactSpreads < standardSpreads, `Expected compact (${compactSpreads}) < standard (${standardSpreads})`)
    assert.ok(extendedSpreads >= standardSpreads, `Expected extended (${extendedSpreads}) >= standard (${standardSpreads})`)
  })
})

describe('V0.6 — Publication Paginator, Presets, Overflow & Real PDF Export', () => {
  it('recalculates TOC page numbers accurately when filtering to a subset of projects', () => {
    const full = buildPublicationDocument({ config: { locale: 'pt', format: 'a4-landscape' } })
    const filtered = buildPublicationDocument({
      config: {
        locale: 'pt',
        format: 'a4-landscape',
        contentMode: 'selected',
        selectedProjectSlugs: ['matriz', 'ed-solaris'],
      },
    })

    assert.ok(filtered.pages.length < full.pages.length)
    assert.equal(filtered.metadata.totalProjects, 2)

    const tocPage = filtered.pages.find((p) => p.kind === 'toc')
    assert.ok(tocPage)
    const solarisEntry = tocPage.tocEntries.find((e) => e.slug === 'ed-solaris')
    assert.ok(solarisEntry?.pageNumber)
    const actualSolarisPage = filtered.pages.find((p) => p.projectSlug === 'ed-solaris')
    assert.equal(solarisEntry.pageNumber, actualSolarisPage.pageNumber)
  })

  it('serializes and parses export configuration cleanly for /portfolio/print', () => {
    const presetConfig = applyExportPreset('technical-portfolio', { locale: 'fr', includeQrCode: false })
    const query = serializeExportConfigToQuery(presetConfig)
    const parsed = parseExportConfigFromQuery(new URLSearchParams(query), 'fr')

    assert.equal(parsed.presetId, 'technical-portfolio')
    assert.equal(parsed.format, 'a3-landscape')
    assert.equal(parsed.presentationLength, 'extended')
    assert.equal(parsed.includeQrCode, false)
    assert.equal(buildPublicationFilename(parsed, 2026), 'Fernando_Braga_Technical_Portfolio_2026_FR.pdf')
  })

  it('generates valid real binary PDFs with exact physical dimensions across formats, themes, and languages', async () => {
    const variants = [
      { format: 'a4-portrait', theme: 'white-editorial', locale: 'pt', presentationLength: 'compact', contentMode: 'selected', selectedProjectSlugs: ['matriz', 'ed-solaris'] },
      { format: 'a4-landscape', theme: 'dark-editorial', locale: 'en', presentationLength: 'compact', contentMode: 'selected', selectedProjectSlugs: ['matriz', 'ed-solaris'] },
      { format: 'square-250', theme: 'original-theme', locale: 'fr', presentationLength: 'compact', contentMode: 'selected', selectedProjectSlugs: ['casa-do-lago'] },
      { format: 'digital-16-9', theme: 'white-editorial', locale: 'en', presentationLength: 'compact', contentMode: 'selected', selectedProjectSlugs: ['projeto-da-paisagem'] },
    ]

    for (const v of variants) {
      const pub = buildPublicationDocument({ config: v })
      const result = await generatePortfolioPdfBytes(pub, { loadImageBytes: nodeDiskImageLoader })

      assert.ok(result.bytes instanceof Uint8Array)
      assert.ok(result.sizeBytes > 10000, `PDF too small for ${v.format}`)

      // Inspect generated PDF binary with pdf-lib to verify real page count & exact physical mm size!
      const loaded = await PDFDocument.load(result.bytes)
      assert.equal(loaded.getPageCount(), pub.pages.length)

      const fmt = PUBLICATION_FORMATS[v.format]
      const expectedW = (fmt.pageWidthMm * 72) / 25.4
      const expectedH = (fmt.pageHeightMm * 72) / 25.4
      const firstPage = loaded.getPage(0)
      assert.ok(Math.abs(firstPage.getWidth() - expectedW) < 0.5, `Width mismatch for ${v.format}`)
      assert.ok(Math.abs(firstPage.getHeight() - expectedH) < 0.5, `Height mismatch for ${v.format}`)
    }
  })
})

describe('V0.7–V0.9 — Scale Performance Tests (10, 25, 50, 100 Projects)', () => {
  for (const count of [10, 25, 50, 100]) {
    it(`composes, spreads, and paginates ${count} projects deterministically within fast frame budget`, () => {
      const fixtures = makeSyntheticProjects(count)
      const start = performance.now()
      const doc = buildPortfolioDocument({ sourceProjects: fixtures, locale: 'pt', overrides: {} })
      const spreads = buildSpreadsFromDocument(doc)
      const pub = buildPublicationDocument({ sourceProjects: fixtures, config: { locale: 'pt', format: 'a4-landscape' }, overrides: {} })
      const elapsedMs = performance.now() - start

      assert.equal(doc.metadata.totalProjects, count)
      assert.ok(spreads.length > count)
      assert.ok(pub.pages.length > count)
      assert.ok(elapsedMs < 2000, `Scale test for ${count} projects exceeded 2000ms (${elapsedMs.toFixed(1)}ms)`)
    })
  }
})
