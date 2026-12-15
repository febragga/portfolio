import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { projects as liveProjects } from '../lib/projects.js'
import {
  buildPortfolioDocument,
  buildSpreadsFromDocument,
  EDITORIAL_LAYOUTS,
  findSpreadIndexByAnchor,
  parseProjectYear,
} from '../lib/portfolio/index.js'

function createFixtureProject(overrides = {}) {
  return {
    id: 900,
    slug: 'fixture-pavilion',
    title: 'Fixture Pavilion',
    image: '/img/arquitetura/01_Estúdio_A/render_04.png',
    thumbnail: '/img/arquitetura/01_Estúdio_A/render_04.png',
    heroMedia: { width: 1920, height: 1080, fit: 'contain', kind: 'render', surface: 'auto' },
    category: 'espaço público',
    projectType: 'projeto acadêmico',
    location: 'são paulo - sp',
    year: 2026,
    status: 'concluído',
    description: 'Pavilhão experimental de madeira laminada.',
    content: 'Desenvolvido como estudo estrutural de cobertura leve e integração com praça pública.',
    gallery: [],
    ...overrides,
  }
}

describe('Portfolio Editorial Engine — Single Source of Truth & Determinism', () => {
  it('ingests all live public projects into chronological chapters without hardcoding', () => {
    const doc = buildPortfolioDocument({ locale: 'pt' })

    assert.equal(doc.metadata.totalProjects, liveProjects.length)
    assert.equal(doc.metadata.earliestYear, 2024)
    assert.equal(doc.metadata.latestYear, 2026)
    assert.equal(doc.metadata.chronologicalRange, '2024 — 2026')
    assert.deepEqual(
      doc.chapters.map((chapter) => chapter.anchorId),
      ['2026', '2025', '2024', 'archive'],
    )

    // Verify no duplicate image srcs inside any project's visual blocks
    for (const chapter of doc.chapters) {
      for (const project of chapter.projects) {
        const seen = new Set()
        for (const block of project.blocks) {
          for (const asset of block.media || []) {
            assert.equal(seen.has(asset.src), false, `Duplicate media ${asset.src} in ${project.slug}`)
            seen.add(asset.src)
          }
        }
      }
    }
  })

  it('produces 100% deterministic editorial composition across repeated builds', () => {
    const first = buildPortfolioDocument({ locale: 'en' })
    const second = buildPortfolioDocument({ locale: 'en' })
    assert.deepEqual(first, second)
  })
})

