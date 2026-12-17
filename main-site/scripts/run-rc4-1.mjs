import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, webkit } from 'playwright-core'

const dir = '../docs/portfolio-rc4-1/'
const url = process.env.PORTFOLIO_URL || 'http://localhost:3102'
const task = process.argv[2] || 'matrix'
const safariEngine = process.argv.includes('--webkit')
const engine = safariEngine ? 'webkit' : 'chromium'
const record = task === 'capture'
const browser = safariEngine ? await webkit.launch() : await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
})
const report = { engine, version: browser.version(), checks: [], errors: [] }
fs.mkdirSync(dir, { recursive: true })
const viewport = { width: 1180, height: 820 }
const page = await browser.newPage({
  viewport, hasTouch: true, colorScheme: 'light',
  ...(record && { recordVideo: { dir: '.next-rc4-qa/rc41', size: viewport } }),
})
page.setDefaultTimeout(7000)
page.on('pageerror', err => report.errors.push(err.message))
const el = s => page.locator(s)
const wait = t => page.waitForTimeout(t)
const key = k => page.keyboard.press(k)
const check = (name, value = true) => {
  assert.ok(value, name)
  console.log(name)
  report.checks.push(name)
}
const current = () => el('[data-current] [data-page]').first().getAttribute('data-page').then(Number)
const zoom = () => el('.mg-zoom__btn--readout').textContent()
const quiet = () => el('[data-quiet]').count()
const camera = () => el('.mg-book').evaluate(node => node.style.transform)
const stacks = () => el('.mg-stack').evaluateAll(nodes => nodes.map(n => new DOMMatrix(n.style.transform).m41))
const idle = n => page.waitForFunction(n => document.querySelector('.mg-book')?.dataset.phase === 'idle'
  && Number(document.querySelector('[data-current] [data-page]')?.dataset.page) === n, n)
const next = dir => el('.mg-step').nth(dir > 0 ? 1 : 0).click()
const immersive = () => el('.pf-toolbar__controls > button').last().click()
async function choose(control, value) {
  await el('.mg-tools [data-control="' + control + '"]').click()
  await el('[role=option][data-value="' + value + '"]').click()
  await wait(210)
}
async function go(n) {
  await el('.mg-location button').click()
  await el('[name=folio]').fill(String(n))
  await key('Enter')
  await idle(n)
}
async function setZoom(percent) {
  await el('.mg-zoom__btn--readout').click()
  await wait(50)
  await el('.pf-mag-folio').evaluate((node, pct) => {
    const r = node.getBoundingClientRect()
    node.dispatchEvent(new WheelEvent('wheel', {
      ctrlKey: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2,
      deltaY: -Math.log(pct / 100) / 0.006,
    }))
  }, percent)
  await page.waitForFunction(p => document.querySelector('.mg-zoom__btn--readout').textContent === p + '%', percent)
}
async function turn(dir, name, input = () => next(dir), mode = 'physical') {
  const before = await camera()
  const ratio = await zoom()
  const dest = await current() + dir * await el('[data-current] [data-page]').count()
  await page.evaluate(() => {
    window.motion = []
    const book = document.querySelector('.mg-book')
    window.observer = new MutationObserver(() => {
      if (book.dataset.phase === 'animating') window.motion.push(book.dataset.motion)
    })
    window.observer.observe(book, { attributes: true, attributeFilter: ['data-phase'] })
  })
  await input()
  await page.waitForFunction(() => window.motion.length)
  const actual = await page.evaluate(() => {
    window.observer.disconnect()
    return [window.motion[0], document.querySelector('.mg-book').dataset.fallback]
  })
  assert.equal(actual[0], mode, name + ' ' + ratio + ' ' + actual.join(' '))
  assert.equal(await camera(), before)
  await idle(dest)
  assert.equal(await camera(), before)
  assert.equal(await zoom(), ratio)
  check(name + ' ' + ratio + ' → ' + dest)
}

