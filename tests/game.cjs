const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 } })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto(pathToFileURL('Dino Dash.html').href)
    const click = (s) => page.locator(s).click({ timeout: 2500 })
    const state = () => page.evaluate(() => JSON.parse(localStorage.dinoDash1))
    const solve = async () => {
      const data = await state(),
        q = data.kids[data.current].q
      await click('#answers button:nth-child(' + (1 + q.choices.indexOf(q.answer)) + ')')
      await page.waitForFunction(() => !busy)
    }
    await page.waitForFunction(() => document.querySelector('#hero img').naturalWidth > 0)
    await click('#settings')
    await page.fill('input', 'WWWWWWWWWW')
    await click('form button')
    await click('#profile')
    await click('#addPlayer')
    await click('form button')
    assert.equal((await state()).current, 1)
    await click('#hint')
    await click('#back')
    await solve()
    await page.reload()
    await click('#profile')
    await click('#kid0')
    assert.equal((await state()).kids[0].stars, 0)
    for (let i = 0; i < 2; i++) {
      const q = (await state()).kids[0].q
      await click(
        '#answers button:nth-child(' +
          (1 + q.choices.findIndex((n) => n !== q.answer && !q.misses?.includes(n))) +
          ')',
      )
      if (i) {
        assert.ok((await page.innerText('#content')).includes(q.example))
        await click('#back')
      } else assert.equal(await page.innerText('#nudge'), q.hint)
    }
    for (let i = 0; i < 5; i++) await solve()
    await page.reload()
    await click('#go')
    await page.waitForTimeout(2200)
    await page.keyboard.press('Space')
    await click('#skip')
    await click('#equip')
    assert.equal((await state()).kids[0].skin, 1)
    await page.setViewportSize({ width: 1280, height: 800 })
    for (let i = 0; i < 5; i++) await solve()
    await click('#pop')
    await page.waitForSelector('.bubble')
    await page.locator('.bubble').first().dispatchEvent('click')
    await click('#skip')
    await click('#same')
    assert.equal((await state()).kids[0].Pop, 1)
    await click('#map')
    await click('.grid button:nth-child(2)')
    await page.reload()
    assert.equal((await state()).kids[0].world, 1)
    assert.equal((await state()).kids[1].stars, 1)
    assert.deepEqual(errors, [])
    console.log('Passed offline game flow, both bonus games, profiles, hints, hatching, map and reload.')
  } finally {
    await browser.close()
  }
})()
