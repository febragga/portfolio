#!/usr/bin/env node
/**
 * RC2 Real PDF Programmatic & Visual Inspection Runner (QA-02 · FID-01 · FID-02 · PDF-02)
 *
 * Inspects every generated reference PDF, Browser Download PDF, and Browser Print PDF:
 *   1. Programmatic inspection (`pdf-lib` + `pdfjs-dist` in Chromium):
 *      - PDF signature, page count, MediaBox physical dimensions (mm)
 *      - Embedded font names (`Geist` / `GeistMono` verification)
 *      - Extractable searchable Unicode text across PT / EN / FR (zero WinAnsi stripping)
 *      - Zero blank/empty pages
 *      - Outline bookmarks & internal/external link annotations
 *   2. Real Visual Rasterization & Contact Sheets (`pdfjs-dist` -> Chromium Canvas -> `sharp`):
 *      - Full publication contact sheets of real Binary PDFs (`Ref 01`, `Ref 02`, `Ref 04`)
 *      - Full contact sheet of Browser Print PDF (`Selected Works`)
 *      - 3-Way Side-by-Side Visual Fidelity Comparison Plates:
 *        HTML Preview (`/portfolio/print`) | Browser Print PDF | Binary Download PDF
 *
 * Usage:
 *   node scripts/inspect-rc2-pdfs.mjs
 */

import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { PDFDocument, PDFName, PDFArray } from 'pdf-lib'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const mainSiteDir = path.resolve(__dirname, '..')
const refPdfDir = path.resolve(mainSiteDir, process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc3')
const evidenceDir = path.resolve(mainSiteDir, process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc3', 'evidence')
const pdfjsBuildDir = path.join(mainSiteDir, 'node_modules/pdfjs-dist/build')

fs.mkdirSync(evidenceDir, { recursive: true })

function resolveBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ]
  for (const exe of candidates) {
    if (fs.existsSync(exe)) return exe
  }
  throw new Error('No local Chromium/Chrome/Edge executable found.')
}

function inspectPdfStructure(pdfBytes) {
  const header = Buffer.from(pdfBytes.slice(0, 8)).toString('ascii')
  return {
    validHeader: header.startsWith('%PDF-'),
    header: header.trim(),
  }
}

async function analyzePdfLib(pdfBytes) {
  const doc = await PDFDocument.load(pdfBytes)
  const pageCount = doc.getPageCount()
  const p0 = doc.getPage(0)
  const widthMm = +(p0.getWidth() * 25.4 / 72).toFixed(1)
  const heightMm = +(p0.getHeight() * 25.4 / 72).toFixed(1)
  const hasOutlines = Boolean(doc.catalog.get(PDFName.of('Outlines')))

  let totalLinks = 0
  let internalLinks = 0
  let externalLinks = 0
  for (const page of doc.getPages()) {
    const annots = page.node.lookup(PDFName.of('Annots'))
    if (annots instanceof PDFArray) {
      for (let i = 0; i < annots.size(); i += 1) {
        const annot = annots.lookup(i)
        const subtype = annot?.get?.(PDFName.of('Subtype'))
        if (subtype && subtype.toString() === '/Link') {
          totalLinks += 1
          const action = annot.lookup?.(PDFName.of('A'))
          const s = action?.get?.(PDFName.of('S'))?.toString()
          if (s === '/URI') externalLinks += 1
          else internalLinks += 1
        }
      }
    }
  }

  const embeddedFonts = new Set()
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    const bf = obj?.get?.(PDFName.of('BaseFont'))
    if (bf) embeddedFonts.add(bf.toString().replace(/^\//, ''))
  }

  return {
    pageCount,
    widthMm,
    heightMm,
    hasOutlines,
    embeddedFonts: [...embeddedFonts],
    totalLinks,
    internalLinks,
    externalLinks,
    title: doc.getTitle() || null,
    author: doc.getAuthor() || null,
  }
}

async function stitchContactSheet(pngBuffers, outPath, { cols = 4, thumbW = 420, thumbH = 297, gap = 14, bg = '#121416' } = {}) {
  if (!pngBuffers.length) return null
  const rows = Math.ceil(pngBuffers.length / cols)
  const sheetW = cols * thumbW + (cols + 1) * gap
  const sheetH = rows * thumbH + (rows + 1) * gap
  const composites = []

  for (let i = 0; i < pngBuffers.length; i += 1) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const resized = await sharp(pngBuffers[i])
      .resize({ width: thumbW, height: thumbH, fit: 'contain', background: '#ffffff' })
      .png()
      .toBuffer()
    composites.push({
      input: resized,
      left: gap + col * (thumbW + gap),
      top: gap + row * (thumbH + gap),
    })
  }

  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: bg },
  })
    .composite(composites)
    .png({ compressionLevel: 8 })
    .toFile(outPath)

  return { path: outPath, width: sheetW, height: sheetH, tiles: pngBuffers.length }
}

