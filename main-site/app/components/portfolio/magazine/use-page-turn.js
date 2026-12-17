import { useLayoutEffect, useRef, useState } from 'react'
import { paintVolume } from './book-volume'
import { flushSync } from 'react-dom'
import { PAGE } from '@/lib/portfolio/engine/magazine-layout'

const { width: W, height: H } = PAGE

// Coordinates relative to the binding. The back already reads left-to-right,
// so the two reflections (sheet and printed reverse) reduce to a rotation.
function fold({ front, back, shade, cast, dir, corner }, t) {
  const lift = Math.sin(Math.PI * t)
  const angle = dir * corner * 0.124 * lift
  const crease = W * (1 - t)
  const tilt = dir * Math.tan(angle) * H / 2
  const clip = (top, bottom) => dir > 0
    ? `polygon(0 0,${top}px 0,${bottom}px 100%,0 100%)`
    : `polygon(100% 0,${W - top}px 0,${W - bottom}px 100%,100% 100%)`
  front.style.clipPath = clip(crease + tilt, crease - tilt)
  back.style.clipPath = clip(W - crease - tilt, W - crease + tilt)
  const x = dir * crease * (1 + Math.cos(2 * angle))
  const y = dir * crease * Math.sin(2 * angle)
  back.style.transformOrigin = dir > 0 ? 'right center' : 'left center'
  back.style.transform = `translate3d(${x}px,${y}px,0) rotate(${2 * angle}rad)`
  // A variable-radius roll in the local coordinate system of the moving verso.
  shade.style.transform = `translateX(${-dir * crease}px) rotate(${-angle}rad) scaleX(${0.3 + lift})`
  cast.style.transform = `translateX(${dir * crease}px) rotate(${angle}rad) scaleX(${0.25 + lift})`
  shade.style.opacity = cast.style.opacity = String(Math.min(1, lift * 4))
}

function paint(turn, progress) {
  turn.progress = progress
  if (!turn.ready) return
  paintVolume(turn.stacks, turn.model, turn.fromLeaf + (turn.toLeaf - turn.fromLeaf) * progress)
  if (turn.mode === 'physical') fold(turn, progress)
  else {
    turn.outgoing.style.transform = `translate3d(${-100 * turn.dir * progress}%,0,0)`
    turn.incoming.style.transform = `translate3d(${100 * turn.dir * (1 - progress)}%,0,0)`
  }
}

function clear(turn, commit = false) {
  paintVolume(turn.stacks, turn.model, commit ? turn.toLeaf : turn.fromLeaf)
  cancelAnimationFrame(turn.raf)
  clearTimeout(turn.timeout)
  for (const el of [turn.front, turn.back, turn.incoming, turn.outgoing, turn.shade, turn.cast]) {
    if (el) el.removeAttribute('style')
  }
}

