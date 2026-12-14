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

/**
 * Resolves curated manual sections defined in `PortfolioEditorialConfig.sections`.
 */
function buildCuratedBlocks(project, locale, dict) {
  const sections = project.editorial.curatedSections || []
  const pool = project.allMedia
  const blocks = []

  sections.forEach((section, index) => {
    const media = (section.media || [])
      .map((ref) => pool.find((item) => item.id === ref || item.src === ref))
      .filter(Boolean)

    const imageMedia = media.filter((item) => item.type !== 'pdf')
    const pdfDocs = media.filter((item) => item.type === 'pdf')
    const resolvedText = resolveLocalizedText(section.text, locale)

    blocks.push({
      id: `${project.anchorId}-block-${String(index + 1).padStart(2, '0')}`,
      layout: section.layout || EDITORIAL_LAYOUTS.EDITORIAL_GRID,
      variant: section.variant || 'curated',
      order: index + 1,
      eyebrow: resolveLocalizedText(section.eyebrow, locale) || undefined,
      title: resolveLocalizedText(section.title, locale) || undefined,
      body: resolvedText || undefined,
      paragraphs: resolvedText ? [resolvedText] : undefined,
      caption: resolveLocalizedText(section.caption, locale) || undefined,
      media: imageMedia,
      documents: pdfDocs,
      specs: section.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION ? project.specs : undefined,
      meta: {
        projectSlug: project.slug,
        projectTitle: project.title,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
        sourceUrl: project.sourceUrl,
      },
    })
  })

  // Always guarantee a discrete closing block if the curator omitted one
  const hasClosing = blocks.some((block) => block.layout === EDITORIAL_LAYOUTS.PROJECT_CLOSING)
  if (!hasClosing) {
    blocks.push(createProjectClosingBlock(project, blocks.length + 1, dict))
  }

  return blocks
}

/**
 * Builds Layout J — Project Closing block.
 */
