'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import NumberFlow from '@number-flow/react'
import ArchTooltip from '@/components/arch-tooltip'
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion'

export default function BuiltInGallery({
  gallery = [],
  toolIndex = '001',
  toolName = 'GeoGenViewer',
  selectedIndex,
  onSelectIndex,
  sectionId = 'galeria-funcionalidades',
}) {
  const [internalIndex, setInternalIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [failedSrc, setFailedSrc] = useState(null)

  const currentIndex = typeof selectedIndex === 'number' ? selectedIndex : internalIndex
  const safeIndex = gallery.length ? Math.min(Math.max(currentIndex, 0), gallery.length - 1) : 0
  const currentItem = gallery[safeIndex]

  const stageRef = useRef(null)
  const closeButtonRef = useRef(null)
  const lightboxRef = useRef(null)
  const touchStartRef = useRef(null)
  const currentIndexRef = useRef(safeIndex)

  useEffect(() => {
    currentIndexRef.current = safeIndex
  }, [safeIndex])

  const selectIndex = (requestedIndex) => {
    if (!gallery.length) return
    const normalized = (requestedIndex + gallery.length) % gallery.length
    currentIndexRef.current = normalized
    setFailedSrc(null)
    if (typeof onSelectIndex === 'function') {
      onSelectIndex(normalized)
    } else {
      setInternalIndex(normalized)
    }
  }

  const selectIndexRef = useRef(selectIndex)
  useEffect(() => {
    selectIndexRef.current = selectIndex
  })

  const previous = () => selectIndex(currentIndexRef.current - 1)
  const next = () => selectIndex(currentIndexRef.current + 1)

  useEffect(() => {
    if (!fullscreen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setFullscreen(false)
        return
      }

      if (event.key === 'Tab') {
        const focusable = [...(lightboxRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) || [])].filter((element) => !element.hasAttribute('aria-hidden'))
        const first = focusable[0]
        const last = focusable.at(-1)
        if (first && last && event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (first && last && !event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }

      if (event.key === 'ArrowLeft') selectIndexRef.current(currentIndexRef.current - 1)
      if (event.key === 'ArrowRight') selectIndexRef.current(currentIndexRef.current + 1)
    }

    const previousFocus = document.activeElement
    const stageNode = stageRef.current
    document.body.classList.add('media-locked')
    window.addEventListener('keydown', onKeyDown)

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus()
    })

    return () => {
      window.cancelAnimationFrame(frame)
      document.body.classList.remove('media-locked')
      window.removeEventListener('keydown', onKeyDown)
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus()
      } else {
        stageNode?.focus()
      }
    }
  }, [fullscreen])

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      previous()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
    if (event.key.toLowerCase() === 'f') {
      event.preventDefault()
      setFullscreen(true)
    }
  }

  const handleTouchStart = (event) => {
    touchStartRef.current = event.changedTouches[0].clientX
  }

  const handleTouchEnd = (event) => {
    if (touchStartRef.current === null) return
    const distance = event.changedTouches[0].clientX - touchStartRef.current
    if (Math.abs(distance) > 45) {
      if (distance > 0) previous()
      else next()
    }
    touchStartRef.current = null
  }

  if (!gallery.length || !currentItem) return null

  return (
    <section
      id={sectionId}
      className="builtin-gallery"
      aria-labelledby="builtin-gallery-title"
      data-atlas-section="04"
      data-atlas-label="Módulos"
    >
      <header className="builtin-gallery__head grid-12">
        <div className="builtin-gallery__label">
          <span className="technical-label section-index">03 · Sistema e módulos</span>
        </div>
        <div className="builtin-gallery__title-wrap">
          <h2 id="builtin-gallery-title">Galeria de funcionalidades</h2>
          <p className="technical-label">
            {String(gallery.length).padStart(2, '0')} módulos capturados em execução · Use ← → ou selecione abaixo
          </p>
        </div>
      </header>

      <div className="builtin-gallery__pills" role="tablist" aria-label={`Módulos de ${toolName}`}>
        {gallery.map((item, index) => {
          const isCurrent = index === safeIndex
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`builtin-pill ${item.featured ? 'builtin-pill--priority' : ''}`}
              onClick={() => selectIndex(index)}
            >
              <span className="builtin-pill__index">{item.index}</span>
              <span>{item.title}</span>
            </button>
          )
        })}
      </div>

      <div
        ref={stageRef}
        className="builtin-gallery__stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label={`Visualizador de módulo: ${currentItem.title}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentItem.id}
            className="builtin-gallery__frame"
            initial={{ opacity: 0.35, transform: 'scale(0.994)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: MOTION_DURATION.menu, ease: MOTION_EASE }}
          >
            {failedSrc === currentItem.src ? (
              <div className="atlas-media__fallback">
                <span className="technical-label technical-label--blue">Captura indisponível</span>
                <strong>{currentItem.title}</strong>
              </div>
            ) : (
              <Image
                src={currentItem.src}
                alt={`${toolName} — ${currentItem.title}: ${currentItem.summary}`}
                fill
                loading="eager"
                quality={90}
                sizes="(max-width: 820px) 100vw, 90vw"
                className="builtin-gallery__image"
                onError={() => setFailedSrc(currentItem.src)}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="atlas-gallery__progress" aria-hidden="true">
          <span
            className="atlas-gallery__progress-bar"
            style={{ transform: `scaleX(${(safeIndex + 1) / gallery.length})` }}
          />
        </div>

        <button
          type="button"
          className="atlas-gallery__action"
          onClick={() => setFullscreen(true)}
        >
          Expandir <span aria-hidden="true">↗</span>
        </button>
      </div>

      <div className="builtin-gallery__controlbar">
        <div className="builtin-gallery__caption">
          <span className="atlas-gallery__caption-number" aria-hidden="true">
            {currentItem.index}
          </span>
          <div className="builtin-gallery__caption-copy">
            <span className="technical-label technical-label--blue">
              {toolIndex} / {currentItem.module}
            </span>
            <h3>{currentItem.title}</h3>
            <p>{currentItem.summary}</p>
          </div>
        </div>

        <div className="atlas-gallery__navigation">
          <span className="atlas-gallery__counter technical-label">
            <NumberFlow value={safeIndex + 1} format={{ minimumIntegerDigits: 2 }} /> / {String(gallery.length).padStart(2, '0')}
          </span>
          <ArchTooltip label="Funcionalidade anterior (←)">
            <button type="button" onClick={previous} aria-label="Funcionalidade anterior">←</button>
          </ArchTooltip>
          <ArchTooltip label="Próxima funcionalidade (→)">
            <button type="button" onClick={next} aria-label="Próxima funcionalidade">→</button>
          </ArchTooltip>
        </div>
      </div>

      <div className="builtin-gallery__thumbs" aria-label="Miniaturas das funcionalidades">
        {gallery.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="builtin-thumb"
            aria-current={index === safeIndex ? 'true' : undefined}
            aria-label={`Ver ${item.title}`}
            onClick={() => selectIndex(index)}
          >
            <span className="builtin-thumb__media">
              <Image
                src={item.thumbnail}
                alt=""
                fill
                loading="lazy"
                quality={66}
                sizes="180px"
                aria-hidden="true"
              />
            </span>
            <span className="builtin-thumb__meta">
              <span className="technical-label">{item.index}</span>
              <span className="builtin-thumb__title">{item.title}</span>
            </span>
          </button>
        ))}
      </div>

      {fullscreen && (
        <div
          ref={lightboxRef}
          className="atlas-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${toolName} — ${currentItem.title}`}
        >
          <header className="atlas-lightbox__header">
            <div>
              <span className="technical-label technical-label--blue">{toolIndex} / {currentItem.module}</span>
              <span className="technical-label">{currentItem.title}</span>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setFullscreen(false)}
              aria-label="Fechar visualização"
            >
              Fechar ×
            </button>
          </header>

          <div
            className="atlas-lightbox__media"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <Image
              src={currentItem.src}
              alt={`${toolName} — ${currentItem.title}`}
              fill
              quality={94}
              sizes="100vw"
              className="atlas-media__image"
            />
          </div>

          <footer className="atlas-lightbox__footer">
            <span className="technical-label">
              <NumberFlow value={safeIndex + 1} format={{ minimumIntegerDigits: 2 }} /> / {String(gallery.length).padStart(2, '0')} · {currentItem.title}
            </span>
            <div>
              <button type="button" onClick={previous} aria-label="Funcionalidade anterior">←</button>
              <button type="button" onClick={next} aria-label="Próxima funcionalidade">→</button>
            </div>
          </footer>
        </div>
      )}
    </section>
  )
}