async function matrix() {
  for (const fit of ['spread', 'width', 'page', 'manual']) {
    if (fit === 'width') await choose('fit', 'width')
    if (fit === 'page') {
      await choose('fit', 'fit')
      await el('.pf-toolbar__mode-btn').nth(1).click()
    }
    if (fit === 'manual') await el('.pf-toolbar__mode-btn').first().click()
    await idle(1)
    for (const pct of [50, 75, 90, 99, 100, 101, 110, 125, 140, 150, 200, 400]) {
      await setZoom(pct)
      const dir = [90, 99, 110, 140, 200, 400].includes(pct) ? -1 : 1
      await turn(dir, fit, fit === 'manual' ? () => key(dir > 0 ? 'ArrowRight' : 'PageUp') : undefined)
    }
    await key('Home')
    await idle(1)
  }
  await choose('motion', 'slide')
  await turn(1, 'slide', undefined, 'slide')
  await choose('motion', 'physical')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await wait(160)
  await next(-1)
  await idle(1)
  check('reduced motion', await zoom() === '400%' && await el('.mg-book').getAttribute('data-fallback') === 'reduced-motion')
}

async function continuity() {
  await setZoom(140)
  await go(85)
  await page.setViewportSize({ width: 820, height: 1180 })
  await el('.pf-mag-shell--single').waitFor()
  await idle(85)
  check('portrait zoom', await zoom() === '140%')
  await turn(1, 'portrait')
  await page.setViewportSize(viewport)
  await el('.pf-mag-shell--spread').waitFor()
  await idle(85)
  check('landscape zoom', await zoom() === '140%')
  await el('.pf-toolbar__mode-btn').nth(1).click()
  await idle(86)
  for (const [i, lang] of [[1, 'en'], [2, 'fr'], [0, 'pt']]) {
    await el('.locale-trigger:visible').first().click()
    await el('.locale-menu__item').nth(i).click()
    await page.waitForFunction(lang => document.documentElement.lang.startsWith(lang), lang)
    await idle(86)
    await wait(270)
    check(lang + ' right page', await zoom() === '140%' && page.url().includes('~r'))
  }
  await el('.pf-toolbar__mode-btn').first().click()
  await el('.pf-toolbar__thumbs-btn').click()
  await el('.pf-thumb-card').nth(10).click()
  await idle(21)
  const before = await stacks()
  await el('.mg-actions').last().locator('button').first().click()
  await idle(23)
  const after = await stacks()
  await el('.mg-actions').last().locator('button').nth(1).click()
  await idle(73)
  check('thumbnail, project and chapter', before[0] > after[0] && after[0] > (await stacks())[0] && await zoom() === '140%')
  await key('Home')
  await idle(1)
  await choose('fit', 'width')
  await setZoom(140)
  await immersive()
  await wait(280)
  await turn(1, 'width immersive')
  await key('Escape')
  await wait(250)
  check('preserve width', await zoom() === '140%' && (await el('[data-control=fit]').textContent()).toLowerCase().includes('largura'))
  await choose('fit', 'fit')
  await next(1)
  await el('[data-phase=animating]').waitFor()
  await key('+')
  await idle(5)
  check('zoom during turn', await zoom() === '125%')
}

