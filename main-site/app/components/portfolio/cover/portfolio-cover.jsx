'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Monograph Cover — Editorial opening of the digital publication.
 * Chronological range, edition number, and statistics are computed dynamically
 * from the active Projects database.
 */
export default function PortfolioCover({
  document,
  onStartReading,
  onOpenIndex,
  onSwitchToSpread,
  canUseSpread,
  onInspectMedia,
  isSpreadContext = false,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const { metadata, cover } = document
  const coverBlock = cover?.[0]
  const coverAsset = coverBlock?.media?.[0] || null
  const coverMeta = coverBlock?.meta || {}

  return (
    <section
      id="cover"
      className={`pf-cover ${isSpreadContext ? 'pf-cover--spread' : ''}`}
      data-pf-section="cover"
      data-pf-label={p.toolbar.coverLabel}
      aria-labelledby="portfolio-cover-title"
    >
      <div className="pf-editorial-grid pf-cover__grid">
        <header className="pf-cover__masthead">
          <span className="technical-label technical-label--blue section-index">
            {p.coverEyebrow}
          </span>
          <div className="pf-cover__edition technical-label">
            <span>{metadata.editionLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{metadata.chronologicalRange}</span>
          </div>
        </header>

        <div className="pf-cover__title-col">
          <div className="pf-cover__author-row">
            <span className="author-signature pf-cover__signature" role="img" aria-label={metadata.author} />
            <div className="pf-cover__author-meta">
              <span className="pf-cover__author-name">{metadata.author}</span>
              <span className="technical-label">{metadata.discipline}</span>
            </div>
          </div>

          <h1 id="portfolio-cover-title" className="pf-cover__display">
            {metadata.title}
          </h1>

          <p className="pf-cover__statement">{p.coverSubtitle}</p>

          <dl className="pf-cover__stats">
            <div>
              <dt className="technical-label">{p.tocChaptersLabel}</dt>
              <dd>{String(metadata.totalChapters).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt className="technical-label">{p.tocProjectsLabel}</dt>
              <dd>{String(metadata.totalProjects).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt className="technical-label">{p.tocPlatesLabel}</dt>
              <dd>{String(metadata.totalPlates).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt className="technical-label">{p.tocDrawingsLabel}</dt>
              <dd>{String(metadata.totalTechnicalDrawings).padStart(2, '0')}</dd>
            </div>
          </dl>

          <div className="pf-cover__actions">
            <button type="button" className="pf-action-btn pf-action-btn--primary" onClick={onStartReading}>
              <span>{p.coverStartReading}</span>
              <span aria-hidden="true">{isSpreadContext ? '→' : '↓'}</span>
            </button>
            <button type="button" className="pf-action-btn" onClick={onOpenIndex}>
              <span>{p.coverOpenIndex}</span>
            </button>
            {canUseSpread && !isSpreadContext && (
              <button type="button" className="pf-action-btn" onClick={onSwitchToSpread}>
                <span>{p.coverOpenSpread}</span>
                <span aria-hidden="true">↦</span>
              </button>
            )}
          </div>
        </div>

        <div className="pf-cover__plate-col">
          {coverAsset ? (
            <div className="pf-cover__plate-wrap">
              <PortfolioMediaPlate
                asset={{
                  ...coverAsset,
                  caption: coverMeta.coverProjectTitle
                    ? `${coverMeta.coverProjectTitle} (${coverMeta.coverProjectYear})`
                    : coverAsset.title,
                }}
                priority
                sizes="(max-width: 820px) 94vw, (min-width: 1920px) 920px, 52vw"
                figureCode={p.coverFeaturedPlateLabel}
                aspectRatioOverride="4 / 3"
                fitOverride={coverAsset.isTechnical ? 'contain' : 'cover'}
                onInspect={onInspectMedia}
              />
            </div>
          ) : (
            <div className="pf-cover__geometric" aria-hidden="true">
              <span>{metadata.chronologicalRange}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
