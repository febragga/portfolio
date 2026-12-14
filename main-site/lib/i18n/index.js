import pt from './dictionaries/pt.js'
import en from './dictionaries/en.js'
import fr from './dictionaries/fr.js'
import { DEFAULT_LOCALE, resolveLocale } from './config.js'
import { PROJECT_PDF_DOCUMENT_LANG, PROJECTS_TRANSLATIONS, TAXONOMY_TRANSLATIONS } from './projects-i18n.js'
import { BUILT_INS_TRANSLATIONS } from './built-ins-i18n.js'

const DICTIONARIES = { pt, en, fr }

export * from './config.js'

export function getDictionary(locale = DEFAULT_LOCALE) {
  return DICTIONARIES[resolveLocale(locale)]
}

export function translateTaxonomyValue(kind, rawValue, locale = DEFAULT_LOCALE) {
  const safeLocale = resolveLocale(locale)
  if (!rawValue) return ''
  const entry = TAXONOMY_TRANSLATIONS[kind]?.[rawValue]
  if (entry?.[safeLocale]) return entry[safeLocale]
  const text = String(rawValue).trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function localizeProject(project, locale = DEFAULT_LOCALE) {
  if (!project) return null
  const safeLocale = resolveLocale(locale)
  const translation = PROJECTS_TRANSLATIONS[project.slug]?.[safeLocale]
  const pdfLangs = PROJECT_PDF_DOCUMENT_LANG[project.slug] || {}

  const localizedGallery = (project.gallery || []).map((item) => {
    const localizedTitle = translation?.gallery?.[item.id] || item.title
    const documentLang = item.documentLang || pdfLangs[item.id]
    return {
      ...item,
      title: localizedTitle,
      ...(documentLang ? { documentLang } : {}),
    }
  })

  const localizedSearchKeywords = [
    ...(project.searchKeywords || []),
    ...(translation?.searchKeywords || []),
    translateTaxonomyValue('projectType', project.projectType, safeLocale),
    translateTaxonomyValue('category', project.category, safeLocale),
    translateTaxonomyValue('status', project.status, safeLocale),
    translateTaxonomyValue('location', project.location, safeLocale),
  ]

  if (safeLocale === DEFAULT_LOCALE || !translation) {
    return {
      ...project,
      baseTitle: project.title,
      gallery: localizedGallery,
      localizedSearchKeywords,
    }
  }

  return {
    ...project,
    baseTitle: project.title,
    title: translation.title || project.title,
    description: translation.description || project.description,
    content: translation.content || project.content,
    gallery: localizedGallery,
    localizedSearchKeywords,
  }
}

export function localizeBuiltIn(tool, locale = DEFAULT_LOCALE) {
  if (!tool) return null
  const safeLocale = resolveLocale(locale)
  const translation = BUILT_INS_TRANSLATIONS[tool.slug]?.[safeLocale]

  if (safeLocale === DEFAULT_LOCALE || !translation) {
    return tool
  }

  return {
    ...tool,
    platform: translation.platform || tool.platform,
    category: translation.category || tool.category,
    status: translation.status || tool.status,
    architecture: translation.architecture || tool.architecture,
    tagline: translation.tagline || tool.tagline,
    motto: translation.motto || tool.motto,
    conceptHeading: translation.conceptHeading || tool.conceptHeading,
    description: translation.description || tool.description,
    context: translation.context || tool.context,
    technicalNote: translation.technicalNote || tool.technicalNote,
    heroImage: {
      ...tool.heroImage,
      alt: translation.heroImage?.alt || tool.heroImage.alt,
      caption: translation.heroImage?.caption || tool.heroImage.caption,
    },
    spotlight: tool.spotlight
      ? {
          ...tool.spotlight,
          eyebrowLabel: translation.spotlight?.eyebrowLabel || tool.spotlight.eyebrowLabel,
          sectionLabel: translation.spotlight?.sectionLabel || tool.spotlight.sectionLabel,
          title: translation.spotlight?.title || tool.spotlight.title,
          showcaseText: translation.spotlight?.showcaseText || tool.spotlight.showcaseText,
          detailText: translation.spotlight?.detailText || tool.spotlight.detailText,
        }
      : tool.spotlight,
    triad: (tool.triad || []).map((pillar) => {
      const pillarTrans = translation.triad?.[pillar.index]
      if (!pillarTrans) return pillar
      return {
        ...pillar,
        title: pillarTrans.title || pillar.title,
        module: pillarTrans.module || pillar.module,
        summary: pillarTrans.summary || pillar.summary,
      }
    }),
    gallery: (tool.gallery || []).map((item) => {
      const itemTrans = translation.gallery?.[item.id]
      if (!itemTrans) return item
      return {
        ...item,
        module: itemTrans.module || item.module,
        title: itemTrans.title || item.title,
        summary: itemTrans.summary || item.summary,
      }
    }),
  }
}
