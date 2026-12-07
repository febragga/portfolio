import {
  DEFAULT_LOCALE,
  getDictionary,
  getLocaleMeta,
  LOCALES,
  localizePath,
  resolveLocale,
} from '@/lib/i18n'

export const site = {
  name: 'Fernando Braga — Arquitetura e Urbanismo',
  shortName: 'Fernando Braga',
  url: 'https://www.fernandobragaportfolio.com.br',
  locale: 'pt_BR',
  language: 'pt-BR',
  description: 'Portfólio de arquitetura, urbanismo, representação e visualização de Fernando Braga.',
  email: 'contato@fernandobragaportfolio.com.br',
  instagram: 'https://www.instagram.com/inf_bragga',
  linkedin: 'https://www.linkedin.com/in/fe-braga-arq',
}

export const absoluteUrl = (path = '/') => new URL(path, site.url).toString()

export const titled = (title) => `${title} — Fernando Braga`

export function buildLanguageAlternates(cleanPath = '/') {
  const languages = {}
  for (const locale of LOCALES) {
    const meta = getLocaleMeta(locale)
    languages[meta.hreflang] = localizePath(locale, cleanPath)
  }
  languages['x-default'] = localizePath(DEFAULT_LOCALE, cleanPath)
  return languages
}

export function buildAlternates(locale = DEFAULT_LOCALE, cleanPath = '/') {
  const safeLocale = resolveLocale(locale)
  return {
    canonical: localizePath(safeLocale, cleanPath),
    languages: buildLanguageAlternates(cleanPath),
  }
}

export function getAlternateOgLocales(locale = DEFAULT_LOCALE) {
  const safeLocale = resolveLocale(locale)
  return LOCALES
    .filter((entry) => entry !== safeLocale)
    .map((entry) => getLocaleMeta(entry).ogLocale)
}

export function pageMetadata({
  title,
  description,
  path = '/',
  locale = DEFAULT_LOCALE,
  type = 'website',
  ogImagePath,
  twitterImagePath,
}) {
  const safeLocale = resolveLocale(locale)
  const meta = getLocaleMeta(safeLocale)
  const dict = getDictionary(safeLocale)
  const localizedUrl = localizePath(safeLocale, path)
  const ogImg = ogImagePath || localizePath(safeLocale, '/opengraph-image')
  const twImg = twitterImagePath || localizePath(safeLocale, '/twitter-image')

  return {
    title,
    description,
    alternates: buildAlternates(safeLocale, path),
    openGraph: {
      title: titled(title),
      description,
      url: localizedUrl,
      siteName: dict.site.shortName,
      locale: meta.ogLocale,
      alternateLocale: getAlternateOgLocales(safeLocale),
      type,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: dict.site.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: titled(title),
      description,
      images: [twImg],
    },
  }
}

export const serializeJsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c')
