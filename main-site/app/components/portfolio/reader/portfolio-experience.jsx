'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildSpreadsFromDocument, findSpreadIndexByAnchor } from '@/lib/portfolio'
import { usePortfolioNavigation } from '@/components/portfolio/hooks/use-portfolio-navigation'
import EditorialToolbar from '@/components/portfolio/navigation/editorial-toolbar'
import PortfolioIndexDrawer from '@/components/portfolio/index/portfolio-index-drawer'
import PortfolioLightbox from '@/components/portfolio/lightbox/portfolio-lightbox'
import ReadingMode from '@/components/portfolio/reader/reading-mode'
import SpreadMode from '@/components/portfolio/reader/spread-mode'

/**
 * Top-level interactive controller for the `/portfolio` Digital Editorial Experience.
 *
 * Orchestrates:
 * - Unified `PortfolioDocument` shared across Reading Mode and Spread Mode.
 * - Logical reading position preservation when toggling between modes.
 * - Deep-link anchor navigation (`/portfolio#2026`, `/portfolio#2026-matriz`).
 * - Accessible Table of Contents side-sheet drawer.
 * - High-resolution Zoom/Pan Architectural Plate Lightbox.
 * - Immersive reading mode & native CSS print export.
 */
export default function PortfolioExperience({ document }) {
  const [viewMode, setViewMode] = useState('reading')
  const [spreadIndex, setSpreadIndex] = useState(0)
  const [indexOpen, setIndexOpen] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [lightboxState, setLightboxState] = useState({ open: false, index: 0 })

  const spreads = useMemo(() => buildSpreadsFromDocument(document), [document])

  const {
    canUseSpread,
    readingProgress,
    activeState,
    navigateToAnchor,
    scrollToAnchor,
    updateUrlHash,
  } = usePortfolioNavigation({
    document,
    spreads,
    viewMode,
    spreadIndex,
    setSpreadIndex,
  })

  // Apply/clean up Immersive Mode flag on document root
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const root = window.document.documentElement
    if (immersive) {
      root.dataset.portfolioImmersive = 'true'
    } else {
      delete root.dataset.portfolioImmersive
    }
    return () => {
      delete root.dataset.portfolioImmersive
    }
  }, [immersive])

  // Escape key exits immersive mode when no modal dialog is open
  useEffect(() => {
    if (!immersive || lightboxState.open || indexOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setImmersive(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [immersive, lightboxState.open, indexOpen])

  // Switch cleanly between Reading Mode and Spread Mode while preserving reader position
  const handleViewModeChange = useCallback((nextMode) => {
    if (nextMode === viewMode) return
    if (nextMode === 'spread' && !canUseSpread) return

    if (nextMode === 'spread') {
      const targetSpread = findSpreadIndexByAnchor(spreads, activeState.anchorId)
      setSpreadIndex(targetSpread)
      setViewMode('spread')
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
      return
    }

    // Returning from Spread Mode -> Reading Mode at the exact same chapter/project
    const currentSpread = spreads[spreadIndex]
    const targetAnchor = currentSpread?.projectAnchorId || currentSpread?.anchorId || 'cover'
    setViewMode('reading')
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToAnchor(targetAnchor, 'auto')
      })
    })
  }, [viewMode, canUseSpread, spreads, activeState.anchorId, spreadIndex, scrollToAnchor])

  const handleChangeSpreadIndex = useCallback((nextIdx) => {
    setSpreadIndex(nextIdx)
    const target = spreads[nextIdx]
    if (target) {
      updateUrlHash(target.projectAnchorId || target.anchorId)
    }
  }, [spreads, updateUrlHash])

  const handleInspectMedia = useCallback((asset) => {
    if (!asset || asset.type !== 'image') return
    const foundIndex = document.lightboxIndex.findIndex((entry) => entry.src === asset.src)
    setLightboxState({
      open: true,
      index: foundIndex >= 0 ? foundIndex : 0,
    })
  }, [document.lightboxIndex])

  const handlePrint = useCallback(() => {
    if (typeof window === 'undefined') return
    if (viewMode === 'spread') {
      setViewMode('reading')
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.print()
        })
      })
      return
    }
    window.print()
  }, [viewMode])

  const firstChapterAnchor = document.chapters[0]?.anchorId || 'index'

  return (
    <main
      id="conteudo"
      className={`pf-publication pf-publication--${viewMode} ${immersive ? 'pf-publication--immersive' : ''}`}
    >
      <EditorialToolbar
        activeState={activeState}
        readingProgress={readingProgress}
        viewMode={viewMode}
        canUseSpread={canUseSpread}
        immersive={immersive}
        spreadIndex={spreadIndex}
        totalSpreads={spreads.length}
        onOpenIndex={() => setIndexOpen(true)}
        onChangeViewMode={handleViewModeChange}
        onToggleImmersive={() => setImmersive((prev) => !prev)}
        onPrint={handlePrint}
      />

      {viewMode === 'reading' ? (
        <ReadingMode
          document={document}
          canUseSpread={canUseSpread}
          onStartReading={() => navigateToAnchor(firstChapterAnchor)}
          onOpenIndex={() => setIndexOpen(true)}
          onSwitchToSpread={() => handleViewModeChange('spread')}
          onNavigateAnchor={navigateToAnchor}
          onInspectMedia={handleInspectMedia}
          onPrint={handlePrint}
        />
      ) : (
        <SpreadMode
          document={document}
          spreads={spreads}
          spreadIndex={spreadIndex}
          canUseSpread={canUseSpread}
          lightboxOpen={lightboxState.open}
          indexDrawerOpen={indexOpen}
          onChangeSpreadIndex={handleChangeSpreadIndex}
          onReturnToReading={() => handleViewModeChange('reading')}
          onOpenIndex={() => setIndexOpen(true)}
          onNavigateAnchor={navigateToAnchor}
          onInspectMedia={handleInspectMedia}
          onPrint={handlePrint}
        />
      )}

      <PortfolioIndexDrawer
        open={indexOpen}
        onOpenChange={setIndexOpen}
        document={document}
        activeAnchor={activeState.anchorId}
        onNavigateAnchor={navigateToAnchor}
      />

      <PortfolioLightbox
        open={lightboxState.open}
        onOpenChange={(nextOpen) => setLightboxState((prev) => ({ ...prev, open: nextOpen }))}
        items={document.lightboxIndex}
        activeIndex={lightboxState.index}
        onChangeIndex={(nextIdx) => setLightboxState((prev) => ({ ...prev, index: nextIdx }))}
      />
    </main>
  )
}
