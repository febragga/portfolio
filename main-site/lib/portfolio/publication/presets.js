import { projects as defaultProjects } from '../../projects.js'
import { DEFAULT_LOCALE, resolveLocale } from '../../i18n/index.js'
import { PUBLICATION_FORMATS } from '../types.js'

export const PUBLICATION_THEMES = Object.freeze({
  'white-editorial': {
    id: 'white-editorial',
    bg: '#ffffff',
    surface: '#f8f8f6',
    mat: '#edf0f3',
    ink: '#141618',
    inkDim: '#464b4e',
    inkFaint: '#72777a',
    border: '#d6d6d2',
    lineStrong: '#8e9296',
    accent: '#24668b',
  },
  'dark-editorial': {
    id: 'dark-editorial',
    bg: '#0c0d0e',
    surface: '#17191a',
    mat: '#edf0f3', // Drawings NEVER invert even in dark editions
    ink: '#f1f1ee',
    inkDim: '#b4b8b7',
    inkFaint: '#8c908f',
    border: '#343637',
    lineStrong: '#525659',
    accent: '#b5daf2',
  },
  'original-theme': {
    id: 'original-theme',
    bg: '#f6f5f1',
    surface: '#fdfdfb',
    mat: '#edf0f3',
    ink: '#242627',
    inkDim: '#454a4c',
    inkFaint: '#616668',
    border: '#d9d8d3',
    lineStrong: '#9a9991',
    accent: '#24668b',
  },
})

export const QUALITY_PROFILES = Object.freeze({
  digital: {
    id: 'digital',
    targetPpi: 150,
    technicalMinPpi: 200,
    jpegQuality: 82,
    maxImageEdgePx: 1800,
    preserveOriginal: false,
  },
  standard: {
    id: 'standard',
    targetPpi: 200,
    technicalMinPpi: 250,
    jpegQuality: 88,
    maxImageEdgePx: 2600,
    preserveOriginal: false,
  },
  high: {
    id: 'high',
    targetPpi: 300,
    technicalMinPpi: 300,
    jpegQuality: 93,
    maxImageEdgePx: 4200,
    preserveOriginal: false,
  },
  archive: {
    id: 'archive',
    targetPpi: 300,
    technicalMinPpi: 300,
    jpegQuality: 100,
    maxImageEdgePx: Infinity,
    preserveOriginal: true,
  },
})

/**
 * 6 Purpose-Driven Export Presets.
 * Presets ONLY configure the Publication Engine — zero duplicate data or documents.
 */
export const EXPORT_PRESETS = Object.freeze({
  'full-portfolio': {
    id: 'full-portfolio',
    filenameSlug: 'Portfolio',
    presentationLength: 'standard',
    format: 'a4-landscape',
    theme: 'white-editorial',
    quality: 'standard',
    filterMode: 'all',
    targetSizeMb: 30,
  },
  'selected-works': {
    id: 'selected-works',
    filenameSlug: 'Selected_Works',
    presentationLength: 'standard',
    format: 'a4-landscape',
    theme: 'white-editorial',
    quality: 'standard',
    filterMode: 'selected',
    targetSizeMb: 20,
  },
  'internship-application': {
    id: 'internship-application',
    filenameSlug: 'Internship_Portfolio',
    presentationLength: 'compact',
    format: 'a4-landscape',
    theme: 'white-editorial',
    quality: 'digital',
    filterMode: 'internship',
    targetSizeMb: 10,
  },
  'academic-portfolio': {
    id: 'academic-portfolio',
    filenameSlug: 'Academic_Portfolio',
    presentationLength: 'extended',
    format: 'a4-portrait',
    theme: 'white-editorial',
    quality: 'standard',
    filterMode: 'academic',
    targetSizeMb: 30,
  },
  'technical-portfolio': {
    id: 'technical-portfolio',
    filenameSlug: 'Technical_Portfolio',
    presentationLength: 'extended',
    format: 'a3-landscape',
    theme: 'white-editorial',
    quality: 'high',
    filterMode: 'technical',
    targetSizeMb: null,
  },
  'print-edition': {
    id: 'print-edition',
    filenameSlug: 'Print_Edition',
    presentationLength: 'extended',
    format: 'a4-portrait',
    theme: 'white-editorial',
    quality: 'high',
    filterMode: 'all',
    targetSizeMb: null,
  },
})

