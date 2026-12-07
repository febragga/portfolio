import { notFound } from 'next/navigation'
import BuiltInDetailClient from './built-in-detail-client'
import { builtIns, getBuiltInBySlug } from '@/lib/built-ins'
import { getLocaleMeta, LOCALES, localizePath, resolveLocale } from '@/lib/i18n'
import {
  absoluteUrl,
  buildAlternates,
  getAlternateOgLocales,
  serializeJsonLd,
  site,
  titled,
} from '@/lib/site'
import '@/styles/projeto-detalhes.css'
import '@/styles/gallery.css'
import '@/styles/built-ins.css'

export async function generateMetadata({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const tool = getBuiltInBySlug(slug, locale)
  if (!tool) return {}

  const cleanPath = `/built-ins/${tool.slug}`
  const localizedUrl = localizePath(locale, cleanPath)
  const meta = getLocaleMeta(locale)
  const titleLabel = tool.fullName ? `${tool.name} — ${tool.fullName}` : tool.name

  return {
    title: `${titleLabel} · Built-ins`,
    description: tool.description,
    alternates: buildAlternates(locale, cleanPath),
    openGraph: {
      title: titled(`${titleLabel} · Built-ins`),
      description: tool.description,
      url: localizedUrl,
      siteName: site.shortName,
      locale: meta.ogLocale,
      alternateLocale: getAlternateOgLocales(locale),
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: titled(`${titleLabel} · Built-ins`),
      description: tool.description,
    },
  }
}

export default async function BuiltInDetailPage({ params }) {
  const { locale: rawLocale, slug } = await params
  const locale = resolveLocale(rawLocale)
  const tool = getBuiltInBySlug(slug, locale)

  if (!tool) notFound()

  const meta = getLocaleMeta(locale)
  const detailUrl = absoluteUrl(localizePath(locale, `/built-ins/${tool.slug}`))
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${detailUrl}#software`,
    url: tool.url,
    mainEntityOfPage: detailUrl,
    name: tool.name,
    description: tool.description,
    applicationCategory: 'DesignApplication',
    operatingSystem: tool.platform,
    datePublished: String(tool.year),
    screenshot: absoluteUrl(tool.heroImage.src),
    inLanguage: meta.htmlLang,
    author: {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Fernando Braga',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <BuiltInDetailClient tool={tool} />
    </>
  )
}

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    builtIns.map((tool) => ({ locale, slug: tool.slug })),
  )
}
