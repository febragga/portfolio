'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { findSpreadIndexByAnchor } from '@/lib/portfolio'

const PREF_VIEW_KEY = 'fb-portfolio-view-mode'
const PREF_ANCHOR_KEY = 'fb-portfolio-last-anchor'

/**
 * Manages responsive viewport tier (`desktop` >= 1024px -> Magazine Mode default,
 * `tablet` 640-1023px -> Single Page Mode default, `mobile` < 640px -> Reading Mode default),
 * Reading Mode scroll tracking, stable deep links (`/portfolio#2026`, `/portfolio#ed-solaris`,
 * `/portfolio?view=magazine`), and local preference persistence.
 */
export function usePortfolioNavigation({
  document: portfolioDoc,
  spreads,
  viewMode,
  setViewMode,
  spreadIndex,
  setSpreadIndex,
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
      if (clean && clean !== 'cover') {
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

    const computeTier = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop'
      if (window.matchMedia('(min-width: 640px)').matches) return 'tablet'
      return 'mobile'
    }

    const initialTier = computeTier()
    const params = new URLSearchParams(window.location.search)
    const queryView = params.get('view')
    const isDebug = params.get('debug') === 'editorial'
      && (process.env.NODE_ENV !== 'production' || params.get('allow') === '1')

    const frame = window.requestAnimationFrame(() => {
      setViewportTier(initialTier)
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
        resolvedMode = initialTier === 'mobile' && queryView === 'magazine' ? 'reading' : queryView
      } else if (savedView === 'magazine' || savedView === 'single' || savedView === 'reading') {
        if (!(initialTier === 'mobile' && savedView !== 'reading') && !(initialTier === 'tablet' && savedView === 'magazine')) {
          resolvedMode = savedView
        }
      }

      setViewMode(resolvedMode)

      // Resolve initial hash anchor (e.g. `#2025`, `#ed-solaris`, `#2026-matriz`)
      const hash = window.location.hash.replace(/^#/, '').trim()
      if (hash) {
        if (resolvedMode === 'reading') {
          window.requestAnimationFrame(() => scrollToAnchor(hash, 'auto'))
        } else {
          setSpreadIndex(findSpreadIndexByAnchor(spreads, hash))
        }
      }
    })

    const onResize = () => {
      const tier = computeTier()
      setViewportTier(tier)
      if (tier === 'mobile') {
        setViewMode('reading')
      } else if (tier === 'tablet') {
        setViewMode((prev) => (prev === 'magazine' ? 'single' : prev))
      }
    }

    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [setViewMode, setSpreadIndex, spreads, scrollToAnchor])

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

  // Keep active location & progress synchronized in Magazine / Single Page modes
  useEffect(() => {
    if (viewMode === 'reading' || !spreads.length) return undefined
    const current = spreads[spreadIndex] || spreads[0]
    if (!current) return undefined

    const frame = window.requestAnimationFrame(() => {
      setReadingProgress(spreads.length > 1 ? spreadIndex / (spreads.length - 1) : 1)
      setActiveState({
        anchorId: current.projectAnchorId || current.anchorId || 'cover',
        chapterLabel: current.chapterLabel || portfolioDoc.metadata.chronologicalRange,
        projectLabel: current.project
          ? String(current.project.chapterProjectIndex).padStart(2, '0')
          : null,
        projectTitle: current.projectTitle || null,
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [viewMode, spreadIndex, spreads, portfolioDoc.metadata.chronologicalRange])

  const navigateToAnchor = useCallback((anchorId) => {
    const clean = String(anchorId || '').replace(/^#/, '')
    if (!clean) return

    updateUrlHash(clean, { push: true })

    if (viewMode !== 'reading') {
      const nextIndex = findSpreadIndexByAnchor(spreads, clean)
      setSpreadIndex(nextIndex)
      return
    }

    scrollToAnchor(clean, 'smooth')
  }, [viewMode, spreads, setSpreadIndex, scrollToAnchor, updateUrlHash])

  // Handle browser hashchange & Back/Forward popstate events seamlessly
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const syncFromLocation = () => {
      const hash = window.location.hash.replace(/^#/, '').trim() || 'cover'
      if (viewMode !== 'reading') {
        setSpreadIndex(findSpreadIndexByAnchor(spreads, hash))
      } else if (hash === 'cover') {
        window.scrollTo({ top: 0, behavior: 'auto' })
      } else {
        window.requestAnimationFrame(() => scrollToAnchor(hash, 'auto'))
      }
    }
    window.addEventListener('hashchange', syncFromLocation)
    window.addEventListener('popstate', syncFromLocation)
    return () => {
      window.removeEventListener('hashchange', syncFromLocation)
      window.removeEventListener('popstate', syncFromLocation)
    }
  }, [viewMode, spreads, setSpreadIndex, scrollToAnchor])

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
    activeState,
    navigateToAnchor,
    scrollToAnchor,
    updateUrlHash,
    persistViewMode,
  }
}
