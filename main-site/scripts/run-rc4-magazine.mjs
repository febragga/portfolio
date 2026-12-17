import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const executablePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const url = process.env.PORTFOLIO_URL || 'http://localhost:3102'
const dir = (process.env.PORTFOLIO_QA_DIR || '../docs/portfolio-rc4') + '/'
fs.mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ executablePath, headless: true })
const report = { chromium: browser.version(), viewports: [], checks: [], errors: [], scans: [] }
const check = (name, value = true) => {
  assert.ok(value, name)
  report.checks.push(name)
  console.log(name)
}
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' })
page.on('pageerror', err => report.errors.push(err.message))
page.setDefaultTimeout(7500)
const el = selector => page.locator(selector)
const wait = t => page.waitForTimeout(t)
const shot = async name => {
  await page.waitForFunction(() => [...document.querySelectorAll('[data-current] img')].every(img => img.complete && img.naturalWidth))
  await page.screenshot({ path: dir + name + '.jpg', quality: 93 })
}
async function open(p, path = '/portfolio#cover') {
  await p.goto(url + path, { waitUntil: 'networkidle', timeout: 45000 })
  await p.evaluate(() => document.fonts.ready)
}
const key = k => page.keyboard.press(k)
const number = () => el('[data-current] .mg-page').first().getAttribute('data-page').then(Number)
const idle = async n => {
  await page.waitForFunction(n => document.querySelector('.mg-book')?.dataset.phase === 'idle'
    && +document.querySelector('[data-current] .mg-page')?.dataset.page === n, n)
}
const step = dir => el('.mg-step').nth(dir > 0 ? 1 : 0).click()
async function go(n) {
  await el('.mg-location button').click()
  await el('[name=folio]').fill(String(n))
  await key('Enter')
  await idle(n)
}
const box = () => el('.mg-book').boundingBox()
const mode = n => el('.pf-toolbar__mode-btn').nth(n).click()
const drag = async fraction => {
  const { x, y, width, height } = await box()
  await page.mouse.move(x + width - 8, y + height - 16)
  await page.mouse.down()
  await page.mouse.move(x + width * (1 - fraction), y + height - 30, { steps: 6 })
  await el('[data-phase="dragging"]').waitFor()
}
async function matrix() {
  for (const [width, height, type] of [[2560,1440,'spread'], [1920,1080,'spread'], [1440,900,'spread'],
    [1366,768,'spread'], [1024,768,'spread'], [1180,820,'spread'], [768,1024,'single'], [390,844,'reading']]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: width <= 1180 })
    await open(p)
    const data = await p.evaluate(() => {
      const book = document.querySelector('.mg-book')?.getBoundingClientRect()
      const s = document.querySelector('.pf-mag-folio')?.getBoundingClientRect()
      return {
        mode: document.querySelector('.pf-reading') ? 'reading' :
          document.querySelector('.pf-mag-shell--single') ? 'single' : 'spread',
        scroll: document.documentElement.scrollHeight - innerHeight,
        horizontal: document.documentElement.scrollWidth - innerWidth,
        fits: book && book.x >= s.x - 1 && book.right <= s.right + 1 && book.top >= s.top - 1 && book.bottom <= s.bottom + 1,
        bookWidth: book?.width, bookHeight: book?.height,
      }
    })
    report.viewports.push({ width, height, ...data })
    check(width + ' × ' + height, data.mode === type && !data.horizontal && (type === 'reading' ? data.scroll > 0 : data.fits && !data.scroll))
    if (type === 'single') {
      await p.screenshot({ path: dir + 'tablet.jpg', quality: 92 })
      const client = await p.context().newCDPSession(p)
      const touch = (type, coords) => client.send('Input.dispatchTouchEvent', {
        type, touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
      })
      await touch('touchStart', [[550, 480]])
      for (let x = 525; x >= 180; x -= 25) await touch('touchMove', [[x, 480]])
      await touch('touchEnd', [])
      await p.waitForSelector('.mg-book[data-phase="idle"] [data-page="2"]')
      check('touch swipe')
      await touch('touchStart', [[320, 480], [420, 480]])
      for (let i = 1; i <= 6; i++) await touch('touchMove', [[320 - 12 * i, 480], [420 + 12 * i, 480]])
      await touch('touchEnd', [])
      await p.waitForSelector('[data-pan] [data-page="2"]')
      check('pinch with no turn')
    } else if (type === 'reading') {
      await p.mouse.wheel(0, 800)
      await p.waitForFunction(() => scrollY > 0)
      check('native phone scrolling')
    }
    await p.close()
  }
}

