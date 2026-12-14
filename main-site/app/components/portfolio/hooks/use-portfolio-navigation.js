'use client'

import { useCallback, useEffect, useState } from 'react'
import { findSpreadIndexByAnchor } from '@/lib/portfolio'

/**
 * Manages Reading Mode scroll tracking, deep-link hash synchronization
 * (`/portfolio#2026`, `/portfolio#2026-matriz`), responsive Spread Mode
 * eligibility, and logical position preservation across view mode switches.
 */
export function usePortfolioNavigation({ document: portfolioDoc, spreads, viewMode, spreadIndex, setSpreadIndex }) {
  const [canUseSpread, setCanUseSpread] = useState(false)
  const [readingProgress, setReadingProgress] = useState(0)
  const [activeState, setActiveState] = useState(() => ({
    anchorId: 'cover',
    chapterLabel: portfolioDoc.metadata.chronologicalRange,
    projectLabel: null,
    projectTitle: null,
  }))

  // Detect whether viewport is wide enough for comfortable two-page Spread Mode
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mediaQuery = window.matchMedia('(min-width: 960px)')
    const syncCapability = () => setCanUseSpread(mediaQuery.matches)
    syncCapability()
    mediaQuery.addEventListener('change', syncCapability)
    return () => mediaQuery.removeEventListener('change', syncCapability)
  }, [])

  // Sync active reading location & scroll progress in Reading Mode
  useEffect(() => {
    if (viewMode !== 'reading' || typeof window === 'undefined') return undefined

    let rafId = null
    const computeReadingPosition = () => {
      rafId = null
      const scrollTop = window.scrollY
      const maxScroll = Math.max(1, window.document.documentElement.scrollHeight - window.innerHeight)
      setReadingProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)))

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

  // Keep active location & progress synchronized while turning spreads
  useEffect(() => {
    if (viewMode !== 'spread' || !spreads.length) return
    const current = spreads[spreadIndex] || spreads[0]
    if (!current) return

    const frame = window.requestAnimationFrame(() => {
      setReadingProgress(spreads.length > 1 ? spreadIndex / (spreads.length - 1) : 1)
      setActiveState({
        anchorId: current.projectAnchorId || current.anchorId || 'cover',
        chapterLabel: current.chapterLabel || portfolioDoc.metadata.chronologicalRange,
        projectLabel: current.project
          ? `${String(current.project.chapterProjectIndex).padStart(2, '0')}`
          : null,
        projectTitle: current.projectTitle || null,
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [viewMode, spreadIndex, spreads, portfolioDoc.metadata.chronologicalRange])

  const scrollToAnchor = useCallback((anchorId, behavior = 'smooth') => {
    if (typeof window === 'undefined') return
    const clean = String(anchorId || '').replace(/^#/, '')
    if (!clean) return

    const target = window.document.getElementById(clean)
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: reduced ? 'auto' : behavior, block: 'start' })
    }
  }, [])

  const updateUrlHash = useCallback((anchorId) => {
    if (typeof window === 'undefined' || !anchorId) return
    const clean = String(anchorId).replace(/^#/, '')
    if (!clean || clean === 'cover') {
      const url = new URL(window.location.href)
      url.hash = ''
      window.history.replaceState(window.history.state, '', url)
      return
    }
    const url = new URL(window.location.href)
    url.hash = clean
    window.history.replaceState(window.history.state, '', url)
  }, [])

  const navigateToAnchor = useCallback((anchorId) => {
    const clean = String(anchorId || '').replace(/^#/, '')
    if (!clean) return

    updateUrlHash(clean)

    if (viewMode === 'spread') {
      const nextIndex = findSpreadIndexByAnchor(spreads, clean)
      setSpreadIndex(nextIndex)
      return
    }

    scrollToAnchor(clean, 'smooth')
  }, [viewMode, spreads, setSpreadIndex, scrollToAnchor, updateUrlHash])

  // Handle initial deep-link hash on mount and browser hashchange
  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const handleHash = () => {
      const hash = window.location.hash.replace(/^#/, '').trim()
      if (!hash) return
      if (viewMode === 'spread') {
        setSpreadIndex(findSpreadIndexByAnchor(spreads, hash))
      } else {
        window.requestAnimationFrame(() => scrollToAnchor(hash, 'auto'))
      }
    }

    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [viewMode, spreads, setSpreadIndex, scrollToAnchor])

  return {
    canUseSpread,
    readingProgress,
    activeState,
    navigateToAnchor,
    scrollToAnchor,
    updateUrlHash,
  }
}
