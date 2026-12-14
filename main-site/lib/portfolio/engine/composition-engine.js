import { DEFAULT_LOCALE, getDictionary, resolveLocale } from '../../i18n/index.js'
import { projects as defaultProjects } from '../../projects.js'
import { PORTFOLIO_EDITORIAL_OVERRIDES } from '../config/editorial-overrides.js'
import { EDITORIAL_LAYOUTS } from '../types.js'
import { buildChapters, buildProjectAnchorId } from './chapter-builder.js'
import { resolveEditorialProject, resolveLocalizedText } from './editorial-resolver.js'
import {
  planMediaSequence,
  resolveEffectivePreset,
  selectHeroVariant,
} from './layout-selector.js'
import { adaptProjectForPortfolio } from './project-adapter.js'

function layoutToSpreadFamily(layout) {
  switch (layout) {
    case EDITORIAL_LAYOUTS.HERO_SPREAD: return 'S02'
    case EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION: return 'S03'
    case EDITORIAL_LAYOUTS.FULL_BLEED: return 'S04'
    case EDITORIAL_LAYOUTS.DIPTYCH: return 'S05'
    case EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION: return 'S06'
    case EDITORIAL_LAYOUTS.PROCESS_RESEARCH: return 'S08'
    case EDITORIAL_LAYOUTS.TEXT_IMAGE: return 'S10'
    case EDITORIAL_LAYOUTS.EDITORIAL_GRID: return 'S11'
    case EDITORIAL_LAYOUTS.CHAPTER_DIVIDER: return 'S01'
    case EDITORIAL_LAYOUTS.PROJECT_CLOSING: return 'S12'
    default: return 'S11'
  }
}

function buildCuratedBlocks(project, locale, dict) {
  const sections = project.editorial.curatedSections || []
  const pool = project.allMedia
  const blocks = []

  sections.forEach((section, index) => {
    const mediaRefs = section.media || section.assetIds || []
    const media = mediaRefs
      .map((ref) => pool.find(
        (item) => item.id === ref || item.originalSrc === ref || item.rawSrc === ref || item.src === ref,
      ))
      .filter(Boolean)

    const imageMedia = media.filter((item) => item.type !== 'pdf')
    const pdfDocs = media.filter((item) => item.type === 'pdf')
    const resolvedText = resolveLocalizedText(section.text, locale)
    const layout = section.layout || EDITORIAL_LAYOUTS.EDITORIAL_GRID

    blocks.push({
      id: `${project.anchorId}-block-${String(index + 1).padStart(2, '0')}`,
      layout,
      spreadFamily: section.spreadFamily || layoutToSpreadFamily(layout),
      variant: section.variant || 'curated',
      order: index + 1,
      eyebrow: resolveLocalizedText(section.eyebrow, locale) || undefined,
      title: resolveLocalizedText(section.title, locale) || undefined,
      body: resolvedText || undefined,
      paragraphs: resolvedText ? [resolvedText] : undefined,
      caption: resolveLocalizedText(section.caption, locale) || undefined,
      media: imageMedia,
      documents: pdfDocs,
      specs: layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION ? project.specs : undefined,
      ruleReason: 'Manual curated spread/section defined in editorial-overrides.js',
      meta: {
        projectSlug: project.slug,
        projectTitle: project.title,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
        sourceUrl: project.sourceUrl,
      },
    })
  })

  const hasClosing = blocks.some((block) => block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING)
  if (!hasClosing) {
    blocks.push(createProjectClosingBlock(project, blocks.length + 1, dict))
  }

  return blocks
}

function createProjectClosingBlock(project, order, dict) {
  const p = dict.portfolio
  return {
    id: `${project.anchorId}-closing`,
    layout: EDITORIAL_LAYOUTS.PROJECT_CLOSING,
    spreadFamily: 'S12',
    variant: 'standard',
    order,
    title: project.title,
    ruleReason: 'Standard S12 Project Closing rule and source archive attribution',
    meta: {
      projectSlug: project.slug,
      anchorId: project.anchorId,
      archiveCode: project.archiveCode,
      yearLabel: project.yearLabel,
      category: project.category,
      projectType: project.projectType,
      plateCount: project.metrics.totalImages,
      documentCount: project.metrics.pdfCount,
      videoCount: project.metrics.videoCount,
      sourceUrl: project.sourceUrl,
      viewFullLabel: p?.viewFullProject || 'View full project',
    },
  }
}