async function conflicts() {
  const client = await page.context().newCDPSession(page)
  const send = (type, ...xs) => client.send('Input.dispatchTouchEvent', {
    type, touchPoints: xs.map((x, id) => ({ x, y: 440, id })),
  })
  const rect = await el('.mg-book').boundingBox()
  const x = rect.x + rect.width - 6
  const initial = await stacks()
  await send('touchStart', x)
  await send('touchMove', x - 125)
  await el('[data-phase=dragging]').waitFor()
  await send('touchStart', x - 125, x - 325)
  await send('touchMove', x - 100, x - 380)
  await send('touchEnd')
  await idle(1)
  assert.deepEqual(await stacks(), initial)
  check('second finger cancels curl and zooms', await zoom() === '140%')
  await wait(350)
  await page.touchscreen.tap(840, 420)
  await el('.pf-lightbox').waitFor()
  await key('ArrowRight')
  await key('Escape')
  await el('.pf-lightbox').waitFor({ state: 'hidden' })
  check('image tap and lightbox isolation', await current() === 1 && await zoom() === '140%')
  await setZoom(200)
  await send('touchStart', 1146)
  await send('touchMove', 940)
  await el('[data-phase=dragging]').waitFor()
  await send('touchCancel')
  await idle(1)
  assert.deepEqual(await stacks(), initial)
  check('system cancellation restores volume')
  await immersive()
  await el('[data-quiet]').waitFor()
  for (const dir of [1, -1, 1, -1]) {
    await send('touchStart', 590)
    for (let i = 1; i <= 8; i++) await send('touchMove', 590 - i * dir * 14)
    await send('touchEnd')
    await el('.mg-step').nth(dir > 0 ? 1 : 0).tap()
    await idle(dir > 0 ? 3 : 1)
    assert.equal(await quiet(), 1)
  }
  check('four immediate taps after pan')
  await next(1)
  await el('[data-phase=animating]').waitFor()
  await el('.mg-reveal').tap()
  await idle(3)
  check('reveal during turn', !await quiet() && await zoom() === '200%')
  await key('Escape')
  await choose('motion', 'instant')
  await el('.mg-step').last().tap()
  await wait(450)
  check('one instant advance per tap', await current() === 5)
  const media = fs.readFileSync(dir + 'touch.webm').toString('base64')
  const playback = await browser.newPage()
  const video = await playback.evaluate(async data => {
    const clip = document.createElement('video')
    clip.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'video/webm' }))
    await new Promise((resolve, reject) => { clip.onloadeddata = resolve; clip.onerror = reject })
    clip.currentTime = 15
    await new Promise(resolve => { clip.onseeked = resolve })
    return [clip.videoWidth, clip.videoHeight, clip.currentTime]
  }, media)
  await playback.close()
  assert.deepEqual(video, [viewport.width, viewport.height, 15])
  check('recording decodes and seeks')
}

