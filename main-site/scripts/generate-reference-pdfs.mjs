#!/usr/bin/env node
/**
 * RC3 Reference PDF Generator (QA-02)
 *
 * Generates all 7 real inspectable PDF editions from the live Projects database
 * using the unified RC3 Publishing Engine:
 *   • Embedded subsetted Geist & Geist Mono TTF fonts (FID-02)
 *   • Unified Resolved Publication Layout geometry (FID-01)
 *   • Metric-based pagination & widow/orphan protection (PAG-01)
 *   • Intelligent photographic vs technical/transparent asset optimization via sharp (PDF-01)
 *   • Hierarchical PDF Outline Bookmarks + internal TOC /GoTo + external /URI links (PDF-02)
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument, PDFName } from 'pdf-lib'
import {
  applyExportPreset,
  buildPublicationDocument,
  generatePortfolioPdfBytes,
} from '../lib/portfolio/index.js'
import {
  createNodeAssetLoader,
  createNodeFontLoader,
} from '../lib/portfolio/publication/node-image-adapter.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const mainSiteDir = path.resolve(__dirname, '..')
const publicDir = path.join(mainSiteDir, 'public')
const outDir = path.resolve(mainSiteDir, process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc3')

fs.mkdirSync(outDir, { recursive: true })

const loadImageBytes = createNodeAssetLoader(publicDir)
const loadFontBytes = createNodeFontLoader(publicDir)

const editions = [
  {
    id: 'ref-01',
    name: 'Reference 01 — Internship Application (EN, A4 Landscape, Compact, Digital)',
    customFilename: 'Reference_01_Internship_Application_A4L_EN.pdf',
    config: {
      ...applyExportPreset('internship-application', { locale: 'en' }),
      format: 'a4-landscape',
      theme: 'white-editorial',
      quality: 'digital',
      presentationLength: 'compact',
    },
  },
  {
    id: 'ref-02',
    name: 'Reference 02 — Selected Works (PT, A4 Landscape, Standard, White Editorial)',
    customFilename: 'Reference_02_Selected_Works_A4L_PT.pdf',
    config: {
      ...applyExportPreset('selected-works', { locale: 'pt' }),
      format: 'a4-landscape',
      theme: 'white-editorial',
      quality: 'standard',
      presentationLength: 'standard',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'casa-do-lago', 'biblioteca-aml'],
    },
  },
  {
    id: 'ref-03',
    name: 'Reference 03 — Technical Portfolio (FR, A3 Landscape, Extended, High Quality)',
    customFilename: 'Reference_03_Technical_Portfolio_A3L_FR.pdf',
    config: {
      ...applyExportPreset('technical-portfolio', { locale: 'fr' }),
      format: 'a3-landscape',
      theme: 'white-editorial',
      quality: 'high',
      presentationLength: 'extended',
    },
  },
  {
    id: 'ref-04',
    name: 'Reference 04 — Full Portfolio (PT, A4 Portrait, Standard, All 13 Projects)',
    customFilename: 'Reference_04_Full_Portfolio_A4P_PT.pdf',
    config: {
      ...applyExportPreset('full-portfolio', { locale: 'pt' }),
      format: 'a4-portrait',
      theme: 'white-editorial',
      quality: 'standard',
      presentationLength: 'standard',
    },
  },
  {
    id: 'ref-05',
    name: 'Reference 05 — Dark Digital Edition (EN, Digital 16:9, Dark Editorial)',
    customFilename: 'Reference_05_Dark_Digital_16_9_EN.pdf',
    config: {
      ...applyExportPreset('selected-works', { locale: 'en' }),
      format: 'digital-16-9',
      theme: 'dark-editorial',
      quality: 'digital',
      presentationLength: 'compact',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'biblioteca-aml', 'projeto-da-paisagem'],
    },
  },
  {
    id: 'ref-06',
    name: 'Reference 06 — Square Edition (FR, Square 250×250 mm, Standard)',
    customFilename: 'Reference_06_Square_250_FR.pdf',
    config: {
      ...applyExportPreset('selected-works', { locale: 'fr' }),
      format: 'square-250',
      theme: 'original-theme',
      quality: 'standard',
      presentationLength: 'standard',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'casa-do-lago', 'escola-lele'],
    },
  },
  {
    id: 'ref-07',
    name: 'Reference 07 — A3 Portrait Validation (PT, A3 Portrait, Compact)',
    customFilename: 'Reference_07_A3_Portrait_PT.pdf',
    config: {
      ...applyExportPreset('selected-works', { locale: 'pt' }),
      format: 'a3-portrait',
      theme: 'white-editorial',
      quality: 'standard',
      presentationLength: 'compact',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'casa-do-lago'],
    },
  },
]

const summary = []
for (const edition of editions) {
  const pub = buildPublicationDocument({ config: edition.config })
  const res = await generatePortfolioPdfBytes(pub, { loadImageBytes, loadFontBytes })
  const outName = edition.customFilename || res.filename
  const targetPath = path.join(outDir, outName)
  fs.writeFileSync(targetPath, res.bytes)

  const parsed = await PDFDocument.load(res.bytes)
  const firstPage = parsed.getPage(0)
  const widthMm = +(firstPage.getWidth() * 25.4 / 72).toFixed(1)
  const heightMm = +(firstPage.getHeight() * 25.4 / 72).toFixed(1)
  const hasOutlines = Boolean(parsed.catalog.get(PDFName.of('Outlines')))

  summary.push({
    id: edition.id,
    layout: pub.pages.map(page => ({
      page: page.pageNumber,
      project: page.projectSlug,
      layout: page.layoutId,
      variant: page.variant,
      images: page.resolvedLayout.imageFrames.length,
      links: page.resolvedLayout.textFrames.filter(frame => frame.href).length,
    })),
    printWarnings: pub.printWarnings,
    edition: edition.name,
    filename: outName,
    canonicalFilename: res.filename,
    path: targetPath,
    pages: parsed.getPageCount(),
    widthMm,
    heightMm,
    estimatedMB: pub.sizeEstimate?.estimatedMb ?? null,
    actualMB: +(res.sizeBytes / 1048576).toFixed(2),
    sizeKB: Math.round(res.sizeBytes / 1024),
    fontMode: res.fontMode,
    hasOutlines,
    bookmarks: res.bookmarkCount,
    internalLinks: res.internalLinkCount,
    externalLinks: res.externalLinkCount,
    tocStabilized: pub.metadata.tocStabilized,
    paginationPasses: pub.metadata.paginationPasses,
    warnings: pub.printWarnings.length,
    durationMs: res.durationMs,
    assetStats: res.assetStats,
    titleMeta: parsed.getTitle(),
    authorMeta: parsed.getAuthor(),
  })
}

// Proof the three alternatives against the same six projects as Reference 01.
for (const [letter, coverStyle] of [['A', 'typographic'], ['B', 'image'], ['C', 'architectural']]) {
  const pub = buildPublicationDocument({ config: { ...editions[0].config, coverStyle } })
  const cover = { ...pub, pages: [pub.pages[0]], navigationMap: {} }
  const result = await generatePortfolioPdfBytes(cover, { loadImageBytes, loadFontBytes })
  fs.writeFileSync(path.join(outDir, 'Cover_' + letter + '_' + coverStyle + '.pdf'), result.bytes)
}

fs.writeFileSync(
  path.join(outDir, 'rc3-pdf-manifest.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), editions: summary }, null, 2),
)

console.table(summary.map(({ id, pages, actualMB, warnings }) => ({ id, pages, actualMB, warnings })))