function composeProjectBlocks(project, locale, dict, rhythm) {
  if (project.editorial?.presentationMode === 'curated') {
    return buildCuratedBlocks(project, locale, dict)
  }

  const preset = resolveEffectivePreset(project)
  const presentationLength = project.editorial?.presentationLength || 'standard'
  const blocks = []
  let order = 1

  const hasHero = Boolean(project.heroMedia)
  const hasAnyText = project.metrics.hasDescription || project.metrics.hasContent
  const allParagraphs = [...project.paragraphs]
  const visualQueue = [...project.mediaBuckets.visual]
  const researchQueue = [...project.mediaBuckets.research]
  const technicalQueue = [...project.mediaBuckets.technical]
  const videoQueue = [...project.mediaBuckets.videos]
  const pdfQueue = [...project.mediaBuckets.pdfs]

  // 1. Opening block: S02 / Layout A — Project Opening (always emits, gracefully typographic if no image exists!)
  const { variant: heroVariant, reason: heroReason } = selectHeroVariant(project, preset, rhythm)
  rhythm.lastHeroVariant = heroVariant

  blocks.push({
    id: `${project.anchorId}-hero`,
    layout: EDITORIAL_LAYOUTS.HERO_SPREAD,
    spreadFamily: 'S02',
    variant: heroVariant,
    order: order++,
    eyebrow: [project.archiveCode, project.projectType, project.yearLabel].filter(Boolean).join(' · '),
    title: project.title,
    subtitle: project.subtitle || undefined,
    lead: !hasAnyText ? undefined : (preset === 'minimal' || !hasHero ? project.description : undefined),
    media: hasHero ? [project.heroMedia] : [],
    specs: !hasAnyText ? project.specs : undefined,
    ruleReason: heroReason,
    meta: {
      projectSlug: project.slug,
      anchorId: project.anchorId,
      archiveCode: project.archiveCode,
      yearLabel: project.yearLabel,
      category: project.category,
      location: project.location,
      featured: Boolean(project.editorial?.featured),
      heroFallbackLevel: project.assetHealth?.heroFallbackLevel || 2,
    },
  })

  // 2. S03 / Layout B — Editorial Introduction
  if (hasAnyText) {
    const introParagraph = allParagraphs.length > 0 ? allParagraphs.shift() : null

    let introCompanion = null
    if (
      presentationLength !== 'compact'
      && preset !== 'minimal'
      && visualQueue.length >= 2
      && (project.seed + rhythm.projectOffset) % 2 === 1
    ) {
      introCompanion = visualQueue.shift()
    } else if (
      presentationLength !== 'compact'
      && preset === 'research'
      && researchQueue.length >= 3
    ) {
      introCompanion = researchQueue.shift()
    }

    blocks.push({
      id: `${project.anchorId}-intro`,
      layout: EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION,
      spreadFamily: 'S03',
      variant: introCompanion ? 'with-companion' : 'editorial-prose',
      order: order++,
      eyebrow: dict.portfolio?.sections?.introduction || 'Context',
      lead: project.description || undefined,
      paragraphs: introParagraph ? [introParagraph] : [],
      specs: project.specs,
      media: introCompanion ? [introCompanion] : [],
      ruleReason: introCompanion
        ? `S03 Editorial Introduction paired with companion ${introCompanion.mediaKind}`
        : `S03 Editorial Introduction with structured datasheet and architectural narrative`,
      meta: {
        projectSlug: project.slug,
        archiveCode: project.archiveCode,
        location: project.location,
        competition: project.competition,
      },
    })
  }

  // 3. Body spreads (S04–S11)
  const plannedBody = planMediaSequence({
    visualQueue,
    researchQueue,
    technicalQueue,
    videoQueue,
    pdfQueue,
    extraParagraphs: allParagraphs,
    preset,
    presentationLength,
    preferredLayouts: project.editorial?.preferredLayouts || [],
    seed: project.seed,
    rhythm,
  })

  for (const entry of plannedBody) {
    blocks.push({
      id: `${project.anchorId}-block-${String(order).padStart(2, '0')}`,
      layout: entry.layout,
      spreadFamily: entry.spreadFamily || layoutToSpreadFamily(entry.layout),
      variant: entry.variant,
      order: order++,
      eyebrow: entry.layout === EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION
        ? (dict.portfolio?.sections?.technical || 'Technical Documentation')
        : entry.layout === EDITORIAL_LAYOUTS.PROCESS_RESEARCH
          ? (dict.portfolio?.sections?.research || 'Process & Research')
          : undefined,
      paragraphs: entry.paragraphs?.length ? entry.paragraphs : undefined,
      media: entry.media || [],
      documents: entry.documents || [],
      ruleReason: entry.ruleReason || 'Automatic deterministic layout selection',
      meta: {
        projectSlug: project.slug,
        projectTitle: project.title,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
      },
    })
  }

  // 4. S12 / Layout J — Project Closing
  blocks.push(createProjectClosingBlock(project, order++, dict))

  rhythm.projectOffset += 1
  return blocks
}

