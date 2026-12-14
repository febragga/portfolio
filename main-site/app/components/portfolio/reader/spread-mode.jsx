'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import NumberFlow from '@number-flow/react'
import { useLocale } from '@/components/locale-provider'
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion'
import PortfolioCover from '@/components/portfolio/cover/portfolio-cover'
import PortfolioToc from '@/components/portfolio/index/portfolio-toc'
import ChapterDivider from '@/components/portfolio/chapters/chapter-divider'
import EditorialBlockRenderer from '@/components/portfolio/editorial-layouts/editorial-block-renderer'
import PortfolioColophon from '@/components/portfolio/colophon/portfolio-colophon'

/**
 * Spread Mode — Complementary horizontal two-page architectural magazine viewer
 * derived from the exact same `PortfolioDocument`.
 *
 * Features:
 * - Crisp two-page architectural folio framing (folio numbers, running header,
 *   central gutter rule, zero skeuomorphic paper effects).
 * - Keyboard arrow navigation (`←` / `→`), direct prev/next controls, and progress.
 * - Single standout motion moment: subtle editorial cross-slide (`transform` + `opacity`,
 *   fully disabled under `prefers-reduced-motion`).
 * - Selectively preloads the next spread's primary image for instant page turns.
 */
export default function SpreadMode({
  document,
  spreads,
  spreadIndex,
  onChangeSpreadIndex,
  onReturnToReading,
  onOpenIndex,
  onNavigateAnchor,
  onInspectMedia,
  onPrint,
  canUseSpread,
  lightboxOpen,
  indexDrawerOpen,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const sp = p.spread
  const reducedMotion = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const stageRef = useRef(null)

  const currentSpread = spreads[spreadIndex] || spreads[0]
  const totalSpreads = spreads.length
  const hasPrev = spreadIndex > 0
  const hasNext = spreadIndex < totalSpreads - 1

  const goToSpread = useCallback((nextIdx) => {
    const bounded = Math.min(Math.max(nextIdx, 0), totalSpreads - 1)
    if (bounded === spreadIndex) return
    setDirection(bounded > spreadIndex ? 1 : -1)
    onChangeSpreadIndex(bounded)
    if (stageRef.current) {
      stageRef.current.scrollTop = 0
    }
  }, [spreadIndex, totalSpreads, onChangeSpreadIndex])

  // Keyboard navigation (`ArrowLeft` / `ArrowRight`) when no modal dialog is open
  useEffect(() => {
    if (!canUseSpread || lightboxOpen || indexDrawerOpen) return undefined

    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        goToSpread(spreadIndex + 1)
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        goToSpread(spreadIndex - 1)
      } else if (event.key === 'Home') {
        event.preventDefault()
        goToSpread(0)
      } else if (event.key === 'End') {
        event.preventDefault()
        goToSpread(totalSpreads - 1)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canUseSpread, lightboxOpen, indexDrawerOpen, spreadIndex, totalSpreads, goToSpread])

  // Selective next-spread image preloading (lightweight, only next 1 spread)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const nextSpread = spreads[spreadIndex + 1]
    const nextAsset = nextSpread?.block?.media?.find((item) => item.type === 'image')
    if (!nextAsset?.src) return
    const img = new window.Image()
    img.src = nextAsset.src
  }, [spreads, spreadIndex])

  if (!canUseSpread) {
    return (
      <section className="pf-spread-fallback pf-editorial-grid" aria-label={sp.viewerAria}>
        <div className="pf-spread-fallback__box">
          <span className="technical-label technical-label--blue">{p.toolbar.spreadMode}</span>
          <p>{sp.mobileNotice}</p>
          <button type="button" className="pf-action-btn pf-action-btn--primary" onClick={onReturnToReading}>
            {sp.returnToReading}
          </button>
        </div>
      </section>
    )
  }

  if (!currentSpread) return null

  const enterOffset = direction >= 0 ? 18 : -18

  return (
    <section
      className="pf-spread-shell"
      aria-label={sp.viewerAria}
    >
      <div className="pf-spread-folio">
        <header className="pf-spread-folio__running-head technical-label">
          <span>
            {document.metadata.author} · {document.metadata.title}
          </span>
          <span className="pf-spread-folio__running-center">
            {currentSpread.chapterLabel}
            {currentSpread.projectTitle ? ` — ${currentSpread.projectTitle}` : ''}
          </span>
          <span>
            {sp.folioLabel} {currentSpread.folioLeft} / {currentSpread.folioRight}
          </span>
        </header>

        <div ref={stageRef} className="pf-spread-folio__stage">
          <span className="pf-spread-folio__gutter-rule" aria-hidden="true" />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSpread.id}
              className={`pf-spread-folio__sheet pf-spread-folio__sheet--${currentSpread.kind}`}
              initial={reducedMotion ? false : { opacity: 0, transform: `translate3d(${enterOffset}px, 0, 0)` }}
              animate={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
              exit={reducedMotion ? undefined : { opacity: 0, transform: `translate3d(${-enterOffset}px, 0, 0)` }}
              transition={{ duration: reducedMotion ? 0 : MOTION_DURATION.menu, ease: MOTION_EASE }}
            >
              {currentSpread.kind === 'cover' && (
                <PortfolioCover
                  document={document}
                  canUseSpread={canUseSpread}
                  isSpreadContext
                  onStartReading={() => goToSpread(1)}
                  onOpenIndex={onOpenIndex}
                  onSwitchToSpread={() => {}}
                  onInspectMedia={onInspectMedia}
                />
              )}

              {currentSpread.kind === 'index' && (
                <PortfolioToc
                  document={document}
                  isSpreadContext
                  onNavigateAnchor={onNavigateAnchor}
                />
              )}

              {currentSpread.kind === 'chapter' && (
                <ChapterDivider
                  chapter={currentSpread.chapter}
                  isSpreadContext
                  onNavigateAnchor={onNavigateAnchor}
                />
              )}

              {currentSpread.kind === 'block' && (
                <div className="pf-spread-block-wrap">
                  <EditorialBlockRenderer
                    block={currentSpread.block}
                    project={currentSpread.project}
                    onInspectMedia={onInspectMedia}
                  />
                  {currentSpread.closingBlock && (
                    <EditorialBlockRenderer
                      block={currentSpread.closingBlock}
                      project={currentSpread.project}
                      onInspectMedia={onInspectMedia}
                      compactClosing
                    />
                  )}
                </div>
              )}

              {currentSpread.kind === 'colophon' && (
                <PortfolioColophon
                  document={document}
                  isSpreadContext
                  onReturnToCover={() => goToSpread(0)}
                  onPrint={onPrint}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="pf-spread-folio__controls">
          <div className="pf-spread-folio__counter technical-label">
            <span>{sp.spreadCounterPrefix}</span>
            <strong>
              <NumberFlow value={spreadIndex + 1} format={{ minimumIntegerDigits: 2 }} />
              {' / '}
              {String(totalSpreads).padStart(2, '0')}
            </strong>
          </div>

          <span className="pf-spread-folio__hint technical-label">{sp.keyboardHint}</span>

          <div className="pf-spread-folio__buttons">
            <button
              type="button"
              className="pf-spread-folio__nav-btn technical-label"
              onClick={() => goToSpread(spreadIndex - 1)}
              disabled={!hasPrev}
              aria-label={sp.prevSpread}
              title={sp.prevTooltip}
            >
              <span aria-hidden="true">←</span>
              <span>{sp.prevSpread}</span>
            </button>
            <button
              type="button"
              className="pf-spread-folio__nav-btn technical-label"
              onClick={() => goToSpread(spreadIndex + 1)}
              disabled={!hasNext}
              aria-label={sp.nextSpread}
              title={sp.nextTooltip}
            >
              <span>{sp.nextSpread}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </footer>
      </div>
    </section>
  )
}
