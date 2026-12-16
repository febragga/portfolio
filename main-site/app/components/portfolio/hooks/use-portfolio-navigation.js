'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { findPageIndexByAnchor } from '@/lib/portfolio/engine/spread-builder'
import { readerTier } from '@/lib/portfolio/engine/magazine-layout'

const PREF_VIEW_KEY = 'fb-portfolio-view-mode'
const PREF_ANCHOR_KEY = 'fb-portfolio-last-anchor'

// Page indices refer to the flattened publication. Reading keeps its own scroll tracker.
export function usePortfolioNavigation({
  document: portfolioDoc,
  spreads,
  viewMode,
  setViewMode,
  pageIndex,
  setPageIndex,
}) {
  const [viewportTier, setViewportTier] = useState('desktop')
  const [readingProgress, setReadingProgress] = useState(0)
  const [debugMode, setDebugMode] = useState(false)
  const [activeState, setActiveState] = useState(() => ({
    anchorId: 'cover',
    chapterLabel: portfolioDoc.metadata.chronologicalRange,
    projectLabel: null,
    projectTitle: null,
  }))

  const [initialized, setInitialized] = useState(false)
  const anchorLockUntilRef = useRef(0)

  const scrollToAnchor = useCallback((anchorId, behavior = 'smooth') => {
    if (typeof window === 'undefined') return
    const clean = String(anchorId || '').replace(/^#/, '')
    if (!clean) return

    let target = window.document.getElementById(clean)
    if (!target) {
      // Allow bare project slug deep links like `/portfolio#ed-solaris`
      target = window.document.querySelector(`[data-pf-slug="${clean}"]`)
    }
    if (target) {
      const resolvedAnchor = target.dataset.pfSection || clean
      setActiveState((prev) => ({
        anchorId: resolvedAnchor,
        chapterLabel: target.dataset.pfChapter || prev.chapterLabel,
        projectLabel: target.dataset.pfProjectLabel || null,
        projectTitle: target.dataset.pfProjectTitle || null,
      }))
      // Guard against transient scroll-tracking overwrites while `content-visibility: auto` settles
      anchorLockUntilRef.current = Date.now() + 700

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const scrollBehavior = reduced ? 'auto' : behavior
      target.scrollIntoView({ behavior: scrollBehavior, block: 'start' })

      if (scrollBehavior === 'auto') {
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            if (!target.isConnected) return
            const rect = target.getBoundingClientRect()
            if (Math.abs(rect.top) > 140) {
              target.scrollIntoView({ behavior: 'auto', block: 'start' })
            }
          }, 120)
        })
      }
    }
  }, [])

  const updateUrlHash = useCallback((anchorId, { push = false } = {}) => {
    if (typeof window === 'undefined' || !anchorId) return
    const clean = String(anchorId).replace(/^#/, '')
    try {
      if (clean) {
        window.localStorage.setItem(PREF_ANCHOR_KEY, clean)
      }
    } catch {
      // Ignore storage errors
    }

    const url = new URL(window.location.href)
    const nextHash = (!clean || clean === 'cover') ? '' : `#${clean}`
    if (url.hash === nextHash) return
    url.hash = nextHash
    if (push) {
      window.history.pushState(window.history.state, '', url)
    } else {
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])

  // Detect responsive viewport tier & initialize preferred reading mode cleanly on mount
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const computeTier = () => readerTier(window.innerWidth, window.innerHeight, window.matchMedia('(pointer: coarse)').matches)
    const initialTier = computeTier()
    const params = new URLSearchParams(window.location.search)
    const queryView = params.get('view')
    const isDebug = params.get('debug') === 'editorial'
      && process.env.NODE_ENV !== 'production'

    const frame = window.requestAnimationFrame(() => {
      setViewportTier(initialTier)
      setInitialized(true)
      setDebugMode(isDebug)

      let savedView = null
      try {
        savedView = window.localStorage.getItem(PREF_VIEW_KEY)
      } catch {
        savedView = null
      }

      let resolvedMode = initialTier === 'desktop'
        ? 'magazine'
        : initialTier === 'tablet'
          ? 'single'
          : 'reading'

      if (queryView === 'magazine' || queryView === 'single' || queryView === 'reading') {
        resolvedMode = initialTier === 'mobile' ? 'reading' : initialTier === 'tablet' && queryView === 'magazine' ? 'single' : queryView
      } else if (savedView === 'magazine' || savedView === 'single' || savedView === 'reading') {
        if (!(initialTier === 'mobile' && savedView !== 'reading') && !(initialTier === 'tablet' && savedView === 'magazine')) {
          resolvedMode = savedView
        }
      }

      setViewMode(resolvedMode)

      // Resolve initial hash anchor (e.g. `#2025`, `#ed-solaris`, `#2026-matriz`)
      const hash = window.location.hash.slice(1).trim()
      if (resolvedMode === 'reading') {
        if (hash) {
          const entry = spreads[Math.floor(findPageIndexByAnchor(spreads, hash) / 2)]
          const anchor = entry?.projectAnchorId || entry?.chapter?.anchorId || entry?.kind
          window.requestAnimationFrame(() => scrollToAnchor(anchor, 'auto'))
        }
      } else {
        let anchor = hash
        try {
          const saved = JSON.parse(window.localStorage.getItem('fb-magazine-position'))
          if (!anchor && saved?.id) {
            const found = spreads.flatMap(pair => pair.pages).find(page => page.id === saved.id)
            anchor = found?.anchorId || saved.project
          }
        } catch { /* Private browsing or corrupt preferences. */ }
        setPageIndex(findPageIndexByAnchor(spreads, anchor))
      }
    })

    let previousTier = initialTier
    const onResize = () => {
      const tier = computeTier()
      if (tier === previousTier) return
      previousTier = tier
      setViewportTier(tier)
      if (tier === 'mobile' && window.document.querySelector('.pf-mag-shell')) {
        const visible = window.document.querySelector('[data-current] [data-page]')
        const pair = spreads[Math.floor((Number(visible?.dataset.page) - 1) / 2)]
        const anchor = pair?.projectAnchorId || pair?.chapter?.anchorId || pair?.kind
        setViewMode('reading')
        window.requestAnimationFrame(() => scrollToAnchor(anchor, 'auto'))
      } else if (tier === 'tablet') {
        setViewMode((prev) => (prev === 'magazine' ? 'single' : prev))
      } else if (tier === 'desktop' && queryView !== 'single') {
        try {
          if (window.localStorage.getItem(PREF_VIEW_KEY) !== 'single') {
            setViewMode(prev => prev === 'single' ? 'magazine' : prev)
          }
        } catch { /* Keep the current mode. */ }
      }
    }

    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [setViewMode, setPageIndex, spreads, scrollToAnchor])

  // Sync active reading position & scroll progress in Reading Mode
  useEffect(() => {
    if (viewMode !== 'reading' || typeof window === 'undefined') return undefined

    let rafId = null
    const computeReadingPosition = () => {
      rafId = null
      const scrollTop = window.scrollY
      const maxScroll = Math.max(1, window.document.documentElement.scrollHeight - window.innerHeight)
      setReadingProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)))

      if (Date.now() < anchorLockUntilRef.current) {
        return
      }

      const nodes = [...window.document.querySelectorAll('[data-pf-section]')]
      if (!nodes.length) return

      const readingLine = Math.min(window.innerHeight * 0.28, 260)
      let current = nodes[0]
      for (const node of nodes) {
        const rect = node.getBoundingClientRect()
        if (rect.top <= readingLine) {
          current = node
        }
      }

      const anchorId = current.dataset.pfSection || 'cover'
      const chapterLabel = current.dataset.pfChapter || portfolioDoc.metadata.chronologicalRange
      const projectLabel = current.dataset.pfProjectLabel || null
      const projectTitle = current.dataset.pfProjectTitle || null

      setActiveState((prev) => (
        prev.anchorId === anchorId
        && prev.chapterLabel === chapterLabel
        && prev.projectLabel === projectLabel
        && prev.projectTitle === projectTitle
          ? prev
          : { anchorId, chapterLabel, projectLabel, projectTitle }
      ))
    }

    const schedule = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(computeReadingPosition)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [viewMode, portfolioDoc.metadata.chronologicalRange])

  const current = spreads[Math.floor(pageIndex / 2)] || spreads[0]
  const page = current?.pages[pageIndex % 2]
  useLayoutEffect(() => {
    if (!initialized || viewMode === 'reading' || !page) return
    try {
      window.localStorage.setItem('fb-magazine-position', JSON.stringify({ id: page.id, project: page.projectId }))
    } catch { /* Storage is optional. */ }
  }, [initialized, page, viewMode])

  const navigateToAnchor = useCallback((anchorId) => {
    const clean = String(anchorId || '').replace(/^#/, '')
    if (!clean) return

    updateUrlHash(clean, { push: true })

    if (viewMode !== 'reading') {
      const nextIndex = findPageIndexByAnchor(spreads, clean)
      setPageIndex(nextIndex)
      return
    }

    scrollToAnchor(clean, 'smooth')
  }, [viewMode, spreads, setPageIndex, scrollToAnchor, updateUrlHash])

  // Handle browser hashchange & Back/Forward popstate events seamlessly
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const syncFromLocation = () => {
      const hash = window.location.hash.slice(1).trim() || 'cover'
      if (viewMode !== 'reading') {
        setPageIndex(findPageIndexByAnchor(spreads, hash))
      } else if (hash === 'cover') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      } else {
        const entry = spreads[Math.floor(findPageIndexByAnchor(spreads, hash) / 2)]
        const anchor = entry?.projectAnchorId || entry?.chapter?.anchorId || entry?.kind
        window.requestAnimationFrame(() => scrollToAnchor(anchor, 'auto'))
      }
    }
    window.addEventListener('hashchange', syncFromLocation)
    window.addEventListener('popstate', syncFromLocation)
    return () => {
      window.removeEventListener('hashchange', syncFromLocation)
      window.removeEventListener('popstate', syncFromLocation)
    }
  }, [viewMode, spreads, setPageIndex, scrollToAnchor])

  const persistViewMode = useCallback((mode) => {
    try {
      window.localStorage.setItem(PREF_VIEW_KEY, mode)
    } catch {
      // Ignore storage errors
    }
  }, [])

  return {
    viewportTier,
    canUseSpread: viewportTier === 'desktop',
    debugMode,
    readingProgress,
    activeState: viewMode === 'reading' ? activeState : {
      anchorId: current?.projectAnchorId || current?.chapter?.anchorId || current?.kind,
      chapterLabel: current?.chapterLabel,
      projectTitle: current?.projectTitle,
    },
    navigateToAnchor,
    scrollToAnchor,
    updateUrlHash,
    persistViewMode,
  }
}
