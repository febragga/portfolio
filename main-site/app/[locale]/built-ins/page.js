import Link from 'next/link'
import BuiltInMark from '@/components/built-in-mark'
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

      {localizedBuiltIns.length > 1 && (
        <nav className="builtins-index site-grid" aria-label={b.indexNavAria}>
          <ul className="builtins-index__list" role="list">
            {localizedBuiltIns.map((tool) => (
              <li key={tool.slug} className="builtins-index__item">
                <a
                  href={`#builtin-${tool.slug}`}
                  className="builtins-index__link"
                  aria-label={`${b.jumpToToolPrefix} ${tool.name} — ${tool.fullName || tool.category}`}
                >
                  <span className="builtins-index__head">
                    <span className="builtins-index__brand">
                      <span className="builtin-brand-mark builtin-brand-mark--sm">
                        <BuiltInMark logo={tool.logo} size={18} decorative />
                      </span>
                      <span className="technical-label technical-label--blue">{tool.index}</span>
                      <strong className="builtins-index__name">{tool.name}</strong>
                    </span>
                    <span className="technical-label builtins-index__status">{tool.status}</span>
                  </span>
                  <span className="builtins-index__meta">
                    <span className="builtins-index__fullname">{tool.fullName || tool.category}</span>
                    <span className="builtins-index__arrow" aria-hidden="true">↓</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {localizedBuiltIns.map((tool, index) => (
        <BuiltInShowcase key={tool.slug} tool={tool} isFirst={index === 0} />
      ))}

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
