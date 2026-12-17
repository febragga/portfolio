#!/usr/bin/env node
/**
 * RC2 Automated Browser E2E, Print/PDF Fidelity, Fallback & Contact Sheet Runner
 * (QA-01 · QA-02 · QA-03 · FID-01 · ASSET-01 · PRINT-01 · UX-01)
 *
 * Drives local installed Google Chrome / Edge via `playwright-core` (devDependency only;
 * never bundled in production) against a live Next.js production server (`next start`).
 *
 * Outputs structured JSON report + visual screenshots + Browser Print PDF + Browser
 * Downloaded PDF + Sharp Contact Sheets into `docs/portfolio-rc3/evidence/` (gitignored).
 *
 * Usage:
 *   node scripts/run-rc2-e2e-qa.mjs --url=http://localhost:3102
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { PDFDocument, PDFName } from 'pdf-lib'
import sharp from 'sharp'
import { runNetworkAssetValidation } from './verify-network-assets.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const mainSiteDir = path.resolve(__dirname, '..')
const evidenceDir = path.resolve(mainSiteDir, process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc3', 'evidence')
const refPdfDir = path.resolve(mainSiteDir, process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc3')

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
  throw new Error('No local Chromium/Chrome/Edge executable found for Playwright E2E.')
}

async function stitchContactSheet(pngBuffers, outPath, { cols = 4, thumbW = 420, thumbH = 297, gap = 16, bg = '#121416' } = {}) {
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

const urlArg = process.argv.find((a) => a.startsWith('--url='))
const BASE_URL = (urlArg ? urlArg.slice('--url='.length) : 'http://localhost:3102').replace(/\/+$/, '')

const executablePath = resolveBrowserExecutable()
const results = {
  baseUrl: BASE_URL,
  browserExecutable: executablePath,
  executedAt: new Date().toISOString(),
  networkAssets: null,
  viewports: [],
  interactiveFlows: {},
  corruptedLocalStorage: null,
  runtimeFallbackSimulation: null,
  browserPdfDownload: null,
  browserPrintPdf: null,
  fidelityComparison: null,
  regressions: [],
  contactSheets: [],
  screenshots: [],
}

// 1. Network-Level Asset Validation across ALL 13 projects
results.networkAssets = await runNetworkAssetValidation(BASE_URL)

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
})

try {
  // 2. Multi-Viewport Responsive & Default Mode Matrix (6 Viewports)
  const viewportSpecs = [
    { name: 'desktop-1920', width: 1920, height: 1080, expectedMode: 'magazine' },
    { name: 'desktop-1440', width: 1440, height: 900, expectedMode: 'magazine' },
    { name: 'desktop-1366', width: 1366, height: 768, expectedMode: 'magazine' },
    { name: 'desktop-1024', width: 1024, height: 768, expectedMode: 'magazine' },
    { name: 'tablet-768', width: 768, height: 1024, expectedMode: 'single' },
    { name: 'mobile-390', width: 390, height: 844, expectedMode: 'reading' },
  ]

  for (const vp of viewportSpecs) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
    const page = await ctx.newPage()
    const consoleErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(String(err)))

    const res = await page.goto(`${BASE_URL}/pt/portfolio`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(350)

    const metrics = await page.evaluate(() => {
      const scrollW = document.documentElement.scrollWidth
      const innerW = window.innerWidth
      const hasMag = Boolean(document.querySelector('.pf-mag-shell--spread'))
      const hasSingle = Boolean(document.querySelector('.pf-mag-shell--single'))
      const hasReading = Boolean(document.querySelector('.pf-reading'))
      const leftEl = document.querySelector('.pf-toolbar__left')
      const ctrlEl = document.querySelector('.pf-toolbar__controls')
      const leftRect = leftEl?.getBoundingClientRect()
      const ctrlRect = ctrlEl?.getBoundingClientRect()
      const toolbarOverlap = Boolean(leftRect && ctrlRect && leftRect.right > ctrlRect.left + 1)
      const imgs = [...document.querySelectorAll('img')].filter((i) => i.offsetWidth > 0)
      const brokenImgs = imgs.filter((i) => {
        const rect = i.getBoundingClientRect()
        const inView = rect.bottom > 0 && rect.top < window.innerHeight
        const failed = i.complete && i.naturalWidth === 0
        const eagerUnloaded = (i.loading !== 'lazy' || inView) && (!i.complete || i.naturalWidth === 0)
        return failed || eagerUnloaded
      }).map((i) => i.src)
      return {
        scrollW,
        innerW,
        overflowPx: Math.max(0, scrollW - innerW),
        activeMode: hasMag ? 'magazine' : hasSingle ? 'single' : hasReading ? 'reading' : 'unknown',
        toolbarOverlap,
        toolbarGapPx: leftRect && ctrlRect ? Math.round(ctrlRect.left - leftRect.right) : null,
        visibleImages: imgs.length,
        brokenImages: brokenImgs,
      }
    })

    if (['desktop-1440', 'tablet-768', 'mobile-390'].includes(vp.name)) {
      const shotPath = path.join(evidenceDir, `viewport-${vp.name}.png`)
      await page.screenshot({ path: shotPath })
      results.screenshots.push(shotPath)
    }

    results.viewports.push({
      ...vp,
      status: res?.status() ?? 0,
      ...metrics,
      modeMatch: metrics.activeMode === vp.expectedMode,
      consoleErrors,
      pass: (res?.status() === 200)
        && metrics.overflowPx <= 2
        && !metrics.toolbarOverlap
        && metrics.brokenImages.length === 0
        && metrics.activeMode === vp.expectedMode
        && consoleErrors.length === 0,
    })
    await ctx.close()
  }

  // 3. Full Interactive Magazine, Keyboard, TOC, Thumbnails, Lightbox, Mode Sync, Theme, i18n, Export & Browser PDF Download
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  })
  const page = await desktopCtx.newPage()
  const deskErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') deskErrors.push(msg.text())
  })
  page.on('response', (res) => {
    if (res.status() >= 400) deskErrors.push(`HTTP ${res.status()} ${res.url()}`)
  })
  page.on('pageerror', (err) => deskErrors.push(String(err)))

  await page.goto(`${BASE_URL}/pt/portfolio`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  // Keyboard right arrow -> Index spread -> Chapter 2026
  await page.keyboard.press('ArrowRight')
  await page.waitForSelector('.mg-book[data-phase="idle"] [data-current] [data-page="3"]')
  const spreadAfterRight = await page.locator('.pf-mag-folio__folio-code').textContent()
  await page.keyboard.press('ArrowLeft')
  await page.waitForSelector('.mg-book[data-phase="idle"] [data-current] [data-page="1"]')
  const spreadAfterLeft = await page.locator('.pf-mag-folio__folio-code').textContent()

  // Navigate directly to Edifício Solaris via bare slug deep link
  await page.goto(`${BASE_URL}/pt/portfolio#ed-solaris`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(350)
  const solarisCheck = await page.evaluate(() => {
    const title = document.querySelector('.pf-hero__title')?.textContent?.trim() || ''
    const imgs = [...document.querySelectorAll('.pf-mag-folio img')].filter((i) => i.offsetWidth > 0)
    const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).length
    const folio = document.querySelector('.pf-mag-folio__folio-code')?.textContent?.trim() || ''
    return { title, visibleImgs: imgs.length, broken, folio }
  })
  const solarisShot = path.join(evidenceDir, 'magazine-ed-solaris.png')
  await page.screenshot({ path: solarisShot })
  results.screenshots.push(solarisShot)

  // Open Lightbox on Edifício Solaris hero & close with Escape
  const inspectBtn = page.locator('.pf-plate__inspect-trigger').first()
  await inspectBtn.click()
  await page.waitForTimeout(250)
  const lightboxVisible = await page.locator('.pf-lightbox').isVisible()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // Open Thumbnails drawer & verify count
  await page.locator('.pf-toolbar__thumbs-btn').click()
  await page.waitForTimeout(250)
  const thumbCount = await page.locator('.pf-thumb-card').count()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // Switch Magazine -> Reading Mode -> Magazine Mode (verify position preservation)
  await page.getByRole('button', { name: 'Leitura', exact: true }).click()
  await page.waitForTimeout(400)
  const readingHash = new URL(page.url()).hash
  await page.getByRole('button', { name: 'Revista', exact: true }).click()
  await page.waitForTimeout(350)
  const resumedTitle = await page.locator('.pf-hero__title').textContent()

  // Switch to EN & FR routes and verify localized Export default language
  await page.goto(`${BASE_URL}/en/portfolio`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(250)
  await page.locator('.pf-toolbar__export-btn').click()
  await page.waitForTimeout(350)
  const enExportActive = await page.getByRole('button', { name: /EN · English/i }).getAttribute('aria-pressed')
  const exportShot = path.join(evidenceDir, 'export-studio-en.png')
  await page.screenshot({ path: exportShot })
  results.screenshots.push(exportShot)

  // Trigger REAL Browser PDF Download for Internship Application (EN, A4 Landscape, Compact, Digital)
  await page.getByRole('button', { name: /Internship Application/i }).click()
  await page.waitForTimeout(300)
  const previewEstimateText = await page.locator('.pf-export__size-row').textContent()

  const downloadPromise = page.waitForEvent('download', { timeout: 60000 })
  await page.locator('.pf-export__footer .pf-action-btn--primary').click()
  const download = await downloadPromise
  const browserPdfPath = path.join(evidenceDir, `browser-download-${download.suggestedFilename()}`)
  await download.saveAs(browserPdfPath)
  const browserPdfBytes = fs.readFileSync(browserPdfPath)
  const parsedBrowserPdf = await PDFDocument.load(browserPdfBytes)
  const bPage0 = parsedBrowserPdf.getPage(0)

  results.browserPdfDownload = {
    suggestedFilename: download.suggestedFilename(),
    savedPath: browserPdfPath,
    pages: parsedBrowserPdf.getPageCount(),
    sizeBytes: browserPdfBytes.length,
    sizeMB: +(browserPdfBytes.length / 1048576).toFixed(2),
    widthMm: +(bPage0.getWidth() * 25.4 / 72).toFixed(1),
    heightMm: +(bPage0.getHeight() * 25.4 / 72).toFixed(1),
    hasOutlines: Boolean(parsedBrowserPdf.catalog.get(PDFName.of('Outlines'))),
    previewEstimateText: previewEstimateText?.trim(),
  }

  // Test FR route + Theme menu toggle (Light -> Dark)
  await page.goto(`${BASE_URL}/fr/portfolio#cover`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)
  const frHeading = await page.locator('.mg-page h1, .pf-cover__display').textContent()
  const frExportLabel = await page.locator('.pf-toolbar__export-btn').textContent()
  const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'system')
  let toggledTheme = initialTheme
  const themeTrigger = page.locator('.theme-trigger').first()
  if (await themeTrigger.count()) {
    await themeTrigger.click()
    const firstItem = page.locator('.theme-menu__item').first()
    await firstItem.waitFor({ state: 'visible', timeout: 3000 })
    await firstItem.click()
    await page.waitForTimeout(300)
    toggledTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'system')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
  }

  // 4. Dedicated `/portfolio/print` Route + Real Browser Print-to-PDF + Page-by-Page Contact Sheet (FID-01 & QA-02)
  const printQuery = 'preset=selected-works&projects=matriz,ed-solaris,casa-do-lago,biblioteca-aml&format=a4-landscape&theme=white-editorial&locale=pt&quality=standard&edition=standard'
  await page.goto(`${BASE_URL}/pt/portfolio/print?${printQuery}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('main[data-publication-ready="true"]', { timeout: 30000 })

  const printMetrics = await page.evaluate(() => {
    const pages = [...document.querySelectorAll('article.pub-page')]
    const imgs = [...document.querySelectorAll('article.pub-page img')]
    const brokenImgs = imgs.filter((i) => !i.complete || i.naturalWidth === 0).length
    const failedAttr = Number(document.querySelector('main')?.dataset.publicationFailedImages || 0)
    const overlaps = []
    for (const pg of pages) {
      const foot = pg.querySelector('.pub-page__running-foot')?.getBoundingClientRect()
      const bodyImgs = [...pg.querySelectorAll('.pub-plate__frame, .pub-qr')]
      if (foot) {
        for (const el of bodyImgs) {
          const r = el.getBoundingClientRect()
          if (r.bottom > foot.top + 1) {
            overlaps.push({ page: pg.dataset.pubPage, diffPx: Math.round(r.bottom - foot.top) })
          }
        }
      }
    }
    return {
      pageCount: pages.length,
      totalImgs: imgs.length,
      brokenImgs,
      failedAttr,
      overlaps,
    }
  })

  // Capture each HTML print page as PNG to stitch a full Contact Sheet of Reference 02 (Selected Works)
  const printPageLocators = page.locator('article.pub-page')
  const printPagePngs = []
  const totalPrintPages = await printPageLocators.count()
  for (let i = 0; i < totalPrintPages; i += 1) {
    const buf = await printPageLocators.nth(i).screenshot()
    printPagePngs.push(buf)
    // Save key representative comparison pages (Cover, TOC, Edifício Solaris, Colophon)
    if (i < 3 || i === totalPrintPages - 1) {
      const pShot = path.join(evidenceDir, `print-selected-works-page-${String(i + 1).padStart(2, '0')}.png`)
      fs.writeFileSync(pShot, buf)
      results.screenshots.push(pShot)
    }
  }

  const sheetInfo = await stitchContactSheet(
    printPagePngs,
    path.join(evidenceDir, 'contact-sheet-selected-works-pt.png'),
    { cols: 4, thumbW: 420, thumbH: 297 },
  )
  if (sheetInfo) results.contactSheets.push(sheetInfo)

  // Generate genuine Browser Print PDF via Chromium's native print-to-PDF engine
  const browserPrintPdfPath = path.join(evidenceDir, 'browser-print-selected-works-a4l-pt.pdf')
  await page.pdf({
    path: browserPrintPdfPath,
    preferCSSPageSize: true,
    printBackground: true,
  })
  const printPdfBytes = fs.readFileSync(browserPrintPdfPath)
  const parsedPrintPdf = await PDFDocument.load(printPdfBytes)
  const pPage0 = parsedPrintPdf.getPage(0)

  results.browserPrintPdf = {
    savedPath: browserPrintPdfPath,
    pages: parsedPrintPdf.getPageCount(),
    sizeBytes: printPdfBytes.length,
    sizeMB: +(printPdfBytes.length / 1048576).toFixed(2),
    widthMm: +(pPage0.getWidth() * 25.4 / 72).toFixed(1),
    heightMm: +(pPage0.getHeight() * 25.4 / 72).toFixed(1),
    ...printMetrics,
  }

  // Compare HTML Preview / Print Route vs Browser Print PDF vs CLI Binary PDF (Reference 02)
  const cliRef02Path = path.join(refPdfDir, 'Reference_02_Selected_Works_A4L_PT.pdf')
  if (fs.existsSync(cliRef02Path)) {
    const cliBytes = fs.readFileSync(cliRef02Path)
    const cliPdf = await PDFDocument.load(cliBytes)
    const cPage0 = cliPdf.getPage(0)
    results.fidelityComparison = {
      edition: 'Selected Works (PT, A4 Landscape, Standard, White Editorial)',
      htmlPrintPages: printMetrics.pageCount,
      browserPrintPdfPages: parsedPrintPdf.getPageCount(),
      binaryPdfPages: cliPdf.getPageCount(),
      pageCountParity: printMetrics.pageCount === parsedPrintPdf.getPageCount()
        && printMetrics.pageCount === cliPdf.getPageCount(),
      browserPrintSizeMB: +(printPdfBytes.length / 1048576).toFixed(2),
      binaryPdfSizeMB: +(cliBytes.length / 1048576).toFixed(2),
      browserPrintDimsMm: `${(pPage0.getWidth() * 25.4 / 72).toFixed(1)}×${(pPage0.getHeight() * 25.4 / 72).toFixed(1)}`,
      binaryPdfDimsMm: `${(cPage0.getWidth() * 25.4 / 72).toFixed(1)}×${(cPage0.getHeight() * 25.4 / 72).toFixed(1)}`,
    }
  }

  results.interactiveFlows = {
    spreadAfterRight: spreadAfterRight?.trim(),
    spreadAfterLeft: spreadAfterLeft?.trim(),
    solarisCheck,
    lightboxVisible,
    thumbCount,
    readingHash,
    resumedTitle: resumedTitle?.trim(),
    enExportActive,
    frHeading: frHeading?.trim(),
    frExportLabel: frExportLabel?.trim(),
    themeToggle: { initialTheme, toggledTheme, changed: initialTheme !== toggledTheme },
    consoleErrors: deskErrors,
  }

  // 5. Regression Check across existing website routes
  for (const route of ['/pt', '/pt/projetos', '/pt/projetos/ed-solaris', '/pt/sobre', '/pt/contato', '/pt/built-ins']) {
    const routeErrors = []
    const onErr = (msg) => { if (msg.type() === 'error') routeErrors.push(msg.text()) }
    page.on('console', onErr)
    const r = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(200)
    const check = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')].filter((i) => i.offsetWidth > 0 && i.getAttribute('src'))
      const broken = imgs.filter((i) => {
        const rect = i.getBoundingClientRect()
        const inView = rect.bottom > 0 && rect.top < window.innerHeight
        const failed = i.complete && i.naturalWidth === 0
        const eagerUnloaded = (i.loading !== 'lazy' || inView) && (!i.complete || i.naturalWidth === 0)
        return failed || eagerUnloaded
      })
      return {
        visibleImgs: imgs.length,
        brokenImgs: broken.length,
      }
    })
    page.off('console', onErr)
    results.regressions.push({
      route,
      status: r?.status() ?? 0,
      ...check,
      consoleErrors: routeErrors,
      pass: r?.status() === 200 && check.brokenImgs === 0 && routeErrors.length === 0,
    })
  }
  await desktopCtx.close()

  // 6. Corrupted localStorage Resilience Test (QA-01)
  const corruptCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const corruptPage = await corruptCtx.newPage()
  const corruptErrors = []
  corruptPage.on('pageerror', (e) => corruptErrors.push(String(e)))
  await corruptPage.addInitScript(() => {
    window.localStorage.setItem('fb-portfolio-view-mode', '{"invalid":true}')
    window.localStorage.setItem('fb-portfolio-last-anchor', '###broken-anchor###')
    window.localStorage.setItem('fb-portfolio-export-prefs', '{corrupt-json')
  })
  await corruptPage.goto(`${BASE_URL}/pt/portfolio`, { waitUntil: 'networkidle' })
  await corruptPage.waitForTimeout(300)
  await corruptPage.locator('.pf-toolbar__export-btn').click()
  await corruptPage.waitForTimeout(250)
  const exportDialogOpen = await corruptPage.locator('.pf-export-dialog').isVisible()
  results.corruptedLocalStorage = {
    recoveredCleanly: exportDialogOpen && corruptErrors.length === 0,
    pageErrors: corruptErrors,
  }
  await corruptCtx.close()

  // 7. Intentional Asset Failure / Fallback Simulation (ASSET-01)
  const fallbackCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const fallbackPage = await fallbackCtx.newPage()
  let interceptedRequests = 0
  await fallbackPage.route(/05_EdConstru/i, (route) => {
    interceptedRequests += 1
    route.fulfill({ status: 404, contentType: 'text/plain', body: 'Simulated 404' })
  })
  await fallbackPage.goto(`${BASE_URL}/pt/portfolio#ed-solaris`, { waitUntil: 'networkidle' })
  await fallbackPage.waitForTimeout(600)
  const fallbackCheck = await fallbackPage.evaluate(() => ({
    hasTypographicFallback: Boolean(document.querySelector('.pf-plate--typographic-fallback')),
    hasBrokenPlaceholderText: document.body.innerText.includes('Imagem indisponível'),
  }))
  results.runtimeFallbackSimulation = {
    interceptedRequests,
    noRetryLoop: interceptedRequests >= 1 && interceptedRequests <= 2,
    ...fallbackCheck,
    pass: interceptedRequests >= 1 && interceptedRequests <= 2 && fallbackCheck.hasTypographicFallback && !fallbackCheck.hasBrokenPlaceholderText,
  }
  await fallbackCtx.close()
} finally {
  await browser.close()
}

const reportPath = path.join(evidenceDir, 'rc3-e2e-results.json')
fs.writeFileSync(reportPath, JSON.stringify(results, null, 2))
console.log(JSON.stringify({
  reportPath,
  networkAssets: {
    uniqueUrlsChecked: results.networkAssets.uniqueUrlsChecked,
    totalPassed: results.networkAssets.totalPassed,
    totalFailed: results.networkAssets.totalFailed,
  },
  viewportsPassed: results.viewports.filter((v) => v.pass).length + '/' + results.viewports.length,
  corruptedLocalStorage: results.corruptedLocalStorage,
  runtimeFallbackSimulation: results.runtimeFallbackSimulation,
  browserPdfDownload: results.browserPdfDownload,
  browserPrintPdf: results.browserPrintPdf,
  fidelityComparison: results.fidelityComparison,
  regressionsPassed: results.regressions.filter((r) => r.pass).length + '/' + results.regressions.length,
  contactSheets: results.contactSheets,
}, null, 2))
