'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout C — Diptych
 * Two related plates arranged in balanced (6/6), asymmetric (7/5 or 5/7),
 * or vertical-stack proportions based on aspect ratio analysis.
 */
export default function DiptychBlock({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const items = block.media || []
  const variant = block.variant || 'balanced'

  if (!items.length) return null

  return (
    <div className={`pf-block pf-diptych pf-diptych--${variant}`}>
      {block.title && (
        <div className="pf-editorial-grid pf-block__head">
          {block.eyebrow && <span className="technical-label section-index">{block.eyebrow}</span>}
          <h4 className="pf-block__title">{block.title}</h4>
        </div>
      )}

      <div className="pf-editorial-grid pf-diptych__grid">
        {items.slice(0, 2).map((asset, index) => (
          <div
            key={asset.id || asset.src}
            className={`pf-diptych__slot pf-diptych__slot--${index + 1}`}
          >
            <PortfolioMediaPlate
              asset={asset}
              figureCode={`${p.figurePrefix} ${String(block.order).padStart(2, '0')}.${index + 1}`}
              sizes={variant === 'vertical-stack' ? '(max-width: 820px) 94vw, 88vw' : '(max-width: 820px) 94vw, 46vw'}
              onInspect={onInspectMedia}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