async function stitchThreeWayComparison(htmlPng, printPdfPng, binaryPdfPng, outPath) {
  const tileW = 540
  const tileH = 382
  const gap = 20
  const headerH = 36
  const totalW = tileW * 3 + gap * 4
  const totalH = tileH + headerH + gap * 2

  const [t1, t2, t3] = await Promise.all([
    sharp(htmlPng).resize({ width: tileW, height: tileH, fit: 'contain', background: '#ffffff' }).png().toBuffer(),
    sharp(printPdfPng).resize({ width: tileW, height: tileH, fit: 'contain', background: '#ffffff' }).png().toBuffer(),
    sharp(binaryPdfPng).resize({ width: tileW, height: tileH, fit: 'contain', background: '#ffffff' }).png().toBuffer(),
  ])

  const labelSvg = Buffer.from(`
    <svg width="${totalW}" height="${headerH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${totalW}" height="${headerH}" fill="#121416" />
      <text x="${gap + 6}" y="24" fill="#d9edfa" font-family="monospace" font-size="13" font-weight="600">01 · HTML PREVIEW (/portfolio/print)</text>
      <text x="${gap * 2 + tileW + 6}" y="24" fill="#d9edfa" font-family="monospace" font-size="13" font-weight="600">02 · BROWSER PRINT PDF (Chromium)</text>
      <text x="${gap * 3 + tileW * 2 + 6}" y="24" fill="#b5daf2" font-family="monospace" font-size="13" font-weight="600">03 · BINARY PDF (pdf-lib + Geist)</text>
    </svg>
  `)

  await sharp({
    create: { width: totalW, height: totalH, channels: 4, background: '#121416' },
  })
    .composite([
      { input: labelSvg, left: 0, top: 0 },
      { input: t1, left: gap, top: headerH + gap },
      { input: t2, left: gap * 2 + tileW, top: headerH + gap },
      { input: t3, left: gap * 3 + tileW * 2, top: headerH + gap },
    ])
    .png({ compressionLevel: 8 })
    .toFile(outPath)

  return outPath
}

// Local temporary HTTP server exposing pdf.js + target PDFs to headless Chromium
let activePdfBytes = null
const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`<!doctype html><html><body style="margin:0;background:#fff"><canvas id="c"></canvas></body></html>`)
    return
  }
  if (req.url === '/pdf.min.mjs') {
    res.writeHead(200, { 'Content-Type': 'application/javascript' })
    res.end(fs.readFileSync(path.join(pdfjsBuildDir, 'pdf.min.mjs')))
    return
  }
  if (req.url === '/pdf.worker.min.mjs') {
    res.writeHead(200, { 'Content-Type': 'application/javascript' })
    res.end(fs.readFileSync(path.join(pdfjsBuildDir, 'pdf.worker.min.mjs')))
    return
  }
  if (req.url === '/current.pdf' && activePdfBytes) {
    res.writeHead(200, { 'Content-Type': 'application/pdf' })
    res.end(activePdfBytes)
    return
  }
  res.writeHead(404)
  res.end('Not found')
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
const origin = `http://127.0.0.1:${port}`

const browser = await chromium.launch({
  executablePath: resolveBrowserExecutable(),
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
})

const targets = [
  { id: 'ref-01', file: path.join(refPdfDir, 'Reference_01_Internship_Application_A4L_EN.pdf'), renderSheet: 'contact-sheet-ref01-internship-binary-pdf.png', thumbW: 420, thumbH: 297, cols: 4 },
  { id: 'ref-02', file: path.join(refPdfDir, 'Reference_02_Selected_Works_A4L_PT.pdf'), renderSheet: 'contact-sheet-ref02-selected-works-binary-pdf.png', thumbW: 420, thumbH: 297, cols: 4, saveKeyPages: 'binary-ref02' },
  { id: 'ref-03', file: path.join(refPdfDir, 'Reference_03_Technical_Portfolio_A3L_FR.pdf'), renderSheet: null },
  { id: 'ref-04', file: path.join(refPdfDir, 'Reference_04_Full_Portfolio_A4P_PT.pdf'), renderSheet: 'contact-sheet-ref04-full-portfolio-binary-pdf.png', thumbW: 260, thumbH: 368, cols: 5 },
  { id: 'ref-05', file: path.join(refPdfDir, 'Reference_05_Dark_Digital_16_9_EN.pdf'), renderSheet: null },
  { id: 'ref-06', file: path.join(refPdfDir, 'Reference_06_Square_250_FR.pdf'), renderSheet: null },
  { id: 'ref-07', file: path.join(refPdfDir, 'Reference_07_A3_Portrait_PT.pdf'), renderSheet: null },
  { id: 'browser-download', file: path.join(evidenceDir, 'browser-download-Fernando_Braga_Internship_Portfolio_2026_EN.pdf'), renderSheet: null },
  { id: 'browser-print', file: path.join(evidenceDir, 'browser-print-selected-works-a4l-pt.pdf'), renderSheet: 'contact-sheet-browser-print-selected-works.png', thumbW: 420, thumbH: 297, cols: 4, saveKeyPages: 'browser-print' },
]

