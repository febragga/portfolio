import { EDITORIAL_LAYOUTS } from '../types.js'

/**
 * Resolves the effective layout preset for a project based on manual overrides
 * or automatic content analysis.
 *
 * @param {Record<string, any>} project
 * @returns {'standard' | 'photographic' | 'technical' | 'research' | 'minimal'}
 */
export function resolveEffectivePreset(project) {
  if (project.editorial?.layoutPreset) {
    return project.editorial.layoutPreset
  }

  const { metrics, contentProfile } = project
  if (metrics.totalImages <= 1 && metrics.pdfCount === 0 && metrics.videoCount === 0) {
    return 'minimal'
  }
  if (metrics.hasOnlyTechnicalImages) {
    return metrics.researchCount > metrics.technicalCount ? 'research' : 'technical'
  }
  if (contentProfile === 'research-process') return 'research'
  if (contentProfile === 'technical-dossier') return 'technical'
  if (contentProfile === 'photographic') return 'photographic'
  return 'standard'
}

/**
 * Determines the Hero Spread variant (Layout A) based on hero media type,
 * orientation, featured status, and chapter rhythm.
 *
 * @param {Record<string, any>} project
 * @param {string} preset
 * @param {Record<string, any>} rhythm
 * @returns {'full-bleed' | 'framed-plate' | 'technical-plate' | 'editorial-split'}
 */
export function selectHeroVariant(project, preset, rhythm) {
  const hero = project.heroMedia
  if (!hero) return 'editorial-split'

  // Architectural drawings, plans, sections, and axonometrics must never be destructively cropped
  if (hero.isTechnical || hero.isResearch || hero.mediaKind === 'model') {
    return 'technical-plate'
  }

  // Portrait hero images compose best as asymmetric split or framed plate
  if (hero.orientation === 'portrait') {
    return 'editorial-split'
  }

  if (preset === 'minimal') {
    return 'framed-plate'
  }

  if (project.editorial?.featured || preset === 'photographic') {
    return rhythm.lastHeroVariant === 'full-bleed' ? 'framed-plate' : 'full-bleed'
  }

  // Alternate between full-bleed and framed-plate deterministically across projects
  const variants = ['full-bleed', 'framed-plate']
  const preferred = variants[(project.seed + rhythm.projectOffset) % variants.length]
  if (preferred === rhythm.lastHeroVariant) {
    return preferred === 'full-bleed' ? 'framed-plate' : 'full-bleed'
  }
  return preferred
}

/**
 * Selects the diptych variant (Layout C) based on the aspect ratios of the two paired plates.
 *
 * @param {import('../types.js').EditorialMediaAsset} first
 * @param {import('../types.js').EditorialMediaAsset} second
 * @param {number} seed
 * @returns {'asymmetric-left' | 'asymmetric-right' | 'balanced' | 'vertical-stack'}
 */
export function selectDiptychVariant(first, second, seed = 0) {
  if (first.orientation === 'panoramic' && second.orientation === 'panoramic') {
    return 'vertical-stack'
  }
  if (first.isTechnical && second.isTechnical) {
    return 'balanced'
  }
  if (first.orientation === 'portrait' && second.orientation === 'landscape') {
    return 'asymmetric-right'
  }
  if (first.orientation === 'landscape' && second.orientation === 'portrait') {
    return 'asymmetric-left'
  }
  if (Math.abs(first.aspectRatio - second.aspectRatio) < 0.12) {
    return seed % 2 === 0 ? 'balanced' : 'asymmetric-left'
  }
  return first.aspectRatio > second.aspectRatio ? 'asymmetric-left' : 'asymmetric-right'
}

/**
 * Selects the grid arrangement variant (Layout F) for 3+ images.
 *
 * @param {import('../types.js').EditorialMediaAsset[]} assets
 * @param {number} seed
 * @returns {'lead-plus-pair' | 'triptych' | 'quad-folio'}
 */
