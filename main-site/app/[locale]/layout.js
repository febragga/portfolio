import { notFound } from 'next/navigation'
import { Geist, Geist_Mono } from 'next/font/google'
import '@/styles/globals.css'
import '@/styles/ui-system.css'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import UiProviders from '@/components/ui-providers'
import { LocaleProvider } from '@/components/locale-provider'
import {
  getDictionary,
  getLocaleMeta,
  isValidLocale,
  LOCALES,
  localizePath,
  resolveLocale,
} from '@/lib/i18n'
import {
  absoluteUrl,
  buildAlternates,
  getAlternateOgLocales,
  serializeJsonLd,
  site,
} from '@/lib/site'
import { THEME_COLORS, themeInitScript } from '@/lib/theme'

const geistSans = Geist({
  subsets: ['latin'],
  weight: ['200', '300', '400', '500', '600'],
  variable: '--font-geist',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
})

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const meta = getLocaleMeta(locale)
  const dict = getDictionary(locale)

  return {
    metadataBase: new URL(site.url),
    applicationName: dict.site.shortName,
    title: {
      default: dict.site.name,
      template: dict.site.titleTemplate,
    },
    description: dict.site.description,
    keywords: dict.site.keywords,
    authors: [{ name: 'Fernando Braga', url: site.url }],
    creator: 'Fernando Braga',
    publisher: 'Fernando Braga',
    category: 'architecture',
    manifest: '/manifest.webmanifest',
    alternates: buildAlternates(locale, '/'),
    openGraph: {
      title: dict.site.name,
      description: dict.site.description,
      url: localizePath(locale, '/'),
      siteName: dict.site.shortName,
      locale: meta.ogLocale,
      alternateLocale: getAlternateOgLocales(locale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.site.name,
      description: dict.site.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
  }
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()

  const meta = getLocaleMeta(locale)
  const dict = getDictionary(locale)
  const homeUrl = absoluteUrl(localizePath(locale, '/'))

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: homeUrl,
        name: dict.site.name,
        description: dict.site.description,
        inLanguage: meta.htmlLang,
      },
      {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: 'Fernando Braga',
        url: site.url,
        email: `mailto:${site.email}`,
        jobTitle: dict.site.jobTitle,
        sameAs: [site.instagram, site.linkedin],
        knowsAbout: dict.site.knowsAbout,
      },
    ],
  }

  return (
    <html lang={meta.htmlLang} className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={THEME_COLORS.light} suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip-link" href="#conteudo">{dict.common.skipToContent}</a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <LocaleProvider locale={locale}>
          <UiProviders>
            <SiteHeader />
            {children}
            <SiteFooter locale={locale} />
          </UiProviders>
        </LocaleProvider>
      </body>
    </html>
  )
}
