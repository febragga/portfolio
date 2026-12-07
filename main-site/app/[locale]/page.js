import Link from 'next/link'
import Image from 'next/image'
import {
  formatTaxonomyLabel,
  getLocalizedProjects,
  isMeaningfulValue,
} from '@/lib/projects'
import CopyAction from '@/components/copy-action'
import ProjectPreview from '@/components/project-preview'
import EditorialSection from '@/components/editorial-section'
import BuiltInMark from '@/components/built-in-mark'
import { getLocalizedBuiltIns } from '@/lib/built-ins'
import { getDictionary, localizePath, resolveLocale } from '@/lib/i18n'
import { pageMetadata, site } from '@/lib/site'
import '@/styles/home.css'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return pageMetadata({
    title: dict.home.metaTitle,
    description: dict.home.metaDescription,
    path: '/',
    locale,
  })
}

const selectedSlugs = [
  'estudio-a',
  'casa-do-lago',
  'biblioteca-aml',
  'objetos-3d',
  'escola-lele',
  'projeto-da-paisagem',
]

export default async function HomePage({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const h = dict.home

  const localizedProjects = getLocalizedProjects(locale)
  const localizedBuiltIns = getLocalizedBuiltIns(locale)

  const selectedProjects = selectedSlugs
    .map((slug) => localizedProjects.find((project) => project.slug === slug))
    .filter(Boolean)
  const featured = selectedProjects[0]
  const featuredBuiltIn = localizedBuiltIns[0]
  const builtInPlate = featuredBuiltIn?.gallery.find(({ id }) => id === 'vista-explodida')

  return (
    <main id="conteudo" className="home">
      <section className="home-hero">
        <div className="site-grid grid-12 home-hero__layout">
          <div className="home-intro">
            <span className="author-signature home-intro__signature" role="img" aria-label="Fernando Braga" />
            <h1>
              <span>{h.heroLines[0]}</span>{' '}
              <span>{h.heroLines[1]}</span>{' '}
              <span>{h.heroLines[2]}</span>
            </h1>
            <p>{h.heroSubtitle}</p>
            <Link className="text-link" href={localizePath(locale, '/projetos')}>
              {h.heroCta}
            </Link>
          </div>

          <Link href={localizePath(locale, `/projetos/${featured.slug}`)} className="featured-project">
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
                <span className="technical-label technical-label--blue">
                  {h.featuredProjectPrefix} · {String(featured.id).padStart(2, '0')}
                </span>
                <h2>{featured.title}</h2>
              </div>
              <div className="featured-project__meta technical-label">
                <span>{formatTaxonomyLabel('category', featured.category, locale)} · {featured.year}</span>
                {isMeaningfulValue(featured.location) && (
                  <span>{formatTaxonomyLabel('location', featured.location, locale)}</span>
                )}
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="home-selected site-grid" aria-labelledby="selected-title">
        <header className="home-section-header grid-12">
          <div className="home-section-header__label">
            <span className="technical-label section-index">{h.selectedEyebrow}</span>
          </div>
          <div className="home-section-header__title">
            <h2 id="selected-title">{h.selectedTitle}</h2>
            <p>{h.selectedSubtitle}</p>
          </div>
        </header>

        <div className="selected-grid">
          {selectedProjects.slice(1).map((project, index) => (
            <ProjectPreview
              key={project.slug}
              project={project}
              locale={locale}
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
          <div className="archive-entry__number" aria-label={`${localizedProjects.length} ${h.archiveCountAriaSuffix}`}>
            {String(localizedProjects.length).padStart(2, '0')}
          </div>
          <div className="archive-entry__copy">
            <span className="technical-label technical-label--blue">{h.archiveEyebrow}</span>
            <h2>{h.archiveTitle}</h2>
            <Link href={localizePath(locale, '/projetos')} className="text-link">
              {h.archiveCta}
            </Link>
          </div>
        </div>
      </section>

      <EditorialSection className="home-about site-grid grid-12" aria-labelledby="home-about-title">
        <div className="home-about__label">
          <span className="technical-label section-index">{h.aboutEyebrow}</span>
        </div>
        <div className="home-about__copy">
          <h2 id="home-about-title">{h.aboutTitle}</h2>
          <p>{h.aboutText}</p>
          <Link href={localizePath(locale, '/sobre')} className="text-link">
            {h.aboutCta}
          </Link>
        </div>
      </EditorialSection>

      {featuredBuiltIn && (
        <EditorialSection className="home-builtins site-grid grid-12" aria-labelledby="home-builtins-title">
          <div className="home-builtins__copy">
            <span className="technical-label section-index">{h.builtInsEyebrow}</span>
            <div className="home-builtins__eyebrow technical-label">
              <BuiltInMark logo={featuredBuiltIn.logo} size={15} decorative />
              <span>
                {featuredBuiltIn.index} · {featuredBuiltIn.name}
                {featuredBuiltIn.fullName ? ` · ${featuredBuiltIn.fullName}` : ` · ${featuredBuiltIn.category}`}
              </span>
            </div>
            <h2 id="home-builtins-title">{h.builtInsTitle}</h2>
            <p>
              {featuredBuiltIn.tagline}{' '}
              {featuredBuiltIn.motto ? `${featuredBuiltIn.motto} ` : ''}
              {h.builtInsAdditionalText}
            </p>
            <div className="home-builtins__actions">
              <Link href={localizePath(locale, '/built-ins')} className="text-link">
                {h.builtInsExploreCta}
              </Link>
              {localizedBuiltIns.map((tool) => (
                <Link
                  key={tool.slug}
                  href={localizePath(locale, `/built-ins/${tool.slug}`)}
                  className="text-link"
                >
                  {h.builtInsViewToolPrefix} {tool.name}
                </Link>
              ))}
            </div>
          </div>
          {builtInPlate && (
            <figure className="home-builtins__plate">
              <Link
                href={localizePath(locale, `/built-ins/${featuredBuiltIn.slug}`)}
                aria-label={`${h.builtInsPlateAriaPrefix} ${featuredBuiltIn.name}`}
              >
                <Image
                  src={builtInPlate.src}
                  alt={`${h.builtInsPlateAltPrefix} ${featuredBuiltIn.name}`}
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
        <span className="technical-label section-index home-contact__label">{h.contactEyebrow}</span>
        <div className="home-contact__copy">
          <h2 id="home-contact-title">{h.contactTitle}</h2>
          <div className="copy-inline-group">
            <a href={`mailto:${site.email}`} className="home-contact__email">
              {site.email}
            </a>
            <CopyAction
              value={site.email}
              label={h.copyEmailLabel}
              toastTitle={h.copyEmailToast}
            />
          </div>
        </div>
      </EditorialSection>
    </main>
  )
}