export function selectGridVariant(assets, seed = 0) {
  if (assets.length === 4) {
    return 'quad-folio'
  }
  const hasPortrait = assets.some((item) => item.orientation === 'portrait')
  if (hasPortrait || seed % 2 === 0) {
    return 'lead-plus-pair'
  }
  return 'triptych'
}

/**
 * Determines the lateral side for Text & Image (Layout G), alternating to avoid monotony.
 *
 * @param {Record<string, any>} rhythm
 * @param {number} seed
 * @returns {'image-right' | 'image-left'}
 */
export function selectTextImageVariant(rhythm, seed = 0) {
  if (rhythm.lastTextImageSide === 'image-right') return 'image-left'
  if (rhythm.lastTextImageSide === 'image-left') return 'image-right'
  return seed % 2 === 0 ? 'image-right' : 'image-left'
}

/**
 * Plans the sequence of content blocks for a project's remaining media after hero & intro.
 * Deterministic, responsive to content type, and prevents repetitive templates.
 *
 * @param {Object} params
 * @param {import('../types.js').EditorialMediaAsset[]} params.visualQueue
 * @param {import('../types.js').EditorialMediaAsset[]} params.researchQueue
 * @param {import('../types.js').EditorialMediaAsset[]} params.technicalQueue
 * @param {import('../types.js').EditorialMediaAsset[]} params.videoQueue
 * @param {import('../types.js').EditorialMediaAsset[]} params.pdfQueue
 * @param {string[]} params.extraParagraphs
 * @param {string} params.preset
 * @param {number} params.seed
 * @param {Record<string, any>} params.rhythm
 */
