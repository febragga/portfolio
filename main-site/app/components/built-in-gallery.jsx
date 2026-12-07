'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Dialog } from '@base-ui/react/dialog'
import NumberFlow from '@number-flow/react'
import ArchTooltip from '@/components/arch-tooltip'
import { useLocale } from '@/components/locale-provider'
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion'

export default function BuiltInGallery({
  gallery = [],
  toolIndex = '001',
  toolName = 'AKG',
  selectedIndex,
  onSelectIndex,
  sectionId = 'galeria-funcionalidades',
  titleId = 'builtin-gallery-title',
  headingLevel = 2,
}) {
  const { dictionary } = useLocale()
  const b = dictionary.builtIns
  const g = dictionary.gallery
  const common = dictionary.common
  const [internalIndex, setInternalIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [failedSrc, setFailedSrc] = useState(null)

  const currentIndex = typeof selectedIndex === 'number' ? selectedIndex : internalIndex
  const safeIndex = gallery.length ? Math.min(Math.max(currentIndex, 0), gallery.length - 1) : 0
  const currentItem = gallery[safeIndex]

  const closeButtonRef = useRef(null)
  const expandButtonRef = useRef(null)
  const touchStartRef = useRef(null)
  const currentIndexRef = useRef(safeIndex)
  const reducedMotion = useReducedMotion()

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

  const previous = () => selectIndex(currentIndexRef.current - 1)
  const next = () => selectIndex(currentIndexRef.current + 1)

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      previous()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
    if (event.key.toLowerCase() === 'f' && !fullscreen) {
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

  const HeadingTag = headingLevel === 3 ? 'h3' : 'h2'

  return (
    <section
      id={sectionId}
      className="builtin-gallery"
      aria-labelledby={titleId}
      data-atlas-section="04"
      data-atlas-label={b.modulesSectionLabel}
    >
      <header className="builtin-gallery__head grid-12">
        <div className="builtin-gallery__label">
          <span className="technical-label section-index">{b.galleryEyebrow}</span>
        </div>
        <div className="builtin-gallery__title-wrap">
          <HeadingTag id={titleId}>{b.galleryTitle}</HeadingTag>
          <p className="technical-label">
            {String(gallery.length).padStart(2, '0')} {b.galleryHintSuffix}
          </p>
        </div>
      </header>

      <div className="builtin-gallery__pills" role="group" aria-label={`${b.modulesAriaPrefix} ${toolName}`}>
        {gallery.map((item, index) => {
          const isCurrent = index === safeIndex
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isCurrent}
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
        className="builtin-gallery__stage"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-label={`${b.moduleViewerAriaPrefix}: ${currentItem.title}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentItem.id}
            className="builtin-gallery__frame"
            initial={reducedMotion ? false : { opacity: 0.35, transform: 'scale(0.994)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            exit={reducedMotion ? undefined : { opacity: 0.25 }}
            transition={{ duration: reducedMotion ? 0 : MOTION_DURATION.menu, ease: MOTION_EASE }}
          >
            {failedSrc === currentItem.src ? (
              <div className="atlas-media__fallback">
                <span className="technical-label technical-label--blue">{common.unavailableCapture}</span>
                <strong>{currentItem.title}</strong>
              </div>
            ) : (
              <Image
                src={currentItem.src}
                alt={`${toolName} — ${currentItem.title}: ${currentItem.summary}`}
                fill
                loading="lazy"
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
          ref={expandButtonRef}
          type="button"
          className="atlas-gallery__action"
          onClick={() => setFullscreen(true)}
        >
          {g.expandAction} <span aria-hidden="true">↗</span>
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
          <ArchTooltip label={b.prevFeatureTooltip}>
            <button type="button" onClick={previous} aria-label={b.prevFeatureAria}>←</button>
          </ArchTooltip>
          <ArchTooltip label={b.nextFeatureTooltip}>
            <button type="button" onClick={next} aria-label={b.nextFeatureAria}>→</button>
          </ArchTooltip>
        </div>
      </div>

      <div
        className="builtin-gallery__thumbs"
        style={{ '--thumb-cols': Math.min(gallery.length, 8) }}
        aria-label={b.thumbsAria}
      >
        {gallery.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="builtin-thumb"
            aria-current={index === safeIndex ? 'true' : undefined}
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

      <Dialog.Root open={fullscreen} onOpenChange={setFullscreen}>
        <Dialog.Portal>
          <Dialog.Popup
            className="atlas-lightbox"
            aria-label={`${toolName} — ${currentItem.title}`}
            initialFocus={closeButtonRef}
            finalFocus={expandButtonRef}
            onKeyDown={handleKeyDown}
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
                aria-label={g.closeLightboxAria}
              >
                {g.closeLabel} <span aria-hidden="true">×</span>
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
                <button type="button" onClick={previous} aria-label={b.prevFeatureAria}>←</button>
                <button type="button" onClick={next} aria-label={b.nextFeatureAria}>→</button>
              </div>
            </footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
