'use client'

import { useState } from 'react'
import Image from 'next/image'
import EditorialVideoPlayer from '@/components/editorial-video-player'
import { useLocale } from '@/components/locale-provider'
import { resolveRenderableImageSource } from '@/lib/portfolio/assets/asset-resolver'

/**
 * Reusable architectural plate renderer shared across Magazine Mode, Single Page Mode,
 * Reading Mode, and Publication Preview.
 *
 * Asset Integrity & Fallback Guarantees (V0.2.1):
 * - Uses Unified Asset Resolver (`resolveRenderableImageSource`) to bypass `/_next/image`
 *   on Unicode/accented/spaced paths (e.g. `05_EdConstrução/unnamed.jpg` for Edifício Solaris).
 * - Runtime self-healing: if an optimized `<Image>` ever errors, automatically retries once
 *   via direct unoptimized encoded `<img>` before falling back.
 * - Never renders a giant empty "Imagem indisponível" rectangle in production: if an asset
 *   genuinely fails all load attempts, renders a compact, dignified typographic editorial note
 *   and logs a clear diagnostic warning in development mode.
 * - Technical drawings always preserve full geometry (`object-fit: contain`) on neutral mat.
 */
export default function PortfolioMediaPlate({
  asset,
  priority = false,
  eager = false,
  sizes = '(max-width: 820px) 94vw, 85vw',
  figureCode = null,
  fitOverride = null,
  aspectRatioOverride = null,
  className = '',
  showActionBadge = true,
  showCaption = true,
  onInspect = null,
  onAssetUnavailable = null,
}) {
  const { locale, dictionary } = useLocale()
  const p = dictionary.portfolio
  const common = dictionary.common
  // Keyed finite state: 'primary' -> 'direct-retry' -> 'unavailable' (strict max 1 retry per URL, zero loops)
  const assetKey = asset?.rawSrc || asset?.originalSrc || asset?.src || ''
  const [loadState, setLoadState] = useState({ key: assetKey, stage: 'primary' })
  const loadStage = loadState.key === assetKey ? loadState.stage : 'primary'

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
            src={asset.encodedSrc || asset.src}
            poster={asset.poster || asset.thumbnail}
            title={asset.title}
            width={asset.width}
            height={asset.height}
            durationHint={asset.duration}
          />
        </div>
        {showCaption && (asset.caption || asset.title) && (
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
          href={asset.encodedSrc || asset.src}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link pf-doc-card__link"
        >
          {p.openDocumentPdf}
        </a>
      </div>
    )
  }

  const resolved = resolveRenderableImageSource(asset.rawSrc || asset.originalSrc || asset.src)
  const useUnoptimized = Boolean(asset.bypassOptimizer || resolved.unoptimized || eager || loadStage === 'direct-retry')
  const effectiveSrc = useUnoptimized ? (asset.encodedSrc || resolved.src) : resolved.src

  const handleImageError = () => {
    if (loadStage === 'primary' && !useUnoptimized) {
      setLoadState({ key: assetKey, stage: 'direct-retry' })
      return
    }
    if (loadStage === 'unavailable') return
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[Portfolio Asset Resolver] Asset failed to load: ${asset.rawSrc || asset.src}`)
    }
    setLoadState({ key: assetKey, stage: 'unavailable' })
    if (typeof onAssetUnavailable === 'function') {
      onAssetUnavailable(asset)
    }
  }

  // Graceful typographic editorial composition if image truly fails all load attempts
  // (never renders an empty rectangle with "Imagem indisponível")
  if (loadStage === 'unavailable') {
    return (
      <aside className={`pf-plate pf-plate--typographic-fallback ${className}`}>
        <div className="pf-plate__typographic-card">
          <span className="technical-label technical-label--blue">
            {figureCode ? `${figureCode} · ` : ''}{mediaKindLabel}
          </span>
          <strong className="pf-plate__typographic-title">
            {asset.caption || asset.title || common.projectImageFallback}
          </strong>
          {asset.width && asset.height && (
            <span className="technical-label pf-plate__typographic-meta">
              {asset.width} × {asset.height} px
            </span>
          )}
        </div>
      </aside>
    )
  }

  const canInspect = typeof onInspect === 'function'
  const inspectLabel = isDrawingSurface ? p.inspectPlate : p.expandPlate

  return (
    <figure className={`pf-plate ${isDrawingSurface ? 'pf-plate--technical' : ''} ${className}`}>
      <div
        className={`pf-plate__frame pf-plate__frame--${effectiveFit}`}
        data-surface={asset.surface}
        style={{ '--plate-aspect': computedAspect }}
      >
        {eager || useUnoptimized ? (
          <img
            src={effectiveSrc}
            alt={asset.alt || asset.title || common.projectImageFallback}
            loading={priority || eager ? 'eager' : 'lazy'}
            decoding={eager ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            className="pf-plate__img pf-plate__img--native"
            style={{
              objectFit: effectiveFit,
              objectPosition: asset.focalPoint || 'center',
            }}
            onError={handleImageError}
          />
        ) : (
          <Image
            src={effectiveSrc}
            alt={asset.alt || asset.title || common.projectImageFallback}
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
            onError={handleImageError}
          />
        )}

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
      </div>

      {showCaption && (asset.caption || asset.title || figureCode) && (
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