function createProjectClosingBlock(project, order, dict) {
  const p = dict.portfolio
  return {
    id: `${project.anchorId}-closing`,
    layout: EDITORIAL_LAYOUTS.PROJECT_CLOSING,
    variant: 'standard',
    order,
    title: project.title,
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

/**
 * Composes the ordered sequence of EditorialBlocks (Layouts A–J) for a single project.
 */
function composeProjectBlocks(project, locale, dict, rhythm) {
  if (project.editorial?.presentationMode === 'curated') {
    return buildCuratedBlocks(project, locale, dict)
  }

  const preset = resolveEffectivePreset(project)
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

  // 1. Opening block: Layout A — Hero Spread
  if (hasHero) {
    const heroVariant = selectHeroVariant(project, preset, rhythm)
    rhythm.lastHeroVariant = heroVariant

    blocks.push({
      id: `${project.anchorId}-hero`,
      layout: EDITORIAL_LAYOUTS.HERO_SPREAD,
      variant: heroVariant,
      order: order++,
      eyebrow: [project.archiveCode, project.projectType, project.yearLabel].filter(Boolean).join(' · '),
      title: project.title,
      subtitle: project.subtitle || undefined,
      lead: !hasAnyText ? undefined : (preset === 'minimal' ? project.description : undefined),
      media: [project.heroMedia],
      specs: !hasAnyText ? project.specs : undefined,
      meta: {
        projectSlug: project.slug,
        anchorId: project.anchorId,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
        category: project.category,
        location: project.location,
        featured: Boolean(project.editorial?.featured),
      },
    })
  }

  // 2. Layout B — Project Introduction (asymmetric editorial spread with lead, prose, specs & optional plate)
  const shouldRenderIntro = hasAnyText || !hasHero || project.specs.length > 0
  if (shouldRenderIntro && (hasAnyText || !hasHero)) {
    const introParagraph = allParagraphs.length > 0 ? allParagraphs.shift() : null

    // Give the intro a companion plate if the project has enough images to spare
    let introCompanion = null
    if (!hasHero && visualQueue.length > 0) {
      introCompanion = visualQueue.shift()
    } else if (
      preset !== 'minimal'
      && visualQueue.length >= 2
      && (project.seed + rhythm.projectOffset) % 2 === 1
    ) {
      introCompanion = visualQueue.shift()
    } else if (
      preset === 'research'
      && researchQueue.length >= 3
    ) {
      introCompanion = researchQueue.shift()
    }

    blocks.push({
      id: `${project.anchorId}-intro`,
      layout: EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION,
      variant: introCompanion ? 'with-companion' : (hasAnyText ? 'editorial-prose' : 'specs-only'),
      order: order++,
      eyebrow: dict.portfolio?.sections?.introduction || 'Context',
      title: hasHero ? undefined : project.title,
      lead: project.description || undefined,
      paragraphs: introParagraph ? [introParagraph] : [],
      specs: project.specs,
      media: introCompanion ? [introCompanion] : [],
      meta: {
        projectSlug: project.slug,
        archiveCode: project.archiveCode,
        location: project.location,
        competition: project.competition,
      },
    })
  } else if (hasHero && !hasAnyText && project.specs.length > 0) {
    // Specs already attached to hero block — avoid emitting an empty prose spread
  }

  // 3. Body spreads (Layouts C, D, E, F, G, H) derived from available media & remaining prose
  const plannedBody = planMediaSequence({
    visualQueue,
    researchQueue,
    technicalQueue,
    videoQueue,
    pdfQueue,
    extraParagraphs: allParagraphs,
    preset,
    seed: project.seed,
    rhythm,
  })

  for (const entry of plannedBody) {
    blocks.push({
      id: `${project.anchorId}-block-${String(order).padStart(2, '0')}`,
      layout: entry.layout,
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
      meta: {
        projectSlug: project.slug,
        projectTitle: project.title,
        archiveCode: project.archiveCode,
        yearLabel: project.yearLabel,
      },
    })
  }

  // 4. Layout J — Project Closing
  blocks.push(createProjectClosingBlock(project, order++, dict))

  rhythm.projectOffset += 1
  return blocks
}

/**
 * Selects a curated cover hero image from the available projects (preferring featured
 * architectural landscape renders so the cover always feels intentional and alive).
 */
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
 * Builds the complete intermediate `PortfolioDocument` from the Single Source of Truth.
 *
 * @param {Object} [options]
 * @param {Record<string, any>[]} [options.sourceProjects] - Defaults to `main-site/lib/projects.js`
 * @param {import('../types.js').LocaleCode} [options.locale]
 * @param {Record<string, import('../types.js').PortfolioEditorialConfig>} [options.overrides]
 * @param {'chronological' | 'projectType' | 'category'} [options.groupingMode]
 * @returns {import('../types.js').PortfolioDocument}
 */
export function buildPortfolioDocument({
  sourceProjects = defaultProjects,
  locale = DEFAULT_LOCALE,
  overrides = PORTFOLIO_EDITORIAL_OVERRIDES,
  groupingMode = 'chronological',
} = {}) {
  const safeLocale = resolveLocale(locale)
  const dict = getDictionary(safeLocale)
  const p = dict.portfolio

  // Step 1: Project Editorial Adapter + Editorial Overrides Resolver
  const resolvedProjects = sourceProjects
    .map((raw) => adaptProjectForPortfolio(raw, safeLocale))
    .filter(Boolean)
    .map((adapted) => resolveEditorialProject(adapted, { locale: safeLocale, overrides }))
    .filter(Boolean)

  // Step 2: Chapter Builder (automatic chronological grouping, no hardcoded years)
  const rawChapters = buildChapters(resolvedProjects, { mode: groupingMode, locale: safeLocale })

  // Step 3: Portfolio Composition Engine (deterministic layouts A–J)
  const rhythm = {
    projectOffset: 0,
    lastHeroVariant: null,
    lastTextImageSide: null,
  }

  let globalProjectIndex = 0
  let totalPlates = 0
  let totalTechnicalDrawings = 0
  const lightboxIndex = []
  const seenLightboxSrc = new Set()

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
      }

      const blocks = composeProjectBlocks(enrichedProject, safeLocale, dict, rhythm)

      // Collect unique image plates for the publication-wide Lightbox / Zoom inspector
      for (const block of blocks) {
        for (const asset of block.media || []) {
          if (asset.type === 'image' && !seenLightboxSrc.has(asset.src)) {
            seenLightboxSrc.add(asset.src)
            totalPlates += 1
            if (asset.isTechnical || asset.isResearch) {
              totalTechnicalDrawings += 1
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
        status: enrichedProject.status,
        location: enrichedProject.location,
        competition: enrichedProject.competition,
        featured: enrichedProject.featured,
        preset,
        presentationMode: enrichedProject.presentationMode,
        heroMedia: enrichedProject.heroMedia,
        allMedia: enrichedProject.allMedia,
        blocks,
        sourceUrl: enrichedProject.sourceUrl,
      }
    })

    // Layout I — Chapter Divider Block
    const dividerBlock = {
      id: `${chapter.anchorId}-divider`,
      layout: EDITORIAL_LAYOUTS.CHAPTER_DIVIDER,
      variant: chapter.isUndated ? 'undated-archive' : 'annual',
      order: 0,
      eyebrow: `${p?.chapterPrefix || 'Chapter'} ${chapter.indexLabel}`,
      title: chapter.title,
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

  // Automatically calculate chronological span from dated chapters
  const datedYears = chapters.filter((chapter) => !chapter.isUndated && chapter.year !== null).map((chapter) => chapter.year)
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
    earliestYear,
    latestYear,
    chronologicalRange,
    editionLabel,
    totalChapters: chapters.length,
    datedChapters: datedYears.length,
    totalProjects: globalProjectIndex,
    totalPlates,
    totalTechnicalDrawings,
  }

  const cover = [
    {
      id: 'portfolio-cover',
      layout: 'cover',
      variant: coverPick ? 'monograph-plate' : 'typographic',
      order: 0,
      title: metadata.title,
      subtitle: metadata.discipline,
      media: coverPick ? [coverPick.asset] : [],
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
      variant: 'standard',
      order: 999,
      title: p?.colophonTitle || 'Colophon',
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