async function performanceSample() {
  await page.evaluate(() => {
    window.turnSamples = []
    const loop = () => {
      const node = document.querySelector('.mg-book')
      if (!node) return
      if (node.dataset.phase === 'animating' && node.dataset.motion === 'physical') window.turnSamples.push(performance.now())
      window.turnLoop = requestAnimationFrame(loop)
    }
    loop()
  })
  const timings = []
  const runs = []
  for (let i = 0; i < 6; i++) {
    await step(i % 2 ? -1 : 1)
    await idle(i % 2 ? 1 : 3)
    const frames = await page.evaluate(() => window.turnSamples.splice(0))
    const deltas = frames.slice(1).map((time, j) => time - frames[j])
    runs.push({ turn: i + 1, intervals: deltas.length, maxMs: Math.max(...deltas), over33ms: deltas.filter(t => t > 33.4).length })
    timings.push(...deltas)
  }
  await page.evaluate(() => cancelAnimationFrame(window.turnLoop))
  timings.sort((a,b) => a - b)
  report.performance = {
    runs, intervals: timings.length, medianMs: timings[Math.floor(timings.length / 2)],
    p95Ms: timings[Math.floor(timings.length * 0.95)], maxMs: timings.at(-1),
    over33ms: timings.filter(t => t > 33.4).length,
  }
  console.log(report.performance)
  check('forward and reverse physical turns', timings.length > 0)
}

