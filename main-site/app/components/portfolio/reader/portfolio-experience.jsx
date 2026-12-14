'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildSpreadsFromDocument, findSpreadIndexByAnchor } from '@/lib/portfolio'
import { usePortfolioNavigation } from '@/components/portfolio/hooks/use-portfolio-navigation'
import EditorialToolbar from '@/components/portfolio/navigation/editorial-toolbar'
import PortfolioIndexDrawer from '@/components/portfolio/index/portfolio-index-drawer'
import ThumbnailsDrawer from '@/components/portfolio/magazine/thumbnails-drawer'
import PortfolioLightbox from '@/components/portfolio/lightbox/portfolio-lightbox'
import ExportStudioDialog from '@/components/portfolio/export/export-studio-dialog'
import ReadingMode from '@/components/portfolio/reader/reading-mode'
import MagazineMode from '@/components/portfolio/magazine/magazine-mode'

/**
 * Top-level interactive controller for `/portfolio` (Editorial Experience 2.0).
 *
 * Modes derived from the single canonical `PortfolioDocument`:
 *   • `magazine` — Default on desktop (>= 1024px): horizontal two-page spreads (420×297 mm ratio)
 *   • `single`   — Portrait tablet / compact window single-page monograph mode
 *   • `reading`  — Continuous vertical editorial narrative (default on smartphones < 640px)
 *   • Export Studio (`ExportStudioDialog`) -> Print Route (`/portfolio/print`) + real PDF Download
 */
export default function PortfolioExperience({ document }) {
  const [viewMode, setViewMode] = useState('magazine')
  const [spreadIndex, setSpreadIndex] = useState(0)
  const [indexOpen, setIndexOpen] = useState(false)
  const [thumbsOpen, setThumbsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [lightboxState, setLightboxState] = useState({ open: false, index: 0 })

  const spreads = useMemo(() => buildSpreadsFromDocument(document), [document])

  const {
    viewportTier,
    canUseSpread,
    debugMode,
    readingProgress,
    activeState,
    navigateToAnchor,
    scrollToAnchor,
    updateUrlHash,
    persistViewMode,
  } = usePortfolioNavigation({
    document,
    spreads,
    viewMode,
    setViewMode,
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

  // Escape exits immersive mode cleanly when no dialog is open
  useEffect(() => {
    if (!immersive || lightboxState.open || indexOpen || thumbsOpen || exportOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setImmersive(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [immersive, lightboxState.open, indexOpen, thumbsOpen, exportOpen])

  // Switch between Magazine, Single Page, and Reading Mode while preserving logical reader position
  const handleViewModeChange = useCallback((nextMode) => {
    if (nextMode === viewMode) return
    if (nextMode === 'magazine' && viewportTier !== 'desktop') return
    if (nextMode === 'single' && viewportTier === 'mobile') return

    persistViewMode(nextMode)

    // Reading -> Magazine / Single
    if (viewMode === 'reading' && nextMode !== 'reading') {
      const targetSpread = findSpreadIndexByAnchor(spreads, activeState.anchorId)
      setSpreadIndex(targetSpread)
      setViewMode(nextMode)
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
      return
    }

    // Magazine <-> Single (exact same spreadIndex!)
    if (viewMode !== 'reading' && nextMode !== 'reading') {
      setViewMode(nextMode)
      return
    }

    // Magazine / Single -> Reading
    const currentSpread = spreads[spreadIndex]
    const targetAnchor = currentSpread?.projectAnchorId || currentSpread?.anchorId || 'cover'
    setViewMode('reading')
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToAnchor(targetAnchor, 'auto')
      })
    })
  }, [viewMode, viewportTier, persistViewMode, spreads, activeState.anchorId, spreadIndex, scrollToAnchor])

  const handleChangeSpreadIndex = useCallback((nextIdx) => {
    setSpreadIndex(nextIdx)
    const target = spreads[nextIdx]
    if (target) {
      updateUrlHash(target.projectAnchorId || target.anchorId)
    }
  }, [spreads, updateUrlHash])

  const handleSelectThumbnailSpread = useCallback((nextIdx) => {
    setSpreadIndex(nextIdx)
    const target = spreads[nextIdx]
    if (viewMode === 'reading') {
      if (target) navigateToAnchor(target.projectAnchorId || target.anchorId)
    } else if (target) {
      updateUrlHash(target.projectAnchorId || target.anchorId)
    }
  }, [spreads, viewMode, navigateToAnchor, updateUrlHash])

  const handleInspectMedia = useCallback((asset) => {
    if (!asset || asset.type !== 'image') return
    const foundIndex = document.lightboxIndex.findIndex(
      (entry) => (entry.rawSrc || entry.src) === (asset.rawSrc || asset.src),
    )
    setLightboxState({
      open: true,
      index: foundIndex >= 0 ? foundIndex : 0,
    })
  }, [document.lightboxIndex])

  const firstChapterAnchor = document.chapters[0]?.anchorId || 'index'
  const anyDrawerOpen = indexOpen || thumbsOpen || exportOpen

  return (
    <main
      id="conteudo"
      className={`pf-publication pf-publication--${viewMode} ${immersive ? 'pf-publication--immersive' : ''}`}
    >
      <EditorialToolbar
        activeState={activeState}
        readingProgress={readingProgress}
        viewMode={viewMode}
        viewportTier={viewportTier}
        immersive={immersive}
        spreadIndex={spreadIndex}
        totalSpreads={spreads.length}
        onOpenIndex={() => setIndexOpen(true)}
        onOpenThumbnails={() => setThumbsOpen(true)}
        onChangeViewMode={handleViewModeChange}
        onToggleImmersive={() => setImmersive((prev) => !prev)}
        onOpenExport={() => setExportOpen(true)}
      />

      {viewMode === 'reading' ? (
        <ReadingMode
          document={document}
          canUseSpread={canUseSpread}
          onStartReading={() => navigateToAnchor(firstChapterAnchor)}
          onOpenIndex={() => setIndexOpen(true)}
          onSwitchToSpread={() => handleViewModeChange('magazine')}
          onNavigateAnchor={navigateToAnchor}
          onInspectMedia={handleInspectMedia}
          onPrint={() => setExportOpen(true)}
        />
      ) : (
        <MagazineMode
          document={document}
          spreads={spreads}
          spreadIndex={spreadIndex}
          singlePage={viewMode === 'single'}
          debugMode={debugMode}
          lightboxOpen={lightboxState.open}
          anyDrawerOpen={anyDrawerOpen}
          onChangeSpreadIndex={handleChangeSpreadIndex}
          onOpenIndex={() => setIndexOpen(true)}
          onOpenThumbnails={() => setThumbsOpen(true)}
          onNavigateAnchor={navigateToAnchor}
          onInspectMedia={handleInspectMedia}
          onOpenExport={() => setExportOpen(true)}
        />
      )}

      <PortfolioIndexDrawer
        open={indexOpen}
        onOpenChange={setIndexOpen}
        document={document}
        activeAnchor={activeState.anchorId}
        onNavigateAnchor={navigateToAnchor}
      />

      <ThumbnailsDrawer
        open={thumbsOpen}
        onOpenChange={setThumbsOpen}
        spreads={spreads}
        activeSpreadIndex={spreadIndex}
        onSelectSpread={handleSelectThumbnailSpread}
      />

      <ExportStudioDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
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
