import Link from 'next/link'
import Image from 'next/image'
import { projects, formatLabel, isMeaningfulValue } from '@/lib/projects'
import CopyAction from '@/components/copy-action'
import ProjectPreview from '@/components/project-preview'
import EditorialSection from '@/components/editorial-section'
import BuiltInMark from '@/components/built-in-mark'
import { builtIns } from '@/lib/built-ins'
import { pageMetadata } from '@/lib/site'
import '@/styles/home.css'

export const metadata = pageMetadata({
  title: 'Projetos de arquitetura, urbanismo e visualização',
  description: 'Portfólio de Fernando Braga com projetos de arquitetura, desenho técnico, visualização, urbanismo e investigação espacial.',
  path: '/',
})

const selectedSlugs = [
  'estudio-a',
  'casa-do-lago',
  'biblioteca-aml',
  'objetos-3d',
  'escola-lele',
  'projeto-da-paisagem',
]

export default function HomePage() {
  const selectedProjects = selectedSlugs
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter(Boolean)
  const featured = selectedProjects[0]
  const featuredBuiltIn = builtIns[0]
  const builtInPlate = featuredBuiltIn?.gallery.find(({ id }) => id === 'vista-explodida')

  return (
    <main id="conteudo" className="home">
      <section className="home-hero">
        <div className="site-grid grid-12 home-hero__layout">
          <div className="home-intro">
            <span className="author-signature home-intro__signature" role="img" aria-label="Fernando Braga" />
            <h1><span>Arquitetura,</span>{' '}<span>computação e</span>{' '}<span>representação.</span></h1>
            <p>
              Uma seleção de projetos entre desenho técnico, visualização, urbanismo e investigação espacial.
            </p>
            <Link className="text-link" href="/projetos">Ver arquivo de projetos</Link>
          </div>

          <Link href={`/projetos/${featured.slug}`} className="featured-project">
            <div className="featured-project__image-wrap">
              <Image
                src={featured.image}
                alt={featured.title}
                className="featured-project__image"
                fill
                preload
                quality={82}
                sizes="(max-width: 820px) 92vw, (min-width: 1920px) 1030px, 55vw"
              />
            </div>
            <div className="featured-project__caption">
              <div>
                <span className="technical-label technical-label--blue">Projeto em destaque · {String(featured.id).padStart(2, '0')}</span>
                <h2>{featured.title}</h2>
              </div>
              <div className="featured-project__meta technical-label">
                <span>{formatLabel(featured.category)} · {featured.year}</span>
                {isMeaningfulValue(featured.location) && <span>{formatLabel(featured.location)}</span>}
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="home-selected site-grid" aria-labelledby="selected-title">
        <header className="home-section-header grid-12">
          <div className="home-section-header__label">
            <span className="technical-label section-index">Projetos</span>
          </div>
          <div className="home-section-header__title">
            <h2 id="selected-title">Trabalhos selecionados</h2>
            <p>Arquitetura, objetos, visualização e pesquisa reunidos como um arquivo em construção.</p>
          </div>
        </header>

        <div className="selected-grid">
          {selectedProjects.slice(1).map((project, index) => (
            <ProjectPreview
              key={project.slug}
              project={project}
              variant="selected"
              indexLabel={String(project.id).padStart(2, '0')}
              className={`selected-project selected-project--${index + 1}`}
              imageSizes={index === 4
                ? '(min-width: 2560px) 2048px, (min-width: 1920px) 1800px, 100vw'
                : `(max-width: 820px) 92vw, ${[56, 30, 32, 46][index]}vw`}
            />
          ))}
        </div>

        <div className="archive-entry grid-12">
          <div className="archive-entry__number" aria-label={`${projects.length} projetos`}>{String(projects.length).padStart(2, '0')}</div>
          <div className="archive-entry__copy">
            <span className="technical-label technical-label--blue">Arquivo completo</span>
            <h2>Todos os projetos, organizados por natureza, tipologia, ano e local.</h2>
            <Link href="/projetos" className="text-link">Explorar o arquivo</Link>
          </div>
        </div>
      </section>

      <EditorialSection className="home-about site-grid grid-12" aria-labelledby="home-about-title">
        <div className="home-about__label">
          <span className="technical-label section-index">02 · Autor</span>
        </div>
        <div className="home-about__copy">
          <h2 id="home-about-title">Entre a precisão do desenho e a atmosfera da imagem.</h2>
          <p>
            Fernando Braga estuda Arquitetura e Urbanismo na Universidade de São Paulo, articulando formação em computação gráfica, modelagem 3D e projeto arquitetônico.
          </p>
          <Link href="/sobre" className="text-link">Conhecer a trajetória</Link>
        </div>
      </EditorialSection>

      {featuredBuiltIn && (
        <EditorialSection className="home-builtins site-grid grid-12" aria-labelledby="home-builtins-title">
          <div className="home-builtins__copy">
            <span className="technical-label section-index">04 · Built-ins</span>
            <div className="home-builtins__eyebrow technical-label">
              <BuiltInMark logo={featuredBuiltIn.logo} size={15} decorative />
              <span>
                {featuredBuiltIn.index} · {featuredBuiltIn.name}
                {featuredBuiltIn.fullName ? ` · ${featuredBuiltIn.fullName}` : ` · ${featuredBuiltIn.category}`}
              </span>
            </div>
            <h2 id="home-builtins-title">Ferramentas computacionais como extensão do projeto.</h2>
            <p>
              {featuredBuiltIn.tagline}{' '}
              {featuredBuiltIn.motto ? `${featuredBuiltIn.motto} ` : ''}
              Além dos trabalhos de arquitetura e representação, desenvolvo aplicações autorais voltadas à visualização espacial, interoperabilidade BIM/CAD e fabricação digital.
            </p>
            <div className="home-builtins__actions">
              <Link href="/built-ins" className="text-link">Explorar built-ins</Link>
              <Link href={`/built-ins/${featuredBuiltIn.slug}`} className="text-link">Ver {featuredBuiltIn.name}</Link>
            </div>
          </div>
          {builtInPlate && (
            <figure className="home-builtins__plate">
              <Link href={`/built-ins/${featuredBuiltIn.slug}`} aria-label={`Conhecer ${featuredBuiltIn.name}`}>
                <Image
                  src={builtInPlate.src}
                  alt={`Vista explodida de um pavilhão no ${featuredBuiltIn.name}`}
                  fill
                  quality={82}
                  sizes="(max-width: 820px) 92vw, 45vw"
                />
              </Link>
              <figcaption className="technical-label">{featuredBuiltIn.name} · {builtInPlate.title}</figcaption>
            </figure>
          )}
        </EditorialSection>
      )}

      <EditorialSection className="home-contact site-grid grid-12" aria-labelledby="home-contact-title">
        <span className="technical-label section-index home-contact__label">03 · Contato</span>
        <div className="home-contact__copy">
          <h2 id="home-contact-title">Projetos, colaborações e conversas.</h2>
          <div className="copy-inline-group">
            <a href="mailto:contato@fernandobragaportfolio.com.br" className="home-contact__email">
              contato@fernandobragaportfolio.com.br
            </a>
            <CopyAction
              value="contato@fernandobragaportfolio.com.br"
              label="Copiar e-mail"
              toastTitle="E-mail copiado"
            />
          </div>
        </div>
      </EditorialSection>
    </main>
  )
}