for (const target of targets) {
  if (!target.renderSheet && target.id.startsWith('ref-')) {
    target.renderSheet = 'contact-sheet-' + target.id + '.png'
    target.thumbH = { 'ref-03': 297, 'ref-05': 236, 'ref-06': 420, 'ref-07': 594 }[target.id]
  }
}

const report = {
  inspectedAt: new Date().toISOString(),
  documents: [],
  contactSheets: [],
  threeWayComparisons: [],
}

const savedKeyPageBuffers = {
  'binary-ref02': {},
  'browser-print': {},
}

try {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(origin, { waitUntil: 'load' })

  for (const target of targets) {
    if (!fs.existsSync(target.file)) {
      report.documents.push({ id: target.id, missing: true, file: target.file })
      continue
    }

    const bytes = fs.readFileSync(target.file)
    activePdfBytes = bytes

    const struct = inspectPdfStructure(bytes)
    const meta = await analyzePdfLib(bytes)

    // Extract text & optionally render every page using real pdf.js in Chromium
    const extraction = await page.evaluate(async ({ doRender, maxRenderScale }) => {
      const pdfjs = await import('/pdf.min.mjs')
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

      const loadingTask = pdfjs.getDocument({ url: '/current.pdf' })
      const pdf = await loadingTask.promise
      const canvas = document.getElementById('c')
      const ctx2d = canvas.getContext('2d')

      const pageTexts = []
      const emptyPages = []
      const renderedDataUrls = []

      for (let p = 1; p <= pdf.numPages; p += 1) {
        const pdfPage = await pdf.getPage(p)
        const textContent = await pdfPage.getTextContent()
        const text = textContent.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim()
        pageTexts.push(text)

        const ops = await pdfPage.getOperatorList()
        const hasDrawingOrImage = ops.fnArray.length > 10
        if (!text.length && !hasDrawingOrImage) {
          emptyPages.push(p)
        }

        if (doRender) {
          const baseVp = pdfPage.getViewport({ scale: 1 })
          const scale = Math.min(maxRenderScale, 900 / Math.max(baseVp.width, baseVp.height))
          const vp = pdfPage.getViewport({ scale })
          canvas.width = Math.round(vp.width)
          canvas.height = Math.round(vp.height)
          ctx2d.fillStyle = '#ffffff'
          ctx2d.fillRect(0, 0, canvas.width, canvas.height)
          await pdfPage.render({ canvasContext: ctx2d, viewport: vp }).promise
          renderedDataUrls.push(canvas.toDataURL('image/png'))
        }
      }

      const fullText = pageTexts.join('\n')
      return {
        numPages: pdf.numPages,
        emptyPages,
        totalExtractedChars: fullText.length,
        unicodeProbe: {
          hasAccentsPT: /[ãõçáéíóúâêô]/i.test(fullText),
          hasAccentsFR: /[éèêàçœ]/i.test(fullText),
          hasEmDash: fullText.includes('—'),
          hasTimesSymbol: fullText.includes('×'),
          hasEdificioSolaris: fullText.includes('Edifício Solaris'),
          hasSaoPaulo: fullText.includes('São Paulo'),
          hasArquitetura: /Arquitetura|Architecture/i.test(fullText),
        },
        sampleCoverText: (pageTexts[0] || '').slice(0, 220),
        sampleTocText: (pageTexts[1] || '').slice(0, 220),
        renderedDataUrls,
      }
    }, {
      doRender: Boolean(target.renderSheet || target.saveKeyPages),
      maxRenderScale: target.saveKeyPages ? 1.5 : 1.0,
    })

    const pngBuffers = extraction.renderedDataUrls.map((url) => Buffer.from(url.split(',')[1], 'base64'))

    if (target.renderSheet && pngBuffers.length) {
      const sheetOut = path.join(evidenceDir, target.renderSheet)
      const sheetInfo = await stitchContactSheet(pngBuffers, sheetOut, {
        cols: target.cols || 4,
        thumbW: target.thumbW || 420,
        thumbH: target.thumbH || 297,
      })
      if (sheetInfo) report.contactSheets.push({ id: target.id, ...sheetInfo })
    }

    if (target.saveKeyPages && pngBuffers.length) {
      const lastIdx = pngBuffers.length - 1
      savedKeyPageBuffers[target.saveKeyPages] = {
        page01: pngBuffers[0],
        page02: pngBuffers[1],
        page03: pngBuffers[2],
        pageLast: pngBuffers[lastIdx],
      }
      // Also write individual key pages for direct inspection
      fs.writeFileSync(path.join(evidenceDir, `${target.saveKeyPages}-page-01.png`), pngBuffers[0])
      fs.writeFileSync(path.join(evidenceDir, `${target.saveKeyPages}-page-02.png`), pngBuffers[1])
      fs.writeFileSync(path.join(evidenceDir, `${target.saveKeyPages}-page-${String(pngBuffers.length).padStart(2, '0')}.png`), pngBuffers[lastIdx])
    }

    report.documents.push({
      id: target.id,
      filename: path.basename(target.file),
      sizeBytes: bytes.length,
      sizeMB: +(bytes.length / 1048576).toFixed(2),
      validHeader: struct.validHeader,
      embeddedGeistFonts: meta.embeddedFonts.filter(name => name.includes('Geist')),
      ...meta,
      emptyPages: extraction.emptyPages,
      totalExtractedChars: extraction.totalExtractedChars,
      unicodeProbe: extraction.unicodeProbe,
      sampleCoverText: extraction.sampleCoverText,
      sampleTocText: extraction.sampleTocText,
    })
  }

  // Generate 3-Way Visual Fidelity Comparison Plates (HTML Preview vs Browser Print PDF vs Binary PDF)
  const htmlP1 = path.join(evidenceDir, 'print-selected-works-page-01.png')
  const htmlP2 = path.join(evidenceDir, 'print-selected-works-page-02.png')
  const last = report.documents.find(d => d.id === 'ref-02')?.pageCount
  const htmlLast = path.join(evidenceDir, 'print-selected-works-page-' + String(last).padStart(2, '0') + '.png')

  if (
    fs.existsSync(htmlP1) && fs.existsSync(htmlLast)
    && savedKeyPageBuffers['browser-print'].page01
    && savedKeyPageBuffers['binary-ref02'].page01
  ) {
    report.threeWayComparisons.push(await stitchThreeWayComparison(
      fs.readFileSync(htmlP1),
      savedKeyPageBuffers['browser-print'].page01,
      savedKeyPageBuffers['binary-ref02'].page01,
      path.join(evidenceDir, 'fidelity-3way-page-01-cover.png'),
    ))
    report.threeWayComparisons.push(await stitchThreeWayComparison(
      fs.readFileSync(htmlP2),
      savedKeyPageBuffers['browser-print'].page02,
      savedKeyPageBuffers['binary-ref02'].page02,
      path.join(evidenceDir, 'fidelity-3way-page-02-toc.png'),
    ))
    report.threeWayComparisons.push(await stitchThreeWayComparison(
      fs.readFileSync(path.join(evidenceDir, 'print-selected-works-page-03.png')),
      savedKeyPageBuffers['browser-print'].page03,
      savedKeyPageBuffers['binary-ref02'].page03,
      path.join(evidenceDir, 'fidelity-3way-page-03-matriz.png'),
    ))
    report.threeWayComparisons.push(await stitchThreeWayComparison(
      fs.readFileSync(htmlLast),
      savedKeyPageBuffers['browser-print'].pageLast,
      savedKeyPageBuffers['binary-ref02'].pageLast,
      path.join(evidenceDir, 'fidelity-3way-colophon.png'),
    ))
  }

  await ctx.close()
} finally {
  await browser.close()
  server.close()
}

const outJson = path.join(evidenceDir, 'rc3-pdf-inspection-report.json')
fs.writeFileSync(outJson, JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  reportPath: outJson,
  documentsInspected: report.documents.length,
  summary: report.documents.map((d) => ({
    id: d.id,
    pages: d.pageCount,
    sizeMB: d.sizeMB,
    dims: `${d.widthMm}×${d.heightMm}`,
    geistFonts: d.embeddedGeistFonts?.length || 0,
    outlines: d.hasOutlines,
    links: `${d.internalLinks}i/${d.externalLinks}e`,
    emptyPages: d.emptyPages?.length || 0,
    chars: d.totalExtractedChars,
  })),
  contactSheets: report.contactSheets,
  threeWayComparisons: report.threeWayComparisons,
}, null, 2))
