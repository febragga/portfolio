import Link from 'next/link'
import BuiltInShowcase from '@/components/built-in-showcase'
import { builtIns } from '@/lib/built-ins'
import { absoluteUrl, pageMetadata, serializeJsonLd, site } from '@/lib/site'
import '@/styles/projeto-detalhes.css'
import '@/styles/gallery.css'
import '@/styles/built-ins.css'

export const metadata = pageMetadata({
  title: 'Built-ins',
  description:
    'Ferramentas computacionais autorais desenvolvidas como extensões da prática arquitetônica, explorando geometria computacional, visualização e fabricação digital.',
  path: '/built-ins',
})

export default function BuiltInsPage() {
  const primaryTool = builtIns[0]
  const pageUrl = absoluteUrl('/built-ins')

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    url: pageUrl,
    name: 'Built-ins — Fernando Braga',
    description:
      'Ferramentas computacionais desenvolvidas como extensões da prática arquitetônica, explorando novas possibilidades de projetar, visualizar e fabricar.',
    inLanguage: site.language,
    mainEntity: builtIns.map((tool) => ({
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
          04 · Built-ins
        </span>

        <div className="builtins-hero__title">
          <h1>Built-ins.</h1>
          <p>
            Ferramentas computacionais desenvolvidas como extensões da prática arquitetônica, explorando novas possibilidades de projetar, visualizar e fabricar.
          </p>
        </div>

        <div className="builtins-hero__count">
          <span>{String(builtIns.length).padStart(2, '0')}</span>
          <div className="builtins-hero__count-meta technical-label">
            <span>Ferramenta publicada</span>
            <span>Arquivo expansível</span>
          </div>
        </div>
      </header>

      {primaryTool && <BuiltInShowcase tool={primaryTool} />}

      <section className="builtins-colophon site-grid grid-12" aria-labelledby="builtins-archive-note">
        <div className="builtins-colophon__label">
          <span className="technical-label section-index">04 · Arquivo</span>
        </div>
        <div className="builtins-colophon__copy">
          <p id="builtins-archive-note">
            Este índice reúne extensões computacionais desenvolvidas em diálogo com a pesquisa acadêmica e o ateliê. Novas ferramentas serão incorporadas ao arquivo conforme amadurecem em uso real.
          </p>
          <Link href="/projetos" className="text-link">
            Ver projetos arquitetônicos
          </Link>
        </div>
      </section>
    </main>
  )
}
