'use client'

import { EDITORIAL_LAYOUTS } from '@/lib/portfolio'
import HeroSpread from './hero-spread'
import ProjectIntroduction from './project-introduction'
import DiptychBlock from './diptych-block'
import TechnicalDocumentation from './technical-documentation'
import FullBleedBlock from './full-bleed-block'
import EditorialGridBlock from './editorial-grid-block'
import TextImageBlock from './text-image-block'
import ProcessResearchBlock from './process-research-block'
import ProjectClosing from './project-closing'

/**
 * Pure block dispatcher mapping an intermediate `EditorialBlock` to its
 * corresponding layout component (Layouts A–J).
 * Used identically by Reading Mode and Spread Mode.
 */
export default function EditorialBlockRenderer({
  block,
  project,
  onInspectMedia,
  compactClosing = false,
}) {
  if (!block) return null

  switch (block.layout) {
    case EDITORIAL_LAYOUTS.HERO_SPREAD:
      return <HeroSpread block={block} project={project} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.PROJECT_INTRODUCTION:
      return <ProjectIntroduction block={block} project={project} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.DIPTYCH:
      return <DiptychBlock block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION:
      return <TechnicalDocumentation block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.FULL_BLEED:
      return <FullBleedBlock block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.EDITORIAL_GRID:
      return <EditorialGridBlock block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.TEXT_IMAGE:
      return <TextImageBlock block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.PROCESS_RESEARCH:
      return <ProcessResearchBlock block={block} onInspectMedia={onInspectMedia} />
    case EDITORIAL_LAYOUTS.PROJECT_CLOSING:
      return <ProjectClosing block={block} project={project} compact={compactClosing} />
    default:
      return <EditorialGridBlock block={block} onInspectMedia={onInspectMedia} />
  }
}
