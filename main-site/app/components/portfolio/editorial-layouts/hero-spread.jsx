'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout A — Hero Spread
 * Dominant opening composition for a project, supporting:
 * - `full-bleed`: wide dominant image + crisp Swiss masthead & metadata strip
 * - `framed-plate`: generous editorial margin with monumental title lockup
 * - `technical-plate`: neutral architectural mat preserving full drawing legibility
 * - `editorial-split`: asymmetric 5/7 split ideal for portrait plates or text-first openings
 */
export default function HeroSpread({ block, project, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const heroAsset = block.media?.[0] || null
  const variant = block.variant || 'full-bleed'
  const isTechnical = variant === 'technical-plate' || heroAsset?.isTechnical

  return (
    <div className={`pf-block pf-hero pf-hero--${variant}`}>
      <div className="pf-editorial-grid pf-hero__header">
        <div className="pf-hero__title-wrap">
          <div className="pf-hero__eyebrow">
            <span className="technical-label technical-label--blue">
              {project.archiveCode}
            </span>
            {project.projectType && (
              <span className="technical-label">{project.projectType}</span>
            )}
            {project.featured && (
              <span className="pf-hero__featured-tag technical-label">★</span>
            )}
          </div>
          <h3 className="pf-hero__title">{block.title || project.title}</h3>
          {block.subtitle && (
            <p className="pf-hero__subtitle">{block.subtitle}</p>
          )}
        </div>

        <div className="pf-hero__quick-meta technical-label">
          {project.category && <span>{project.category}</span>}
          {project.location && <span>{project.location}</span>}
          <span>{project.yearLabel}</span>
        </div>
      </div>

      {heroAsset && (
        <div className={`pf-hero__stage ${variant === 'full-bleed' ? 'pf-hero__stage--bleed' : 'pf-editorial-grid'}`}>
          <div className="pf-hero__plate-slot">
            <PortfolioMediaPlate
              asset={heroAsset}
              figureCode={`${p.platePrefix} 01`}
              fitOverride={isTechnical ? 'contain' : (variant === 'full-bleed' ? 'cover' : 'contain')}
              aspectRatioOverride={
                variant === 'full-bleed' && !isTechnical && heroAsset.orientation !== 'portrait'
                  ? '16 / 9'
                  : undefined
              }
              sizes={variant === 'full-bleed' ? '100vw' : '(max-width: 820px) 94vw, 90vw'}
              onInspect={onInspectMedia}
            />
          </div>
        </div>
      )}

      {block.lead && (
        <div className="pf-editorial-grid pf-hero__lead-row">
          <p className="pf-hero__lead">{block.lead}</p>
        </div>
      )}

      {block.specs?.length > 0 && (
        <div className="pf-editorial-grid pf-hero__specs-row">
          <dl className="pf-specs-inline">
            {block.specs.map((spec) => (
              <div key={spec.key}>
                <dt className="technical-label">{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}
