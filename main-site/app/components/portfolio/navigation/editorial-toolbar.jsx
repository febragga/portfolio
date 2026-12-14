'use client'

import NumberFlow from '@number-flow/react'
import { useLocale } from '@/components/locale-provider'

/**
 * Discrete Editorial Toolbar — Swiss running navigation bar integrated beneath
 * the main site header (or floating at top in Immersive Mode).
 *
 * Layout:
 *   INDEX  |  2026 / PROJECT 01  |  ━━━────  |  READING / SPREAD  |  IMMERSIVE
 */
export default function EditorialToolbar({
  activeState,
  readingProgress,
  viewMode,
  canUseSpread,
  immersive,
  spreadIndex,
  totalSpreads,
  onOpenIndex,
  onChangeViewMode,
  onToggleImmersive,
  onPrint,
}) {
  const { dictionary } = useLocale()
  const t = dictionary.portfolio.toolbar
  const pct = Math.round(readingProgress * 100)

  const locationDisplay = activeState.projectTitle
    ? `${activeState.chapterLabel} / ${activeState.projectTitle}`
    : activeState.chapterLabel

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

          <div className="pf-toolbar__position technical-label" aria-live="polite">
            <span className="pf-toolbar__chapter">{locationDisplay}</span>
            {viewMode === 'spread' && totalSpreads > 0 && (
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
          {canUseSpread && (
            <div className="pf-toolbar__mode-group" role="group" aria-label={t.modeGroupAria}>
              <button
                type="button"
                className="pf-toolbar__mode-btn technical-label"
                aria-pressed={viewMode === 'reading'}
                onClick={() => onChangeViewMode('reading')}
              >
                {t.readingMode}
              </button>
              <button
                type="button"
                className="pf-toolbar__mode-btn technical-label"
                aria-pressed={viewMode === 'spread'}
                onClick={() => onChangeViewMode('spread')}
              >
                {t.spreadMode}
              </button>
            </div>
          )}

          <button
            type="button"
            className="pf-toolbar__btn technical-label"
            aria-pressed={immersive}
            aria-label={t.immersiveAria}
            onClick={onToggleImmersive}
          >
            {immersive ? t.immersiveExit : t.immersiveEnter}
          </button>

          <button
            type="button"
            className="pf-toolbar__btn pf-toolbar__print-btn technical-label"
            aria-label={t.printAria}
            onClick={onPrint}
          >
            {t.printAction}
          </button>
        </div>
      </div>
    </div>
  )
}
