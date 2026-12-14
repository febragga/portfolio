import { StandardFonts } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'

export const MM_TO_PT = 72 / 25.4
export const PT_TO_MM = 25.4 / 72

export const mmToPt = (mm) => mm * MM_TO_PT
export const ptToMm = (pt) => pt * PT_TO_MM

/**
 * Canonical static TrueType font assets shared across Browser Preview, Print & PDF Export.
 * Official Vercel Geist / Geist Mono v1.10.0 (SIL Open Font License 1.1 — PDF embedding & subsetting permitted).
 */
export const PUBLICATION_FONT_FILES = Object.freeze({
  sansLight: {
    id: 'sansLight',
    family: 'Geist',
    weight: 300,
    publicUrl: '/fonts/Geist-Light.ttf',
    fileName: 'Geist-Light.ttf',
    widthScale: 0.985,
  },
  sansRegular: {
    id: 'sansRegular',
    family: 'Geist',
    weight: 400,
    publicUrl: '/fonts/Geist-Regular.ttf',
    fileName: 'Geist-Regular.ttf',
    widthScale: 1.0,
  },
  sansMedium: {
    id: 'sansMedium',
    family: 'Geist',
    weight: 500,
    publicUrl: '/fonts/Geist-Medium.ttf',
    fileName: 'Geist-Medium.ttf',
    widthScale: 1.022,
  },
  monoRegular: {
    id: 'monoRegular',
    family: 'Geist Mono',
    weight: 400,
    publicUrl: '/fonts/GeistMono-Regular.ttf',
    fileName: 'GeistMono-Regular.ttf',
    widthScale: 1.0,
    isMono: true,
  },
  monoMedium: {
    id: 'monoMedium',
    family: 'Geist Mono',
    weight: 500,
    publicUrl: '/fonts/GeistMono-Medium.ttf',
    fileName: 'GeistMono-Medium.ttf',
    widthScale: 1.0,
    isMono: true,
  },
})

/**
 * Unified Editorial Typography Scale (in physical PDF points, shared with HTML Preview & Print).
 */
export const PUBLICATION_TYPE_SCALE = Object.freeze({
  coverTitle: { fontRole: 'sansLight', sizePt: 40, lineHeight: 0.96, trackingEm: -0.045 },
  coverAuthor: { fontRole: 'sansMedium', sizePt: 13.5, lineHeight: 1.25, trackingEm: -0.01 },
  coverSubtitle: { fontRole: 'sansRegular', sizePt: 9.5, lineHeight: 1.48, trackingEm: 0 },
  chapterYear: { fontRole: 'sansLight', sizePt: 58, lineHeight: 0.92, trackingEm: -0.05 },
  sectionHeading: { fontRole: 'sansLight', sizePt: 21, lineHeight: 1.12, trackingEm: -0.03 },
  projectTitle: { fontRole: 'sansLight', sizePt: 22, lineHeight: 1.08, trackingEm: -0.03 },
  introLead: { fontRole: 'sansMedium', sizePt: 11.2, lineHeight: 1.42, trackingEm: -0.01 },
  body: { fontRole: 'sansRegular', sizePt: 9.2, lineHeight: 1.56, trackingEm: 0 },
  tocChapter: { fontRole: 'sansMedium', sizePt: 10.2, lineHeight: 1.35, trackingEm: -0.01 },
  tocProject: { fontRole: 'sansRegular', sizePt: 9.0, lineHeight: 1.35, trackingEm: 0 },
  specValue: { fontRole: 'sansRegular', sizePt: 8.6, lineHeight: 1.38, trackingEm: 0 },
  monoLabel: { fontRole: 'monoRegular', sizePt: 7.0, lineHeight: 1.35, trackingEm: 0.08 },
  monoMeta: { fontRole: 'monoMedium', sizePt: 7.2, lineHeight: 1.35, trackingEm: 0.08 },
  caption: { fontRole: 'monoRegular', sizePt: 6.8, lineHeight: 1.35, trackingEm: 0.05 },
  runningChrome: { fontRole: 'monoRegular', sizePt: 6.8, lineHeight: 1.25, trackingEm: 0.08 },
})

/**
 * Exact Geist-Regular UPM=1000 glyph advance widths extracted directly from `Geist-Regular.ttf`.
 * Accented Latin letters decompose to their base glyph advance in Geist (within <0.5% accuracy).
 */
