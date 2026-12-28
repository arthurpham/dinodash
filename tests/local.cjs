const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const context = await browser.newContext()
    const url = process.env.GAME_URL || 'https://game.test/'
    if (!process.env.GAME_URL)
      await context.route(url, (r) => r.fulfill({ path: 'Dino Dash.html', contentType: 'text/html' }))
    const requests = [],
      errors = []
    context.on('request', (r) => {
      if (r.url().includes('/api/')) requests.push(r.url())
    })
    context.on('page', (page) => page.on('pageerror', (e) => errors.push(e.message)))
    const a = await context.newPage()
    await a.goto(url)
    const read = (page) => page.evaluate(() => JSON.parse(localStorage.dinoDash1))
    assert.equal((await read(a)).kids.length, 1)
    await a.evaluate(() => {
      const old = JSON.parse(localStorage.dinoDash1)
      old.kids[0].age = 6
      const second = structuredClone(old.kids[0])
      Object.assign(second, { age: 8, name: 'Runner', coins: 9, stars: 2 })
      second.math.turn = 7
      old.kids.push(second)
      old.current = 1
      old.family = { code: 'legacy' }
      localStorage.dinoDash1 = JSON.stringify(old)
    })
    await a.reload()
    const migrated = await read(a)
    assert.equal(migrated.kids.length, 1)
    assert(!('family' in migrated) && !('age' in migrated.kids[0]))
    assert.equal(migrated.kids[0].math.turn, 7)
    assert.equal(await a.innerText('#player'), 'Runner')
    const b = await context.newPage()
    await b.goto(url)
    await a.evaluate(() =>
      document.querySelectorAll('#answers button')[p.q.choices.indexOf(p.q.answer)].click(),
    )
    await b.waitForFunction(() => p.stars === 3 && p.coins === 10)
    await b.click('#profile')
    await b.click('#addPlayer')
    await b.fill('input', 'Extra')
    await b.click('form button')
    await a.waitForFunction(() => data.kids.length === 2 && !busy)
    assert.equal(await a.innerText('#player'), 'Runner')
    assert.equal(await b.innerText('#player'), 'Extra')
    await b.reload()
    assert.equal((await read(b)).kids[0].stars, 3)
    assert.deepEqual(requests, [])
    assert.deepEqual(errors, [])
    console.log('Passed local migration, tab updates, separate players, persistence and no sync requests.')
  } finally {
    await browser.close()
  }
})()
