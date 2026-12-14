import { DEFAULT_LOCALE, getDictionary, resolveLocale } from '../../i18n/index.js'

/**
 * Compares two resolved editorial projects within the same chapter.
 * Priority:
 *  1. Manual editorial `order` (ascending)
 *  2. Featured flag
 *  3. Explicit completion / publication date (newest first)
 *  4. Stable fallback (`numericId` descending, then `slug` ascending)
 *
 * @param {Record<string, any>} a
 * @param {Record<string, any>} b
 * @returns {number}
 */
export function compareChapterProjects(a, b) {
  const orderA = a.editorial?.order
  const orderB = b.editorial?.order
  const hasOrderA = typeof orderA === 'number' && Number.isFinite(orderA)
  const hasOrderB = typeof orderB === 'number' && Number.isFinite(orderB)

  if (hasOrderA && hasOrderB && orderA !== orderB) {
    return orderA - orderB
  }
  if (hasOrderA !== hasOrderB) {
    return hasOrderA ? -1 : 1
  }

  const featuredA = Boolean(a.editorial?.featured)
  const featuredB = Boolean(b.editorial?.featured)
  if (featuredA !== featuredB) {
    return featuredA ? -1 : 1
  }

  if (a.publishedAt && b.publishedAt) {
    const timeA = Date.parse(a.publishedAt)
    const timeB = Date.parse(b.publishedAt)
    if (Number.isFinite(timeA) && Number.isFinite(timeB) && timeA !== timeB) {
      return timeB - timeA
    }
  } else if (a.publishedAt !== b.publishedAt) {
    return a.publishedAt ? -1 : 1
  }

  if (a.numericId !== b.numericId) {
    return b.numericId - a.numericId
  }

  return a.slug.localeCompare(b.slug)
}

/**
 * Generates a clean anchor ID for a project inside a chapter.
 * Example: `2026-matriz` or `archive-objetos-3d`.
 *
 * @param {string} chapterAnchorId
 * @param {string} projectSlug
 * @returns {string}
 */
export function buildProjectAnchorId(chapterAnchorId, projectSlug) {
  return `${chapterAnchorId}-${projectSlug}`
}

/**
 * Groups resolved projects into chapters.
 *
 * Default mode is `'chronological'` (newest year first, explicit undated chapter at the end).
 * Also supports `'projectType'` and `'category'` strategies for future expansion without
 * rebuilding the editorial architecture.
 *
 * @param {Record<string, any>[]} resolvedProjects
 * @param {Object} [options]
 * @param {'chronological' | 'projectType' | 'category'} [options.mode]
 * @param {import('../types.js').LocaleCode} [options.locale]
 */
export function buildChapters(
  resolvedProjects,
  { mode = 'chronological', locale = DEFAULT_LOCALE } = {},
) {
  const safeLocale = resolveLocale(locale)
  const dict = getDictionary(safeLocale)
  const portfolioCopy = dict.portfolio

  if (mode === 'projectType' || mode === 'category') {
    const buckets = new Map()
    for (const project of resolvedProjects) {
      const label = (mode === 'projectType' ? project.projectType : project.category)
        || portfolioCopy?.undatedChapterTitle
        || 'Archive'
      const key = label
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'archive'

      if (!buckets.has(key)) {
        buckets.set(key, { key, label, projects: [] })
      }
      buckets.get(key).projects.push(project)
    }

    const sortedGroups = [...buckets.values()].sort((a, b) => a.label.localeCompare(b.label))
    return sortedGroups.map((group, index) => {
      const indexLabel = String(index + 1).padStart(2, '0')
      const sortedProjects = [...group.projects].sort(compareChapterProjects)
      return {
        id: `chapter-${group.key}`,
        anchorId: group.key,
        index: index + 1,
        indexLabel,
        year: null,
        isUndated: false,
        label: group.label,
        title: group.label,
        projectCount: sortedProjects.length,
        projects: sortedProjects,
      }
    })
  }

  // Default: Chronological grouping (newest year first, undated explicitly separated)
  const datedMap = new Map()
  const undatedProjects = []

  for (const project of resolvedProjects) {
    if (project.isDated && Number.isInteger(project.year)) {
      if (!datedMap.has(project.year)) {
        datedMap.set(project.year, [])
      }
      datedMap.get(project.year).push(project)
    } else {
      undatedProjects.push(project)
    }
  }

  const sortedYears = [...datedMap.keys()].sort((a, b) => b - a)
  const chapters = sortedYears.map((year, index) => {
    const indexLabel = String(index + 1).padStart(2, '0')
    const anchorId = String(year)
    const sortedProjects = [...datedMap.get(year)].sort(compareChapterProjects)

    return {
      id: `chapter-${year}`,
      anchorId,
      index: index + 1,
      indexLabel,
      year,
      isUndated: false,
      label: String(year),
      title: String(year),
      projectCount: sortedProjects.length,
      projects: sortedProjects,
    }
  })

  if (undatedProjects.length > 0) {
    const index = chapters.length + 1
    const indexLabel = String(index).padStart(2, '0')
    const sortedUndated = [...undatedProjects].sort(compareChapterProjects)
    const undatedLabel = portfolioCopy?.undatedChapterLabel || 'Acervo'
    const undatedTitle = portfolioCopy?.undatedChapterTitle || 'Estudos & acervo contínuo'

    chapters.push({
      id: 'chapter-archive',
      anchorId: 'archive',
      index,
      indexLabel,
      year: null,
      isUndated: true,
      label: undatedLabel,
      title: undatedTitle,
      projectCount: sortedUndated.length,
      projects: sortedUndated,
    })
  }

  return chapters
}