function selectCoverMedia(chapters) {
  const allProjects = chapters.flatMap((chapter) => chapter.projects)
  const featured = allProjects.find((project) => project.featured && project.heroMedia)
  if (featured) return { asset: featured.heroMedia, project: featured }

  const landscapeRender = allProjects.find(
    (project) => project.heroMedia && project.heroMedia.mediaKind === 'render' && project.heroMedia.orientation === 'landscape',
  )
  if (landscapeRender) return { asset: landscapeRender.heroMedia, project: landscapeRender }

  const anyWithHero = allProjects.find((project) => project.heroMedia)
  return anyWithHero ? { asset: anyWithHero.heroMedia, project: anyWithHero } : null
}

/**
 * Builds the canonical intermediate `PortfolioDocument` consumed identically by:
 *   • Magazine Mode (two-page horizontal spreads)
 *   • Single Page Mode (portrait single pages)
 *   • Reading Mode 2.0 (vertical scroll)
 *   • Publication & PDF Export Engine
 */
export function buildPortfolioDocument({
  sourceProjects = defaultProjects,
  locale = DEFAULT_LOCALE,
  overrides = PORTFOLIO_EDITORIAL_OVERRIDES,
  groupingMode = 'chronological',
  presentationLength = null,
  selectedProjectSlugs = null,
  selectedYears = null,
  yearRange = null,
  customProjectOrder = null,
} = {}) {
  const safeLocale = resolveLocale(locale)
  const dict = getDictionary(safeLocale)
  const p = dict.portfolio

  // Optional edition-level filtering (used by Export Portfolio without touching public curation)
  let filteredSource = [...sourceProjects]
  if (Array.isArray(selectedProjectSlugs) && selectedProjectSlugs.length > 0) {
    const allowed = new Set(selectedProjectSlugs)
    filteredSource = filteredSource.filter((item) => allowed.has(item.slug))
  }

  let resolvedProjects = filteredSource
    .map((raw) => adaptProjectForPortfolio(raw, safeLocale))
    .filter(Boolean)
    .map((adapted) => resolveEditorialProject(adapted, {
      locale: safeLocale,
      overrides,
      globalPresentationLength: presentationLength,
    }))
    .filter(Boolean)

  if (Array.isArray(selectedYears) && selectedYears.length > 0) {
    const yearSet = new Set(selectedYears.map((y) => (y === 'archive' || y === null ? 'archive' : Number(y))))
    resolvedProjects = resolvedProjects.filter((proj) => (
      proj.isDated ? yearSet.has(proj.year) : yearSet.has('archive')
    ))
  }

  if (yearRange && (Number.isFinite(yearRange.from) || Number.isFinite(yearRange.to))) {
    const fromYear = Number.isFinite(yearRange.from) ? yearRange.from : -Infinity
    const toYear = Number.isFinite(yearRange.to) ? yearRange.to : Infinity
    resolvedProjects = resolvedProjects.filter((proj) => (
      proj.isDated && proj.year >= fromYear && proj.year <= toYear
    ))
  }

  // Optional custom project ordering override for custom editions
  if (Array.isArray(customProjectOrder) && customProjectOrder.length > 0) {
    const rankMap = new Map(customProjectOrder.map((slug, idx) => [slug, idx + 1]))
    resolvedProjects = resolvedProjects.map((proj) => (
      rankMap.has(proj.slug)
        ? { ...proj, editorial: { ...proj.editorial, order: rankMap.get(proj.slug) } }
        : proj
    ))
  }

  const rawChapters = buildChapters(resolvedProjects, { mode: groupingMode, locale: safeLocale })

  const rhythm = {
    projectOffset: 0,
    lastHeroVariant: null,
    lastTextImageSide: null,
  }

  let globalProjectIndex = 0
  let totalPlates = 0
  let totalTechnicalDrawings = 0
  const lightboxIndex = []
  const seenLightboxRaw = new Set()
  const resolutionWarnings = []

  const chapters = rawChapters.map((chapter) => {
    const composedProjects = chapter.projects.map((project, chapterProjectIdx) => {
      globalProjectIndex += 1
      const anchorId = buildProjectAnchorId(chapter.anchorId, project.slug)
      const preset = resolveEffectivePreset(project)

      const enrichedProject = {
        ...project,
        id: anchorId,
        anchorId,
        chapterId: chapter.id,
        chapterProjectIndex: chapterProjectIdx + 1,
        globalProjectIndex,
        featured: Boolean(project.editorial?.featured),
        preset,
        presentationMode: project.editorial?.presentationMode || 'automatic',
        presentationLength: project.editorial?.presentationLength || 'standard',
      }

      const blocks = composeProjectBlocks(enrichedProject, safeLocale, dict, rhythm)

      for (const block of blocks) {
        for (const asset of block.media || []) {
          if (asset.type === 'image' && !seenLightboxRaw.has(asset.rawSrc || asset.src)) {
            seenLightboxRaw.add(asset.rawSrc || asset.src)
            totalPlates += 1
            if (asset.isTechnical || asset.isResearch) {
              totalTechnicalDrawings += 1
            }
            if (asset.printResolution?.warning) {
              resolutionWarnings.push({
                projectSlug: enrichedProject.slug,
                projectTitle: enrichedProject.title,
                assetId: asset.id,
                assetTitle: asset.title,
                width: asset.width,
                height: asset.height,
                ppi: asset.printResolution.ppi,
                warning: asset.printResolution.warning,
              })
            }
            lightboxIndex.push({
              ...asset,
              projectSlug: enrichedProject.slug,
              projectTitle: enrichedProject.title,
              projectAnchorId: anchorId,
              archiveCode: enrichedProject.archiveCode,
              yearLabel: enrichedProject.yearLabel,
            })
          }
        }
      }

      return {
        id: enrichedProject.id,
        sourceProjectId: enrichedProject.sourceProjectId,
        numericId: enrichedProject.numericId,
        slug: enrichedProject.slug,
        anchorId,
        chapterId: chapter.id,
        year: enrichedProject.year,
        yearLabel: enrichedProject.yearLabel,
        chapterProjectIndex: enrichedProject.chapterProjectIndex,
        globalProjectIndex,
        archiveCode: enrichedProject.archiveCode,
        title: enrichedProject.title,
        baseTitle: enrichedProject.baseTitle,
        subtitle: enrichedProject.subtitle || undefined,
        description: enrichedProject.description,
        content: enrichedProject.content,
        category: enrichedProject.category,
        projectType: enrichedProject.projectType,
        rawProjectType: enrichedProject.rawProjectType,
        rawCategory: enrichedProject.rawCategory,
        status: enrichedProject.status,
        location: enrichedProject.location,
        competition: enrichedProject.competition,
        featured: enrichedProject.featured,
        preset,
        presentationMode: enrichedProject.presentationMode,
        presentationLength: enrichedProject.presentationLength,
        assetHealth: enrichedProject.assetHealth,
        editorial: enrichedProject.editorial,
        specs: enrichedProject.specs,
        heroMedia: enrichedProject.heroMedia,
        allMedia: enrichedProject.allMedia,
        blocks,
        sourceUrl: enrichedProject.sourceUrl,
      }
    })

    const dividerBlock = {
      id: `${chapter.anchorId}-divider`,
      layout: EDITORIAL_LAYOUTS.CHAPTER_DIVIDER,
      spreadFamily: 'S01',
      variant: chapter.isUndated ? 'undated-archive' : 'annual',
      order: 0,
      eyebrow: `${p?.chapterPrefix || 'Chapter'} ${chapter.indexLabel}`,
      title: chapter.title,
      ruleReason: chapter.isUndated
        ? 'S01 Chapter Opening — explicit undated archive chapter'
        : `S01 Chapter Opening — annual chapter ${chapter.year} (${composedProjects.length} projects)`,
      meta: {
        chapterId: chapter.id,
        anchorId: chapter.anchorId,
        indexLabel: chapter.indexLabel,
        year: chapter.year,
        isUndated: chapter.isUndated,
        projectCount: composedProjects.length,
        projects: composedProjects.map((item) => ({
          slug: item.slug,
          anchorId: item.anchorId,
          title: item.title,
          category: item.category,
          archiveCode: item.archiveCode,
        })),
      },
    }

    return {
      id: chapter.id,
      anchorId: chapter.anchorId,
      index: chapter.index,
      indexLabel: chapter.indexLabel,
      year: chapter.year,
      isUndated: chapter.isUndated,
      label: chapter.label,
      title: chapter.title,
      projectCount: composedProjects.length,
      dividerBlock,
      projects: composedProjects,
    }
  })

  const datedYears = chapters.filter((c) => !c.isUndated && c.year !== null).map((c) => c.year)
  const latestYear = datedYears.length ? Math.max(...datedYears) : null
  const earliestYear = datedYears.length ? Math.min(...datedYears) : null
  const chronologicalRange = earliestYear && latestYear
    ? (earliestYear === latestYear ? String(latestYear) : `${earliestYear} — ${latestYear}`)
    : (p?.undatedChapterLabel || 'Archive')

  const editionNumber = Math.max(1, datedYears.length)
  const editionLabel = `${p?.editionPrefix || 'Ed.'} ${String(editionNumber).padStart(2, '0')}`
  const coverPick = selectCoverMedia(chapters)

  const metadata = {
    title: p?.coverTitle || 'PORTFOLIO',
    author: 'Fernando Braga',
    discipline: p?.coverDiscipline || 'Architecture & Urbanism',
    locale: safeLocale,
    groupingMode,
    presentationLength: presentationLength || 'standard',
    earliestYear,
    latestYear,
    chronologicalRange,
    editionLabel,
    totalChapters: chapters.length,
    datedChapters: datedYears.length,
    totalProjects: globalProjectIndex,
    totalPlates,
    totalTechnicalDrawings,
    resolutionWarnings,
  }

  const cover = [
    {
      id: 'portfolio-cover',
      layout: 'cover',
      spreadFamily: 'S01',
      variant: coverPick ? 'monograph-plate' : 'typographic',
      order: 0,
      title: metadata.title,
      subtitle: metadata.discipline,
      media: coverPick ? [coverPick.asset] : [],
      ruleReason: coverPick
        ? `Monograph cover featuring ${coverPick.project.title} (${coverPick.project.yearLabel})`
        : 'Typographic monograph cover (no visual cover plate available)',
      meta: {
        author: metadata.author,
        chronologicalRange: metadata.chronologicalRange,
        editionLabel: metadata.editionLabel,
        totalChapters: metadata.totalChapters,
        totalProjects: metadata.totalProjects,
        totalPlates: metadata.totalPlates,
        coverProjectTitle: coverPick?.project?.title || null,
        coverProjectYear: coverPick?.project?.yearLabel || null,
        coverProjectAnchor: coverPick?.project?.anchorId || null,
      },
    },
  ]

  const tableOfContents = chapters.map((chapter) => ({
    id: chapter.id,
    anchorId: chapter.anchorId,
    indexLabel: chapter.indexLabel,
    label: chapter.label,
    title: chapter.title,
    year: chapter.year,
    isUndated: chapter.isUndated,
    projectCount: chapter.projectCount,
    projects: chapter.projects.map((project) => ({
      slug: project.slug,
      anchorId: project.anchorId,
      title: project.title,
      category: project.category,
      projectType: project.projectType,
      archiveCode: project.archiveCode,
      featured: project.featured,
      yearLabel: project.yearLabel,
    })),
  }))

  const colophon = [
    {
      id: 'portfolio-colophon',
      layout: 'colophon',
      spreadFamily: 'S14',
      variant: 'standard',
      order: 999,
      title: p?.colophonTitle || 'Colophon',
      ruleReason: 'S14 Publication Colophon & edition metadata',
      meta: {
        author: metadata.author,
        chronologicalRange: metadata.chronologicalRange,
        editionLabel: metadata.editionLabel,
        totalChapters: metadata.totalChapters,
        totalProjects: metadata.totalProjects,
        totalPlates: metadata.totalPlates,
        totalTechnicalDrawings: metadata.totalTechnicalDrawings,
      },
    },
  ]

  return {
    metadata,
    cover,
    tableOfContents,
    chapters,
    colophon,
    lightboxIndex,
  }
}
