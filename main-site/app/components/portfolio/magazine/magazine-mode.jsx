'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '@/components/locale-provider'
import ArchSelect from '@/components/arch-select'
import EditorialToolbar from '@/components/portfolio/navigation/editorial-toolbar'
import MagazinePage from './magazine-page'
import { useCamera } from './use-camera'
import { useGestures } from './use-gestures'
import { useImmersiveControls } from './use-immersive-controls'
import { binding, paper } from './book-volume'
import { usePageTurn } from './use-page-turn'
import { PAGE } from '@/lib/portfolio/engine/magazine-layout'

function Tool({ label, children, ...props }) {
  return <button type="button" aria-label={label} title={label} {...props}>{children}</button>
}

// A touch immediately after a pan can produce pointerup without a click.
// Consume a matching compatibility click, preserving mouse and keyboard activation.
function StepButton({ dir, label, disabled, start }) {
  const touch = useRef(null)
  return <Tool className="mg-step" label={label} disabled={disabled}
    onPointerDown={e => {
      touch.current = e.pointerType === 'touch' && e.isPrimary
        ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null
    }}
    onPointerCancel={() => { touch.current = null }}
    onPointerUp={e => {
      const point = touch.current
      if (point?.id !== e.pointerId) return
      point.released = true
      if (!disabled && Math.hypot(e.clientX - point.x, e.clientY - point.y) < 12) start(dir)
    }}
    onClick={e => {
      if (!e.detail || !touch.current?.released) start(dir)
      touch.current = null
    }}>{dir < 0 && '←'}<span>{label}</span>{dir > 0 && '→'}</Tool>
}

function ZoomIcon({ kind }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.25 6H9.75" stroke="currentColor" strokeWidth="1.35" strokeLinecap="square" />
      {kind === 'plus' && <path d="M6 2.25V9.75" stroke="currentColor" strokeWidth="1.35" strokeLinecap="square" />}
    </svg>
  )
}

function FullscreenIcon({ active }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      {active ? (
        <path
          d="M5 2V5H2M9 2V5H12M5 12V9H2M9 12V9H12"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="square"
        />
      ) : (
        <path
          d="M2 5.25V2H5.25M8.75 2H12V5.25M12 8.75V12H8.75M5.25 12H2V8.75"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="square"
        />
      )}
    </svg>
  )
}

function useAdjacentImages(spreads, index) {
  useEffect(() => {
    const images = new Map()
    for (const neighbor of [spreads[index + 1], spreads[index - 1]]) {
      for (const page of neighbor?.pages || []) {
        for (const asset of page.assets) {
          const src = asset.encodedSrc || asset.src
          if (asset.type !== 'image' || images.has(src)) continue
          const img = new Image()
          img.fetchPriority = 'low'
          img.src = src
          img.decode().catch(() => {})
          images.set(src, img)
        }
      }
    }
    return () => {
      for (const image of images.values()) if (!image.complete) image.removeAttribute('src')
      images.clear()
    }
  }, [spreads, index])
}

function useReaderPreferences() {
  const [motion, setMotion] = useState('physical')
  const [widthFit, setWidthFit] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [fullscreen, setFullscreen] = useState(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReduced(media.matches)
    const updateScreen = () => setFullscreen(document.fullscreenEnabled ? Boolean(document.fullscreenElement) : null)
    updateMotion()
    updateScreen()
    media.addEventListener('change', updateMotion)
    document.addEventListener('fullscreenchange', updateScreen)
    const frame = requestAnimationFrame(() => {
      try {
        const prefs = JSON.parse(localStorage.getItem('fb-magazine-settings'))
        if (['instant', 'slide', 'physical'].includes(prefs?.motion)) setMotion(prefs.motion)
        setWidthFit(prefs?.widthFit === true)
      } catch { /* Defaults also work with blocked storage. */ }
    })
    return () => {
      cancelAnimationFrame(frame)
      media.removeEventListener('change', updateMotion)
      document.removeEventListener('fullscreenchange', updateScreen)
    }
  }, [])
  function save(nextMotion, nextFit) {
    setMotion(nextMotion)
    setWidthFit(nextFit)
    try {
      localStorage.setItem('fb-magazine-settings', JSON.stringify({ motion: nextMotion, widthFit: nextFit }))
    } catch { /* Session only. */ }
  }
  return { motion, widthFit, reduced, fullscreen, save }
}

function Location({ pageIndex, count, jump, children, immersive }) {
  const [editing, setEditing] = useState(false)
  const { magazine, spread } = useLocale().dictionary.portfolio
  if (immersive) return <span>{children}</span>
  if (!editing) return <button title={magazine.goto} onClick={() => setEditing(true)}>{children}</button>
  return <form onSubmit={event => {
    event.preventDefault()
    jump(Number(event.currentTarget.elements.folio.value) - 1)
    setEditing(false)
  }}>
    <label>{spread.pageLabel} <input key={pageIndex} name="folio" type="number" min={1} max={count}
      autoFocus onFocus={event => event.target.select()} required aria-label={magazine.goto} title={magazine.goto} defaultValue={pageIndex + 1}
      onBlur={() => setEditing(false)} onKeyDown={event => { if (event.key === 'Escape') setEditing(false) }} /></label>
  </form>
}

