import { EDITORIAL_LAYOUTS } from '../types.js'

/**
 * Resolves the effective layout preset for a project based on manual overrides
 * or automatic content analysis.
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
 * Determines the Project Opening (S02 / Layout A) variant based on hero media type,
 * orientation, featured status, and chapter rhythm.
 */
export function selectHeroVariant(project, preset, rhythm) {
  const hero = project.heroMedia
  if (!hero) {
    return {
      variant: 'typographic-opening',
      reason: 'Hero fallback level 5 — no valid image asset; composed as typographic opening spread',
    }
  }

  if (hero.isTechnical || hero.isResearch || hero.mediaKind === 'model') {
    return {
      variant: 'technical-plate',
      reason: `Technical/model hero (${hero.mediaKind}) — framed on neutral drafting mat without crop`,
    }
  }

  if (hero.orientation === 'portrait') {
    return {
      variant: 'editorial-split',
      reason: `Portrait hero (${hero.width || '?'}×${hero.height || '?'}) — asymmetric split opening`,
    }
  }

  if (preset === 'minimal') {
    return {
      variant: 'framed-plate',
      reason: 'Minimal study preset — calm framed architectural plate',
    }
  }

  if (project.editorial?.featured || preset === 'photographic') {
    const variant = rhythm.lastHeroVariant === 'full-bleed' ? 'framed-plate' : 'full-bleed'
    return {
      variant,
      reason: `Featured/photographic opening with rhythm alternation (${variant})`,
    }
  }

  const variants = ['full-bleed', 'framed-plate']
  const preferred = variants[(project.seed + rhythm.projectOffset) % variants.length]
  const chosen = preferred === rhythm.lastHeroVariant
    ? (preferred === 'full-bleed' ? 'framed-plate' : 'full-bleed')
    : preferred

  return {
    variant: chosen,
    reason: `Deterministic opening alternation across chapter (${chosen})`,
  }
}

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

export function selectTextImageVariant(rhythm, seed = 0) {
  if (rhythm.lastTextImageSide === 'image-right') return 'image-left'
  if (rhythm.lastTextImageSide === 'image-left') return 'image-right'
  return seed % 2 === 0 ? 'image-right' : 'image-left'
}

/**
 * Editorial Composition Engine 2.0 — Plans the sequence of body blocks & spread
 * families (`S04`–`S11`) with anti-repetition rhythm control and `presentationLength`
 * awareness (`compact`, `standard`, `extended`).
 */
