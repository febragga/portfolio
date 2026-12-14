'use client'

import { useLocale } from '@/components/locale-provider'
import PortfolioMediaPlate from '@/components/portfolio/portfolio-media-plate'

/**
 * Layout E — Full Bleed
 * Immersive full-width visual plate (or video motion plate) breaking the
 * standard column margins for spatial scale and visual pacing.
 */
export default function FullBleedBlock({ block, onInspectMedia }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const asset = block.media?.[0] || null
  if (!asset) return null

  const isVideo = asset.type === 'video'

  return (
    <div className={`pf-block pf-fullbleed ${isVideo ? 'pf-fullbleed--video' : ''}`}>
      <div className="pf-fullbleed__stage">
        <PortfolioMediaPlate
          asset={asset}
          figureCode={`${p.platePrefix} ${String(block.order).padStart(2, '0')}`}
          fitOverride={asset.isTechnical || isVideo ? 'contain' : 'cover'}
          aspectRatioOverride={!asset.isTechnical && !isVideo ? '16 / 9' : undefined}
          sizes="100vw"
          onInspect={onInspectMedia}
        />
      </div>
    </div>
  )
}
