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
 * Magazine Mode 2.0 & Single Page Mode — True paginated architectural publication.
 *
 * Proportions:
 *   • Magazine Mode (desktop >= 1024px): Two vertical portrait pages (210×297 mm each)
 *     forming a 420×297 mm horizontal architectural spread with central spine discipline
 *     and 6+6 = 12 column composition.
 *   • Single Page Mode (portrait tablets / narrow windows): One vertical architectural
 *     page at a time without crushing text or drawings into unreadable miniature scale.
 *
 * Navigation:
 *   • Previous / Next buttons, Keyboard arrows (`←`/`→`, `Home`/`End`)
 *   • Touch swipe gestures (`touch-action: pan-y`)
 *   • Chapter jump & Project jump buttons
 *   • Scrubbable interactive progress bar
 *   • Optional dev-only Editorial Diagnostics bar (`?debug=editorial`)
 */
const SPREAD_SHEET_VARIANTS = {
  enter: (dir) => ({
    opacity: 0,
    transform:
      dir >= 0
        ? 'perspective(2200px) rotateY(6.5deg) translate3d(16px, 0, -12px) scale(0.994)'
        : 'perspective(2200px) rotateY(-6.5deg) translate3d(-16px, 0, -12px) scale(0.994)',
  }),
  center: {
    opacity: 1,
    transform: 'perspective(2200px) rotateY(0deg) translate3d(0, 0, 0) scale(1)',
  },
  exit: (dir) => ({
    opacity: 0,
    transform:
      dir >= 0
        ? 'perspective(2200px) rotateY(-6.5deg) translate3d(-16px, 0, -12px) scale(0.994)'
        : 'perspective(2200px) rotateY(6.5deg) translate3d(16px, 0, -12px) scale(0.994)',
  }),
}

const SINGLE_SHEET_VARIANTS = {
  enter: (dir) => ({
    opacity: 0,
    transform:
      dir >= 0
        ? 'perspective(1800px) rotateY(4.5deg) translate3d(14px, 0, -8px) scale(0.996)'
        : 'perspective(1800px) rotateY(-4.5deg) translate3d(-14px, 0, -8px) scale(0.996)',
  }),
  center: {
    opacity: 1,
    transform: 'perspective(1800px) rotateY(0deg) translate3d(0, 0, 0) scale(1)',
  },
  exit: (dir) => ({
    opacity: 0,
    transform:
      dir >= 0
        ? 'perspective(1800px) rotateY(-4.5deg) translate3d(-14px, 0, -8px) scale(0.996)'
        : 'perspective(1800px) rotateY(4.5deg) translate3d(14px, 0, -8px) scale(0.996)',
  }),
}

