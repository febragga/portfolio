'use client'

import NumberFlow from '@number-flow/react'
import { useLocale } from '@/components/locale-provider'

/**
 * Discrete Editorial Toolbar — Swiss running chrome:
 *   INDEX  ·  PAGES  |  2026 / PROJECT  |  ━━━────  |  MAGAZINE / SINGLE / READING  |  EXPORT  |  IMMERSIVE
 */
export default function EditorialToolbar({
  activeState,
  readingProgress,
  viewMode,
  viewportTier,
  immersive,
  spreadIndex,
  totalSpreads,
  onOpenIndex,
  onOpenThumbnails,
  onChangeViewMode,
  onToggleImmersive,
  onOpenExport,
}) {
  const { dictionary } = useLocale()
  const t = dictionary.portfolio.toolbar
  const pct = Math.round(readingProgress * 100)

  const locationDisplay = activeState.projectTitle
    ? `${activeState.chapterLabel} / ${activeState.projectTitle}`
    : activeState.chapterLabel

  const showMagazineToggle = viewportTier === 'desktop'
  const showSingleToggle = viewportTier === 'desktop' || viewportTier === 'tablet'

  return (
    <div
      className={`pf-toolbar ${immersive ? 'pf-toolbar--immersive' : ''}`}
      role="region"
      aria-label={t.ariaLabel}
    >
      <div className="pf-editorial-grid pf-toolbar__inner">
        <div className="pf-toolbar__left">
          <button
            type="button"
            className="pf-toolbar__btn pf-toolbar__index-btn technical-label"
            onClick={onOpenIndex}
          >
            <span className="pf-toolbar__dot" aria-hidden="true" />
            <span>{t.indexButton}</span>
          </button>

          {showSingleToggle && (
            <button
              type="button"
              className="pf-toolbar__btn pf-toolbar__thumbs-btn technical-label"
              onClick={onOpenThumbnails}
            >
              {t.thumbnailsButton}
            </button>
          )}

          <div className="pf-toolbar__position technical-label" aria-live="polite">
            <span className="pf-toolbar__chapter">{locationDisplay}</span>
            {viewMode !== 'reading' && totalSpreads > 0 && (
              <span className="pf-toolbar__spread-count">
                <NumberFlow value={spreadIndex + 1} format={{ minimumIntegerDigits: 2 }} />
                /{String(totalSpreads).padStart(2, '0')}
              </span>
            )}
          </div>
        </div>

        <div className="pf-toolbar__progress-wrap" aria-hidden="true">
          <div className="pf-toolbar__progress-track">
            <span
              className="pf-toolbar__progress-fill"
              style={{ transform: `scaleX(${Math.max(0.02, readingProgress)})` }}
            />
          </div>
          <span className="pf-toolbar__pct technical-label">{String(pct).padStart(2, '0')}%</span>
        </div>

        <div className="pf-toolbar__controls">
          {showSingleToggle && (
            <div className="pf-toolbar__mode-group" role="group" aria-label={t.modeGroupAria}>
              {showMagazineToggle && (
                <button
                  type="button"
                  className="pf-toolbar__mode-btn technical-label"
                  aria-pressed={viewMode === 'magazine'}
                  onClick={() => onChangeViewMode('magazine')}
                >
                  {t.magazineMode}
                </button>
              )}
              <button
                type="button"
                className="pf-toolbar__mode-btn technical-label"
                aria-pressed={viewMode === 'single'}
                onClick={() => onChangeViewMode('single')}
              >
                {t.singleMode}
              </button>
              <button
                type="button"
                className="pf-toolbar__mode-btn technical-label"
                aria-pressed={viewMode === 'reading'}
                onClick={() => onChangeViewMode('reading')}
              >
                {t.readingMode}
              </button>
            </div>
          )}

          <button
            type="button"
            className="pf-toolbar__btn pf-toolbar__export-btn technical-label"
            aria-label={t.exportAria}
            onClick={onOpenExport}
          >
            {t.exportAction}
          </button>

          <button
            type="button"
            className="pf-toolbar__btn technical-label"
            aria-pressed={immersive}
            aria-label={t.immersiveAria}
            onClick={onToggleImmersive}
          >
            {immersive ? t.immersiveExit : t.immersiveEnter}
          </button>
        </div>
      </div>
    </div>
  )
}
