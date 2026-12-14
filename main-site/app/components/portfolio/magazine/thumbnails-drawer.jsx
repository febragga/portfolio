'use client'

import { useRef } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { useLocale } from '@/components/locale-provider'

/**
 * Visual Page Thumbnail Overview Drawer — Allows readers to inspect the full
 * monograph sequence at a glance and jump directly to any spread.
 */
export default function ThumbnailsDrawer({
  open,
  onOpenChange,
  spreads = [],
  activeSpreadIndex = 0,
  onSelectSpread,
}) {
  const { dictionary } = useLocale()
  const sp = dictionary.portfolio.spread
  const closeButtonRef = useRef(null)

  const pick = (index) => {
    onOpenChange(false)
    onSelectSpread(index)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="pf-drawer-backdrop" />
        <Dialog.Popup
          className="pf-thumbs-dialog"
          aria-label={sp.thumbnailsTitle}
          initialFocus={closeButtonRef}
        >
          <header className="pf-drawer__header">
            <div>
              <span className="technical-label technical-label--blue">
                {String(spreads.length).padStart(2, '0')} {sp.spreadCounterPrefix}s
              </span>
              <Dialog.Title className="pf-drawer__title">{sp.thumbnailsTitle}</Dialog.Title>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="pf-drawer__close"
              onClick={() => onOpenChange(false)}
            >
              {dictionary.common.close} <span aria-hidden="true">×</span>
            </button>
          </header>

          <p className="pf-drawer__subtitle">{sp.thumbnailsSubtitle}</p>

          <div className="pf-thumbs-grid">
            {spreads.map((spread) => {
              const isCurrent = spread.spreadIndex === activeSpreadIndex
              const thumb = spread.thumbnailAsset
              return (
                <button
                  key={spread.id}
                  type="button"
                  className="pf-thumb-card"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => pick(spread.spreadIndex)}
                >
                  <div className={`pf-thumb-card__sheet pf-thumb-card__sheet--${spread.kind}`}>
                    <span className="pf-thumb-card__spine" aria-hidden="true" />
                    {thumb?.encodedSrc || thumb?.src ? (
                      <img
                        src={thumb.encodedSrc || thumb.src}
                        alt=""
                        loading="lazy"
                        className={`pf-thumb-card__img ${thumb.isTechnical ? 'pf-thumb-card__img--contain' : ''}`}
                      />
                    ) : (
                      <span className="pf-thumb-card__label technical-label">
                        {spread.kind === 'chapter'
                          ? spread.chapterLabel
                          : spread.kind === 'cover'
                            ? 'PORTFOLIO'
                            : spread.kind === 'index'
                              ? 'INDEX'
                              : 'COLOPHON'}
                      </span>
                    )}
                    <span className="pf-thumb-card__family technical-label">
                      {spread.spreadFamily}
                    </span>
                  </div>
                  <div className="pf-thumb-card__meta">
                    <span className="technical-label pf-thumb-card__folio">
                      {spread.folioLeft}–{spread.folioRight}
                    </span>
                    <span className="pf-thumb-card__title">
                      {spread.projectTitle || spread.chapterLabel}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
