import { useLayoutEffect, useRef } from 'react'

function pinch(points) {
  const [a, b] = points.values()
  return {
    clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2,
    distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
  }
}

function edgeAt(x, y, rect, stage) {
  if (y < rect.top || y > rect.bottom) return 0
  const edge = Math.min(42, rect.width * 0.075)
  const left = Math.max(rect.left, stage.left)
  const right = Math.min(rect.right, stage.right)
  if (x < left || x > right) return 0
  if (x - left < (rect.left < left ? 28 : edge)) return -1
  if (right - x < (rect.right > right ? 28 : edge)) return 1
  return 0
}

export function useGestures(book, camera, turn, instant, blocked) {
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const suppress = useRef(false)
  useLayoutEffect(() => {
    const points = pointers.current
    const reset = () => { points.clear(); gesture.current = null }
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('blur', reset)
      reset()
    }
  }, [camera.viewport, blocked])

  function down(e) {
    if (blocked || e.button !== 0 || e.target.closest('video,input,select,textarea,[contenteditable],.pf-plate__video-frame')) return
    const points = pointers.current
    if (e.isPrimary) points.clear()
    points.set(e.pointerId, e.nativeEvent)
    suppress.current = false
    if (points.size >= 2) {
      if (gesture.current?.kind === 'turn') turn.release(false)
      suppress.current = true
      gesture.current = { kind: 'pinch', center: pinch(points) }
      for (const id of points.keys()) e.currentTarget.setPointerCapture(id)
      return
    }
    const rect = book.current.getBoundingClientRect()
    const stage = e.currentTarget.getBoundingClientRect()
    const dir = edgeAt(e.clientX, e.clientY, rect, stage)
    const interactive = e.target.closest('button,a')
    const touch = e.pointerType === 'touch'
    gesture.current = null
    if (!touch && !camera.panning && (!dir || (interactive && !interactive.matches('.pf-plate__inspect-trigger')))) return
    gesture.current = {
      kind: 'pending', x: e.clientX, y: e.clientY, time: e.timeStamp,
      dir, interactive, distance: Math.min(stage.width, rect.width),
      corner: e.clientY < rect.top + rect.height / 2 ? -1 : 1,
    }
    if (dir && !interactive && !touch) {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  function move(e) {
    const g = gesture.current
    const points = pointers.current
    if (!g || !points.has(e.pointerId)) return
    points.set(e.pointerId, e.nativeEvent)
    if (g.kind === 'pinch') {
      if (points.size !== 2) return
      const next = pinch(points)
      camera.zoom(next.distance / g.center.distance, g.center, next.clientX - g.center.clientX, next.clientY - g.center.clientY)
      g.center = next
      return
    }
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (g.kind === 'pending') {
      if (Math.hypot(dx, dy) < 6) return
      if (window.getSelection()?.type === 'Range') {
        gesture.current = null
        return
      }
      const horizontal = Math.abs(dx) > Math.abs(dy) * 1.3
      const inward = g.dir && dx * g.dir < 0
      if (horizontal && (inward || (!camera.panning && !g.dir))) {
        g.dir ||= -Math.sign(dx)
        g.kind = 'turn'
        turn.start(g.dir, true, g.corner)
      } else if (camera.panning) g.kind = 'pan'
      else g.kind = 'ignore'
      suppress.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (g.kind === 'pan') {
      camera.pan(dx, dy)
      g.x = e.clientX
      g.y = e.clientY
    } else if (g.kind === 'turn') turn.drag(-g.dir * dx / g.distance)
  }

  function end(e) {
    const points = pointers.current
    if (!points.delete(e.pointerId)) return
    const g = gesture.current
    gesture.current = null
    if (!g) return
    const released = e.type === 'pointerup'
    if (g.kind === 'pending' && released && g.dir && !g.interactive && window.getSelection()?.type !== 'Range') {
      turn.start(g.dir)
    }
    if (g.kind !== 'turn') return
    const distance = (g.x - e.clientX) * g.dir
    const commit = released && (distance > g.distance * 0.32 || (distance > 54 && distance / (e.timeStamp - g.time) > 0.55))
    if (instant && commit) turn.start(g.dir)
    else turn.release(commit)
  }
  return {
    onPointerDown: down, onPointerMove: move, onPointerUp: end, onPointerCancel: end,
    onLostPointerCapture(e) { if (e.target === e.currentTarget) end(e) },
    onClickCapture(e) {
      if (suppress.current && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    onDragStart(e) { if (gesture.current) e.preventDefault() },
  }
}