export function planMediaSequence({
  visualQueue,
  researchQueue,
  technicalQueue,
  videoQueue,
  pdfQueue,
  extraParagraphs,
  preset,
  seed,
  rhythm,
}) {
  const planned = []
  const visuals = [...visualQueue]
  const research = [...researchQueue]
  const technical = [...technicalQueue]
  const videos = [...videoQueue]
  const pdfs = [...pdfQueue]
  const paragraphs = [...extraParagraphs]

  let stepCounter = 0

  // Helper to pair a remaining prose paragraph with a visual/diagram via Layout G (Text & Image)
  if (paragraphs.length > 0 && (visuals.length > 0 || research.length > 0)) {
    const companion = preset === 'research' && research.length > 0
      ? research.shift()
      : (visuals.length > 0 ? visuals.shift() : research.shift())
    const side = selectTextImageVariant(rhythm, seed + stepCounter)
    rhythm.lastTextImageSide = side

    planned.push({
      layout: EDITORIAL_LAYOUTS.TEXT_IMAGE,
      variant: side,
      media: [companion],
      paragraphs: [paragraphs.shift()],
    })
    stepCounter += 1
  }

  // Research & Process spreads (Layout H): diagrams, simulations, scripts, models
  while (research.length > 0) {
    const chunkSize = research.length >= 4 ? 2 : research.length
    const batch = research.splice(0, chunkSize)
    planned.push({
      layout: EDITORIAL_LAYOUTS.PROCESS_RESEARCH,
      variant: batch.length === 1 ? 'single-study' : (batch.length === 2 ? 'comparative-pair' : 'analytical-strip'),
      media: batch,
      paragraphs: paragraphs.length > 0 ? [paragraphs.shift()] : [],
    })
    stepCounter += 1
  }

  // Visual / photographic / render spreads: alternate Full Bleed (E), Diptych (C), Editorial Grid (F)
  let previousVisualLayout = null
  while (visuals.length > 0) {
    if (visuals.length === 1) {
      const solo = visuals.shift()
      // Technical or portrait solo items should not be forced into full-bleed cover
      const layout = (solo.orientation === 'portrait' || solo.isTechnical)
        ? EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION
        : EDITORIAL_LAYOUTS.FULL_BLEED
      planned.push({
        layout,
        variant: solo.orientation === 'portrait' ? 'single-plate' : 'immersive',
        media: [solo],
      })
      previousVisualLayout = layout
      stepCounter += 1
    } else if (visuals.length === 2) {
      const [first, second] = visuals.splice(0, 2)
      planned.push({
        layout: EDITORIAL_LAYOUTS.DIPTYCH,
        variant: selectDiptychVariant(first, second, seed + stepCounter),
        media: [first, second],
      })
      previousVisualLayout = EDITORIAL_LAYOUTS.DIPTYCH
      stepCounter += 1
    } else if (visuals.length === 3) {
      const batch = visuals.splice(0, 3)
      planned.push({
        layout: EDITORIAL_LAYOUTS.EDITORIAL_GRID,
        variant: selectGridVariant(batch, seed + stepCounter),
        media: batch,
      })
      previousVisualLayout = EDITORIAL_LAYOUTS.EDITORIAL_GRID
      stepCounter += 1
    } else {
      // 4+ visuals: build an engaging editorial cadence (never repetitive)
      const preferFullBleed = preset === 'photographic'
        && previousVisualLayout !== EDITORIAL_LAYOUTS.FULL_BLEED
        && visuals[0].orientation !== 'portrait'
        && (stepCounter === 0 || visuals.length >= 5)

      if (preferFullBleed) {
        const lead = visuals.shift()
        planned.push({
          layout: EDITORIAL_LAYOUTS.FULL_BLEED,
          variant: 'immersive',
          media: [lead],
        })
        previousVisualLayout = EDITORIAL_LAYOUTS.FULL_BLEED
      } else if (previousVisualLayout !== EDITORIAL_LAYOUTS.DIPTYCH && visuals.length !== 4) {
        const [first, second] = visuals.splice(0, 2)
        planned.push({
          layout: EDITORIAL_LAYOUTS.DIPTYCH,
          variant: selectDiptychVariant(first, second, seed + stepCounter),
          media: [first, second],
        })
        previousVisualLayout = EDITORIAL_LAYOUTS.DIPTYCH
      } else {
        const takeCount = visuals.length === 4 ? 4 : 3
        const batch = visuals.splice(0, takeCount)
        planned.push({
          layout: EDITORIAL_LAYOUTS.EDITORIAL_GRID,
          variant: selectGridVariant(batch, seed + stepCounter),
          media: batch,
        })
        previousVisualLayout = EDITORIAL_LAYOUTS.EDITORIAL_GRID
      }
      stepCounter += 1
    }
  }

  // Technical Documentation spreads (Layout D): plans, sections, elevations, axonometrics
  if (technical.length > 0) {
    while (technical.length > 0) {
      if (technical[0].orientation === 'panoramic' && technical.length !== 2) {
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          variant: 'single-plate',
          media: [technical.shift()],
        })
      } else if (technical.length === 1) {
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          variant: 'single-plate',
          media: [technical.shift()],
        })
      } else if (technical.length === 2) {
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          variant: 'paired-drawings',
          media: technical.splice(0, 2),
        })
      } else if (technical.length === 3) {
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          variant: 'drawing-suite',
          media: technical.splice(0, 3),
        })
      } else {
        // Chunk in pairs so every architectural plan/section remains large and legible
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          variant: 'paired-drawings',
          media: technical.splice(0, 2),
        })
      }
      stepCounter += 1
    }
  }

  // Video plates (rendered with EditorialVideoPlayer inside a full-bleed / feature frame)
  for (const video of videos) {
    planned.push({
      layout: EDITORIAL_LAYOUTS.FULL_BLEED,
      variant: 'motion-plate',
      media: [video],
    })
    stepCounter += 1
  }

  // PDF architectural sheets / technical dossiers -> attach to last Technical Documentation
  // block if one exists, otherwise emit a dedicated Technical Documentation sheets block
  if (pdfs.length > 0) {
    const existingTechBlock = [...planned]
      .reverse()
      .find((block) => block.layout === EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION)

    if (existingTechBlock) {
      existingTechBlock.documents = [...(existingTechBlock.documents || []), ...pdfs]
    } else {
      planned.push({
        layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
        variant: 'document-sheets',
        media: [],
        documents: pdfs,
      })
    }
  }

  return planned
}