describe('Portfolio Editorial Engine — Dynamic Evolution & Edge Cases', () => {
  it('incorporates a new project in an existing year automatically without config', () => {
    const extra = createFixtureProject({ id: 901, slug: 'novo-2026', title: 'Novo Estudo 2026', year: 2026 })
    const doc = buildPortfolioDocument({
      sourceProjects: [...liveProjects, extra],
      locale: 'pt',
    })

    const expected2026 = liveProjects.filter((p) => Number(p.year) === 2026).length + 1
    const chapter2026 = doc.chapters.find((c) => c.year === 2026)
    assert.ok(chapter2026)
    assert.equal(chapter2026.projectCount, expected2026)
    assert.ok(chapter2026.projects.some((p) => p.slug === 'novo-2026'))
  })

  it('auto-generates new chapters for previously non-existent years (future & past)', () => {
    const futureProject = createFixtureProject({ id: 902, slug: 'museu-2027', title: 'Museu 2027', year: 2027 })
    const pastProject = createFixtureProject({ id: 903, slug: 'ponte-2022', title: 'Ponte 2022', year: 2022 })

    const doc = buildPortfolioDocument({
      sourceProjects: [...liveProjects, futureProject, pastProject],
      locale: 'pt',
    })

    const years = doc.chapters.filter((c) => !c.isUndated).map((c) => c.year)
    assert.deepEqual(years, [2027, 2026, 2025, 2024, 2022])
    assert.equal(doc.metadata.chronologicalRange, '2022 — 2027')
    assert.equal(doc.chapters[0].indexLabel, '01')
    assert.equal(doc.chapters[0].year, 2027)
  })

  it('handles a single-image project cleanly with minimal editorial preset', () => {
    const singleImage = createFixtureProject({ id: 904, slug: 'solo-study', gallery: [] })
    const doc = buildPortfolioDocument({ sourceProjects: [singleImage], locale: 'en', overrides: {} })

    const project = doc.chapters[0].projects[0]
    assert.equal(project.preset, 'minimal')
    assert.deepEqual(
      project.blocks.map((b) => b.layout),
      [
        EDITORIAL_LAYOUTS.HERO_SPREAD,
        EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION,
        EDITORIAL_LAYOUTS.PROJECT_CLOSING,
      ],
    )
  })

  it('composes a project with many images (12 images) into varied rhythmic layouts', () => {
    const gallery = Array.from({ length: 11 }, (_, idx) => ({
      id: `img-${idx + 1}`,
      type: 'image',
      mediaKind: 'render',
      width: idx % 3 === 0 ? 1200 : 1920,
      height: idx % 3 === 0 ? 1600 : 1080,
      src: `/img/fixture/render-${idx + 1}.jpg`,
      title: `View ${idx + 1}`,
    }))
    const largeProject = createFixtureProject({
      id: 905,
      slug: 'mega-complex',
      gallery,
      content: 'Primeiro bloco conceitual sobre implantação urbana e relação com o entorno imediato da cidade. Segundo desenvolvimento espacial explorando estrutura em aço, iluminação zenital e ventilação cruzada ao longo dos pavimentos públicos. Terceira camada construtiva detalhando fechamentos pré-fabricados, caixilhos modulares e áreas externas sombreadas para permanência coletiva ao longo do dia.',
    })

    const doc = buildPortfolioDocument({ sourceProjects: [largeProject], locale: 'pt', overrides: {} })
    const layouts = doc.chapters[0].projects[0].blocks.map((b) => b.layout)

    assert.ok(layouts.includes(EDITORIAL_LAYOUTS.HERO_SPREAD))
    assert.ok(layouts.includes(EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION))
    assert.ok(layouts.includes(EDITORIAL_LAYOUTS.DIPTYCH) || layouts.includes(EDITORIAL_LAYOUTS.EDITORIAL_GRID))
    assert.equal(doc.metadata.totalPlates, 12)
  })

  it('handles a project with no description and no content without inventing copy', () => {
    const noText = createFixtureProject({
      id: 906,
      slug: 'silent-study',
      description: '',
      content: '',
      gallery: [
        { id: 'img-1', type: 'image', mediaKind: 'render', width: 1920, height: 1080, src: '/img/fixture/a.jpg', title: 'Plate A' },
      ],
    })

    const doc = buildPortfolioDocument({ sourceProjects: [noText], locale: 'en', overrides: {} })
    const project = doc.chapters[0].projects[0]
    assert.equal(project.description, '')
    assert.equal(project.content, '')
    // No empty Project Introduction prose block emitted when both description & content are absent
    assert.equal(project.blocks.some((b) => b.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION), false)
    // Technical specs are preserved on the Hero Spread
    const hero = project.blocks.find((b) => b.layout === EDITORIAL_LAYOUTS.HERO_SPREAD)
    assert.ok(hero.specs.length > 0)
  })

  it('handles undated projects explicitly without inventing dates', () => {
    assert.deepEqual(parseProjectYear('-'), { year: null, isDated: false })
    assert.deepEqual(parseProjectYear('–'), { year: null, isDated: false })
    assert.deepEqual(parseProjectYear(null), { year: null, isDated: false })

    const undated = createFixtureProject({ id: 907, slug: 'sem-data', year: null })
    const doc = buildPortfolioDocument({ sourceProjects: [undated], locale: 'pt', overrides: {} })

    assert.equal(doc.chapters.length, 1)
    assert.equal(doc.chapters[0].isUndated, true)
    assert.equal(doc.chapters[0].year, null)
    assert.equal(doc.chapters[0].anchorId, 'archive')
    assert.equal(doc.chapters[0].projects[0].year, null)
  })

  it('preserves geometry and selects technical layouts for exclusively technical projects', () => {
    const techOnly = createFixtureProject({
      id: 908,
      slug: 'only-drawings',
      heroMedia: { width: 3508, height: 2481, fit: 'contain', kind: 'plan', surface: 'mat' },
      gallery: [
        { id: 'p-1', type: 'image', mediaKind: 'section', width: 3508, height: 2481, src: '/img/fixture/sec.png', title: 'Corte AA' },
        { id: 'p-2', type: 'image', mediaKind: 'axonometric', width: 3000, height: 2000, src: '/img/fixture/axo.png', title: 'Axonometria' },
      ],
    })

    const doc = buildPortfolioDocument({ sourceProjects: [techOnly], locale: 'pt', overrides: {} })
    const project = doc.chapters[0].projects[0]
    assert.equal(project.preset, 'technical')
    const hero = project.blocks.find((b) => b.layout === EDITORIAL_LAYOUTS.HERO_SPREAD)
    assert.equal(hero.variant, 'technical-plate')
    assert.equal(project.blocks.some((b) => b.layout === EDITORIAL_LAYOUTS.FULL_BLEED), false)
    assert.equal(project.blocks.some((b) => b.layout === EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION), true)
  })

  it('supports manual curated editorial overrides, exclusion, and unpublished filtering', () => {
    const curatedProject = createFixtureProject({
      id: 910,
      slug: 'curated-tower',
      gallery: [
        { id: 'img-a', type: 'image', mediaKind: 'render', width: 1600, height: 1000, src: '/img/fixture/a.jpg', title: 'A' },
        { id: 'img-b', type: 'image', mediaKind: 'plan', width: 1600, height: 1000, src: '/img/fixture/b.jpg', title: 'B' },
        { id: 'img-c', type: 'image', mediaKind: 'render', width: 1600, height: 1000, src: '/img/fixture/c.jpg', title: 'C' },
      ],
    })
    const excludedProject = createFixtureProject({ id: 911, slug: 'excluded-by-curator' })
    const draftProject = createFixtureProject({ id: 912, slug: 'draft-entry', status: 'rascunho' })
    const unpublishedProject = createFixtureProject({ id: 913, slug: 'unpublished-entry', published: false })
    const privateProject = createFixtureProject({ id: 914, slug: 'private-entry', private: true })

    const overrides = {
      'curated-tower': {
        enabled: true,
        featured: true,
        presentationMode: 'curated',
        heroImage: 'img-a',
        excludedImages: ['img-c'],
        introduction: {
          pt: 'Introdução curada em português.',
          en: 'Curated editorial introduction.',
          fr: 'Introduction éditoriale curatée.',
        },
        sections: [
          { layout: EDITORIAL_LAYOUTS.HERO_SPREAD, media: ['img-a'], title: { pt: 'Abertura Curada', en: 'Curated Opening' } },
          { layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION, media: ['img-b'] },
        ],
      },
      'excluded-by-curator': {
        enabled: false,
      },
    }

    const doc = buildPortfolioDocument({
      sourceProjects: [curatedProject, excludedProject, draftProject, unpublishedProject, privateProject],
      locale: 'en',
      overrides,
    })

    assert.equal(doc.metadata.totalProjects, 1)
    const project = doc.chapters[0].projects[0]
    assert.equal(project.slug, 'curated-tower')
    assert.equal(project.featured, true)
    assert.equal(project.presentationMode, 'curated')
    assert.equal(project.description, 'Curated editorial introduction.')
    assert.equal(project.heroMedia.id, 'img-a')
    assert.equal(project.allMedia.some((m) => m.id === 'img-c'), false)
    assert.deepEqual(
      project.blocks.map((b) => b.layout),
      [
        EDITORIAL_LAYOUTS.HERO_SPREAD,
        EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
        EDITORIAL_LAYOUTS.PROJECT_CLOSING,
      ],
    )
  })
})

