'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildSpreadsFromDocument } from '@/lib/portfolio'
import { findPageIndexByAnchor } from '@/lib/portfolio/engine/spread-builder'
import { usePortfolioNavigation } from '@/components/portfolio/hooks/use-portfolio-navigation'
import EditorialToolbar from '@/components/portfolio/navigation/editorial-toolbar'
import PortfolioIndexDrawer from '@/components/portfolio/index/portfolio-index-drawer'
import ThumbnailsDrawer from '@/components/portfolio/magazine/thumbnails-drawer'
import PortfolioLightbox from '@/components/portfolio/lightbox/portfolio-lightbox'
import ExportStudioDialog from '@/components/portfolio/export/export-studio-dialog'
import ReadingMode from '@/components/portfolio/reader/reading-mode'
import MagazineMode from '@/components/portfolio/magazine/magazine-mode'

// One logical page survives changes between the spread and single-page cameras.
export default function PortfolioExperience({ document }) {
  const [viewMode, setViewMode] = useState('magazine')
  const [pageIndex, setPageIndex] = useState(0)
  const [indexOpen, setIndexOpen] = useState(false)
  const [thumbsOpen, setThumbsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [lightboxState, setLightboxState] = useState({ open: false, index: 0 })

  const spreads = useMemo(() => buildSpreadsFromDocument(document), [document])

  const pages = useMemo(() => spreads.flatMap(pair => pair.pages), [spreads])
  const spreadIndex = pages[pageIndex]?.spreadIndex || 0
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
    pageIndex,
    setPageIndex,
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
      const previous = spreads[spreadIndex]
      const sameSection = (previous?.projectAnchorId || previous?.chapter?.anchorId || previous?.kind) === activeState.anchorId
      const nextPage = sameSection ? pageIndex : findPageIndexByAnchor(spreads, activeState.anchorId)
      setPageIndex(nextPage)
      updateUrlHash(pages[nextPage]?.anchorId)
      setViewMode(nextMode)
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
      return
    }

    // Magazine <-> Single (exact same pageIndex!)
    if (viewMode !== 'reading' && nextMode !== 'reading') {
      setViewMode(nextMode)
      return
    }

    // Magazine / Single -> Reading
    const currentSpread = spreads[spreadIndex]
    const targetAnchor = currentSpread?.projectAnchorId || currentSpread?.chapter?.anchorId || currentSpread?.kind || 'cover'
    updateUrlHash(targetAnchor)
    setViewMode('reading')
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToAnchor(targetAnchor, 'auto')
      })
    })
  }, [viewMode, viewportTier, persistViewMode, spreads, activeState.anchorId, spreadIndex, scrollToAnchor, updateUrlHash, pages, pageIndex])

  const changePage = useCallback((index) => {
    const page = pages[index]
    if (!page) return
    setPageIndex(index)
    updateUrlHash(page.anchorId)
  }, [pages, updateUrlHash])

  const selectThumbnail = (index) => {
    if (viewMode === 'reading') {
      const target = spreads[index]
      navigateToAnchor(target.projectAnchorId || target.chapter?.anchorId || target.kind)
    } else {
      changePage(viewMode === 'single' ? index : spreads[index].pageLeft - 1)
    }
  }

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

  const toolbar = {
    activeState, readingProgress, viewMode, viewportTier, immersive,
    onOpenIndex: () => setIndexOpen(true),
    onOpenThumbnails: () => setThumbsOpen(true),
    onChangeViewMode: handleViewModeChange,
    onToggleImmersive: () => setImmersive(prev => !prev),
    onOpenExport: () => setExportOpen(true),
  }

  return (
    <main
      id="conteudo"
      className={`pf-publication pf-publication--${viewMode} ${immersive ? 'pf-publication--immersive' : ''}`}
    >
      {viewMode === 'reading' && <EditorialToolbar {...toolbar} />}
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
          pages={pages}
          pageIndex={pageIndex}
          toolbar={toolbar}
          singlePage={viewMode === 'single'}
          debugMode={debugMode}
          lightboxOpen={lightboxState.open}
          anyDrawerOpen={anyDrawerOpen}
          onChangePage={changePage}
          onNavigateAnchor={navigateToAnchor}
          onInspectMedia={handleInspectMedia}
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
        singlePages={viewMode === 'single' ? pages : null}
        activeSpreadIndex={viewMode === 'single' ? pageIndex : spreadIndex}
        onSelectSpread={selectThumbnail}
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
