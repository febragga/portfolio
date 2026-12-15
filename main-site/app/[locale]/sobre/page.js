import '@/styles/sobre.css'
import ToolLogo from '@/components/tool-logo'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  return pageMetadata({
    title: dict.about.metaTitle,
    description: dict.about.metaDescription,
    path: '/sobre',
    locale,
  })
}

export default async function Sobre({ params }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const dict = getDictionary(locale)
  const a = dict.about
  const common = dict.common

  return (
    <main id="conteudo" className="about-page">
      <section className="about-hero site-grid grid-12">
        <span className="about-hero__index technical-label technical-label--blue section-index">
          {a.heroEyebrow}
        </span>
        <div className="about-hero__title">
          <h1>{a.heroTitle}</h1>
        </div>
        <figure className="about-hero__portrait">
          <img src="/database/images/profile_photo1.jpeg" alt="Fernando Braga" />
          <figcaption className="technical-label">{a.portraitCaption}</figcaption>
        </figure>
        <div className="about-hero__intro">
          <p>{a.intro}</p>
        </div>
      </section>

      <section className="about-trajectory site-grid" aria-labelledby="trajectory-title">
        <header className="about-section-title grid-12">
          <span className="technical-label section-index">{a.trajectoryEyebrow}</span>
          <h2 id="trajectory-title">{a.trajectoryTitle}</h2>
        </header>

        <div className="trajectory-list">
          {a.trajectory.map((item) => {
            const hasVisual = Boolean(item.image)
            return (
              <article
                className={`trajectory-entry grid-12 ${hasVisual ? 'trajectory-entry--media' : 'trajectory-entry--textual'}`}
                key={item.year}
              >
                <div className="trajectory-entry__year">
                  <span>{item.year}</span>
                  {item.period && (
                    <span className="trajectory-entry__period technical-label">{item.period}</span>
                  )}
                </div>
                {hasVisual && (
                  <figure className="trajectory-entry__visual">
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ objectFit: item.fit, maxWidth: item.logoWidth }}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                )}
                <div className="trajectory-entry__copy">
                  <span className="technical-label technical-label--blue">{item.subtitle}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-capabilities" aria-labelledby="capabilities-title">
        <div className="site-grid">
          <header className="about-section-title grid-12">
            <span className="technical-label section-index">{a.capabilitiesEyebrow}</span>
            <h2 id="capabilities-title">{a.capabilitiesTitle}</h2>
          </header>

          <div className="capabilities-list">
            {a.capabilities.map((capability) => {
              const toolItems = capability.tools
                .split('·')
                .map((item) => item.trim())
                .filter(Boolean)
              return (
                <div className="capability-row" key={capability.index}>
                  <span className="technical-label technical-label--blue">{capability.index}</span>
                  <h3>{capability.title}</h3>
                  <ul className="capability-tools" aria-label={capability.title}>
                    {toolItems.map((tool) => (
                      <li className="capability-tool" key={tool}>
                        <span className="capability-tool__icon" aria-hidden="true">
                          <ToolLogo name={tool} />
                        </span>
                        <span className="capability-tool__name">{tool}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="about-certificates site-grid" aria-labelledby="certificates-title">
        <header className="about-section-title grid-12">
          <span className="technical-label section-index">{a.documentsEyebrow}</span>
          <h2 id="certificates-title">{a.documentsTitle}</h2>
        </header>

        <div className="certificate-list">
          {a.certificates.map((certificate) => {
            const showPortugueseTag = certificate.documentLang === 'pt' && locale !== 'pt'
            return (
              <a
                className="certificate-row"
                href={certificate.href}
                target="_blank"
                rel="noreferrer"
                key={certificate.index}
              >
                <span className="technical-label technical-label--blue">{certificate.index}</span>
                <span className="certificate-row__title-wrap">
                  <h3>{certificate.name}</h3>
                  {showPortugueseTag && (
                    <span className="doc-lang-tag" aria-label={common.pdfPortugueseLabel}>
                      PDF · {common.pdfPortugueseBadge}
                    </span>
                  )}
                </span>
                <div className="technical-label">
                  <span>{certificate.issuer}</span>
                  <span>{certificate.date}</span>
                </div>
                <span className="certificate-row__action">{a.openDocumentAction}</span>
              </a>
            )
          })}
        </div>
      </section>
    </main>
  )
}
