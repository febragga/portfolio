'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Dialog } from '@base-ui/react/dialog'
import NumberFlow from '@number-flow/react'
import { useLocale } from '@/components/locale-provider'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const INITIAL_VIEW = { scale: 1, x: 0, y: 0 }

/**
 * Architectural Plate Lightbox — High-resolution image & technical drawing
 * inspector built on Base UI Dialog.
 *
 * Features:
 * - Zoom 100%–500% via wheel, pinch, double-click, toolbar buttons, and +/-/0 keys.
 * - Direct DOM transform pan during pointer drag (zero React re-renders per frame).
 * - Native Fullscreen API toggle.
 * - Preserves original aspect ratios and never inverts or filters drawings.
 */
export default function PortfolioLightbox({
  open,
  onOpenChange,
  items = [],
  activeIndex = 0,
  onChangeIndex,
}) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const lb = p.lightbox
  const closeButtonRef = useRef(null)
  const dialogContainerRef = useRef(null)
  const viewportRef = useRef(null)
  const canvasRef = useRef(null)
  const viewRef = useRef(INITIAL_VIEW)
  const pointersRef = useRef(new Map())
  const gestureRef = useRef({ pan: null, pinch: null })

  const [zoomPercent, setZoomPercent] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const currentItem = items[activeIndex] || null
  const isDrawing = Boolean(currentItem?.isTechnical || currentItem?.isResearch)

  const applyTransform = useCallback((nextView, syncZoomState = true) => {
    const scale = clamp(nextView.scale, 1, 5)
    const bounds = viewportRef.current?.getBoundingClientRect()
    let x = 0
    let y = 0
    if (bounds && scale > 1) {
      const maxX = bounds.width * (scale - 1) * 0.55
      const maxY = bounds.height * (scale - 1) * 0.55
      x = clamp(nextView.x, -maxX, maxX)
      y = clamp(nextView.y, -maxY, maxY)
    }

    const constrained = { scale, x, y }
    viewRef.current = constrained

    if (canvasRef.current) {
      canvasRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
    }

    if (syncZoomState) {
      const nextPercent = Math.round(scale * 100)
      setZoomPercent((prev) => (prev === nextPercent ? prev : nextPercent))
    }
  }, [])

  const resetView = useCallback(() => {
    applyTransform(INITIAL_VIEW, true)
  }, [applyTransform])

  const relativePoint = (clientX, clientY) => {
    const bounds = viewportRef.current?.getBoundingClientRect()
    if (!bounds) return { x: 0, y: 0 }
    return {
      x: clientX - bounds.left - bounds.width / 2,
      y: clientY - bounds.top - bounds.height / 2,
    }
  }

  const zoomTo = useCallback((requestedScale, clientX, clientY) => {
    const current = viewRef.current
    const scale = clamp(requestedScale, 1, 5)
    const point = Number.isFinite(clientX) ? relativePoint(clientX, clientY) : { x: 0, y: 0 }
    const ratio = scale / current.scale
    applyTransform(
      {
        scale,
        x: point.x - (point.x - current.x) * ratio,
        y: point.y - (point.y - current.y) * ratio,
      },
      true,
    )
  }, [applyTransform])

  const stepPlate = useCallback((delta) => {
    if (!items.length) return
    const next = (activeIndex + delta + items.length) % items.length
    onChangeIndex(next)
  }, [activeIndex, items.length, onChangeIndex])

  // Reset zoom/pan whenever active plate changes or dialog opens
  useEffect(() => {
    if (!open) return undefined
    const frame = window.requestAnimationFrame(() => {
      resetView()
      pointersRef.current.clear()
      gestureRef.current = { pan: null, pinch: null }
      setShowHint(true)
    })
    const timer = window.setTimeout(() => setShowHint(false), 2400)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [open, activeIndex, resetView])

  // Attach non-passive wheel listener for smooth zoom
  useEffect(() => {
    const viewport = viewportRef.current
    if (!open || !viewport) return undefined

    const handleWheel = (event) => {
      event.preventDefault()
      const factor = Math.exp(-event.deltaY * 0.0016)
      zoomTo(viewRef.current.scale * factor, event.clientX, event.clientY)
    }

    viewport.addEventListener('wheel', handleWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', handleWheel)
  }, [open, activeIndex, zoomTo])

  // Track native fullscreen changes
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(window.document.fullscreenElement))
    }
    window.document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => window.document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  const toggleFullscreen = async () => {
    if (typeof window === 'undefined') return
    try {
      if (window.document.fullscreenElement) {
        await window.document.exitFullscreen()
      } else if (dialogContainerRef.current?.requestFullscreen) {
        await dialogContainerRef.current.requestFullscreen()
      }
    } catch {
      // Fullscreen API may be restricted in some environments
    }
  }

  const handlePointerDown = (event) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const points = [...pointersRef.current.values()]

    if (points.length === 1) {
      gestureRef.current = {
        pan: { pointerId: event.pointerId, x: event.clientX, y: event.clientY, view: viewRef.current },
        pinch: null,
      }
    } else if (points.length === 2) {
      const [a, b] = points
      gestureRef.current = {
        pan: null,
        pinch: {
          distance: Math.hypot(b.x - a.x, b.y - a.y) || 1,
          midpoint: relativePoint((a.x + b.x) / 2, (a.y + b.y) / 2),
          view: viewRef.current,
        },
      }
    }
  }

  const handlePointerMove = (event) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const points = [...pointersRef.current.values()]
    const gesture = gestureRef.current

    if (points.length === 2 && gesture.pinch) {
      const [a, b] = points
      const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const midpoint = relativePoint((a.x + b.x) / 2, (a.y + b.y) / 2)
      const scale = clamp(gesture.pinch.view.scale * (distance / gesture.pinch.distance), 1, 5)
      const ratio = scale / gesture.pinch.view.scale
      applyTransform(
        {
          scale,
          x: gesture.pinch.midpoint.x - (gesture.pinch.midpoint.x - gesture.pinch.view.x) * ratio + midpoint.x - gesture.pinch.midpoint.x,
          y: gesture.pinch.midpoint.y - (gesture.pinch.midpoint.y - gesture.pinch.view.y) * ratio + midpoint.y - gesture.pinch.midpoint.y,
        },
        true,
      )
      return
    }

    if (points.length === 1 && gesture.pan && viewRef.current.scale > 1) {
      // Direct DOM transform update during drag: zero React re-renders per frame
      applyTransform(
        {
          ...gesture.pan.view,
          x: gesture.pan.view.x + event.clientX - gesture.pan.x,
          y: gesture.pan.view.y + event.clientY - gesture.pan.y,
        },
        false,
      )
    }
  }

  const handlePointerEnd = (event) => {
    pointersRef.current.delete(event.pointerId)
    const remaining = [...pointersRef.current.entries()]
    if (remaining.length === 1) {
      const [pointerId, point] = remaining[0]
      gestureRef.current = {
        pan: { pointerId, x: point.x, y: point.y, view: viewRef.current },
        pinch: null,
      }
    } else {
      gestureRef.current = { pan: null, pinch: null }
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      zoomTo(viewRef.current.scale * 1.35)
      return
    }
    if (event.key === '-') {
      event.preventDefault()
      zoomTo(viewRef.current.scale / 1.35)
      return
    }
    if (event.key === '0') {
      event.preventDefault()
      resetView()
      return
    }
    if (viewRef.current.scale > 1 && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      const step = event.shiftKey ? 140 : 60
      const current = viewRef.current
      applyTransform(
        {
          ...current,
          x: current.x + (event.key === 'ArrowLeft' ? step : event.key === 'ArrowRight' ? -step : 0),
          y: current.y + (event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0),
        },
        false,
      )
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      stepPlate(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      stepPlate(1)
    }
  }

  if (!currentItem) return null

  const mediaKindLabel = p.mediaKinds[currentItem.mediaKind] || currentItem.mediaKind

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Popup
          ref={dialogContainerRef}
          className="pf-lightbox"
          aria-label={lb.ariaLabel}
          initialFocus={closeButtonRef}
          onKeyDown={handleKeyDown}
        >
          <header className="pf-lightbox__header">
            <div className="pf-lightbox__meta">
              <span className="technical-label technical-label--blue">
                {currentItem.archiveCode} · {mediaKindLabel}
              </span>
              <span className="pf-lightbox__title">
                {currentItem.projectTitle}
                {currentItem.title && currentItem.title !== currentItem.projectTitle
                  ? ` — ${currentItem.title}`
                  : ''}
              </span>
            </div>

            <div className="pf-lightbox__header-actions">
              <button
                type="button"
                className="pf-lightbox__btn technical-label"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? lb.fullscreenExit : lb.fullscreenEnter}
              </button>
              <button
                ref={closeButtonRef}
                type="button"
                className="pf-lightbox__btn technical-label"
                onClick={() => onOpenChange(false)}
                aria-label={lb.closeAria}
              >
                {lb.close} <span aria-hidden="true">×</span>
              </button>
            </div>
          </header>

          <div
            ref={viewportRef}
            className={`pf-lightbox__viewport ${isDrawing ? 'pf-lightbox__viewport--technical' : ''} ${zoomPercent > 100 ? 'is-zoomed' : ''}`}
            onDoubleClick={(event) => zoomTo(viewRef.current.scale > 1 ? 1 : 2.25, event.clientX, event.clientY)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={handlePointerEnd}
          >
            <div ref={canvasRef} className="pf-lightbox__canvas">
              <Image
                src={currentItem.encodedSrc || currentItem.src}
                alt={currentItem.alt || currentItem.title || currentItem.projectTitle}
                fill
                unoptimized={Boolean(currentItem.bypassOptimizer)}
                quality={94}
                sizes="100vw"
                draggable={false}
                className="pf-lightbox__image"
              />
            </div>

            <span className={`pf-lightbox__hint technical-label ${showHint ? 'is-visible' : ''}`} aria-hidden="true">
              {lb.panHint}
            </span>
          </div>

          <footer className="pf-lightbox__footer">
            <div className="pf-lightbox__zoom" role="group" aria-label={lb.zoomControlsAria}>
              <button
                type="button"
                className="pf-lightbox__icon-btn"
                aria-label={lb.zoomOut}
                onClick={() => zoomTo(viewRef.current.scale / 1.35)}
                disabled={zoomPercent <= 100}
              >
                −
              </button>
              <button
                type="button"
                className="pf-lightbox__zoom-reset technical-label"
                aria-label={`${lb.zoomReset}, ${zoomPercent}%`}
                onClick={resetView}
              >
                <NumberFlow value={zoomPercent} suffix="%" />
              </button>
              <button
                type="button"
                className="pf-lightbox__icon-btn"
                aria-label={lb.zoomIn}
                onClick={() => zoomTo(viewRef.current.scale * 1.35)}
                disabled={zoomPercent >= 500}
              >
                +
              </button>
            </div>

            <div className="pf-lightbox__nav">
              <span className="technical-label pf-lightbox__counter">
                <NumberFlow value={activeIndex + 1} format={{ minimumIntegerDigits: 2 }} />
                {' / '}
                {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="pf-lightbox__icon-btn"
                onClick={() => stepPlate(-1)}
                aria-label={lb.prev}
              >
                ←
              </button>
              <button
                type="button"
                className="pf-lightbox__icon-btn"
                onClick={() => stepPlate(1)}
                aria-label={lb.next}
              >
                →
              </button>
            </div>
          </footer>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
