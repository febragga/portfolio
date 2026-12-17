import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PAGE } from '@/lib/portfolio/engine/magazine-layout'
import { clearance } from './book-volume'

const centered = { x: 0, y: null, zoom: 1 }
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value))

export function useCamera(stage, single, widthFit) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [position, setPosition] = useState(centered)
  // Locale routes can remount the viewer. Save only on departure, never
  // in the high-frequency pinch/pan path or across independent tabs.
  const latest = useRef(position)
  useLayoutEffect(() => { latest.current = position }, [position])
  useLayoutEffect(() => {
    const key = 'fb-magazine-camera'
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(sessionStorage.getItem(key))
        if (Number.isFinite(saved?.zoom) && saved.zoom >= 0.5 && saved.zoom <= 4
          && Number.isFinite(saved.x) && (saved.y === null || Number.isFinite(saved.y))) {
          setPosition(saved)
        }
      } catch { /* Storage is optional. */ }
    })
    function save() {
      try { sessionStorage.setItem(key, JSON.stringify(latest.current)) } catch { /* Private browsing. */ }
    }
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [])
  const width = PAGE.width * (single ? 1 : 2)
  const outerWidth = width + 2 * clearance.x
  const outerHeight = PAGE.height + 2 * clearance.y
  const fitWidth = size.width / outerWidth
  const base = widthFit ? fitWidth : Math.min(fitWidth, size.height / outerHeight)

  // Store offsets as fractions of the book. Project into the current stage
  // on resize. A null ordinate follows the top of an untouched width fit.
  function project({ zoom, x, y }) {
    const scale = zoom * base
    const limitX = Math.max(0, (outerWidth * scale - size.width) / 2)
    const limitY = Math.max(0, (outerHeight * scale - size.height) / 2)
    return {
      scale, limitX, limitY,
      x: clamp(x * width * scale, limitX),
      y: y === null && widthFit ? limitY : clamp((y ?? 0) * PAGE.height * scale, limitY),
    }
  }
  const { x, y, scale, limitX, limitY } = project(position)

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize(prev => prev.width === width && prev.height === height ? prev : { width, height })
    })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [stage])

  const reset = () => setPosition(centered)
  const zoom = (factor, point, shiftX = 0, shiftY = 0) => {
    const rect = point && stage.current.getBoundingClientRect()
    const dx = point ? point.clientX - rect.left - rect.width / 2 : 0
    const dy = point ? point.clientY - rect.top - rect.height / 2 : 0
    setPosition(prev => {
      if (!base) return prev
      const current = project(prev)
      const next = Math.max(0.5, Math.min(4, prev.zoom * factor))
      const ratio = next / prev.zoom
      const bounds = project({ ...prev, zoom: next })
      return {
        zoom: next,
        x: clamp(dx + (current.x - dx) * ratio + shiftX, bounds.limitX) / (width * bounds.scale),
        y: clamp(dy + (current.y - dy) * ratio + shiftY, bounds.limitY) / (PAGE.height * bounds.scale),
      }
    })
  }
  const pan = (dx, dy) => zoom(1, null, dx, dy)

  useEffect(() => {
    const el = stage.current
    const wheel = event => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault()
        zoom(Math.exp(-event.deltaY * 0.006), event)
      } else if (limitX || limitY) {
        event.preventDefault()
        pan(-event.deltaX, -event.deltaY)
      }
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  return {
    transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`,
    viewport: [size.width, size.height, single].join('/'),
    panning: limitX > 0.5 || limitY > 0.5, reset, pan, zoom, ratio: position.zoom, width,
  }
}