export function usePageTurn({ book, index, total, mode, onCommit, blocked, viewport, model, singlePage, reduced }) {
  const leafAt = i => model.positions[singlePage ? i : i * 2]
  const fromLeaf = leafAt(index)
  useLayoutEffect(() => {
    paintVolume(book.current.querySelectorAll('.mg-stack'), model, fromLeaf)
  }, [book, fromLeaf, model])

  const active = useRef(null)
  const slowTurns = useRef(0)
  const [target, setTarget] = useState(null)

  function phase(turn, state) {
    turn.phase = state
    book.current.setAttribute('data-phase', state)
  }

  function finish(turn, commit) {
    if (active.current !== turn) return
    phase(turn, commit ? 'committing' : 'cancelling')
    clear(turn, commit)
    active.current = null
    flushSync(() => {
      setTarget(null)
      if (commit) onCommit(turn.to)
    })
    phase(turn, 'idle')
  }

  function settle(turn, commit) {
    if (active.current !== turn) return
    turn.intent = commit ? 'commit' : 'cancel'
    if (!turn.ready) {
      if (!commit) finish(turn, false)
      return
    }
    phase(turn, commit ? 'animating' : 'cancelling')
    const from = turn.progress
    const distance = Number(commit) - from
    const duration = (turn.mode === 'physical' ? 475 : 225) * Math.sqrt(Math.abs(distance))
    let elapsed = 0
    let last
    let stalls = 0
    function tick(now) {
      if (active.current !== turn) return
      const delta = now - (last ?? now)
      if (delta > 55) stalls++
      // A cold compositor can miss several refreshes. Avoid skipping the fold midpoint.
      elapsed += Math.min(delta, 40)
      last = now
      const t = Math.min(1, elapsed / duration)
      const eased = from ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t)
      paint(turn, from + distance * eased)
      if (t < 1) turn.raf = requestAnimationFrame(tick)
      else {
        // A cold image or compositor must not permanently change the reader's preference.
        if (commit && turn.mode === 'physical') slowTurns.current = stalls >= 4 ? slowTurns.current + 1 : 0
        finish(turn, commit)
      }
    }
    if (!distance) finish(turn, commit)
    else turn.raf = requestAnimationFrame(tick)
  }

  function start(dir, drag = false, corner = 1) {
    const to = index + dir
    if (blocked || active.current || to < 0 || to >= total) return
    const reason = reduced ? 'reduced-motion' : mode !== 'physical' ? 'preference'
      : slowTurns.current >= 2 ? 'frame-stalls' : !CSS.supports('clip-path', 'polygon(0 0,100% 0,0 100%)') ? 'clip-path' : ''
    if (reason === 'frame-stalls') slowTurns.current = 0
    book.current.setAttribute('data-fallback', reason)
    if (reason && process.env.NODE_ENV === 'development') console.debug('[magazine]', reason)
    if (mode === 'instant') {
      if (!drag) onCommit(to)
      return
    }
    const turn = {
      to, dir, corner, progress: 0, ready: false, intent: drag ? 'drag' : 'commit',
      mode: reason ? 'slide' : 'physical',
      stacks: book.current.querySelectorAll('.mg-stack'), model, fromLeaf, toLeaf: leafAt(to),
    }
    active.current = turn
    phase(turn, 'preparing')
    setTarget({ to, dir, mode: turn.mode })
  }

  // A resize, external jump, dialog, mode change or unmount invalidates the whole transaction.
  useLayoutEffect(() => {
    const node = book.current
    const abort = () => {
      const turn = active.current
      if (!turn) return
      clear(turn)
      active.current = null
      node.dataset.phase = 'idle'
      setTarget(null)
    }
    window.addEventListener('blur', abort)
    document.addEventListener('visibilitychange', abort)
    return () => {
      window.removeEventListener('blur', abort)
      document.removeEventListener('visibilitychange', abort)
      abort()
    }
  }, [book, index, mode, blocked, viewport, model])

  useLayoutEffect(() => {
    const turn = active.current
    if (!target || !turn) return
    const node = book.current
    turn.incoming = node.querySelector('[data-incoming]')
    turn.outgoing = node.querySelector('[data-current]')
    turn.front = node.querySelector('[data-front]')
    turn.back = node.querySelector('[data-back]')
    turn.shade = node.querySelector('.mg-shade')
    turn.cast = node.querySelector('.mg-cast')
    const reveal = () => {
      if (active.current !== turn || turn.ready) return
      clearTimeout(turn.timeout)
      turn.ready = true
      paint(turn, turn.progress)
      turn.incoming.style.visibility = 'visible'
      if (turn.intent === 'drag') phase(turn, 'dragging')
      else settle(turn, true)
    }
    // Never hold input indefinitely on a slow network. The plate owns its error fallback.
    turn.timeout = setTimeout(reveal, 850)
    Promise.allSettled(Array.from(turn.incoming.querySelectorAll('img'), img => img.decode())).then(reveal)
  }, [target]) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    target, start,
    cancel() { if (active.current) finish(active.current, false) },
    drag(progress) {
      const turn = active.current
      if (turn?.intent === 'drag') paint(turn, Math.min(1, Math.max(0, progress)))
    },
    release(commit) {
      const turn = active.current
      if (turn?.intent === 'drag') settle(turn, commit)
    },
  }
}
