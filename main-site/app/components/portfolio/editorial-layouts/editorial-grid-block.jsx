'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout F — Editorial Grid
 * Three or more plates composed on a Swiss asymmetric grid (`lead-plus-pair`,
 * `triptych`, or `quad-folio`), maintaining visual rhythm and clean proportions.
 */
export default function EditorialGridBlock({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const items = block.media || []
  if (!items.length) return null

  const variant = block.variant || (items.length === 4 ? 'quad-folio' : 'lead-plus-pair')

  return (
    <div className={`pf-block pf-edgrid pf-edgrid--${variant}`}>
      {(block.eyebrow || block.title) && (
        <div className="pf-editorial-grid pf-block__head">
          {block.eyebrow && <span className="technical-label section-index">{block.eyebrow}</span>}
          {block.title && <h4 className="pf-block__title">{block.title}</h4>}
        </div>
      )}

      <div className={`pf-editorial-grid pf-edgrid__grid pf-edgrid__grid--${variant}`}>
        {items.map((asset, index) => (
          <div
            key={asset.id || asset.src}
            className={`pf-edgrid__cell pf-edgrid__cell--${index + 1}`}
          >
            <PortfolioMediaPlate
              asset={asset}
              figureCode={`${p.figurePrefix} ${String(block.order).padStart(2, '0')}.${index + 1}`}
              sizes={
                variant === 'lead-plus-pair' && index === 0
                  ? '(max-width: 820px) 94vw, 60vw'
                  : '(max-width: 820px) 94vw, 34vw'
              }
              onInspect={onInspectMedia}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
