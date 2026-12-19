// Run after VITE_API_BASE_URL=https://api.index12.com/api npm run build. Serve the built files in memory, without real OAuth or pixel traffic.
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import middleware from '../../middleware.js'

const campaign = '?oppref=test&utm_source=check'
const origin = 'https://www.index12.com'
const response = middleware(
  new Request(origin + '/' + campaign, { headers: { 'User-Agent': 'iPhone' } }),
)
assert.equal(response.headers.get('location'), origin + '/mobile' + campaign)
const engine = process.argv.includes('--webkit') ? webkit : chromium
const browser = await engine.launch(
  engine === chromium && process.platform === 'darwin'
    ? { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }
    : {},
)

try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    })
    const errors = [],
      api = []
    let pixels = 0
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(6500)
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.pathname.endsWith('/api/auth/me')) {
        api.push(url.pathname)
        return route.fulfill({
          status: 401,
          headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' },
          json: {},
        })
      }
      if (url.href === 'https://bzrcdn.openai.com/sdk/oaiq.min.js') {
        pixels++
        return route.fulfill({ contentType: 'application/javascript', body: '' })
      }
      if (url.origin !== origin) return route.abort()
      if (url.pathname.startsWith('/assets/') || url.pathname.endsWith('.jpg'))
        return route.fulfill({ path: 'dist' + decodeURIComponent(url.pathname) })
      return route.fulfill({ path: 'dist/index.html' })
    })
    await page.goto(origin + (mobile ? '/mobile' : '/') + campaign)
    await page.locator('h1').waitFor()
    await page.waitForFunction(() => window.oaiq?.q?.length === 2)
    await page.evaluate(() => document.fonts.ready)
    const actions = page.locator('.sign')
    assert.equal(await actions.count(), 4)
    const links = await actions.evaluateAll((els) => els.map((el) => el.href))
    assert.deepEqual([...new Set(links)], ['https://api.index12.com/auth/google'])
    assert.equal(await page.locator('a[href*="dev-login"]').count(), 0)
    for (const width of mobile
      ? [320, 360, 390, 430, 540, 768, 844]
      : [1440, 1280, 1024, 960, 901, 900, 741, 600, 541]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 844 })
      const dims = await page.evaluate((width) => {
        const style = document.documentElement.style
        const inset = width === 844 ? 38 : 0
        for (const side of ['right', 'left']) style.setProperty('--safe-area-' + side, inset + 'px')
        style.setProperty('--safe-area-top', width < 500 ? '34px' : '0px')
        style.setProperty('--safe-area-bottom', width < 500 ? '20px' : '0px')
        const rect = (sel) => document.querySelector(sel).getBoundingClientRect()
        const h = document.querySelector('h1')
        return {
          width,
          overflow: document.documentElement.scrollWidth - width,
          lines: Math.round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight)),
          ctaBottom: Math.round(rect('.pitch .sign').bottom),
          aligned: !rect('.more').width || Math.abs(rect('.more').top - rect('.pitch .sign').top) < 12,
          fits: [
            ...document.querySelectorAll('a,button,summary,.receipt p,.decision,.wallet-head'),
          ].every((el) => {
            const r = el.getBoundingClientRect()
            return (
              !r.width ||
              (r.left >= inset && r.right <= width - inset + 1 && el.scrollWidth <= el.clientWidth + 1)
            )
          }),
        }
      }, width)
      console.log(engine.name(), JSON.stringify(dims))
      assert.equal(dims.overflow, 0)
      assert.equal(dims.lines, 2)
      assert.ok(dims.aligned && dims.fits && dims.ctaBottom < 760)
    }
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 844 })
    const activate = (locator) => (mobile ? locator.tap() : locator.click())
    const amount = () =>
      page
        .locator('.result')
        .innerText()
        .then((t) => t.replace(/\s/g, ''))
    const wallets = page.locator('.wallet')
    assert.match(await amount(), /Нехватит180000/)
    await activate(wallets.nth(1))
    assert.match(await amount(), /Останется70000/)
    await activate(wallets.nth(2))
    assert.match(await amount(), /Нехватит340000/)
    await activate(wallets.first())
    const later = page.getByRole('button', { name: '19 мая', exact: true })
    await activate(later)
    assert.match(await amount(), /Останется570000/)
    const late = page.getByRole('switch')
    await activate(late)
    assert.match(await amount(), /Нехватит180000/)
    await activate(late)
    assert.match(await amount(), /Останется570000/)
    if (mobile) {
      assert.equal(
        await page.locator('.receipt').evaluate((el) => getComputedStyle(el).animationName),
        'none',
      )
    } else {
      await wallets.nth(1).focus()
      await page.keyboard.press('Space')
      assert.match(await amount(), /Останется70000/)
    }
    await activate(page.getByRole('button', { name: 'Разобрать чат' }))
    assert.match(await page.locator('.speech p').innerText(), /инженеру/)
    await activate(page.getByRole('button', { name: 'Проверить покупку' }))
    assert.match(await page.locator('.speech p').innerText(), /Kaspi/)
    await page.locator('.author img').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.author img').naturalWidth > 0)
    await activate(page.locator('summary').first())
    assert.ok(await page.locator('details p').first().isVisible())
    await page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()))
    await activate(actions.last())
    const events = await page.evaluate(() => window.oaiq.q.map((args) => Array.from(args)))
    assert.equal(events[0][1].pixelId, 'FbZi4WjMEaTLUNhuVDdMUJ')
    assert.equal(events[1][1], 'page_viewed')
    assert.equal(events[2][3].custom_event_name, 'google_login_click')
    assert.equal(pixels, 1)
    assert.deepEqual(errors, [])
    assert.deepEqual(api, ['/api/auth/me'])
    // On the next load a session exists. No advertising code should run inside the app.
    await page.addInitScript(() => localStorage.setItem('app_data_version', '1'))
    await page.route('**/api/**', (route) => {
      const path = new URL(route.request().url()).pathname
      const json = path.endsWith('/auth/me')
        ? { _id: 'owner', role: 'admin', workspaceRole: 'admin', createdAt: '2026-01-01' }
        : []
      return route.fulfill({
        json,
        headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' },
      })
    })
    await page.reload()
    await page.locator(mobile ? '.mobile-layout' : '.header-dashboard').waitFor()
    assert.equal(await page.locator('.landing').count(), 0)
    assert.equal(pixels, 1)
    assert.deepEqual(errors, [])
    await page.goto(origin + '/login-failed')
    await page.getByRole('alert').waitFor()
    assert.equal(await actions.first().getAttribute('href'), links[0])
    assert.equal(pixels, 1)
    await page.close()
  }
} finally {
  await browser.close()
}
