'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Dialog } from '@base-ui/react/dialog'
import NumberFlow from '@number-flow/react'
import { toast } from 'sonner'
import ArchTooltip from '@/components/arch-tooltip'
import EditorialVideoPlayer from '@/components/editorial-video-player'
import { useLocale } from '@/components/locale-provider'
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion'
import { resolveRenderableImageSource } from '@/lib/portfolio/assets/asset-resolver'
import '@/styles/gallery.css'

const technicalMediaKinds = new Set(['drawing', 'plan', 'section', 'axonometric', 'diagram'])
const technicalMediaPattern = /(planta|corte|elevação|axom[eé]tr|axonom|implantação|prancha|análise|mapa|desenho geral|detalhe construtivo|view 1:20|site plan|floor plan|section|coupe|plan de masse)/i
const mediaHash = (index) => `galeria-${String(index + 1).padStart(2, '0')}`
const isTechnicalMedia = (item) => (
  item?.type === 'image' && (
    technicalMediaKinds.has(item.mediaKind) || technicalMediaPattern.test(item.title || '')
  )
)
const initialDrawingView = { scale: 1, x: 0, y: 0 }
const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum)

function AtlasImage({ src, alt, className, quality, sizes, draggable, hidden = false, style, onError }) {
  const resolved = resolveRenderableImageSource(src)
  return (
    <Image
      className={className}
      src={resolved.src}
      alt={alt}
      fill
      unoptimized={resolved.unoptimized}
      loading="lazy"
      quality={quality}
      sizes={sizes}
      draggable={draggable}
      aria-hidden={hidden || undefined}
      style={style}
      onError={onError}
    />
  )
}

