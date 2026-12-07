import Link from 'next/link'
import BuiltInShowcase from '@/components/built-in-showcase'
import { getLocalizedBuiltIns } from '@/lib/built-ins'
import { getDictionary, getLocaleMeta, localizePath, resolveLocale } from '@/lib/i18n'
import { absoluteUrl, pageMetadata, serializeJsonLd, site } from '@/lib/site'
import '@/styles/projeto-detalhes.css'
import '@/styles/gallery.css'
import '@/styles/built-ins.css'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return pageMetadata({
    title: dict.builtIns.metaTitle,
    description: dict.builtIns.metaDescription,
    path: '/built-ins',
    locale,
    ogImagePath: localizePath(locale, '/built-ins/opengraph-image'),
    twitterImagePath: localizePath(locale, '/built-ins/twitter-image'),
  })
}

export default async function BuiltInsPage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const b = dict.builtIns
  const meta = getLocaleMeta(locale)
  const localizedBuiltIns = getLocalizedBuiltIns(locale)
  const primaryTool = localizedBuiltIns[0]
  const pageUrl = absoluteUrl(localizePath(locale, '/built-ins'))

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    url: pageUrl,
    name: b.collectionName,
    description: b.collectionDescription,
    inLanguage: meta.htmlLang,
    mainEntity: localizedBuiltIns.map((tool) => ({
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: 'DesignApplication',
      operatingSystem: tool.platform,
      url: tool.url,
      description: tool.description,
      datePublished: String(tool.year),
      author: {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: 'Fernando Braga',
      },
    })),
  }

  return (
    <main id="conteudo" className="builtins-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      <header className="builtins-hero site-grid grid-12">
        <span className="builtins-hero__index technical-label technical-label--blue section-index">
          {b.heroEyebrow}
        </span>

        <div className="builtins-hero__title">
          <h1>{b.heroTitle}</h1>
          <p>{b.heroSubtitle}</p>
        </div>
      </header>

      {primaryTool && <BuiltInShowcase tool={primaryTool} />}

      <section className="builtins-colophon site-grid grid-12" aria-labelledby="builtins-archive-note">
        <div className="builtins-colophon__label">
          <span className="technical-label section-index">{b.colophonEyebrow}</span>
        </div>
        <div className="builtins-colophon__copy">
          <p id="builtins-archive-note">{b.colophonText}</p>
          <Link href={localizePath(locale, '/projetos')} className="text-link">
            {b.colophonCta}
          </Link>
        </div>
      </section>
    </main>
  )
}