async function interactions() {
  await open(page)
  await idle(1)
  await shot('cover')
  await performanceSample()
  const cover = await box()
  await page.mouse.click(cover.x + cover.width - 5, cover.y + cover.height / 2)
  await idle(3)
  check('outer edge click')
  await key('PageUp')
  await idle(1)
  await key('PageDown')
  await idle(3)
  await shot('contents')
  await el('.mg-list button').filter({ hasText: 'Solaris' }).click()
  await idle(85)
  check('contents link', page.url().includes('ed-solaris'))
  await el('.pf-plate__inspect-trigger').click()
  await el('.pf-lightbox').waitFor()
  await key('Escape')
  await el('.pf-lightbox').waitFor({ state: 'hidden' })
  check('lightbox preserves position', await number() === 85)
  await el('.pf-toolbar__thumbs-btn').click()
  await el('.pf-thumb-card').nth(10).click()
  await el('.pf-thumbs-dialog').waitFor({ state: 'hidden' })
  await idle(21)
  check('thumbnail navigation')
  await shot('technical')
  await el('.mg-actions').last().locator('button').first().click()
  await idle(23)
  check('project jump')
  await el('.mg-actions').last().locator('button').nth(1).click()
  await idle(73)
  check('chapter jump')
  await go(7)
  await shot('light')
  await go(63)
  await shot('panorama')
  await el('.pf-toolbar__index-btn').click()
  await el('.pf-drawer__project-btn').filter({ hasText: 'Solaris' }).click()
  await idle(85)
  check('drawer index')
  await key('Home')
  await idle(1)
  await mode(1)
  await shot('single')
  await key('ArrowRight')
  await idle(2)
  await mode(0)
  await idle(1)
  await mode(1)
  await idle(2)
  await page.reload({ waitUntil: 'networkidle' })
  await idle(2)
  check('right-page round trip, reload and deep link', page.url().endsWith('~r'))
  await open(page, '/portfolio')
  await idle(2)
  check('stored position without hash')
  await el('.pf-toolbar__thumbs-btn').click()
  await el('.pf-thumb-card').first().waitFor()
  check('single thumbnails', await el('.pf-thumb-card').count() === 148)
  await key('Escape')
  await key('End')
  await idle(148)
  await key('PageUp')
  await idle(147)
  await mode(0)
  await key('Home')
  await idle(1)
  await drag(0.12)
  await wait(350)
  await page.mouse.up()
  await idle(1)
  check('cancel')
  await drag(0.56)
  await page.mouse.up()
  await idle(3)
  check('drag commit')
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelectorAll('.mg-step')[1].click() })
  await idle(5)
  check('eight clicks, single commit')
  await step(1)
  await el('[data-phase="animating"]').waitFor()
  await page.setViewportSize({ width: 1366, height: 768 })
  await idle(5)
  await wait(500)
  check('resize abort', await number() === 5)
  await page.setViewportSize({ width: 1440, height: 900 })
  await wait(200)
  await drag(0.35)
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
  await page.mouse.up()
  await idle(7)
  await shot('dark')
  await el('.theme-trigger').first().click()
  await el('.theme-menu__item').first().click()
  await key('Escape')
  await wait(200)
  check('theme during and after turn', await page.evaluate(() => document.documentElement.dataset.theme === 'light'))
  await go(21)
  await key('+')
  await key('+')
  await wait(120)
  const before = await box()
  await page.mouse.move(700, 450)
  await page.mouse.down()
  await page.mouse.move(610, 360, { steps: 6 })
  await page.mouse.up()
  await wait(100)
  const after = await box()
  check('zoom and drag pan', after.x < before.x && after.y < before.y && await number() === 21)
  await shot('zoom')
  await key('0')
  await page.mouse.move(605, 370)
  await page.keyboard.down('Control')
  await page.mouse.wheel(0, -70)
  await page.keyboard.up('Control')
  await wait(200)
  check('cursor zoom', (await box()).width > 980 && await page.evaluate(() => window.devicePixelRatio === 1))
  const choose = async (control, value) => {
    await el(`.mg-tools [data-control="${control}"]`).click()
    await el(`[role="option"][data-value="${value}"]`).click()
  }
  await key('0')
  await choose('fit', 'width')
  await wait(100)
  const wide = await box()
  await page.mouse.wheel(0, 250)
  await wait(100)
  check('fit width wheel pan', (await box()).y < wide.y)
  await choose('fit', 'fit')
  await el('.pf-toolbar__controls > button').last().click()
  await wait(200)
  const immersiveBox = await box()
  await wait(2300)
  await shot('immersive')
  await page.mouse.move(450, 8)
  await wait(200)
  assert.deepEqual(immersiveBox, await box())
  await step(1)
  await idle(23)
  await key('Escape')
  check('immersive reveal, navigation and exit', await el('.site-header').isVisible())
  const full = el('.mg-tools button').last()
  await full.click()
  await page.waitForFunction(() => document.fullscreenElement !== null)
  await full.click()
  await page.waitForFunction(() => document.fullscreenElement === null)
  check('native fullscreen')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await wait(150)
  await step(1)
  check('reduced motion', await number() === 25 && !await el('[data-incoming]').count())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await wait(150)
  await choose('motion', 'instant')
  await step(1)
  check('instant', await number() === 27)
  await choose('motion', 'slide')
  await step(-1)
  await el('[data-motion="slide"]').waitFor()
  await idle(25)
  check('slide')
  await choose('motion', 'physical')
  await mode(2)
  await el('.pf-reading').waitFor()
  await wait(900)
  const y = await page.evaluate(() => scrollY)
  await key('PageDown')
  await wait(550)
  check('reading native keyboard scroll', await page.evaluate(() => scrollY) > y)
  await mode(0)
  await el('.mg-book').waitFor()
}