describe('Portfolio Editorial Engine — i18n, Spreads, Deep Links & Extensibility', () => {
  it('maintains identical structural document across PT, EN, and FR while localizing content', () => {
    const ptDoc = buildPortfolioDocument({ locale: 'pt' })
    const enDoc = buildPortfolioDocument({ locale: 'en' })
    const frDoc = buildPortfolioDocument({ locale: 'fr' })

    assert.equal(ptDoc.metadata.totalProjects, enDoc.metadata.totalProjects)
    assert.equal(ptDoc.metadata.totalProjects, frDoc.metadata.totalProjects)
    assert.equal(ptDoc.chapters.length, enDoc.chapters.length)
    assert.equal(ptDoc.chapters.length, frDoc.chapters.length)

    assert.notEqual(ptDoc.metadata.discipline, enDoc.metadata.discipline)
    assert.equal(enDoc.metadata.discipline, 'Architecture & Urbanism')
    assert.equal(frDoc.metadata.discipline, 'Architecture & Urbanisme')
  })

  it('derives Spread Mode from the same PortfolioDocument and resolves deep links cleanly', () => {
    const doc = buildPortfolioDocument({ locale: 'pt' })
    const spreads = buildSpreadsFromDocument(doc)

    assert.ok(spreads.length > doc.metadata.totalProjects)
    assert.equal(spreads[0].kind, 'cover')
    assert.equal(spreads[1].kind, 'index')
    assert.equal(spreads[spreads.length - 1].kind, 'colophon')

    const idx2026 = findSpreadIndexByAnchor(spreads, '2026')
    const idxMatriz = findSpreadIndexByAnchor(spreads, '2026-matriz')
    const idxColophon = findSpreadIndexByAnchor(spreads, 'colophon')

    assert.equal(spreads[idx2026].kind, 'chapter')
    assert.equal(spreads[idx2026].anchorId, '2026')
    assert.equal(spreads[idxMatriz].projectSlug, 'matriz')
    assert.equal(idxColophon, spreads.length - 1)
  })

  it('supports future non-chronological grouping modes (projectType & category)', () => {
    const byType = buildPortfolioDocument({ locale: 'en', groupingMode: 'projectType' })
    const byCategory = buildPortfolioDocument({ locale: 'en', groupingMode: 'category' })

    assert.ok(byType.chapters.length >= 3)
    assert.ok(byCategory.chapters.length >= 4)
    assert.equal(byType.metadata.totalProjects, liveProjects.length)
    assert.equal(byCategory.metadata.totalProjects, liveProjects.length)
  })
})