const GEIST_ADVANCE_1000 = Object.freeze({
  '0': 663, '1': 384, '2': 619, '3': 613, '4': 615, '5': 626, '6': 593, '7': 524, '8': 604, '9': 593,
  ' ': 250, '!': 213, '"': 346, '#': 478, '$': 629, '%': 802, '&': 620, "'": 178, '(': 274, ')': 274,
  '*': 430, '+': 558, ',': 201, '-': 419, '.': 201, '/': 480, ':': 297, ';': 297, '<': 544, '=': 540,
  '>': 544, '?': 559, '@': 906, A: 668, B: 680, C: 703, D: 694, E: 603, F: 590, G: 700, H: 713,
  I: 270, J: 597, K: 640, L: 580, M: 877, N: 743, O: 739, P: 650, Q: 733, R: 672, S: 640, T: 552,
  U: 689, V: 667, W: 945, X: 606, Y: 576, Z: 544, '[': 347, '\\': 455, ']': 347, '^': 426, _: 557,
  '`': 248, a: 551, b: 595, c: 546, d: 595, e: 561, f: 395, g: 594, h: 581, i: 244, j: 260, k: 590,
  l: 267, m: 877, n: 581, o: 573, p: 595, q: 595, r: 379, s: 520, t: 392, u: 575, v: 536, w: 819,
  x: 585, y: 537, z: 537, '{': 389, '|': 264, '}': 389, '~': 523,
  '·': 201, '×': 502, 'Œ': 1088, 'œ': 958, '–': 591, '—': 907, '→': 800, '↗': 621, '←': 800,
})

/**
 * Normalizes editorial text to NFC without silently stripping Unicode characters.
 * Only replaces non-WinAnsi glyphs if explicitly instructed to fall back to Standard PDF fonts.
 *
 * @param {unknown} input
 * @param {{ winAnsiOnly?: boolean }} [options]
 * @returns {string}
 */