async function scan() {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const locale of ['pt', 'en', 'fr']) {
    await open(page, '/' + locale + '/portfolio#cover')
    const issues = []
    const count = Number(await el('.pf-mag-bar__range').getAttribute('max')) + 1
    for (let i = 0; i < count; i++) {
      await idle(2 * i + 1)
      const errors = await page.evaluate(() => Array.from(document.querySelectorAll('.mg-page')).flatMap(node => {
        const boxes = node.querySelectorAll('.mg-content,header,footer,.mg-facts,.mg-list,.pf-plate')
        return [...boxes].filter(box => node.dataset.role !== 'panorama' &&
          (box.scrollWidth > box.clientWidth + 2 || box.scrollHeight > box.clientHeight + 2))
          .map(box => [node.dataset.page, box.className || box.tagName, box.scrollHeight - box.clientHeight])
      }))
      issues.push(...errors)
      await key('ArrowRight')
    }
    report.scans.push({ locale, count, issues })
    console.log(report.scans.at(-1))
    check(locale + ' frame bounds', !issues.length)
  }
}

async function recordings() {
  const p = await browser.newPage({ viewport: { width: 1152, height: 800 } })
  await p.clock.install()
  await open(p)
  await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + 1200))
  const advance = ms => p.clock.runFor(ms)
  const gif = async (name, run) => {
    const frames = []
    const snap = async ms => { await advance(ms); frames.push(await p.screenshot()) }
    await snap(80)
    await run(snap)
    await snap(600)
    const buffers = await Promise.all(frames.map(f => sharp(f).resize(864).png().toBuffer()))
    const delay = frames.map((_, i) => i === 0 || i === frames.length - 1 ? 480 : 70)
    await sharp(buffers, { join: { animated: true } }).gif({ delay, loop: 0, effort: 3 }).toFile(dir + name + '.gif')
    check(name + ' frames', (await sharp(dir + name + '.gif').metadata()).pages > 3)
  }
  const next = () => p.evaluate(() => document.querySelectorAll('.mg-step')[1].click())
  const steps = async snap => { for (let i = 0; i < 11; i++) await snap(44) }
  await gif('flip', async snap => { await next(); await steps(snap) })
  for (const cancel of [true, false]) {
    const { x, y, width, height } = await p.locator('.mg-book').boundingBox()
    await gif(cancel ? 'cancel' : 'curl', async snap => {
      await p.mouse.move(x + width - 6, y + height - 15)
      await p.mouse.down()
      for (const progress of cancel ? [0.05,0.12,0.21,0.28,0.24,0.18,0.13] : [0.05,0.12,0.22,0.35,0.44,0.55,0.64]) {
        await p.mouse.move(x + width * (1 - progress), y + height - 28)
        await snap(85)
      }
      await p.mouse.up()
      for (let i = 0; i < 6; i++) await snap(40)
    })
  }
  await p.evaluate(() => document.querySelector('.pf-toolbar__controls > button:last-child').click())
  await advance(350)
  await gif('immersive-turn', async snap => { await next(); await steps(snap) })
  await p.locator('.mg-tools [data-control="motion"]').click()
  await p.locator('[role="option"][data-value="slide"]').click()
  await gif('slide', async snap => { await next(); for (let i = 0; i < 10; i++) await snap(24) })
  await p.close()
}

try {
  const tasks = { interactions, matrix, scan, recordings }
  if (process.argv[2] === 'performance') {
    await open(page)
    await idle(1)
    await performanceSample()
  } else for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(tasks)) await tasks[name]()
  assert.deepEqual(report.errors, [])
} finally {
  fs.writeFileSync(dir + (process.argv[2] || 'validation') + '.json', JSON.stringify(report, null, 2))
  await browser.close()
}
