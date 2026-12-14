#!/usr/bin/env node
/**
 * Reference PDF Generator for V1.0 Visual & Physical Validation
 *
 * Generates real inspectable PDF files from the live Projects database across
 * multiple physical formats, themes, languages, and edition lengths.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument } from 'pdf-lib'
import {
  applyExportPreset,
  buildPublicationDocument,
  generatePortfolioPdfBytes,
} from '../lib/portfolio/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const mainSiteDir = path.resolve(__dirname, '..')
const publicDir = path.join(mainSiteDir, 'public')
const outDir = path.resolve(mainSiteDir, '../docs/portfolio-reference-pdfs')

fs.mkdirSync(outDir, { recursive: true })

async function loadImageFromPublic(asset) {
  const rel = (asset.rawSrc || asset.originalSrc || asset.src || '').replace(/^\/+/, '')
  const abs = path.join(publicDir, rel)
  if (!fs.existsSync(abs)) return null
  const bytes = fs.readFileSync(abs)
  const isPng = bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50
  const isJpg = bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8
  if (isPng) return { bytes, kind: 'png' }
  if (isJpg) return { bytes, kind: 'jpg' }
  return null
}

const editions = [
  {
    name: 'A4 Landscape — Full Portfolio (PT, White Editorial)',
    config: {
      ...applyExportPreset('full-portfolio', { locale: 'pt' }),
      format: 'a4-landscape',
      theme: 'white-editorial',
      quality: 'standard',
    },
  },
  {
    name: 'A4 Portrait — Internship Application (EN, White Editorial)',
    config: {
      ...applyExportPreset('internship-application', { locale: 'en' }),
      format: 'a4-portrait',
      theme: 'white-editorial',
      quality: 'digital',
    },
  },
  {
    name: 'A3 Landscape — Technical Portfolio (FR, Dark Editorial)',
    config: {
      ...applyExportPreset('technical-portfolio', { locale: 'fr' }),
      format: 'a3-landscape',
      theme: 'dark-editorial',
      quality: 'high',
    },
  },
  {
    name: 'Square 250x250mm — Selected Works (PT, Original Theme)',
    config: {
      ...applyExportPreset('selected-works', { locale: 'pt' }),
      format: 'square-250',
      theme: 'original-theme',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'casa-do-lago'],
    },
  },
  {
    name: 'Digital 16:9 — Compact Showcase (EN, Dark Editorial)',
    config: {
      ...applyExportPreset('selected-works', { locale: 'en' }),
      format: 'digital-16-9',
      theme: 'dark-editorial',
      presentationLength: 'compact',
      selectedProjectSlugs: ['matriz', 'ed-solaris', 'biblioteca-aml', 'projeto-da-paisagem'],
    },
  },
]

const summary = []
for (const edition of editions) {
  const pub = buildPublicationDocument({ config: edition.config })
  const res = await generatePortfolioPdfBytes(pub, { loadImageBytes: loadImageFromPublic })
  const targetPath = path.join(outDir, res.filename)
  fs.writeFileSync(targetPath, res.bytes)

  const parsed = await PDFDocument.load(res.bytes)
  const firstPage = parsed.getPage(0)
  const widthMm = +(firstPage.getWidth() * 25.4 / 72).toFixed(1)
  const heightMm = +(firstPage.getHeight() * 25.4 / 72).toFixed(1)

  summary.push({
    edition: edition.name,
    filename: res.filename,
    path: targetPath,
    pages: parsed.getPageCount(),
    widthMm,
    heightMm,
    sizeKB: Math.round(res.sizeBytes / 1024),
    warnings: pub.printWarnings.length,
    titleMeta: parsed.getTitle(),
    authorMeta: parsed.getAuthor(),
  })
}

console.log(JSON.stringify(summary, null, 2))
