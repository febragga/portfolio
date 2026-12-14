'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getDictionary, localizePath } from '@/lib/i18n'
import { site } from '@/lib/site'
import { EDITORIAL_LAYOUTS } from '@/lib/portfolio'

/**
 * Pure Physical-MM Publication Page Renderer.
 * Used identically for:
 *   • Dedicated Print Route (`/portfolio/print`) — 1:1 physical mm pages, eager loading
 *   • Live Publication Preview inside Export Portfolio Studio (scaled cleanly via CSS)
 *
 * Never relies on scroll position, lazy loading, or `content-visibility: auto`.
 */
export function PublicationPageView({
  page,
  publication,
  qrDataUrl = null,
  isPreview = false,
}) {
  const { config, format, theme, metadata } = publication
  const dict = getDictionary(config.locale)
  const p = dict.portfolio
  const portfolioUrl = `${site.url}${localizePath(config.locale, '/portfolio')}`

  const pageStyle = {
    '--pub-w': `${format.pageWidthMm}mm`,
    '--pub-h': `${format.pageHeightMm}mm`,
    '--pub-m-top': `${format.marginTopMm}mm`,
    '--pub-m-bot': `${format.marginBottomMm}mm`,
    '--pub-m-inner': `${format.marginInnerMm}mm`,
    '--pub-m-outer': `${format.marginOuterMm}mm`,
    '--pub-bg': theme.bg,
    '--pub-surface': theme.surface,
    '--pub-mat': theme.mat,
    '--pub-ink': theme.ink,
    '--pub-ink-dim': theme.inkDim,
    '--pub-ink-faint': theme.inkFaint,
    '--pub-border': theme.border,
    '--pub-line-strong': theme.lineStrong,
    '--pub-accent': theme.accent,
  }

  const renderAssetBox = (asset, captionLabel = null) => {
    if (!asset) return null
    const isMat = asset.isTechnical || asset.isResearch || asset.surface === 'mat' || asset.surface === 'paper'
    return (
      <figure key={asset.id || asset.rawSrc} className={`pub-plate ${isMat ? 'pub-plate--mat' : ''}`}>
        <div className="pub-plate__frame">
          <img
            src={asset.encodedSrc || asset.src}
            alt={asset.alt || asset.title || metadata.title}
            loading="eager"
            decoding="sync"
            className={`pub-plate__img ${isMat ? 'pub-plate__img--contain' : 'pub-plate__img--fit'}`}
          />
        </div>
        {config.includeCaptions && (captionLabel || asset.caption || asset.title) && (
          <figcaption className="pub-plate__caption">
            <span>{captionLabel || p.mediaKinds[asset.mediaKind] || asset.mediaKind}</span>
            <span>{asset.caption || asset.title}</span>
          </figcaption>
        )}
      </figure>
    )
  }

  const block = page.blocks?.[0]

  return (
    <article
      className={`pub-page pub-page--${page.kind} pub-page--${format.orientation} ${isPreview ? 'pub-page--preview' : ''}`}
      style={pageStyle}
      data-pub-page={page.pageNumber}
      data-pub-layout={page.layoutId}
    >
      {page.kind !== 'cover' && (
        <header className="pub-page__running-head">
          <span>{metadata.author} · {metadata.title}</span>
          <span>
            {page.projectTitle
              ? `${page.chapterLabel || ''} / ${page.projectTitle}`
              : (page.chapterLabel || metadata.chronologicalRange)}
          </span>
        </header>
      )}

      <div className="pub-page__body">
        {page.kind === 'cover' && (
          <div className="pub-cover">
            <div className="pub-cover__top">
              <span className="pub-mono pub-accent">{p.coverEyebrow}</span>
              <span className="pub-mono pub-faint">
                {metadata.editionLabel} · {metadata.chronologicalRange}
              </span>
            </div>
            <div className="pub-cover__content">
              <div className="pub-cover__text">
                <h1>{metadata.title}</h1>
                <p className="pub-cover__author">{metadata.author}</p>
                <p className="pub-mono pub-faint">{metadata.discipline}</p>
                <p className="pub-cover__sub">{p.coverSubtitle}</p>
                <div className="pub-cover__stats pub-mono pub-faint">
                  <span>{String(metadata.totalChapters).padStart(2, '0')} {p.tocChaptersLabel}</span>
                  <span>·</span>
                  <span>{String(metadata.totalProjects).padStart(2, '0')} {p.tocProjectsLabel}</span>
                  <span>·</span>
                  <span>{String(metadata.totalPages).padStart(2, '0')} pp.</span>
                </div>
                {(config.includeWebsiteLink || (config.includeQrCode && qrDataUrl)) && (
                  <div className="pub-cover__footer-meta">
                    {config.includeWebsiteLink ? (
                      <a href={portfolioUrl} className="pub-mono pub-accent pub-cover__url">
                        {portfolioUrl}
                      </a>
                    ) : (
                      <span />
                    )}
                    {config.includeQrCode && qrDataUrl && (
                      <div className="pub-qr">
                        <img src={qrDataUrl} alt="Portfolio QR Code" width={68} height={68} />
                      </div>
                    )}
                  </div>
                )}
              </div>
              {block?.media?.[0] && (
                <div className="pub-cover__plate">
                  {renderAssetBox(block.media[0], p.coverFeaturedPlateLabel)}
                </div>
              )}
            </div>
          </div>
        )}

        {page.kind === 'toc' && (
          <div className="pub-toc">
            <span className="pub-mono pub-accent">{p.tocEyebrow}</span>
            <h2>{p.tocTitle}</h2>
            <ol className="pub-toc__list" role="list">
              {(page.tocEntries || []).map((entry) => (
                <li key={`${entry.kind}-${entry.id}`} className={`pub-toc__row pub-toc__row--${entry.kind}`}>
                  {entry.kind === 'chapter' ? (
                    <>
                      <span className="pub-mono pub-accent">{entry.indexLabel}</span>
                      <strong>{entry.title}</strong>
                      <span className="pub-mono pub-accent">{String(entry.pageNumber || '').padStart(3, '0')}</span>
                    </>
                  ) : (
                    <>
                      <span className="pub-mono pub-faint">{entry.archiveCode}</span>
                      <span>{entry.title}</span>
                      <span className="pub-mono pub-faint pub-toc__cat">{entry.category}</span>
                      <span className="pub-mono">{String(entry.pageNumber || '').padStart(3, '0')}</span>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        {page.kind === 'chapter' && page.chapter && (
          <div className="pub-chapter">
            <span className="pub-mono pub-accent">
              {p.chapterPrefix} {page.chapter.indexLabel}
            </span>
            <h2 className="pub-chapter__year">
              {page.chapter.isUndated ? page.chapter.label : page.chapter.year}
            </h2>
            <ol className="pub-chapter__list" role="list">
              {page.chapter.projects.map((proj, idx) => (
                <li key={proj.anchorId}>
                  <span className="pub-mono pub-accent">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{proj.title}</span>
                  <span className="pub-mono pub-faint">{proj.category || proj.projectType}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {page.kind === 'colophon' && (
          <div className="pub-colophon">
            <span className="pub-mono pub-accent">{p.colophon.eyebrow}</span>
            <h2>{p.colophon.title}</h2>
            <p className="pub-colophon__statement">{p.colophon.statement}</p>
            <dl className="pub-colophon__specs">
              <div><dt className="pub-mono pub-faint">{p.colophon.authorLabel}</dt><dd>{p.colophon.authorValue}</dd></div>
              <div><dt className="pub-mono pub-faint">{p.colophon.affiliationLabel}</dt><dd>{p.colophon.affiliationValue}</dd></div>
              <div><dt className="pub-mono pub-faint">{p.colophon.locationsLabel}</dt><dd>{p.colophon.locationsValue}</dd></div>
              <div><dt className="pub-mono pub-faint">{p.colophon.editionLabel}</dt><dd>{metadata.editionLabel} · {metadata.chronologicalRange}</dd></div>
              <div><dt className="pub-mono pub-faint">{p.colophon.typographyLabel}</dt><dd>{p.colophon.typographyValue}</dd></div>
              {config.includeWebsiteLink && (
                <div><dt className="pub-mono pub-faint">{p.colophon.websiteLabel}</dt><dd>{portfolioUrl}</dd></div>
              )}
              {config.includeContact && (
                <div><dt className="pub-mono pub-faint">{p.colophon.contactLabel}</dt><dd>{site.email}</dd></div>
              )}
            </dl>
            {config.includeQrCode && qrDataUrl && (
              <div className="pub-colophon__footer">
                <span className="pub-mono pub-faint">
                  {config.includeWebsiteLink ? portfolioUrl : metadata.editionLabel}
                </span>
                <div className="pub-qr">
                  <img src={qrDataUrl} alt="Portfolio QR Code" width={76} height={76} />
                </div>
              </div>
            )}
          </div>
        )}

        {page.kind === 'project-block' && block && (
          <div className={`pub-block pub-block--${block.layout}`}>
            {block.layout === EDITORIAL_LAYOUTS.HERO_SPREAD && (
              <div className="pub-hero">
                <div className="pub-hero__head">
                  <div>
                    <span className="pub-mono pub-accent">
                      {page.project.archiveCode} · {page.project.projectType} · {page.project.yearLabel}
                    </span>
                    <h3>{block.title || page.project.title}</h3>
                  </div>
                  <div className="pub-mono pub-faint pub-hero__meta">
                    {[page.project.category, page.project.location].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {block.media?.[0] ? (
                  renderAssetBox(block.media[0], `${p.platePrefix} 01`)
                ) : (
                  <p className="pub-hero__typographic-lead">{block.lead || page.project.description}</p>
                )}
              </div>
            )}

            {block.layout === EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION && (
              <div className="pub-intro">
                <div className="pub-intro__specs">
                  <span className="pub-mono pub-accent">{block.eyebrow || p.sections.introduction}</span>
                  {config.includeSpecs && block.specs?.length > 0 && (
                    <dl className="pub-specs">
                      {block.specs.map((spec) => (
                        <div key={spec.key}>
                          <dt className="pub-mono pub-faint">{spec.label}</dt>
                          <dd>{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
                <div className="pub-intro__prose">
                  {block.lead && <p className="pub-intro__lead">{block.lead}</p>}
                  {(block.paragraphs || []).map((para, idx) => (
                    <p key={idx} className="pub-intro__body">{para}</p>
                  ))}
                  {block.media?.[0] && (
                    <div className="pub-intro__companion">
                      {renderAssetBox(block.media[0], `${p.figurePrefix} ${String(block.order).padStart(2, '0')}`)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {block.layout !== EDITORIAL_LAYOUTS.HERO_SPREAD && block.layout !== EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION && (
              <div className="pub-plates-section">
                {block.eyebrow && (
                  <span className="pub-mono pub-accent">{block.eyebrow}</span>
                )}
                {block.paragraphs?.length > 0 && (
                  <div className="pub-plates-section__copy">
                    {block.paragraphs.map((para, idx) => <p key={idx}>{para}</p>)}
                  </div>
                )}
                {(block.media || []).filter((m) => m.type === 'image').length > 0 && (
                  <div className={`pub-plates-grid pub-plates-grid--n${Math.min((block.media || []).filter((m) => m.type === 'image').length, 4)}`}>
                    {(block.media || [])
                      .filter((m) => m.type === 'image')
                      .slice(0, 4)
                      .map((asset, idx) => renderAssetBox(
                        asset,
                        `${p.figurePrefix} ${String(block.order).padStart(2, '0')}.${idx + 1}`,
                      ))}
                  </div>
                )}
                {block.documents?.length > 0 && (
                  <div className="pub-docs-list">
                    {block.documents.map((doc, idx) => (
                      <div key={doc.id || doc.rawSrc} className="pub-doc-row">
                        <span className="pub-mono pub-accent">DOC {String(idx + 1).padStart(2, '0')} · PDF</span>
                        <strong>{doc.title}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {page.kind !== 'cover' && config.includePageNumbers && (
        <footer className="pub-page__running-foot pub-mono">
          <span className="pub-accent">{page.archiveCode || metadata.editionLabel}</span>
          <span>
            {String(page.pageNumber).padStart(3, '0')} / {String(metadata.totalPages).padStart(3, '0')}
          </span>
        </footer>
      )}
    </article>
  )
}

/**
 * Generates an inline QR code data URL for the edition's target portfolio URL.
 */
export function usePublicationQr(enabled, locale) {
  const [qrDataUrl, setQrDataUrl] = useState(null)

  useEffect(() => {
    if (!enabled) return undefined
    let cancelled = false
    const url = `${site.url}${localizePath(locale, '/portfolio')}`
    QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      color: { dark: '#141618', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl)
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null)
      })
    return () => {
      cancelled = true
    }
  }, [enabled, locale])

  return enabled ? qrDataUrl : null
}