export default function MagazineMode({
  document,
  spreads,
  spreadIndex,
  singlePage = false,
  debugMode = false,
  onChangeSpreadIndex,
  onOpenIndex,
  onOpenThumbnails,
  onNavigateAnchor,
  onInspectMedia,
  onOpenExport,
  lightboxOpen,
  anyDrawerOpen,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const sp = p.spread
  const tb = p.toolbar
  const reducedMotion = useReducedMotion()
  const [direction, setDirection] = useState(1)
  const [pageTurn, setPageTurn] = useState(null)
  const stageRef = useRef(null)
  const touchOriginRef = useRef(null)
  const prevSpreadIndexRef = useRef(spreadIndex)
  const suppressLeafRef = useRef(false)
  const turnNonceRef = useRef(0)

  const currentSpread = spreads[spreadIndex] || spreads[0]
  const totalSpreads = spreads.length
  const hasPrev = spreadIndex > 0
  const hasNext = spreadIndex < totalSpreads - 1

  const triggerPageTurn = useCallback((dir) => {
    if (reducedMotion || singlePage) return
    turnNonceRef.current += 1
    setPageTurn({ id: turnNonceRef.current, dir })
  }, [reducedMotion, singlePage])

  // Clear turning leaf safely even if reduced-motion or tab visibility interrupts animationend
  useEffect(() => {
    if (!pageTurn) return undefined
    const timer = window.setTimeout(() => {
      setPageTurn((current) => (current?.id === pageTurn.id ? null : current))
    }, 420)
    return () => window.clearTimeout(timer)
  }, [pageTurn])

  // Sync direction and leaf animation when spreadIndex changes externally (e.g. Index or Thumbnails)
  useEffect(() => {
    const prev = prevSpreadIndexRef.current
    if (prev !== spreadIndex) {
      const nextDir = spreadIndex > prev ? 1 : -1
      setDirection(nextDir)
      if (!suppressLeafRef.current) {
        triggerPageTurn(nextDir)
      }
      suppressLeafRef.current = false
      prevSpreadIndexRef.current = spreadIndex
      if (stageRef.current) {
        stageRef.current.scrollTop = 0
      }
    }
  }, [spreadIndex, triggerPageTurn])

  const goToSpread = useCallback((nextIdx, { suppressLeaf = false } = {}) => {
    const bounded = Math.min(Math.max(nextIdx, 0), totalSpreads - 1)
    if (bounded === spreadIndex) return
    const nextDir = bounded > spreadIndex ? 1 : -1
    suppressLeafRef.current = suppressLeaf
    setDirection(nextDir)
    if (!suppressLeaf) {
      triggerPageTurn(nextDir)
    }
    prevSpreadIndexRef.current = bounded
    onChangeSpreadIndex(bounded)
    if (stageRef.current) {
      stageRef.current.scrollTop = 0
    }
  }, [spreadIndex, totalSpreads, onChangeSpreadIndex, triggerPageTurn])

  // Chapter & project navigation jumps directly from bottom magazine bar
  const jumpChapter = (delta) => {
    const chapterIndices = spreads
      .map((item, idx) => (item.kind === 'chapter' ? idx : -1))
      .filter((idx) => idx >= 0)
    if (!chapterIndices.length) return
    if (delta > 0) {
      const next = chapterIndices.find((idx) => idx > spreadIndex)
      if (next !== undefined) goToSpread(next)
    } else {
      const prev = [...chapterIndices].reverse().find((idx) => idx < spreadIndex)
      if (prev !== undefined) goToSpread(prev)
    }
  }

  const jumpProject = (delta) => {
    const seen = new Set()
    const projectStarts = []
    spreads.forEach((item, idx) => {
      if (item.projectAnchorId && !seen.has(item.projectAnchorId)) {
        seen.add(item.projectAnchorId)
        projectStarts.push(idx)
      }
    })
    if (!projectStarts.length) return
    if (delta > 0) {
      const next = projectStarts.find((idx) => idx > spreadIndex)
      if (next !== undefined) goToSpread(next)
    } else {
      const prev = [...projectStarts].reverse().find((idx) => idx < spreadIndex)
      if (prev !== undefined) goToSpread(prev)
    }
  }

  // Keyboard navigation (`←` / `→` / `PageUp` / `PageDown` / `Home` / `End`)
  useEffect(() => {
    if (lightboxOpen || anyDrawerOpen) return undefined

    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return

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
  }, [lightboxOpen, anyDrawerOpen, spreadIndex, totalSpreads, goToSpread])

  // Selective next-spread image preloading (only next 1 spread to stay lean)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const nextSpread = spreads[spreadIndex + 1]
    const nextAsset = nextSpread?.block?.media?.find((item) => item.type === 'image')
    if (!nextAsset) return
    const img = new window.Image()
    img.src = nextAsset.encodedSrc || nextAsset.src
  }, [spreads, spreadIndex])

  // Touch swipe gesture support (horizontal swipe turns spreads while preserving vertical scroll)
  const handleTouchStart = (event) => {
    const touch = event.changedTouches?.[0]
    if (!touch) return
    touchOriginRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event) => {
    const origin = touchOriginRef.current
    touchOriginRef.current = null
    const touch = event.changedTouches?.[0]
    if (!origin || !touch) return
    const dx = touch.clientX - origin.x
    const dy = touch.clientY - origin.y
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToSpread(spreadIndex + 1)
      else goToSpread(spreadIndex - 1)
    }
  }

  if (!currentSpread) return null

  const activeVariants = singlePage ? SINGLE_SHEET_VARIANTS : SPREAD_SHEET_VARIANTS
  const folioDisplay = singlePage
    ? `${sp.pageLabel} ${String(spreadIndex + 1).padStart(3, '0')}`
    : `${currentSpread.folioLeft}–${currentSpread.folioRight}`

  const positionLabel = currentSpread.projectTitle
    ? `${currentSpread.chapterLabel} / ${currentSpread.projectOrderLabel || ''} ${currentSpread.projectTitle}`.trim()
    : currentSpread.chapterLabel

  return (
    <section
      className={`pf-mag-shell ${singlePage ? 'pf-mag-shell--single' : 'pf-mag-shell--spread'}`}
      aria-label={singlePage ? sp.singleViewerAria : sp.viewerAria}
    >
      <div className={`pf-mag-folio ${currentSpread.crossesSpine && !singlePage ? 'pf-mag-folio--bleed-spine' : ''}`}>
        <header className="pf-mag-folio__running-head technical-label">
          <span className="pf-mag-folio__brand">
            {document.metadata.author} · {document.metadata.title}
          </span>
          <span className="pf-mag-folio__running-center">
            {positionLabel}
          </span>
          <span className="pf-mag-folio__folio-code">
            {currentSpread.spreadFamily} · {folioDisplay}
          </span>
        </header>

        <div className="pf-mag-folio__stage-wrap">
          {!singlePage && !currentSpread.crossesSpine && (
            <span className="pf-mag-folio__spine" aria-hidden="true" />
          )}

          {!reducedMotion && !singlePage && pageTurn && (
            <div className="pf-mag-folio__turn-overlay" aria-hidden="true">
              <span
                key={pageTurn.id}
                className={`pf-mag-folio__turn-leaf ${
                  pageTurn.dir >= 0 ? 'pf-mag-folio__turn-leaf--next' : 'pf-mag-folio__turn-leaf--prev'
                }`}
                onAnimationEnd={() => {
                  setPageTurn((current) => (current?.id === pageTurn.id ? null : current))
                }}
              />
            </div>
          )}

          <div
            ref={stageRef}
            className="pf-mag-folio__stage"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={currentSpread.id}
                custom={direction}
                variants={activeVariants}
                className={`pf-mag-folio__sheet pf-mag-folio__sheet--${currentSpread.kind} pf-mag-folio__sheet--${currentSpread.spreadFamily}`}
                initial={reducedMotion ? false : 'enter'}
                animate="center"
                exit={reducedMotion ? undefined : 'exit'}
                transition={{
                  duration: reducedMotion ? 0 : MOTION_DURATION.menu * 0.85,
                  ease: MOTION_EASE,
                }}
              >
              {currentSpread.kind === 'cover' && (
                <PortfolioCover
                  document={document}
                  canUseSpread={false}
                  isSpreadContext
                  onStartReading={() => goToSpread(1)}
                  onOpenIndex={onOpenIndex}
                  onSwitchToSpread={() => {}}
                  onInspectMedia={onInspectMedia}
                />
              )}

              {currentSpread.kind === 'index' && (
                <PortfolioToc
                  document={{ ...document, tableOfContents: currentSpread.tableOfContents || document.tableOfContents }}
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
                  onPrint={onOpenExport}
                />
              )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Dev-only Editorial Diagnostics Bar (never shown to regular visitors) */}
        {debugMode && currentSpread.diagnostics && (
          <aside className="pf-diagnostics technical-label" aria-label="Editorial diagnostics">
            <span>TEMPLATE: {currentSpread.diagnostics.templateId}</span>
            <span>FAMILY: {currentSpread.spreadFamily} ({currentSpread.spreadFamilyLabel})</span>
            {currentSpread.projectSlug && <span>SOURCE: {currentSpread.projectSlug}</span>}
            {currentSpread.diagnostics.preset && <span>PRESET: {currentSpread.diagnostics.preset}</span>}
            {currentSpread.diagnostics.presentationLength && <span>LENGTH: {currentSpread.diagnostics.presentationLength}</span>}
            <span>OVERRIDE: {currentSpread.diagnostics.overridesApplied ? 'YES' : 'AUTO'}</span>
            <span>RULE: {currentSpread.diagnostics.ruleReason}</span>
            {currentSpread.diagnostics.warnings?.length > 0 && (
              <span className="pf-diagnostics__warn">
                WARNINGS: {currentSpread.diagnostics.warnings.join(' | ')}
              </span>
            )}
          </aside>
        )}

        {/* Architectural Magazine Bottom Bar with Scrubbable Progress */}
        <footer className="pf-mag-bar">
          <div className="pf-mag-bar__row">
            <div className="pf-mag-bar__left">
              <button
                type="button"
                className="pf-mag-bar__nav-btn technical-label"
                onClick={() => goToSpread(spreadIndex - 1)}
                disabled={!hasPrev}
                aria-label={sp.prevSpread}
                title={sp.prevTooltip}
              >
                <span aria-hidden="true">←</span>
                <span>{sp.prevSpread}</span>
              </button>

              <div className="pf-mag-bar__jumps">
                <button
                  type="button"
                  className="pf-mag-bar__mini-btn technical-label"
                  onClick={() => jumpChapter(-1)}
                  aria-label={tb.prevChapterAria}
                  title={tb.prevChapterAria}
                >
                  «CH
                </button>
                <button
                  type="button"
                  className="pf-mag-bar__mini-btn technical-label"
                  onClick={() => jumpProject(-1)}
                  aria-label={tb.prevProjectAria}
                  title={tb.prevProjectAria}
                >
                  ‹PRJ
                </button>
              </div>
            </div>

            <div className="pf-mag-bar__center technical-label">
              <span className="pf-mag-bar__location">{positionLabel}</span>
              <span className="pf-mag-bar__folios">
                <NumberFlow value={spreadIndex + 1} format={{ minimumIntegerDigits: 2 }} />
                /{String(totalSpreads).padStart(2, '0')} · {folioDisplay}
              </span>
            </div>

            <div className="pf-mag-bar__right">
              <div className="pf-mag-bar__jumps">
                <button
                  type="button"
                  className="pf-mag-bar__mini-btn technical-label"
                  onClick={() => jumpProject(1)}
                  aria-label={tb.nextProjectAria}
                  title={tb.nextProjectAria}
                >
                  PRJ›
                </button>
                <button
                  type="button"
                  className="pf-mag-bar__mini-btn technical-label"
                  onClick={() => jumpChapter(1)}
                  aria-label={tb.nextChapterAria}
                  title={tb.nextChapterAria}
                >
                  CH»
                </button>
              </div>

              <button
                type="button"
                className="pf-mag-bar__mini-btn technical-label"
                onClick={onOpenThumbnails}
              >
                {tb.thumbnailsButton}
              </button>

              <button
                type="button"
                className="pf-mag-bar__nav-btn technical-label"
                onClick={() => goToSpread(spreadIndex + 1)}
                disabled={!hasNext}
                aria-label={sp.nextSpread}
                title={sp.nextTooltip}
              >
                <span>{sp.nextSpread}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Scrubbable direct progress slider */}
          <div className="pf-mag-bar__scrubber">
            <input
              type="range"
              min={0}
              max={Math.max(0, totalSpreads - 1)}
              value={spreadIndex}
              onChange={(event) => goToSpread(Number(event.target.value), { suppressLeaf: true })}
              aria-label={sp.scrubProgressAria}
              className="pf-mag-bar__range"
            />
            <div className="pf-mag-bar__track" aria-hidden="true">
              <span
                className="pf-mag-bar__fill"
                style={{
                  transform: `scaleX(${totalSpreads > 1 ? Math.max(0.015, spreadIndex / (totalSpreads - 1)) : 1})`,
                }}
              />
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}
