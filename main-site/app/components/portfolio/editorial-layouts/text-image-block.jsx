'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout G — Text & Image
 * Balanced editorial pairing of architectural commentary and a single plate,
 * deterministically alternating lateral alignment (`image-right` vs `image-left`).
 */
export default function TextImageBlock({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const asset = block.media?.[0] || null
  const paragraphs = block.paragraphs || (block.body ? [block.body] : [])
  const variant = block.variant === 'image-left' ? 'image-left' : 'image-right'

  if (!asset && !paragraphs.length) return null

  return (
    <div className={`pf-block pf-textimage pf-textimage--${variant}`}>
      <div className="pf-editorial-grid pf-textimage__grid">
        <div className="pf-textimage__copy">
          {block.eyebrow && (
            <span className="technical-label section-index">{block.eyebrow}</span>
          )}
          {block.title && <h4 className="pf-block__title">{block.title}</h4>}
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="pf-textimage__paragraph">{paragraph}</p>
          ))}
        </div>

        {asset && (
          <div className="pf-textimage__media">
            <PortfolioMediaPlate
              asset={asset}
              figureCode={`${p.figurePrefix} ${String(block.order).padStart(2, '0')}`}
              sizes="(max-width: 820px) 94vw, 54vw"
              onInspect={onInspectMedia}
            />
          </div>
        )}
      </div>
    </div>
  )
}
