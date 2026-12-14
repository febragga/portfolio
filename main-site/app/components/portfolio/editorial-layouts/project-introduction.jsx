'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout B — Project Introduction
 * Asymmetric architectural editorial spread pairing introductory lead,
 * narrative commentary, structured technical datasheet (ficha técnica),
 * and an optional companion plate.
 */
export default function ProjectIntroduction({ block, project, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const companion = block.media?.[0] || null
  const hasProse = Boolean(block.lead || block.paragraphs?.length)

  return (
    <div className={`pf-block pf-intro pf-intro--${block.variant || 'editorial-prose'}`}>
      <div className="pf-editorial-grid pf-intro__grid">
        <aside className="pf-intro__specs-col">
          <span className="technical-label section-index pf-intro__eyebrow">
            {block.eyebrow || p.sections.introduction}
          </span>

          {block.title && (
            <h3 className="pf-intro__standalone-title">{block.title}</h3>
          )}

          {block.specs?.length > 0 && (
            <dl className="pf-specs">
              {block.specs.map((spec) => (
                <div key={spec.key} className="pf-specs__row">
                  <dt className="technical-label">{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>

        <div className="pf-intro__narrative-col">
          {block.lead && (
            <p className="pf-intro__lead">{block.lead}</p>
          )}

          {block.paragraphs?.length > 0 && (
            <div className="pf-intro__body">
              {block.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}

          {!hasProse && !companion && (
            <p className="pf-intro__minimal-ref technical-label">
              {project.archiveCode} · {project.yearLabel}
            </p>
          )}

          {companion && (
            <div className="pf-intro__companion">
              <PortfolioMediaPlate
                asset={companion}
                figureCode={`${p.figurePrefix} ${String(block.order).padStart(2, '0')}`}
                sizes="(max-width: 820px) 94vw, 54vw"
                onInspect={onInspectMedia}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