export function planMediaSequence({
  visualQueue,
  researchQueue,
  technicalQueue,
  videoQueue,
  pdfQueue,
  extraParagraphs,
  preset,
  presentationLength = 'standard',
  preferredLayouts = [],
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
  const recentFamilies = []

  const recordFamily = (family) => {
    recentFamilies.push(family)
    if (recentFamilies.length > 3) recentFamilies.shift()
  }

  const lastFamily = () => recentFamilies[recentFamilies.length - 1] || null
  let stepCounter = 0

  // 1. Pair extended narrative paragraph with a strong plate via S10 (Text & Image)
  if (paragraphs.length > 0 && (visuals.length > 0 || research.length > 0)) {
    const companion = preset === 'research' && research.length > 0
      ? research.shift()
      : (visuals.length > 0 ? visuals.shift() : research.shift())
    const side = selectTextImageVariant(rhythm, seed + stepCounter)
    rhythm.lastTextImageSide = side

    planned.push({
      layout: EDITORIAL_LAYOUTS.TEXT_IMAGE,
      spreadFamily: 'S10',
      variant: side,
      media: [companion],
      paragraphs: [paragraphs.shift()],
      ruleReason: `Extended narrative paired with ${companion.mediaKind} via S10 Text & Image (${side})`,
    })
    recordFamily('S10')
    stepCounter += 1
  }

  // 2. Research, diagrams, environmental simulations & parametric scripts -> S08 / S09
  while (research.length > 0) {
    const isSequence = research.length >= 3 && presentationLength !== 'compact'
    const chunkSize = presentationLength === 'extended'
      ? Math.min(2, research.length)
      : (research.length >= 4 ? 2 : research.length)
    const batch = research.splice(0, chunkSize)
    const family = isSequence && lastFamily() === 'S08' ? 'S09' : 'S08'

    planned.push({
      layout: EDITORIAL_LAYOUTS.PROCESS_RESEARCH,
      spreadFamily: family,
      variant: batch.length === 1 ? 'single-study' : (batch.length === 2 ? 'comparative-pair' : 'analytical-strip'),
      media: batch,
      paragraphs: paragraphs.length > 0 ? [paragraphs.shift()] : [],
      ruleReason: family === 'S09'
        ? `Process sequence of ${batch.length} analytical studies (S09)`
        : `Research & analysis composition for ${batch.length} diagram/study asset(s) (S08)`,
    })
    recordFamily(family)
    stepCounter += 1
  }

  // 3. Visual / photographic / render spreads: alternate S04 Full Bleed, S05 Diptych, S11 Visual Essay
  while (visuals.length > 0) {
    const preferEssay = preferredLayouts.includes('S11') || (visuals.length >= 3 && lastFamily() === 'S05')

    if (visuals.length === 1) {
      const solo = visuals.shift()
      const useTechnicalFrame = solo.orientation === 'portrait' || solo.isTechnical
      const family = useTechnicalFrame ? 'S06' : 'S04'
      planned.push({
        layout: useTechnicalFrame ? EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION : EDITORIAL_LAYOUTS.FULL_BLEED,
        spreadFamily: family,
        variant: useTechnicalFrame ? 'single-plate' : 'immersive',
        media: [solo],
        ruleReason: useTechnicalFrame
          ? `Portrait/technical solo plate preserved without cropping (S06)`
          : `Dominant visual plate allocated to immersive Full Bleed spread (S04)`,
      })
      recordFamily(family)
      stepCounter += 1
    } else if (visuals.length === 2) {
      const [first, second] = visuals.splice(0, 2)
      const variant = selectDiptychVariant(first, second, seed + stepCounter)
      planned.push({
        layout: EDITORIAL_LAYOUTS.DIPTYCH,
        spreadFamily: 'S05',
        variant,
        media: [first, second],
        ruleReason: `Paired visual plates composed as S05 Photographic Diptych (${variant})`,
      })
      recordFamily('S05')
      stepCounter += 1
    } else if (visuals.length === 3 || (preferEssay && visuals.length >= 3)) {
      const takeCount = visuals.length === 4 ? 4 : 3
      const batch = visuals.splice(0, takeCount)
      const variant = selectGridVariant(batch, seed + stepCounter)
      planned.push({
        layout: EDITORIAL_LAYOUTS.EDITORIAL_GRID,
        spreadFamily: 'S11',
        variant,
        media: batch,
        ruleReason: `${batch.length} visual plates composed as S11 Visual Essay (${variant})`,
      })
      recordFamily('S11')
      stepCounter += 1
    } else {
      // 4+ visuals: deliberate rhythm alternation (S04 Full Bleed <-> S05 Diptych <-> S11 Visual Essay)
      const canFullBleed = lastFamily() !== 'S04'
        && visuals[0].orientation !== 'portrait'
        && (preset === 'photographic' || presentationLength === 'extended' || stepCounter === 0)

      if (canFullBleed) {
        const lead = visuals.shift()
        planned.push({
          layout: EDITORIAL_LAYOUTS.FULL_BLEED,
          spreadFamily: 'S04',
          variant: 'immersive',
          media: [lead],
          ruleReason: `Pacing breather: single dominant image across Full Bleed spread (S04)`,
        })
        recordFamily('S04')
      } else if (lastFamily() !== 'S05' && visuals.length !== 4) {
        const [first, second] = visuals.splice(0, 2)
        const variant = selectDiptychVariant(first, second, seed + stepCounter)
        planned.push({
          layout: EDITORIAL_LAYOUTS.DIPTYCH,
          spreadFamily: 'S05',
          variant,
          media: [first, second],
          ruleReason: `Rhythm alternation into S05 Photographic Diptych (${variant})`,
        })
        recordFamily('S05')
      } else {
        const takeCount = visuals.length === 4 ? 4 : 3
        const batch = visuals.splice(0, takeCount)
        const variant = selectGridVariant(batch, seed + stepCounter)
        planned.push({
          layout: EDITORIAL_LAYOUTS.EDITORIAL_GRID,
          spreadFamily: 'S11',
          variant,
          media: batch,
          ruleReason: `Multi-plate sequence composed as S11 Visual Essay (${variant})`,
        })
        recordFamily('S11')
      }
      stepCounter += 1
    }
  }

  // 4. Technical Documentation (S06 Architectural Documentation & S07 Technical Atlas)
  if (technical.length > 0) {
    while (technical.length > 0) {
      if (
        (technical[0].orientation === 'panoramic' && technical.length !== 2)
        || (presentationLength === 'extended' && (technical[0].mediaKind === 'plan' || technical[0].mediaKind === 'section'))
      ) {
        const solo = technical.shift()
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          spreadFamily: 'S06',
          variant: 'single-plate',
          media: [solo],
          ruleReason: `High-detail/panoramic ${solo.mediaKind} given dedicated uncropped S06 plate`,
        })
        recordFamily('S06')
      } else if (technical.length === 1) {
        const solo = technical.shift()
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          spreadFamily: 'S06',
          variant: 'single-plate',
          media: [solo],
          ruleReason: `Dedicated architectural drawing plate (S06 — ${solo.mediaKind})`,
        })
        recordFamily('S06')
      } else if (technical.length === 2) {
        const pair = technical.splice(0, 2)
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          spreadFamily: 'S06',
          variant: 'paired-drawings',
          media: pair,
          ruleReason: `Paired technical drawings positioned one per page across spine (S06)`,
        })
        recordFamily('S06')
      } else if (technical.length === 3) {
        const suite = technical.splice(0, 3)
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          spreadFamily: 'S07',
          variant: 'drawing-suite',
          media: suite,
          ruleReason: `Three related drawings organized into S07 Technical Atlas`,
        })
        recordFamily('S07')
      } else {
        const pair = technical.splice(0, 2)
        const family = lastFamily() === 'S06' ? 'S07' : 'S06'
        planned.push({
          layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
          spreadFamily: family,
          variant: 'paired-drawings',
          media: pair,
          ruleReason: `Multi-sheet technical set chunked in pairs to preserve scale legibility (${family})`,
        })
        recordFamily(family)
      }
      stepCounter += 1
    }
  }

  // 5. Video motion plates -> S04 Full Bleed (motion-plate)
  for (const video of videos) {
    planned.push({
      layout: EDITORIAL_LAYOUTS.FULL_BLEED,
      spreadFamily: 'S04',
      variant: 'motion-plate',
      media: [video],
      ruleReason: 'Motion study presented in dedicated S04 motion plate',
    })
    recordFamily('S04')
    stepCounter += 1
  }

  // 6. PDF architectural sheets -> attach to last S06/S07 technical block or emit dedicated S07 atlas
  if (pdfs.length > 0) {
    const existingTechBlock = [...planned]
      .reverse()
      .find((block) => block.layout === EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION)

    if (existingTechBlock) {
      existingTechBlock.documents = [...(existingTechBlock.documents || []), ...pdfs]
    } else {
      planned.push({
        layout: EDITORIAL_LAYOUTS.TECHNICAL_DOCUMENTATION,
        spreadFamily: 'S07',
        variant: 'document-sheets',
        media: [],
        documents: pdfs,
        ruleReason: `${pdfs.length} archival PDF architectural sheet(s) organized in S07 Technical Atlas`,
      })
      recordFamily('S07')
    }
  }

  return planned
}
