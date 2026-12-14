'use client'

import { useState } from 'react'
import Image from 'next/image'
import EditorialVideoPlayer from '@/components/editorial-video-player'
import { useLocale } from '@/components/locale-provider'

/**
 * Reusable architectural plate renderer for Reading Mode and Spread Mode.
 *
 * Guarantees:
 * - Technical drawings (plans, sections, elevations, axonometrics, diagrams)
 *   ALWAYS preserve their full geometry (`object-fit: contain`) on a neutral
 *   drafting mat without ever inverting colors or clipping annotations.
 * - Priority/LCP hints (`priority={true}`) are applied ONLY to the single
 *   initial cover image; all other plates use native lazy loading.
 * - Clicking an image plate opens the high-resolution zoom/pan Lightbox.
 */
export default function PortfolioMediaPlate({
  asset,
  priority = false,
  sizes = '(max-width: 820px) 94vw, 85vw',
  figureCode = null,
  fitOverride = null,
  aspectRatioOverride = null,
  className = '',
  showActionBadge = true,
  onInspect = null,
}) {
  const { locale, dictionary } = useLocale()
  const p = dictionary.portfolio
  const common = dictionary.common
  const [failed, setFailed] = useState(false)

  if (!asset) return null

  const mediaKindLabel = p.mediaKinds[asset.mediaKind] || asset.mediaKind
  const isDrawingSurface = asset.isTechnical || asset.isResearch || asset.surface === 'mat' || asset.surface === 'paper'
  const effectiveFit = isDrawingSurface ? 'contain' : (fitOverride || asset.fit || 'cover')
  const computedAspect = aspectRatioOverride
    || (asset.width && asset.height ? `${asset.width} / ${asset.height}` : '16 / 10')

  if (asset.type === 'video') {
    return (
      <figure className={`pf-plate pf-plate--video ${className}`}>
        <div className="pf-plate__video-frame">
          <EditorialVideoPlayer
            src={asset.src}
            poster={asset.poster || asset.thumbnail}
            title={asset.title}
            width={asset.width}
            height={asset.height}
            durationHint={asset.duration}
          />
        </div>
        {(asset.caption || asset.title) && (
          <figcaption className="pf-plate__caption">
            <span className="pf-plate__code technical-label">
              {figureCode ? `${figureCode} · ` : ''}{mediaKindLabel}
            </span>
            <span className="pf-plate__caption-text">{asset.caption || asset.title}</span>
          </figcaption>
        )}
      </figure>
    )
  }

  if (asset.type === 'pdf') {
    const isPtOnly = asset.documentLang === 'pt' && locale !== 'pt'
    return (
      <div className={`pf-doc-card ${className}`}>
        <div className="pf-doc-card__head">
          <span className="technical-label technical-label--blue">
            {p.mediaKinds.pdf}{isPtOnly ? ` · ${common.pdfPortugueseBadge}` : ''}
          </span>
          {figureCode && <span className="technical-label">{figureCode}</span>}
        </div>
        <strong className="pf-doc-card__title">{asset.title}</strong>
        {isPtOnly && (
          <span className="pf-doc-card__lang technical-label">{common.pdfPortugueseLabel}</span>
        )}
        <a
          href={asset.src}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link pf-doc-card__link"
        >
          {p.openDocumentPdf}
        </a>
      </div>
    )
  }

  const canInspect = typeof onInspect === 'function' && !failed
  const inspectLabel = isDrawingSurface ? p.inspectPlate : p.expandPlate

  return (
    <figure className={`pf-plate ${isDrawingSurface ? 'pf-plate--technical' : ''} ${className}`}>
      <div
        className={`pf-plate__frame pf-plate__frame--${effectiveFit}`}
        data-surface={asset.surface}
        style={{ '--plate-aspect': computedAspect }}
      >
        {failed ? (
          <div className="pf-plate__fallback">
            <span className="technical-label technical-label--blue">{common.unavailableImage}</span>
            <strong>{asset.title || common.projectImageFallback}</strong>
          </div>
        ) : (
          <>
            <Image
              src={asset.src}
              alt={asset.title || common.projectImageFallback}
              fill
              priority={priority}
              fetchPriority={priority ? 'high' : undefined}
              loading={priority ? undefined : 'lazy'}
              quality={isDrawingSurface ? 94 : 88}
              sizes={sizes}
              className="pf-plate__img"
              style={{
                objectFit: effectiveFit,
                objectPosition: asset.focalPoint || 'center',
              }}
              onError={() => setFailed(true)}
            />
            {canInspect && (
              <button
                type="button"
                className="pf-plate__inspect-trigger"
                onClick={() => onInspect(asset)}
                aria-label={`${inspectLabel}: ${asset.title || common.projectImageFallback}`}
              >
                {showActionBadge && (
                  <span className="pf-plate__inspect-pill technical-label" aria-hidden="true">
                    {inspectLabel} ↗
                  </span>
                )}
              </button>
            )}
          </>
        )}
      </div>

      {(asset.caption || asset.title || figureCode) && (
        <figcaption className="pf-plate__caption">
          <span className="pf-plate__code technical-label">
            {figureCode ? `${figureCode} · ` : ''}{mediaKindLabel}
          </span>
          <span className="pf-plate__caption-text">{asset.caption || asset.title}</span>
        </figcaption>
      )}
    </figure>
  )
}