export function createDefaultExportConfig(locale = DEFAULT_LOCALE) {
  return {
    presetId: 'full-portfolio',
    locale: resolveLocale(locale),
    format: 'a4-landscape',
    theme: 'white-editorial',
    quality: 'standard',
    presentationLength: 'standard',
    contentMode: 'all', // 'all' | 'selected' | 'chapters'
    selectedProjectSlugs: [],
    selectedYears: [],
    yearFrom: null,
    yearTo: null,
    customProjectOrder: [],
    coverStyle: 'automatic',
    chapterDividers: 'automatic',
    showProjectCodes: false,
    includeCover: true,
    includeToc: true,
    includeSpecs: true,
    includeCaptions: true,
    includePageNumbers: true,
    includeColophon: true,
    includeContact: true,
    includeWebsiteLink: true,
    includeQrCode: true,
  }
}

/**
 * Resolves a purpose preset into a complete publication configuration derived
 * dynamically from the live projects list.
 */
export function applyExportPreset(presetId, currentConfig = {}, sourceProjects = defaultProjects) {
  const base = { ...createDefaultExportConfig(currentConfig.locale), ...currentConfig }
  const preset = EXPORT_PRESETS[presetId] || EXPORT_PRESETS['full-portfolio']

  let selectedProjectSlugs = []
  let contentMode = 'all'

  if (preset.filterMode === 'academic') {
    contentMode = 'selected'
    selectedProjectSlugs = sourceProjects
      .filter((p) => String(p.projectType || '').toLowerCase().includes('acad')
        || String(p.projectType || '').toLowerCase().includes('extens')
        || String(p.projectType || '').toLowerCase().includes('compet'))
      .map((p) => p.slug)
  } else if (preset.filterMode === 'technical') {
    contentMode = 'selected'
    selectedProjectSlugs = sourceProjects
      .filter((p) => {
        const heroTech = ['plan', 'section', 'axonometric', 'drawing', 'diagram'].includes(p.heroMedia?.kind)
        const galleryTech = (p.gallery || []).some(
          (g) => ['plan', 'section', 'axonometric', 'diagram', 'drawing'].includes(g.mediaKind) || g.type === 'pdf',
        )
        return heroTech || galleryTech
      })
      .map((p) => p.slug)
  } else if (preset.filterMode === 'internship') {
    contentMode = 'selected'
    // Top 6 architectural projects (prioritizing dated architecture & competitions)
    selectedProjectSlugs = sourceProjects
      .filter((p) => Number.isInteger(Number(p.year)))
      .sort((a, b) => Number(b.year) - Number(a.year) || Number(b.id) - Number(a.id))
      .slice(0, 6)
      .map((p) => p.slug)
  } else if (preset.filterMode === 'selected') {
    contentMode = 'selected'
    selectedProjectSlugs = currentConfig.selectedProjectSlugs?.length
      ? currentConfig.selectedProjectSlugs
      : sourceProjects.slice(0, 5).map((p) => p.slug)
  }

  return {
    ...base,
    presetId: preset.id,
    format: preset.format,
    theme: preset.theme,
    quality: preset.quality,
    presentationLength: preset.presentationLength,
    contentMode,
    selectedProjectSlugs,
    selectedYears: [],
    yearFrom: null,
    yearTo: null,
  }
}

/**
 * Generates standardized PDF filename from active publication configuration.
 * Example: `Fernando_Braga_Portfolio_2026_EN.pdf`
 */
export function buildPublicationFilename(config, latestYear = null) {
  const preset = EXPORT_PRESETS[config.presetId] || EXPORT_PRESETS['full-portfolio']
  const year = latestYear || new Date().getFullYear()
  const lang = resolveLocale(config.locale).toUpperCase()
  return `Fernando_Braga_${preset.filenameSlug}_${year}_${lang}.pdf`
}