export default function ProjectGallery({ gallery = [], projectNumber = '', initialIndex = 0 }) {
  const { locale, dictionary } = useLocale()
  const g = dictionary.gallery
  const common = dictionary.common
  const safeInitialIndex = Math.min(Math.max(initialIndex, 0), Math.max(gallery.length - 1, 0))
  const [currentIndex, setCurrentIndex] = useState(safeInitialIndex)
  const [fullscreen, setFullscreen] = useState(false)
  const [copied, setCopied] = useState(false)
  const touchStart = useRef(null)
  const closeButtonRef = useRef(null)
  const expandButtonRef = useRef(null)
  const stageRef = useRef(null)
  const currentIndexRef = useRef(safeInitialIndex)
  const copyTimerRef = useRef(null)
  const drawingHintTimerRef = useRef(null)
  const drawingViewportRef = useRef(null)
  const drawingViewRef = useRef(initialDrawingView)
  const drawingPointersRef = useRef(new Map())
  const drawingGestureRef = useRef({ pan: null, pinch: null })
  const [drawingView, setDrawingView] = useState(initialDrawingView)
  const [drawingHint, setDrawingHint] = useState(false)
  const [failedMedia, setFailedMedia] = useState(null)
  const reducedMotion = useReducedMotion()

  const currentItem = gallery[currentIndex]
  const technicalPresentation = isTechnicalMedia(currentItem)
  const showPortuguesePdfBadge = (
    currentItem?.type === 'pdf'
    && currentItem?.documentLang === 'pt'
    && locale !== 'pt'
  )

  const constrainDrawingView = (view) => {
    const scale = clamp(view.scale, 1, 5)
    const bounds = drawingViewportRef.current?.getBoundingClientRect()
    if (!bounds || scale === 1) return { scale, x: 0, y: 0 }

    const maxX = bounds.width * (scale - 1) * 0.5
    const maxY = bounds.height * (scale - 1) * 0.5
    return {
      scale,
      x: clamp(view.x, -maxX, maxX),
      y: clamp(view.y, -maxY, maxY),
    }
  }

  const applyDrawingView = (view) => {
    const constrained = constrainDrawingView(view)
    drawingViewRef.current = constrained
    setDrawingView(constrained)
  }

  const resetDrawingView = () => applyDrawingView(initialDrawingView)

  const drawingPoint = (clientX, clientY) => {
    const bounds = drawingViewportRef.current?.getBoundingClientRect()
    if (!bounds) return { x: 0, y: 0 }
    return {
      x: clientX - bounds.left - bounds.width / 2,
      y: clientY - bounds.top - bounds.height / 2,
    }
  }

  const zoomDrawing = (requestedScale, clientX, clientY) => {
    const current = drawingViewRef.current
    const scale = clamp(requestedScale, 1, 5)
    const point = Number.isFinite(clientX) ? drawingPoint(clientX, clientY) : { x: 0, y: 0 }
    const ratio = scale / current.scale
    applyDrawingView({
      scale,
      x: point.x - (point.x - current.x) * ratio,
      y: point.y - (point.y - current.y) * ratio,
    })
  }

  const handleDrawingWheel = (event) => {
    event.preventDefault()
    const factor = Math.exp(-event.deltaY * 0.0015)
    zoomDrawing(drawingViewRef.current.scale * factor, event.clientX, event.clientY)
  }

  const handleDrawingPointerDown = (event) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drawingPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    const points = [...drawingPointersRef.current.values()]
    if (points.length === 1) {
      drawingGestureRef.current = {
        pan: { pointerId: event.pointerId, x: event.clientX, y: event.clientY, view: drawingViewRef.current },
        pinch: null,
      }
      return
    }

    if (points.length === 2) {
      const [first, second] = points
      drawingGestureRef.current = {
        pan: null,
        pinch: {
          distance: Math.hypot(second.x - first.x, second.y - first.y) || 1,
          midpoint: drawingPoint((first.x + second.x) / 2, (first.y + second.y) / 2),
          view: drawingViewRef.current,
        },
      }
    }
  }

  const handleDrawingPointerMove = (event) => {
    if (!drawingPointersRef.current.has(event.pointerId)) return
    drawingPointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const points = [...drawingPointersRef.current.values()]
    const gesture = drawingGestureRef.current

    if (points.length === 2 && gesture.pinch) {
      const [first, second] = points
      const distance = Math.hypot(second.x - first.x, second.y - first.y) || 1
      const midpoint = drawingPoint((first.x + second.x) / 2, (first.y + second.y) / 2)
      const scale = clamp(gesture.pinch.view.scale * (distance / gesture.pinch.distance), 1, 5)
      const ratio = scale / gesture.pinch.view.scale
      applyDrawingView({
        scale,
        x: gesture.pinch.midpoint.x - (gesture.pinch.midpoint.x - gesture.pinch.view.x) * ratio + midpoint.x - gesture.pinch.midpoint.x,
        y: gesture.pinch.midpoint.y - (gesture.pinch.midpoint.y - gesture.pinch.view.y) * ratio + midpoint.y - gesture.pinch.midpoint.y,
      })
      return
    }

    if (points.length === 1 && gesture.pan && drawingViewRef.current.scale > 1) {
      applyDrawingView({
        ...gesture.pan.view,
        x: gesture.pan.view.x + event.clientX - gesture.pan.x,
        y: gesture.pan.view.y + event.clientY - gesture.pan.y,
      })
    }
  }

  const handleDrawingPointerEnd = (event) => {
    drawingPointersRef.current.delete(event.pointerId)
    const remaining = [...drawingPointersRef.current.entries()]
    if (remaining.length === 1) {
      const [pointerId, point] = remaining[0]
      drawingGestureRef.current = {
        pan: { pointerId, x: point.x, y: point.y, view: drawingViewRef.current },
        pinch: null,
      }
    } else {
      drawingGestureRef.current = { pan: null, pinch: null }
    }
  }

  const selectMedia = (requestedIndex, updateUrl = true) => {
    if (!gallery.length) return
    const normalizedIndex = (requestedIndex + gallery.length) % gallery.length
    currentIndexRef.current = normalizedIndex
    setCurrentIndex(normalizedIndex)
    setCopied(false)
    setFailedMedia(null)
    if (gallery[normalizedIndex].type !== 'image') setFullscreen(false)

    if (updateUrl && typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.hash = mediaHash(normalizedIndex)
      window.history.replaceState(window.history.state, '', url)
    }
  }

  const previous = () => selectMedia(currentIndexRef.current - 1)
  const next = () => selectMedia(currentIndexRef.current + 1)

  useEffect(() => {
    const syncFromHash = (shouldScroll = false) => {
      const match = window.location.hash.match(/^#galeria-(\d{2})$/)
      if (!match) return
      const requestedIndex = Number(match[1]) - 1
      if (requestedIndex >= 0 && requestedIndex < gallery.length) {
        currentIndexRef.current = requestedIndex
        setCurrentIndex(requestedIndex)
        setCopied(false)
        setFailedMedia(null)
        if (shouldScroll) {
          window.requestAnimationFrame(() => {
            stageRef.current?.scrollIntoView({ block: 'start' })
          })
        }
      }
    }

    const frame = window.requestAnimationFrame(() => syncFromHash(Boolean(window.location.hash)))
    const onHashChange = () => syncFromHash(true)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [gallery.length])

  useEffect(() => () => {
    window.clearTimeout(copyTimerRef.current)
    window.clearTimeout(drawingHintTimerRef.current)
  }, [])

  const handleLightboxKeys = (event) => {
    if (technicalPresentation) {
      if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        zoomDrawing(drawingViewRef.current.scale * 1.35)
        return
      }
      if (event.key === '-') {
        event.preventDefault()
        zoomDrawing(drawingViewRef.current.scale / 1.35)
        return
      }
      if (event.key === '0') {
        event.preventDefault()
        resetDrawingView()
        return
      }
      if (drawingViewRef.current.scale > 1 && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault()
        const distance = event.shiftKey ? 120 : 52
        const current = drawingViewRef.current
        applyDrawingView({
          ...current,
          x: current.x + (event.key === 'ArrowLeft' ? distance : event.key === 'ArrowRight' ? -distance : 0),
          y: current.y + (event.key === 'ArrowUp' ? distance : event.key === 'ArrowDown' ? -distance : 0),
        })
        return
      }
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      if (event.key === 'ArrowLeft') previous()
      else next()
    }
  }

  useEffect(() => {
    if (!fullscreen) return undefined

    const setupFrame = window.requestAnimationFrame(() => {
      resetDrawingView()
      drawingPointersRef.current.clear()
      drawingGestureRef.current = { pan: null, pinch: null }
      window.clearTimeout(drawingHintTimerRef.current)

      if (technicalPresentation) {
        setDrawingHint(true)
        drawingHintTimerRef.current = window.setTimeout(() => setDrawingHint(false), 2200)
      } else {
        setDrawingHint(false)
      }
    })

    return () => {
      window.cancelAnimationFrame(setupFrame)
      window.clearTimeout(drawingHintTimerRef.current)
    }
  }, [fullscreen, gallery.length, currentIndex, technicalPresentation])

  useEffect(() => {
    const viewport = drawingViewportRef.current
    if (!fullscreen || !technicalPresentation || !viewport) return undefined

    const onWheel = (event) => handleDrawingWheel(event)
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [fullscreen, currentIndex, technicalPresentation])

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      previous()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
    if (event.key.toLowerCase() === 'f' && currentItem?.type === 'image') {
      event.preventDefault()
      setFullscreen(true)
    }
  }

  const handleTouchStart = (event) => {
    touchStart.current = event.changedTouches[0].clientX
  }

  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return
    const distance = event.changedTouches[0].clientX - touchStart.current
    if (Math.abs(distance) > 45) {
      if (distance > 0) previous()
      else next()
    }
    touchStart.current = null
  }

  const copyMediaLink = async () => {
    const url = new URL(window.location.href)
    url.hash = mediaHash(currentIndexRef.current)
    window.history.replaceState(window.history.state, '', url)

    try {
      await navigator.clipboard.writeText(url.toString())
      setCopied(true)
      toast.success(g.copyLinkSuccessToast, {
        description: currentItem?.title || undefined,
      })
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
      toast.error(g.copyLinkErrorToast)
    }
  }

  const renderMedia = (item, isFullscreen = false, drawingStyle) => {
    if (!item) return null

    if (item.type === 'video') {
      if (failedMedia === item.src) {
        return (
          <div className="atlas-media__fallback">
            <span className="technical-label technical-label--blue">{common.unavailableVideo}</span>
            <strong>{item.title}</strong>
            <a href={item.src} className="text-link" target="_blank" rel="noopener noreferrer">{common.openFile}</a>
          </div>
        )
      }
      return (
        <EditorialVideoPlayer
          key={item.src}
          src={item.src}
          poster={item.poster || item.thumbnail}
          title={item.title}
          width={item.width}
          height={item.height}
          durationHint={item.duration}
          onError={() => setFailedMedia(item.src)}
        />
      )
    }

    if (item.type === 'pdf') {
      const isPtOnly = item.documentLang === 'pt' && locale !== 'pt'
      return (
        <div className={`atlas-pdf ${isFullscreen ? 'atlas-pdf--fullscreen' : ''} ${failedMedia === item.src ? 'is-failed' : ''}`}>
          <iframe src={`${item.src}#toolbar=0&navpanes=0`} title={item.title} loading="lazy" onError={() => setFailedMedia(item.src)} />
          <div className="atlas-pdf__fallback">
            <span className="technical-label technical-label--blue">
              {g.mediaLabels.pdf}{isPtOnly ? ` · ${common.pdfPortugueseBadge}` : ''}
            </span>
            <strong>{item.title}</strong>
            <a href={item.src} target="_blank" rel="noopener noreferrer" className="text-link">
              {g.openPdfAction}
            </a>
          </div>
        </div>
      )
    }

    const previewSrc = item.thumbnail || item.poster

    if (failedMedia === item.src) {
      return (
        <div className="atlas-media__fallback">
          <span className="technical-label technical-label--blue">{common.unavailableImage}</span>
          <strong>{item.title || common.projectImageFallback}</strong>
        </div>
      )
    }

    return (
      <>
        {previewSrc && (
          <AtlasImage
            className="atlas-media__placeholder"
            src={previewSrc}
            alt=""
            quality={66}
            sizes="220px"
            hidden
          />
        )}
        <AtlasImage
          className="atlas-media__image"
          src={item.src}
          alt={item.title || common.projectImageFallback}
          quality={isFullscreen ? 94 : 90}
          sizes="100vw"
          draggable={false}
          style={drawingStyle}
          onError={() => setFailedMedia(item.src)}
        />
      </>
    )
  }

  if (!gallery.length) {
    return (
      <section className="atlas-gallery atlas-gallery--empty" aria-labelledby="gallery-title" data-atlas-section="03" data-atlas-label={g.visualArchiveTitle}>
        <header className="atlas-gallery__heading">
          <span className="technical-label section-index">{g.materialEyebrow}</span>
          <h2 id="gallery-title">{g.visualArchiveTitle}</h2>
        </header>
        <p>{g.emptyNotice}</p>
      </section>
    )
  }

  const drawingImageStyle = technicalPresentation ? {
    transform: `translate3d(${drawingView.x}px, ${drawingView.y}px, 0) scale(${drawingView.scale})`,
  } : undefined
  const currentMediaLabel = technicalPresentation
    ? g.mediaLabels.drawing
    : (g.mediaLabels[currentItem.type] || currentItem.type)
  const itemsLabel = gallery.length === 1 ? g.itemsUnitSingular : g.itemsUnit

  return (
    <section className="atlas-gallery" aria-labelledby="gallery-title" data-atlas-section="03" data-atlas-label={g.visualArchiveTitle}>
      <header className="atlas-gallery__heading">
        <div>
          <span className="technical-label section-index">{g.materialEyebrow}</span>
          <h2 id="gallery-title">{g.visualArchiveTitle}</h2>
        </div>
        <p className="technical-label">{String(gallery.length).padStart(2, '0')} {itemsLabel} · {g.keyboardHint}</p>
      </header>

      <div
        ref={stageRef}
        id={mediaHash(currentIndex)}
        className="atlas-gallery__stage"
        tabIndex="0"
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label={`${g.viewerAriaPrefix}: ${currentItem.title}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentItem.id || currentItem.src}
            className={`atlas-media atlas-media--${currentItem.type} ${technicalPresentation ? 'atlas-media--technical' : ''}`}
            initial={reducedMotion ? false : { opacity: 0.35, transform: 'scale(0.994)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={reducedMotion ? undefined : { opacity: 0.25 }}
            transition={{ duration: reducedMotion ? 0 : MOTION_DURATION.menu, ease: MOTION_EASE }}
          >
            {renderMedia(currentItem)}
          </motion.div>
        </AnimatePresence>

        <div className="atlas-gallery__progress" aria-hidden="true">
          <span
            className="atlas-gallery__progress-bar"
            style={{ transform: `scaleX(${(currentIndex + 1) / gallery.length})` }}
          />
        </div>

        {currentItem.type === 'image' && (
          <button ref={expandButtonRef} type="button" className="atlas-gallery__action" onClick={() => setFullscreen(true)}>
            {technicalPresentation ? g.inspectAction : g.expandAction} <span aria-hidden="true">↗</span>
          </button>
        )}
        {currentItem.type === 'pdf' && (
          <a className="atlas-gallery__action" href={currentItem.src} target="_blank" rel="noopener noreferrer">
            {g.openPdfAction}{showPortuguesePdfBadge ? ` (${common.pdfPortugueseBadge})` : ''} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      <div className="atlas-gallery__controlbar">
        <div className="atlas-gallery__caption">
          <span className="atlas-gallery__caption-number" aria-hidden="true">{String(currentIndex + 1).padStart(2, '0')}</span>
          <div>
            <span className="technical-label technical-label--blue">
              {projectNumber ? `${projectNumber} / ` : ''}{currentMediaLabel}
              {showPortuguesePdfBadge ? ` · ${common.pdfPortugueseLabel}` : ''}
            </span>
            <h3>{currentItem.title}</h3>
          </div>
        </div>
        <div className="atlas-gallery__utilities">
          <button type="button" className="atlas-gallery__copy" onClick={copyMediaLink} aria-live="polite" data-copied={copied ? 'true' : undefined}>
            {copied ? g.copiedLink : g.copyLink}
          </button>
          <div className="atlas-gallery__navigation">
            <span className="atlas-gallery__counter technical-label">
              <NumberFlow value={currentIndex + 1} format={{ minimumIntegerDigits: 2 }} /> / {String(gallery.length).padStart(2, '0')}
            </span>
            <ArchTooltip label={g.prevTooltip}>
              <button type="button" onClick={previous} aria-label={g.prevAria}>←</button>
            </ArchTooltip>
            <ArchTooltip label={g.nextTooltip}>
              <button type="button" onClick={next} aria-label={g.nextAria}>→</button>
            </ArchTooltip>
          </div>
        </div>
      </div>

      <div className="atlas-gallery__index" aria-label={g.galleryIndexAria}>
        {gallery.map((item, index) => {
          const previewSrc = item.thumbnail || item.poster
          const position = String(index + 1).padStart(2, '0')
          const fileLabel = item.type === 'pdf' ? 'PDF' : item.type === 'video' ? 'VID' : ''
          return (
            <button
              type="button"
              key={item.id || `${item.src}-${index}`}
              className="atlas-thumbnail"
              aria-current={index === currentIndex ? 'true' : undefined}
              onClick={() => selectMedia(index)}
            >
              <span className="atlas-thumbnail__preview">
                {previewSrc && (item.type === 'image' || item.type === 'video') ? (
                  <>
                    <AtlasImage src={previewSrc} alt="" quality={66} sizes="100px" hidden />
                    {item.type === 'video' && (
                      <span className="atlas-thumbnail__badge technical-label" aria-hidden="true">VID</span>
                    )}
                  </>
                ) : (
                  <span className="atlas-thumbnail__file technical-label">{fileLabel}</span>
                )}
              </span>
              <span className="atlas-thumbnail__number technical-label">{position}</span>
              <span className="visually-hidden">{item.title}</span>
            </button>
          )
        })}
      </div>

      <Dialog.Root open={fullscreen && currentItem.type === 'image'} onOpenChange={setFullscreen}>
        <Dialog.Portal>
          <Dialog.Popup
            className="atlas-lightbox"
            aria-label={currentItem.title}
            initialFocus={technicalPresentation ? drawingViewportRef : closeButtonRef}
            finalFocus={() => expandButtonRef.current ?? stageRef.current}
            onKeyDown={handleLightboxKeys}
          >
            <header className="atlas-lightbox__header">
              <div>
                <span className="technical-label technical-label--blue">{projectNumber} / {currentMediaLabel}</span>
                <span className="technical-label">{currentItem.title}</span>
              </div>
              <button ref={closeButtonRef} type="button" onClick={() => setFullscreen(false)} aria-label={g.closeLightboxAria}>
                {g.closeLabel} <span aria-hidden="true">×</span>
              </button>
            </header>
            <div
              ref={drawingViewportRef}
              className={`atlas-lightbox__media ${technicalPresentation ? 'atlas-lightbox__media--technical' : ''}`}
              tabIndex={technicalPresentation ? 0 : undefined}
              aria-label={technicalPresentation ? g.drawingZoomAria : undefined}
              onDoubleClick={technicalPresentation ? (event) => zoomDrawing(drawingViewRef.current.scale > 1 ? 1 : 2.25, event.clientX, event.clientY) : undefined}
              onPointerDown={technicalPresentation ? handleDrawingPointerDown : undefined}
              onPointerMove={technicalPresentation ? handleDrawingPointerMove : undefined}
              onPointerUp={technicalPresentation ? handleDrawingPointerEnd : undefined}
              onPointerCancel={technicalPresentation ? handleDrawingPointerEnd : undefined}
              onLostPointerCapture={technicalPresentation ? handleDrawingPointerEnd : undefined}
              onTouchStart={technicalPresentation ? undefined : handleTouchStart}
              onTouchEnd={technicalPresentation ? undefined : handleTouchEnd}
            >
              {renderMedia(currentItem, true, drawingImageStyle)}
              {technicalPresentation && (
                <span className={`atlas-drawing-hint ${drawingHint ? 'is-visible' : ''}`} aria-hidden="true">
                  {g.drawingZoomHint}
                </span>
              )}
            </div>
            <footer className="atlas-lightbox__footer">
              {technicalPresentation ? (
                <div className="atlas-drawing-tools" role="group" aria-label={g.drawingToolsAria}>
                  <button type="button" aria-label={g.zoomOutAria} onClick={() => zoomDrawing(drawingView.scale / 1.35)} disabled={drawingView.scale === 1}>−</button>
                  <button type="button" className="atlas-drawing-reset" aria-label={`${g.zoomResetAriaPrefix}, ${Math.round(drawingView.scale * 100)}%`} onClick={resetDrawingView}>
                    <NumberFlow value={Math.round(drawingView.scale * 100)} suffix="%" />
                  </button>
                  <button type="button" aria-label={g.zoomInAria} onClick={() => zoomDrawing(drawingView.scale * 1.35)} disabled={drawingView.scale === 5}>+</button>
                </div>
              ) : (
                <span className="technical-label">
                  <NumberFlow value={currentIndex + 1} format={{ minimumIntegerDigits: 2 }} /> / {String(gallery.length).padStart(2, '0')}
                </span>
              )}
              <div>
                {technicalPresentation && (
                  <span className="technical-label atlas-lightbox__position">
                    {String(currentIndex + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                  </span>
                )}
                <button type="button" onClick={previous} aria-label={g.prevAria}>←</button>
                <button type="button" onClick={next} aria-label={g.nextAria}>→</button>
              </div>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
