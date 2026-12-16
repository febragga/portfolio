import PortfolioExperience from '@/components/portfolio/reader/portfolio-experience'
import { buildPortfolioDocument } from '@/lib/portfolio'
import { getDictionary, getLocaleMeta, localizePath, resolveLocale } from '@/lib/i18n'
import { absoluteUrl, pageMetadata, serializeJsonLd, site } from '@/lib/site'
import '@/styles/gallery.css'
import '@/styles/portfolio.css'
import '@/styles/portfolio-publication.css'
import '@/styles/portfolio-magazine.css'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)

  return pageMetadata({
    title: dict.portfolio.metaTitle,
    description: dict.portfolio.metaDescription,
    path: '/portfolio',
    locale,
    ogImagePath: localizePath(locale, '/portfolio/opengraph-image'),
    twitterImagePath: localizePath(locale, '/portfolio/twitter-image'),
  })
}

export default async function PortfolioPage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const meta = getLocaleMeta(locale)
  const portfolioDocument = buildPortfolioDocument({ locale })
  const pageUrl = absoluteUrl(localizePath(locale, '/portfolio'))

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#portfolio`,
    url: pageUrl,
    name: dict.portfolio.collectionName,
    description: dict.portfolio.collectionDescription,
    inLanguage: meta.htmlLang,
    author: {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Fernando Braga',
    },
    hasPart: portfolioDocument.chapters.map((chapter) => ({
      '@type': 'CreativeWorkSeries',
      name: `${dict.portfolio.chapterPrefix} ${chapter.indexLabel} — ${chapter.title}`,
      url: `${pageUrl}#${chapter.anchorId}`,
      hasPart: chapter.projects.map((project) => ({
        '@type': 'CreativeWork',
        name: project.title,
        url: `${pageUrl}#${project.anchorId}`,
        ...(project.year ? { dateCreated: String(project.year) } : {}),
        ...(project.heroMedia?.src ? { image: absoluteUrl(project.heroMedia.src) } : {}),
      })),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <PortfolioExperience document={portfolioDocument} />
    </>
  )
}