/**
 * Serializes export configuration into clean URL query parameters for `/portfolio/print`.
 */
export function serializeExportConfigToQuery(config) {
  const params = new URLSearchParams()
  if (config.presetId) params.set('preset', config.presetId)
  if (config.format && PUBLICATION_FORMATS[config.format]) params.set('format', config.format)
  if (config.theme && PUBLICATION_THEMES[config.theme]) params.set('theme', config.theme)
  if (config.quality && QUALITY_PROFILES[config.quality]) params.set('quality', config.quality)
  if (config.presentationLength) params.set('edition', config.presentationLength)
  if (config.contentMode === 'selected') {
    params.set('projects', config.selectedProjectSlugs.join(','))
  }
  if (config.contentMode === 'chapters') {
    params.set('years', config.selectedYears.join(','))
  }
  if (config.yearFrom != null && Number.isFinite(Number(config.yearFrom))) params.set('from', String(config.yearFrom))
  if (config.yearTo != null && Number.isFinite(Number(config.yearTo))) params.set('to', String(config.yearTo))

  if (config.coverStyle) params.set('style', config.coverStyle)
  if (config.chapterDividers) params.set('dividers', config.chapterDividers)
  if (config.showProjectCodes) params.set('codes', '1')
  if (config.customProjectOrder?.length) params.set('order', config.customProjectOrder.join(','))
  const flags = [
    ['cover', config.includeCover],
    ['toc', config.includeToc],
    ['specs', config.includeSpecs],
    ['captions', config.includeCaptions],
    ['numbers', config.includePageNumbers],
    ['colophon', config.includeColophon],
    ['contact', config.includeContact],
    ['web', config.includeWebsiteLink],
    ['qr', config.includeQrCode],
  ]
  for (const [key, val] of flags) {
    if (val === false) params.set(key, '0')
  }
  return params.toString()
}

/**
 * Parses URL searchParams back into a validated export config object for `/portfolio/print`.
 */
export function parseExportConfigFromQuery(searchParams, locale = DEFAULT_LOCALE) {
  const config = createDefaultExportConfig(locale)
  const get = (key) => (typeof searchParams?.get === 'function' ? searchParams.get(key) : searchParams?.[key])

  if (['typographic', 'image', 'architectural'].includes(get('style'))) config.coverStyle = get('style')
  if (['integrated', 'full'].includes(get('dividers'))) config.chapterDividers = get('dividers')
  config.showProjectCodes = get('codes') === '1'
  if (get('order')) config.customProjectOrder = get('order').split(',')
  const preset = get('preset')
  if (preset && EXPORT_PRESETS[preset]) config.presetId = preset

  const format = get('format')
  if (format && PUBLICATION_FORMATS[format]) config.format = format

  const theme = get('theme')
  if (theme && PUBLICATION_THEMES[theme]) config.theme = theme

  const quality = get('quality')
  if (quality && QUALITY_PROFILES[quality]) config.quality = quality

  const edition = get('edition')
  if (['compact', 'standard', 'extended'].includes(edition)) config.presentationLength = edition

  const projectsParam = get('projects')
  if (projectsParam != null) {
    config.contentMode = 'selected'
    config.selectedProjectSlugs = String(projectsParam).split(',').map((s) => s.trim()).filter(Boolean)
  }

  const yearsParam = get('years')
  if (yearsParam != null) {
    config.contentMode = 'chapters'
    config.selectedYears = String(yearsParam)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => (s === 'archive' ? 'archive' : Number(s)))
  }

  const from = get('from')
  if (from && Number.isFinite(Number(from))) config.yearFrom = Number(from)
  const to = get('to')
  if (to && Number.isFinite(Number(to))) config.yearTo = Number(to)

  const flag = (k) => get(k) !== '0'
  config.includeCover = flag('cover')
  config.includeToc = flag('toc')
  config.includeSpecs = flag('specs')
  config.includeCaptions = flag('captions')
  config.includePageNumbers = flag('numbers')
  config.includeColophon = flag('colophon')
  config.includeContact = flag('contact')
  config.includeWebsiteLink = flag('web')
  config.includeQrCode = flag('qr')

  return config
}