async function capture() {
  const client = await page.context().newCDPSession(page)
  const touch = (type, coords) => client.send('Input.dispatchTouchEvent', {
    type, touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
  })
  // Mark only the contact points in the recording, without hit targets.
  await page.evaluate(() => {
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
      document.addEventListener(type, e => {
        if (e.pointerType !== 'touch') return
        const id = 'pointer-' + e.pointerId
        let dot = document.getElementById(id)
        if (type === 'pointerup' || type === 'pointercancel') return dot?.remove()
        if (!dot) {
          dot = document.createElement('span')
          dot.id = id
          dot.style.cssText = 'position:fixed;pointer-events:none;width:30px;height:30px;border:2px solid white;border-radius:100%;background:#2574ff78;z-index:99999;transform:translate(-50%,-50%)'
          document.body.append(dot)
        }
        dot.style.top = e.clientY + 'px'
        dot.style.left = e.clientX + 'px'
      }, true)
    }
  })
  async function swipe(x, to, y = 430) {
    await touch('touchStart', [[x, y]])
    for (let i = 1; i <= 10; i++) {
      await touch('touchMove', [[x + (to - x) * i / 10, y]])
      await wait(22)
    }
    await touch('touchEnd', [])
  }
  async function shot(name) {
    await page.waitForFunction(() => [...document.querySelectorAll('[data-current] img')].every(img => img.complete && img.naturalWidth))
    await wait(270)
    await page.screenshot({ path: dir + name + '.jpg', quality: 95 })
  }
  async function showTurn(pct, dir) {
    await setZoom(pct)
    await wait(480)
    await turn(dir, 'record', async () => {
      await next(dir)
      await el('[data-phase=animating]').waitFor()
      await wait(165)
      await page.screenshot({ path: dirPath + 'flip-' + pct + '.jpg', quality: 93 })
    })
    await wait(450)
  }
  const dirPath = dir
  const first = await stacks()
  const last = Number(await el('.pf-mag-bar__range').getAttribute('max')) * 2 + 1
  await shot('start')
  await go(2 * Math.floor(last / 4) + 1)
  await shot('middle')
  const middle = await stacks()
  await key('End')
  await idle(last)
  await shot('end')
  const end = await stacks()
  report.stacks = { first, middle, end }
  check('distribution', first[0] > middle[0] && middle[0] > end[0] && first[1] > middle[1] && middle[1] > end[1])
  await key('Home')
  await idle(1)
  await showTurn(100, 1)
  await showTurn(101, 1)
  await showTurn(140, -1)
  await setZoom(90)
  await turn(1, 'swipe', () => swipe(780, 340))
  await setZoom(100)
  await go(7)
  await shot('light')
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
  await shot('dark')
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light' })
  const rect = await el('.mg-book').boundingBox()
  const edge = rect.x + rect.width - 10
  const before = await stacks()
  await touch('touchStart', [[edge, 600]])
  for (const f of [.08, .18, .27, .35, .45]) {
    await touch('touchMove', [[edge - f * rect.width, 600]])
    await wait(130)
  }
  await el('[data-phase=dragging]').waitFor()
  const halfway = await stacks()
  report.transfer = { before, halfway }
  check('synchronized transfer', Math.abs(before[0] - halfway[0] - .45 * .2 * .84) < .002)
  await shot('transfer')
  await touch('touchMove', [[edge - 78, 600]])
  await wait(280)
  await touch('touchEnd', [])
  await idle(7)
  assert.deepEqual(await stacks(), before)
  check('cancel restores stacks')
  await setZoom(200)
  const initial = await camera()
  await swipe(620, 490)
  check('central pan', await current() === 7 && initial !== await camera())
  await turn(1, 'clipped edge', () => swipe(1150, 690))
  await touch('touchStart', [[500, 425], [680, 425]])
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', [[500 - i * 5, 425], [680 + i * 5, 425]])
    await wait(34)
  }
  await touch('touchEnd', [])
  await wait(300)
  check('pinch without turn', parseInt(await zoom()) > 260 && await current() === 9)
  await setZoom(100)
  await immersive()
  await el('[data-quiet]').waitFor()
  await shot('immersive')
  await turn(1, 'immersive swipe', () => swipe(770, 300))
  check('swipe stays quiet', await quiet())
  await touch('touchStart', [[490, 425], [690, 425]])
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', [[490 - i * 4, 425], [690 + i * 4, 425]])
    await wait(32)
  }
  await touch('touchEnd', [])
  await wait(260)
  await swipe(620, 510)
  check('pinch and pan stay quiet', await quiet() && await zoom() === '140%')
  await turn(1, 'immersive next', () => el('.mg-step').last().tap())
  check('next stays quiet', await quiet())
  await turn(-1, 'immersive keyboard', () => key('ArrowLeft'))
  check('keyboard stays quiet', await quiet())
  const box = await el('.mg-book').boundingBox()
  await el('.mg-reveal').tap()
  await shot('overlay')
  assert.deepEqual(await el('.mg-book').boundingBox(), box)
  check('overlay geometry', !await quiet())
  await el('[data-control=motion]').tap()
  await wait(2500)
  check('open menu prevents hiding', !await quiet())
  await el('[role=option][data-value=physical]').tap()
  await wait(320)
  await key('Escape')
  await el('.site-header').waitFor()
  check('escape exit')
}

try {
  await page.goto(url + '/portfolio#cover', { waitUntil: 'networkidle', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await idle(1)
  await ({ matrix, capture, continuity, conflicts })[task]()
  assert.deepEqual(report.errors, [])
} catch (err) {
  report.errors.push(String(err))
  report.state = await page.evaluate(() => ({ ...document.querySelector('.mg-book')?.dataset, motion: window.motion, folio: document.querySelector('.pf-mag-folio__folio-code')?.textContent }))
  await page.screenshot({ path: '.next-rc4-qa/' + engine + '-error.jpg' })
  throw err
} finally {
  fs.writeFileSync(dir + task + '-' + engine + '.json', JSON.stringify(report, null, 2))
  await page.close()
  if (record) await page.video().saveAs(dir + 'touch.webm')
  await browser.close()
}
