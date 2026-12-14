'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout D — Technical Documentation
 * Dedicated to architectural plans, sections, elevations, axonometrics, and PDF sheets.
 * Always preserves original geometry and linework (`object-fit: contain`) on a
 * neutral drafting surface without destructive cropping or color inversion.
 */
export default function TechnicalDocumentation({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const drawings = block.media || []
  const documents = block.documents || []
  const variant = block.variant || (drawings.length === 1 ? 'single-plate' : 'paired-drawings')

  if (!drawings.length && !documents.length) return null

  return (
    <div className={`pf-block pf-technical pf-technical--${variant}`}>
      <div className="pf-editorial-grid pf-block__head">
        <span className="technical-label section-index">
          {block.eyebrow || p.sections.technical}
        </span>
        {block.title && <h4 className="pf-block__title">{block.title}</h4>}
      </div>

      {drawings.length > 0 && (
        <div className={`pf-editorial-grid pf-technical__grid pf-technical__grid--count-${Math.min(drawings.length, 3)}`}>
          {drawings.map((asset, index) => (
            <div
              key={asset.id || asset.src}
              className={`pf-technical__plate pf-technical__plate--${index + 1}`}
            >
              <PortfolioMediaPlate
                asset={asset}
                fitOverride="contain"
                figureCode={`${p.platePrefix} ${String(block.order).padStart(2, '0')}.${index + 1}`}
                sizes={drawings.length === 1 ? '(max-width: 820px) 94vw, 90vw' : '(max-width: 820px) 94vw, 46vw'}
                onInspect={onInspectMedia}
              />
            </div>
          ))}
        </div>
      )}

      {documents.length > 0 && (
        <div className="pf-editorial-grid pf-technical__docs">
          {documents.map((doc, index) => (
            <PortfolioMediaPlate
              key={doc.id || doc.src}
              asset={doc}
              figureCode={`DOC ${String(index + 1).padStart(2, '0')}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
