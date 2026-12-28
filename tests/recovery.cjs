const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 } })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(5000)
    await page.goto(process.env.GAME_URL || pathToFileURL('Dino Dash.html').href)
    await page.evaluate(() => (localStorage.dinoDash1 = 'broken'))
    await page.reload()
    assert.equal(await page.evaluate(() => localStorage['dinoDash1.recovery']), 'broken')
    await page.evaluate(() => {
      const old = JSON.parse(localStorage.dinoDash1)
      old.current = 9
      old.kids[0].stars = 7
      old.kids[0].coins = 11
      old.kids[0].q = {}
      localStorage.dinoDash1 = JSON.stringify(old)
    })
    await page.reload()
    for (let i = 0; i < 5; i++) await page.keyboard.press('Escape')
    await page.waitForSelector('#hatch')
    await page.evaluate(() => {
      modal.close()
      $('#answers button').click()
    })
    await page.waitForSelector('#hatch')
    assert.deepEqual(await page.evaluate(() => [p.stars, p.coins, data.current]), [5, 11, 0])
    await page.click('#hatch')
    await page.click('#buyGear')
    await page.click('.shop button:nth-child(2)')
    await page.reload()
    assert.deepEqual(await page.evaluate(() => [p.gear, p.coins, p.round, p.stars]), [1, 6, 2, 0])
    assert(await page.isVisible('#jumper .gear'))
    await page.evaluate(() => {
      p.q = { ...Trail.puzzle(4, 1, 1), turn: p.trail.turn }
      draw()
    })
    assert.match(await page.getAttribute('#problem', 'aria-label'), /long hand/)
    await page.evaluate(() => {
      window.spoken = []
      window.speechSynthesis.speak = (msg) => window.spoken.push(msg.text)
    })
    await page.click('#settings')
    await page.click('#autoRead')
    await page.click('#close')
    await page.waitForFunction(() =>
      spoken.some((text) => text.includes('long hand') && text.includes('Bottom right')),
    )
    await page.evaluate(() => {
      spoken.length = 0
    })
    await page.click('#profile')
    await page.click('#kid0')
    await page.waitForFunction(() => !closingPanel && spoken.length > 0)
    assert.equal(await page.evaluate(() => spoken.length), 1)
    // A late close event must not silence a newly opened egg menu.
    await page.click('#profile')
    await page.evaluate(() => {
      speechSynthesis.cancel = () => spoken.push('cancel')
      p.stars = 5
    })
    await page.click('#kid0')
    await page.waitForFunction(() => !closingPanel && modal.open)
    assert.match(await page.evaluate(() => spoken.at(-1)), /You earned an egg/)
    await page.evaluate(() => {
      p.stars = 0
      closePanel()
      draw()
    })
    await page.waitForFunction(() => !closingPanel)
    await page.click('#settings')
    await page.click('#autoRead')
    await page.click('#close')
    await page.keyboard.press('Tab')
    await page.evaluate(() =>
      document.querySelectorAll('#answers button')[p.q.choices.indexOf(p.q.answer)].focus(),
    )
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => !busy)
    assert(await page.evaluate(() => document.activeElement.matches('#answers button')))
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.dinoDash1)
      const k = raw.kids[0]
      k.trail.focus = 3
      k.trail.tracks[3].deck = [99]
      Object.assign(k.trail.tracks[3], { level: 4, total: 40, right: 32 })
      k.trail.review.push({ q: null })
      delete k.q
      localStorage.dinoDash1 = JSON.stringify(raw)
    })
    await page.reload()
    assert.equal(await page.locator('#answers button').count(), 4)
    assert.equal(await page.evaluate(() => p.coins), 7)
    await page.evaluate(() => {
      p.stars = 5
      draw()
    })
    assert.deepEqual(await page.evaluate(() => [p.trail.tracks[3].level, p.trail.tracks[3].total]), [4, 40])
    await page.addInitScript(() => {
      const get = Storage.prototype.getItem
      Storage.prototype.getItem = function (key) {
        if (key === 'dinoDash1') {
          Storage.prototype.getItem = get
          throw Error('transient read failure')
        }
        return get.call(this, key)
      }
    })
    await page.reload()
    assert.equal(await page.evaluate(() => p.coins), 7)
    await page.click('#order')
    await page.evaluate(() =>
      [...document.querySelectorAll('.eggLine button')]
        .sort((a, b) => Number(a.textContent) - Number(b.textContent))[0]
        .focus(),
    )
    await page.keyboard.press('Enter')
    assert(await page.evaluate(() => document.activeElement.matches('.eggLine button:enabled')))
    const second = await page.context().newPage()
    await second.goto(page.url())
    await second.waitForSelector('#hatch')
    // The perfect-round delay must not let this tab hatch an egg twice.
    await page.evaluate(() => {
      const real = window.setTimeout
      window.setTimeout = (fn, ms, ...args) =>
        ms === 650 ? (window.pendingReward = fn) : real(fn, ms, ...args)
    })
    for (let i = 0; i < 2; i++) {
      await page.waitForSelector('.eggLine button:enabled')
      await page.evaluate(() =>
        [...document.querySelectorAll('.eggLine button')]
          .sort((a, b) => Number(a.textContent) - Number(b.textContent))
          .forEach((b) => b.click()),
      )
    }
    await second.click('#hatch')
    await page.waitForFunction(() => p.round === 3)
    await page.evaluate(() => window.pendingReward())
    assert.equal(await page.evaluate(() => p.round), 3)
    await second.click('#same')
    await second.waitForFunction(() => document.activeElement.matches('#answers button'))
    for (let i = 0; i < 2; i++)
      await second.evaluate(() =>
        [...document.querySelectorAll('#answers button:enabled')]
          .find((b) => b.textContent !== String(p.q.answer))
          .click(),
      )
    await second.click('#back')
    await second.waitForFunction(() => document.activeElement.matches('#answers button'))
    await page.click('#profile')
    await page.click('#close')
    await second.click('#profile')
    await second.click('#addPlayer')
    await second.click('form button')
    await page.waitForFunction(() => data.kids.length === 2)
    assert.equal(await page.evaluate(() => modal.open), false)
    await second.close()
    assert.deepEqual(errors, [])
    console.log('Passed recovery, egg lock, gear ownership, diagram speech and keyboard focus.')
  } finally {
    await browser.close()
  }
})()