export function normalizeEditorialText(input, { winAnsiOnly = false } = {}) {
  const cleaned = String(input ?? '')
    .normalize('NFC')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!winAnsiOnly) {
    return cleaned
  }

  return cleaned
    .replace(/\u2197/g, '->')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2605/g, '*')
    .replace(/[^\x20-\x7E\xA0-\xFF\u0152\u0153\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Measures exact text width in PDF points using either a live embedded `pdf-lib` font
 * or calibrated Geist / Geist Mono advance width tables (accurate within <1% for paginator).
 */
export function measureTextWidthPt(
  text,
  { fontRole = 'sansRegular', fontSizePt = 9.2, trackingEm = 0, pdfFont = null } = {},
) {
  const safe = normalizeEditorialText(text)
  if (!safe) return 0

  const extraTracking = trackingEm ? Math.max(0, safe.length - 1) * trackingEm * fontSizePt : 0

  if (pdfFont && typeof pdfFont.widthOfTextAtSize === 'function') {
    try {
      return pdfFont.widthOfTextAtSize(safe, fontSizePt) + extraTracking
    } catch {
      // Fall through to calibrated table
    }
  }

  const fontMeta = PUBLICATION_FONT_FILES[fontRole] || PUBLICATION_FONT_FILES.sansRegular
  if (fontMeta.isMono) {
    return safe.length * 0.6 * fontSizePt + extraTracking
  }

  let units = 0
  for (const ch of safe) {
    let adv = GEIST_ADVANCE_1000[ch]
    if (adv === undefined) {
      const base = ch.normalize('NFD')[0]
      adv = GEIST_ADVANCE_1000[base] ?? 565
    }
    units += adv
  }
  return (units / 1000) * fontMeta.widthScale * fontSizePt + extraTracking
}

/**
 * Wraps text into lines using exact typographic width measurement (handles long unbroken tokens safely).
 */
export function wrapEditorialLines(
  text,
  {
    fontRole = 'sansRegular',
    fontSizePt = 9.2,
    maxWidthPt = 300,
    trackingEm = 0,
    pdfFont = null,
    winAnsiOnly = false,
  } = {},
) {
  const safe = normalizeEditorialText(text, { winAnsiOnly })
  if (!safe || maxWidthPt <= 0) return []

  const words = safe.split(' ')
  const lines = []
  let current = ''

  const measure = (str) => measureTextWidthPt(str, { fontRole, fontSizePt, trackingEm, pdfFont })

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (measure(candidate) <= maxWidthPt) {
      current = candidate
      continue
    }

    if (current) {
      lines.push(current)
      current = ''
    }

    // If single token (e.g., long URL) exceeds line width, split cleanly by characters
    if (measure(word) > maxWidthPt) {
      let chunk = ''
      for (const ch of word) {
        if (chunk && measure(chunk + ch) > maxWidthPt) {
          lines.push(chunk)
          chunk = ch
        } else {
          chunk += ch
        }
      }
      current = chunk
    } else {
      current = word
    }
  }

  if (current) lines.push(current)
  return lines
}

/**
 * Measures the exact vertical block height in millimeters for wrapped text lines.
 */
export function measureTextBlockMm(
  text,
  {
    fontRole = 'sansRegular',
    fontSizePt = 9.2,
    lineHeight = 1.56,
    maxWidthMm = 120,
    trackingEm = 0,
    pdfFont = null,
  } = {},
) {
  const lines = wrapEditorialLines(text, {
    fontRole,
    fontSizePt,
    maxWidthPt: mmToPt(maxWidthMm),
    trackingEm,
    pdfFont,
  })
  const lineStepMm = ptToMm(fontSizePt * lineHeight)
  return {
    lines,
    lineCount: lines.length,
    lineStepMm,
    heightMm: lines.length > 0 ? lines.length * lineStepMm : 0,
  }
}

/**
 * Splits paragraphs into page-safe chunks using real typographic height measurement
 * with explicit widow/orphan protection:
 *   - Never leaves a single orphan line at the bottom of a page when splitting.
 *   - Never leaves a single widow line alone on a continuation page.
 *   - Never shrinks font size to force overflow into a single page.
 */
export function paginateParagraphsByMetrics(
  paragraphs,
  {
    firstPageHeightMm,
    continuationHeightMm,
    maxWidthMm,
    fontRole = 'sansRegular',
    fontSizePt = 9.2,
    lineHeight = 1.56,
    paragraphGapMm = 3.2,
    minLinesPerFragment = 2,
  },
) {
  const cleaned = (paragraphs || []).map((p) => normalizeEditorialText(p)).filter(Boolean)
  if (cleaned.length === 0) return []

  const lineStepMm = ptToMm(fontSizePt * lineHeight)
  const pages = []
  let currentPage = []
  let remainingMm = Math.max(lineStepMm * 2, firstPageHeightMm)

  const pushPage = () => {
    if (currentPage.length > 0) {
      pages.push(currentPage)
      currentPage = []
    }
    remainingMm = Math.max(lineStepMm * 2, continuationHeightMm)
  }

  for (const para of cleaned) {
    const measured = measureTextBlockMm(para, {
      fontRole,
      fontSizePt,
      lineHeight,
      maxWidthMm,
    })

    const gapBefore = currentPage.length > 0 ? paragraphGapMm : 0
    if (measured.heightMm + gapBefore <= remainingMm) {
      currentPage.push(para)
      remainingMm -= (measured.heightMm + gapBefore)
      continue
    }

    // If paragraph is short (<= 3 lines), move whole paragraph to next page (prevents orphans/widows)
    if (measured.lineCount <= 3) {
      if (currentPage.length > 0) {
        pushPage()
      }
      currentPage.push(para)
      remainingMm = Math.max(0, remainingMm - measured.heightMm)
      continue
    }

    // For longer paragraphs, check whether at least `minLinesPerFragment` lines fit on current page
    // AND at least `minLinesPerFragment` lines remain for the next page (widow + orphan guard).
    const maxLinesHere = Math.floor((remainingMm - gapBefore) / lineStepMm)
    if (
      maxLinesHere >= minLinesPerFragment
      && (measured.lineCount - maxLinesHere) >= minLinesPerFragment
    ) {
      let splitLines = measured.lines.slice()
      let firstRun = true
      while (splitLines.length > 0) {
        const availLines = Math.max(
          minLinesPerFragment,
          Math.floor((remainingMm - (firstRun && currentPage.length > 0 ? paragraphGapMm : 0)) / lineStepMm),
        )
        if (splitLines.length <= availLines) {
          currentPage.push(splitLines.join(' '))
          remainingMm -= splitLines.length * lineStepMm + (firstRun && currentPage.length > 1 ? paragraphGapMm : 0)
          break
        }

        // Prevent leaving a 1-line widow on the next page by borrowing 1 line forward
        let take = availLines
        if (splitLines.length - take < minLinesPerFragment && take > minLinesPerFragment) {
          take = splitLines.length - minLinesPerFragment
        }

        currentPage.push(splitLines.slice(0, take).join(' '))
        splitLines = splitLines.slice(take)
        pushPage()
        firstRun = false
      }
    } else {
      if (currentPage.length > 0) {
        pushPage()
      }
      // Fits cleanly on fresh page or splits cleanly across fresh pages
      let splitLines = measured.lines.slice()
      while (splitLines.length > 0) {
        const availLines = Math.max(minLinesPerFragment, Math.floor(remainingMm / lineStepMm))
        if (splitLines.length <= availLines) {
          currentPage.push(splitLines.join(' '))
          remainingMm -= splitLines.length * lineStepMm
          break
        }
        let take = availLines
        if (splitLines.length - take < minLinesPerFragment && take > minLinesPerFragment) {
          take = splitLines.length - minLinesPerFragment
        }
        currentPage.push(splitLines.slice(0, take).join(' '))
        splitLines = splitLines.slice(take)
        pushPage()
      }
    }
  }

  if (currentPage.length > 0) {
    pages.push(currentPage)
  }

  return pages
}

/**
 * Splits a list of technical specification entries into page-safe chunks using real metric heights
 * so spec tables are never clipped at the bottom margin.
 */
export function paginateSpecsByMetrics(
  specs,
  { maxHeightMm, maxWidthMm, fontSizePt = 8.6, lineHeight = 1.38, rowPaddingMm = 3.8 },
) {
  if (!Array.isArray(specs) || specs.length === 0) return [[]]
  const labelHeightMm = ptToMm(7.0 * 1.3)
  const chunks = []
  let current = []
  let usedMm = 0

  for (const spec of specs) {
    const valMeasured = measureTextBlockMm(spec.value || '', {
      fontRole: 'sansRegular',
      fontSizePt,
      lineHeight,
      maxWidthMm,
    })
    const rowHeightMm = labelHeightMm + Math.max(ptToMm(fontSizePt * lineHeight), valMeasured.heightMm) + rowPaddingMm

    if (usedMm + rowHeightMm <= maxHeightMm || current.length === 0) {
      current.push(spec)
      usedMm += rowHeightMm
    } else {
      chunks.push(current)
      current = [spec]
      usedMm = rowHeightMm
    }
  }

  if (current.length > 0) {
    chunks.push(current)
  }
  return chunks
}

// Module-level cache of fetched TTF bytes in browser so repeated exports are instantaneous
const browserFontByteCache = new Map()

/**
 * Default browser font byte loader (fetches static `.ttf` files from `/fonts/`).
 */
export async function defaultBrowserFontLoader(fontSpec) {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return null
  if (browserFontByteCache.has(fontSpec.id)) {
    return browserFontByteCache.get(fontSpec.id)
  }
  try {
    const res = await fetch(fontSpec.publicUrl)
    if (!res.ok) return null
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (bytes.length > 1024) {
      browserFontByteCache.set(fontSpec.id, bytes)
      return bytes
    }
  } catch {
    return null
  }
  return null
}

/**
 * Registers `@pdf-lib/fontkit` and embeds subsetted Geist & Geist Mono fonts into a `PDFDocument`.
 * Gracefully falls back to Standard PDF Helvetica/Courier ONLY if font binaries cannot be loaded.
 *
 * @param {import('pdf-lib').PDFDocument} pdfDoc
 * @param {{ loadFontBytes?: (spec: any) => Promise<Uint8Array | null> }} [options]
 */
export async function embedPublicationFonts(pdfDoc, { loadFontBytes = defaultBrowserFontLoader } = {}) {
  pdfDoc.registerFontkit(fontkit)

  const loaded = {}
  let allGeistLoaded = true

  for (const spec of Object.values(PUBLICATION_FONT_FILES)) {
    try {
      const bytes = await loadFontBytes(spec)
      if (bytes && bytes.length > 1024) {
        loaded[spec.id] = await pdfDoc.embedFont(bytes, { subset: true })
      } else {
        allGeistLoaded = false
      }
    } catch {
      allGeistLoaded = false
    }
  }

  if (allGeistLoaded) {
    return {
      mode: 'geist-embedded-subset',
      winAnsiOnly: false,
      fonts: loaded,
      embeddedFontNames: Object.values(PUBLICATION_FONT_FILES).map((f) => `${f.family} ${f.weight}`),
    }
  }

  // Fallback only if custom TTFs were unavailable in the caller environment
  const fallbackRegular = loaded.sansRegular || await pdfDoc.embedFont(StandardFonts.Helvetica)
  const fallbackBold = loaded.sansMedium || await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const fallbackMono = loaded.monoRegular || await pdfDoc.embedFont(StandardFonts.Courier)

  return {
    mode: 'standard-fallback',
    winAnsiOnly: true,
    fonts: {
      sansLight: loaded.sansLight || fallbackRegular,
      sansRegular: fallbackRegular,
      sansMedium: fallbackBold,
      monoRegular: fallbackMono,
      monoMedium: loaded.monoMedium || fallbackMono,
    },
    embeddedFontNames: ['Helvetica (fallback)', 'Courier (fallback)'],
  }
}
