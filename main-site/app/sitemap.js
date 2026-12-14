import { projects } from '@/lib/projects'
import { builtIns } from '@/lib/built-ins'
import { DEFAULT_LOCALE, getLocaleMeta, LOCALES, localizePath } from '@/lib/i18n'
import { absoluteUrl } from '@/lib/site'

function buildAlternates(cleanPath) {
  const languages = {}
  for (const locale of LOCALES) {
    languages[getLocaleMeta(locale).hreflang] = absoluteUrl(localizePath(locale, cleanPath))
  }
  languages['x-default'] = absoluteUrl(localizePath(DEFAULT_LOCALE, cleanPath))
  return { languages }
}

function expandLocalizedEntries(cleanPath, { changeFrequency, priority, images }) {
  const alternates = buildAlternates(cleanPath)
  return LOCALES.map((locale) => ({
    url: absoluteUrl(localizePath(locale, cleanPath)),
    changeFrequency,
    priority,
    alternates,
    ...(images ? { images } : {}),
  }))
}

export default function sitemap() {
  const staticRoutes = [
    { path: '/', changeFrequency: 'monthly', priority: 1 },
    { path: '/projetos', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/portfolio', changeFrequency: 'monthly', priority: 0.95 },
    { path: '/sobre', changeFrequency: 'yearly', priority: 0.7 },
    { path: '/contato', changeFrequency: 'yearly', priority: 0.6 },
    { path: '/built-ins', changeFrequency: 'monthly', priority: 0.9 },
  ]

  return [
    ...staticRoutes.flatMap(({ path, changeFrequency, priority }) =>
      expandLocalizedEntries(path, { changeFrequency, priority }),
    ),
    ...builtIns.flatMap((tool) =>
      expandLocalizedEntries(`/built-ins/${tool.slug}`, {
        changeFrequency: 'monthly',
        priority: 0.85,
        images: [absoluteUrl(tool.heroImage.src)],
      }),
    ),
    ...projects.flatMap((project) =>
      expandLocalizedEntries(`/projetos/${project.slug}`, {
        changeFrequency: 'yearly',
        priority: 0.8,
        images: [absoluteUrl(project.image)],
      }),
    ),
  ]
}