export default function MagazineMode({
  document: publication, pages, spreads, pageIndex, toolbar, singlePage, debugMode,
  lightboxOpen, anyDrawerOpen, onChangePage, onNavigateAnchor, onInspectMedia,
}) {
  const p = useLocale().dictionary.portfolio
  const { magazine: m, toolbar: tb, spread: sp } = p
  const { immersive } = toolbar
  const book = useRef(null)
  const stage = useRef(null)
  const shell = useRef(null)
  const spreadIndex = pages[pageIndex].spreadIndex
  const current = spreads[spreadIndex]
  const index = singlePage ? pageIndex : spreadIndex
  const total = singlePage ? pages.length : spreads.length
  const blocked = lightboxOpen || anyDrawerOpen
  const { motion, widthFit, reduced, fullscreen, save } = useReaderPreferences()
  const camera = useCamera(stage, singlePage, widthFit)
  const model = useMemo(() => binding(pages), [pages])
  const mode = reduced ? 'instant' : motion
  const commit = i => onChangePage(singlePage ? i : spreads[i].pageLeft - 1)
  const turn = usePageTurn({
    book, index, total, mode, onCommit: commit, blocked, viewport: camera.viewport,
    model, singlePage, reduced,
  })
  const gestures = useGestures(book, camera, turn, mode === 'instant', blocked)
  const { target } = turn
  useAdjacentImages(spreads, spreadIndex)

  useImmersiveControls(shell, immersive)

  useEffect(() => {
    if (blocked) return
    function key(event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey
        || event.target.closest('input,textarea,select,[contenteditable],video,[role="dialog"],[role="combobox"],[role="listbox"]')
        || document.querySelector('[role="dialog"][data-open],[role="menu"][data-open],[role="listbox"][data-open],[data-popup-open]')) return
      const delta = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 }[event.key]
      if (event.key === 'Escape') turn.cancel()
      else if (event.key === '+' || event.key === '=') camera.zoom(1.25)
      else if (event.key === '-') camera.zoom(0.8)
      else if (event.key === '0') camera.reset()
      else if (delta) turn.start(delta)
      else if (event.key === 'Home' || event.key === 'End') {
        turn.cancel()
        const to = event.key === 'Home' ? 0 : total - 1
        if (to >= 0 && to < total) commit(to)
      } else return
      event.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const chapters = spreads.filter(pair => pair.kind === 'chapter' && pair.chapter.anchorId === pair.anchorId)
  const projects = spreads.filter(pair => pair.projectAnchorId && pair.projectAnchorId === pair.anchorId)
  function jumpButton(items, dir, label, glyph) {
    const destination = dir > 0 ? items.find(item => item.spreadIndex > spreadIndex)
      : items.findLast(item => item.spreadIndex < spreadIndex)
    return <Tool label={label} disabled={!destination}
      onClick={() => onChangePage(destination.pageLeft - 1)}>{glyph}</Tool>
  }
  function stepButton(dir) {
    const label = dir > 0 ? sp.nextSpread : sp.prevSpread
    return <StepButton dir={dir} label={label} disabled={index + dir < 0 || index + dir >= total} start={turn.start} />
  }

  function sheet(i, incoming) {
    const pair = singlePage ? spreads[pages[i].spreadIndex] : spreads[i]
    const physical = target?.mode === 'physical'
    const items = singlePage ? [pages[i]] : pair.pages
    return <div className="mg-sheet" key={items[0].id} data-current={!incoming || undefined}
      data-incoming={incoming || undefined} inert={incoming || Boolean(target)}>
      {items.map(page => {
        const movingSide = physical && (singlePage || (page.side === 'right') === (target.dir > 0))
        const back = physical && incoming && !movingSide
        return <div key={page.id} className="mg-leaf" data-front={(!incoming && movingSide) || undefined}
          data-back={back || undefined}>
          <MagazinePage page={page} spread={pair} publication={publication}
            onInspect={onInspectMedia} onNavigate={onNavigateAnchor} />
          {back && <div className="mg-shade" />}
        </div>
      })}
    </div>
  }
  const fitOptions = [
    { value: 'fit', label: singlePage ? m.page : m.spread },
    { value: 'width', label: m.width },
  ]
  const motionOptions = [
    { value: 'physical', label: m.physical },
    { value: 'slide', label: m.slide },
    { value: 'instant', label: m.instant },
  ]
  const label = current.projectTitle || tb[current.kind + 'Label'] || current.chapterLabel
  const position = singlePage ? sp.pageLabel + ' ' + String(index + 1).padStart(3, '0')
    : m.pair + ' ' + String(index + 1).padStart(2, '0')
  return <section className={'pf-mag-shell pf-mag-shell--' + (singlePage ? 'single' : 'spread')}
    ref={shell} aria-label={singlePage ? sp.singleViewerAria : sp.viewerAria}>
    {immersive && <Tool className="mg-reveal" label={tb.ariaLabel} />}
    <EditorialToolbar {...toolbar}>
      <div className="mg-tools">
        <div className="mg-zoom" role="group" aria-label={p.lightbox.zoomControlsAria}>
          <Tool className="mg-zoom__btn" label={m.minus} disabled={camera.ratio <= 0.5} onClick={() => camera.zoom(0.8)}>
            <ZoomIcon kind="minus" />
          </Tool>
          <Tool className="mg-zoom__btn mg-zoom__btn--readout" label={m.reset} onClick={camera.reset}>
            {Math.round(camera.ratio * 100)}%
          </Tool>
          <Tool className="mg-zoom__btn" label={m.plus} disabled={camera.ratio >= 4} onClick={() => camera.zoom(1.25)}>
            <ZoomIcon kind="plus" />
          </Tool>
        </div>

        <ArchSelect
          value={widthFit ? 'width' : 'fit'}
          onValueChange={next => {
            if (!next) return
            save(motion, next === 'width')
            camera.reset()
          }}
          options={fitOptions}
          label={singlePage ? m.page : m.spread}
          title={singlePage ? m.page : m.spread}
          className="mg-select"
          popupClassName="mg-select__popup"
          sideOffset={4}
          triggerProps={{ 'data-control': 'fit' }}
        />

        <ArchSelect
          value={mode}
          onValueChange={next => {
            if (!next) return
            save(next, widthFit)
          }}
          options={motionOptions}
          label={m.animation}
          title={m.animation}
          disabled={reduced}
          className="mg-select"
          popupClassName="mg-select__popup"
          sideOffset={4}
          triggerProps={{ 'data-control': 'motion' }}
        />

        {fullscreen !== null && (
          <Tool
            className="mg-icon-btn"
            label={fullscreen ? m.exit : m.fullscreen}
            aria-pressed={Boolean(fullscreen)}
            onClick={() => {
              const action = fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()
              action.catch(() => { if (!immersive) toolbar.onToggleImmersive() })
            }}
          >
            <FullscreenIcon active={Boolean(fullscreen)} />
          </Tool>
        )}
      </div>
    </EditorialToolbar>
    <div className="pf-mag-folio" ref={stage} {...gestures} data-pan={camera.panning || undefined}>
      <div className="mg-book" ref={book} data-phase="idle" data-motion={target?.mode} data-direction={target?.dir}
        style={{ width: camera.width, height: PAGE.height, transform: camera.transform,
          '--outer': PAGE.outer + 'px', '--inner': PAGE.inner + 'px', '--top': PAGE.top + 'px', '--bottom': PAGE.bottom + 'px' }}>
        <div className="mg-volume" aria-hidden="true" style={{ '--board': paper.cover + 'px' }}>
          <div className="mg-stack mg-stack--left" />
          <div className="mg-stack mg-stack--right" />
        </div>
        <div className="mg-surface">
          {sheet(index, false)}
          {target && target.to < total && sheet(target.to, true)}
          {target?.mode === 'physical' && <>
            {singlePage && <div className="mg-reverse" data-back="" aria-hidden="true"><div className="mg-shade" /></div>}
            <div className="mg-cast" />
          </>}
        </div>
      </div>
    </div>
    {debugMode && <aside className="pf-diagnostics">{current.spreadFamily} · {JSON.stringify(current.diagnostics)}</aside>}
    <footer className="mg-navigation">
      <div className="mg-actions">{stepButton(-1)}
        {jumpButton(chapters, -1, tb.prevChapterAria, '«')}
        {jumpButton(projects, -1, tb.prevProjectAria, '‹')}
      </div>
      <div className="mg-location">
        <span className="mg-title">{label}</span>
        <Location key={pageIndex} pageIndex={pageIndex} count={pages.length} jump={onChangePage} immersive={immersive}>
          <span className="pf-mag-folio__folio-code" aria-live="polite">
            {position} / {total}{!singlePage && ' · ' + sp.pageLabel + ' ' + current.folioLeft + '–' + current.folioRight}
          </span>
        </Location>
      </div>
      <div className="mg-actions">
        {jumpButton(projects, 1, tb.nextProjectAria, '›')}
        {jumpButton(chapters, 1, tb.nextChapterAria, '»')}
        {stepButton(1)}
      </div>
      <div className="pf-mag-bar__scrubber">
        <input className="pf-mag-bar__range" type="range" min={0} max={total - 1} value={index}
          aria-label={sp.scrubProgressAria} onChange={e => commit(Number(e.target.value))} />
        <div className="pf-mag-bar__track"><span className="pf-mag-bar__fill"
          style={{ transform: 'scaleX(' + (index + 1) / total + ')' }} /></div>
      </div>
    </footer>
  </section>
}
