'use client'

import Link from 'next/link'
import { useLocale } from '@/components/locale-provider'
import { localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'

/**
 * Editorial Colophon — Quiet closing page at the end of the publication.
 */
export default function PortfolioColophon({
  document,
  onReturnToCover,
  onPrint,
  isSpreadContext = false,
}) {
  const { locale, dictionary } = useLocale()
  const c = dictionary.portfolio.colophon
  const { metadata } = document

  return (
    <section
      id="colophon"
      className={`pf-colophon ${isSpreadContext ? 'pf-colophon--spread' : ''}`}
      data-pf-section="colophon"
      data-pf-label={c.eyebrow}
      aria-labelledby="portfolio-colophon-title"
    >
      <div className="pf-editorial-grid pf-colophon__grid">
        <div className="pf-colophon__lead-col">
          <span className="technical-label technical-label--blue section-index">
            {c.eyebrow}
          </span>
          <h2 id="portfolio-colophon-title" className="pf-colophon__title">
            {c.title}
          </h2>
          <p className="pf-colophon__statement">{c.statement}</p>

          <span
            className="author-signature pf-colophon__signature"
            role="img"
            aria-label={metadata.author}
          />
        </div>

        <div className="pf-colophon__meta-col">
          <dl className="pf-colophon__specs">
            <div>
              <dt className="technical-label">{c.authorLabel}</dt>
              <dd>{c.authorValue}</dd>
            </div>
            <div>
              <dt className="technical-label">{c.affiliationLabel}</dt>
              <dd>{c.affiliationValue}</dd>
            </div>
            <div>
              <dt className="technical-label">{c.locationsLabel}</dt>
              <dd>{c.locationsValue}</dd>
            </div>
            <div>
              <dt className="technical-label">{c.editionLabel}</dt>
              <dd>{metadata.editionLabel} · {metadata.chronologicalRange}</dd>
            </div>
            <div>
              <dt className="technical-label">{c.typographyLabel}</dt>
              <dd>{c.typographyValue}</dd>
            </div>
            <div>
              <dt className="technical-label">{c.websiteLabel}</dt>
              <dd>
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="pf-colophon__inline-link">
                  fernandobragaportfolio.com.br
                </a>
              </dd>
            </div>
            <div>
              <dt className="technical-label">{c.contactLabel}</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="pf-colophon__inline-link">
                  {site.email}
                </a>
              </dd>
            </div>
          </dl>

          <div className="pf-colophon__actions">
            <button type="button" className="pf-action-btn" onClick={onReturnToCover}>
              <span aria-hidden="true">↑</span>
              <span>{c.backToTop}</span>
            </button>
            <button type="button" className="pf-action-btn" onClick={onPrint}>
              <span>{c.printEdition}</span>
            </button>
            <Link href={localizePath(locale, '/projetos')} className="text-link">
              {c.exploreArchive}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
