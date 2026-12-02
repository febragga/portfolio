import Link from 'next/link'
import { Geist, Geist_Mono } from 'next/font/google'
import '@/styles/globals.css'
import '@/styles/ui-system.css'
import SiteHeader from '@/components/site-header'
import UiProviders from '@/components/ui-providers'
import { serializeJsonLd, site } from '@/lib/site'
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

export const metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.shortName,
  title: {
    default: site.name,
    template: '%s — Fernando Braga',
  },
  description: site.description,
  keywords: ['arquitetura', 'urbanismo', 'representação arquitetônica', 'visualização 3D', 'geometria computacional', 'fabricação digital', 'Fernando Braga'],
  authors: [{ name: 'Fernando Braga', url: site.url }],
  creator: 'Fernando Braga',
  publisher: 'Fernando Braga',
  category: 'architecture',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: site.name,
    description: site.description,
    url: '/',
    siteName: site.shortName,
    locale: site.locale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.name,
    description: site.description,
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

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: site.language,
    },
    {
      '@type': 'Person',
      '@id': `${site.url}/#person`,
      name: 'Fernando Braga',
      url: site.url,
      email: `mailto:${site.email}`,
      jobTitle: 'Estudante de Arquitetura e Urbanismo',
      sameAs: [site.instagram, site.linkedin],
      knowsAbout: ['Arquitetura', 'Urbanismo', 'Computação gráfica', 'Modelagem 3D', 'Representação arquitetônica'],
    },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={THEME_COLORS.light} suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
        />
        <UiProviders>
          <SiteHeader />
          {children}
          <footer className="site-footer">
            <div className="site-grid grid-12 site-footer__grid">
              <div className="site-footer__brand">
                <span className="author-signature site-footer__signature" role="img" aria-label="Fernando Braga" />
                <span className="technical-label">Arquitetura · Urbanismo · Visualização</span>
              </div>

              <div className="site-footer__meta technical-label">
                <span>Uberlândia — MG</span>
                <span>São Paulo — SP</span>
                <span>© {new Date().getFullYear()}</span>
              </div>

              <div className="site-footer__links">
                <Link className="site-footer__link" href="/projetos">Projetos</Link>
                <Link className="site-footer__link" href="/sobre">Sobre</Link>
                <Link className="site-footer__link" href="/contato">Contato</Link>
                <Link className="site-footer__link" href="/built-ins">Built-ins</Link>
                <a className="site-footer__link" href="mailto:contato@fernandobragaportfolio.com.br">E-mail</a>
                <a className="site-footer__link" href="https://www.instagram.com/inf_bragga" target="_blank" rel="noreferrer">Instagram</a>
              </div>
            </div>
          </footer>
        </UiProviders>
      </body>
    </html>
  )
}
