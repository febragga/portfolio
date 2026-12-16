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
  singlePages,
  activeSpreadIndex = 0,
  onSelectSpread,
}) {
  const { dictionary } = useLocale()
  const sp = dictionary.portfolio.spread
  const closeButtonRef = useRef(null)

  const entries = singlePages || spreads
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
                {singlePages ? sp.pageLabel : sp.spreadCounterPrefix} · {entries.length}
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

          <p className="pf-drawer__subtitle">{singlePages ? sp.scrubProgressAria : sp.thumbnailsSubtitle}</p>

          <div className="pf-thumbs-grid">
            {entries.map((entry, index) => {
              const spread = spreads[entry.spreadIndex]
              const isCurrent = index === activeSpreadIndex
              const thumb = singlePages ? entry.assets.find(a => a.type === 'image') : spread.thumbnailAsset
              return (
                <button
                  key={entry.id}
                  type="button"
                  className="pf-thumb-card"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => pick(index)}
                >
                  <div className={`pf-thumb-card__sheet pf-thumb-card__sheet--${spread.kind}`}>
                    {!singlePages && <span className="pf-thumb-card__spine" aria-hidden="true" />}
                    {thumb?.encodedSrc || thumb?.src ? (
                      <img
                        src={thumb.encodedSrc || thumb.src}
                        alt=""
                        loading="lazy"
                        className={`pf-thumb-card__img ${thumb.isTechnical ? 'pf-thumb-card__img--contain' : ''}`}
                      />
                    ) : (
                      <span className="pf-thumb-card__label technical-label">
                        {dictionary.portfolio.toolbar[spread.kind + 'Label'] || spread.projectTitle || spread.chapterLabel}
                      </span>
                    )}

                  </div>
                  <div className="pf-thumb-card__meta">
                    <span className="technical-label pf-thumb-card__folio">
                      {singlePages ? String(entry.number).padStart(3, '0') : spread.folioLeft + '–' + spread.folioRight}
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
