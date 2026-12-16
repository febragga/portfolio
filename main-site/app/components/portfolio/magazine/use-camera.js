import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PAGE } from '@/lib/portfolio/engine/magazine-layout'

const centered = { x: 0, y: 0, zoom: 1 }
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value))

export function useCamera(stage, single, immersive, widthFit, index) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [saved, setSaved] = useState(centered)
  const width = PAGE.width * (single ? 1 : 2)
  const fit = Math.min(size.width / width, size.height / PAGE.height)
  const base = widthFit ? size.width / width : fit
  const key = [base, index, single, immersive, widthFit, size.height].join('/')
  const initial = { ...centered, y: widthFit ? Math.max(0, (PAGE.height * base - size.height) / 2) : 0 }
  const position = saved.key === key ? saved : initial
  const setPosition = value => setSaved({ ...value, key })
  const scale = position.zoom * base
  const limitX = Math.max(0, (width * scale - size.width) / 2)
  const limitY = Math.max(0, (PAGE.height * scale - size.height) / 2)
  const x = clamp(position.x, limitX)
  const y = clamp(position.y, limitY)

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize(prev => prev.width === width && prev.height === height ? prev : { width, height })
    })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [stage])

  const reset = () => setPosition(initial)
  const zoom = (factor, point, shiftX = 0, shiftY = 0) => {
    const next = Math.max(0.5, Math.min(4, position.zoom * factor))
    const ratio = next / position.zoom
    const rect = stage.current.getBoundingClientRect()
    const dx = point ? point.clientX - rect.left - rect.width / 2 : 0
    const dy = point ? point.clientY - rect.top - rect.height / 2 : 0
    setPosition({ zoom: next, x: dx + (x - dx) * ratio + shiftX, y: dy + (y - dy) * ratio + shiftY })
  }
  const pan = (dx, dy) => {
    setPosition({ zoom: position.zoom, x: clamp(x + dx, limitX), y: clamp(y + dy, limitY) })
  }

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
    viewport: [size.width, size.height, single, immersive, widthFit, scale].join('/'),
    panning: limitX > 0.5 || limitY > 0.5, reset, pan, zoom, ratio: position.zoom, scale, width,
  }
}

function pinch(points) {
  const [a, b] = points.values()
  return {
    clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2,
    distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
  }
}

export function useGestures(book, camera, turn, instant) {
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const suppress = useRef(false)
  useLayoutEffect(() => {
    const points = pointers.current
    return () => { points.clear(); gesture.current = null }
  }, [camera.width])

  function down(e) {
    if (e.button !== 0 || e.target.closest('video, input, .pf-plate__video-frame')) return
    const points = pointers.current
    if (e.isPrimary) points.clear()
    points.set(e.pointerId, e.nativeEvent)
    suppress.current = false
    if (points.size >= 2) {
      turn.cancel()
      suppress.current = true
      gesture.current = { pinch: pinch(points) }
      for (const id of points.keys()) e.currentTarget.setPointerCapture(id)
      return
    }
    const rect = book.current.getBoundingClientRect()
    const offset = e.clientX - rect.left
    const edge = Math.min(42, rect.width * 0.075)
    const inside = offset >= 0 && offset <= rect.width && e.clientY >= rect.top && e.clientY <= rect.bottom
    const dir = inside && offset < edge ? -1 : inside && offset > rect.width - edge ? 1 : 0
    const interactive = e.target.closest('button,a,select,[contenteditable]')
    const image = e.target.closest('.pf-plate__inspect-trigger')
    if (!camera.panning && ((interactive && !image) || (!dir && e.pointerType !== 'touch'))) return
    gesture.current = {
      x: e.clientX, y: e.clientY, time: e.timeStamp, dir, distance: rect.width,
      corner: e.clientY < rect.top + rect.height / 2 ? -1 : 1,
      pan: camera.panning, image,
    }
    if ((dir && !image) || camera.panning) {
      e.preventDefault()
      if (!interactive) e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  function move(e) {
    const g = gesture.current
    const points = pointers.current
    if (!g || !points.has(e.pointerId)) return
    points.set(e.pointerId, e.nativeEvent)
    if (g.pinch) {
      if (points.size < 2) return
      const next = pinch(points)
      camera.zoom(next.distance / g.pinch.distance, g.pinch, next.clientX - g.pinch.clientX, next.clientY - g.pinch.clientY)
      g.pinch = next
      return
    }
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (!g.moved && Math.hypot(dx, dy) < 6) return
    if (!g.moved && !g.pan) {
      if (Math.abs(dx) <= Math.abs(dy) * 1.3 || window.getSelection()?.type === 'Range') {
        gesture.current = null
        return
      }
      g.dir ||= -Math.sign(dx)
      turn.start(g.dir, true, g.corner)
    }
    if (!g.moved) e.currentTarget.setPointerCapture(e.pointerId)
    suppress.current = g.moved = true
    if (g.pan) {
      camera.pan(dx, dy)
      g.x = e.clientX
      g.y = e.clientY
    } else turn.drag(-g.dir * dx / g.distance)
  }

  function end(e) {
    const points = pointers.current
    if (!points.delete(e.pointerId)) return
    const g = gesture.current
    gesture.current = null
    if (!g || g.pan || g.pinch) return
    if (e.type === 'pointercancel') {
      turn.release(false)
      return
    }
    if (!g.moved) {
      if (g.dir && !g.image) turn.start(g.dir)
      return
    }
    const distance = (g.x - e.clientX) * g.dir
    const commit = distance > g.distance * 0.32 || (distance > 54 && distance / (e.timeStamp - g.time) > 0.55)
    if (instant && commit) turn.start(g.dir)
    else turn.release(commit)
  }
  return {
    onPointerDown: down, onPointerMove: move, onPointerUp: end, onPointerCancel: end,
    onClickCapture(e) {
      if (suppress.current && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    onDragStart(e) { if (gesture.current) e.preventDefault() },
  }
}
