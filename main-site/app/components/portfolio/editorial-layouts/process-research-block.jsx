'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout H — Process & Research
 * Analytical spread for diagrams, environmental simulations, parametric scripts,
 * urban studies, and conceptual development — styled with crisp figure notation.
 */
export default function ProcessResearchBlock({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const items = block.media || []
  const paragraphs = block.paragraphs || []
  const variant = block.variant || (items.length === 1 ? 'single-study' : items.length === 2 ? 'comparative-pair' : 'analytical-strip')

  if (!items.length && !paragraphs.length) return null

  return (
    <div className={`pf-block pf-research pf-research--${variant}`}>
      <div className="pf-editorial-grid pf-block__head">
        <span className="technical-label technical-label--blue section-index">
          {block.eyebrow || p.sections.research}
        </span>
        {block.title && <h4 className="pf-block__title">{block.title}</h4>}
      </div>

      {paragraphs.length > 0 && (
        <div className="pf-editorial-grid pf-research__note-row">
          <div className="pf-research__note">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className={`pf-editorial-grid pf-research__grid pf-research__grid--${variant}`}>
          {items.map((asset, index) => (
            <div key={asset.id || asset.src} className="pf-research__item">
              <PortfolioMediaPlate
                asset={asset}
                fitOverride="contain"
                figureCode={`${p.figurePrefix} ${String(index + 1).padStart(2, '0')}`}
                sizes={items.length === 1 ? '(max-width: 820px) 94vw, 84vw' : '(max-width: 820px) 94vw, 44vw'}
                onInspect={onInspectMedia}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
