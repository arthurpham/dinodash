const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 } })
    const errors = []
    page.setDefaultTimeout(6000)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(process.env.GAME_URL || pathToFileURL('Dino Dash.html').href)
    await page.click('#practice')
    await page.click('#levels button:last-child')
    await page.click('#topics button:nth-child(4)')
    await page.click('#apply')
    await page.reload()
    assert.deepEqual(await page.evaluate(() => [p.q.grade, p.q.strand]), [5, 2])
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [1024, 768],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height })
      const overflow = await page.evaluate(() => {
        const errors = []
        for (let g = 0; g <= 5; g++)
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < Trail.counts[i][g]; j++) {
              p.q = Trail.puzzle(i, g, j)
              draw(false)
              const card = $('#card').getBoundingClientRect()
              if (
                card.left < 0 ||
                card.right > innerWidth ||
                card.bottom > $('footer').getBoundingClientRect().top
              )
                errors.push([i, g, 'card'])
              for (const el of document.querySelectorAll('#answers button,#problem')) {
                if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)
                  errors.push([i, g, el.textContent])
              }
            }
        const stars = p.stars
        p.stars = 5
        playPuzzle('Pairs')
        const tile = $('.fossils button')
        for (const label of ['70/100', '100/100', '162 ÷ 2']) {
          revealFossil(tile, label)
          if (tile.scrollWidth > tile.clientWidth || tile.scrollHeight > tile.clientHeight)
            errors.push(['tile', label])
        }
        p.stars = stars
        closePanel()
        return errors
      })
      assert.deepEqual(overflow, [], width + ' ' + JSON.stringify(overflow))
    }
    await page.setViewportSize({ width: 390, height: 844 })
    const select = async (id) => {
      await page.evaluate(() => {
        p.stars = 5
        p.q = Trail.next(p)
        draw()
      })
      await page.click('#' + id)
    }
    const result = async (mode) => {
      await page.waitForSelector('#same')
      assert.equal(await page.evaluate((m) => p[m], mode), 10)
      await page.click('#same')
    }
    await select('order')
    for (let row = 0; row < 2; row++) {
      await page.waitForSelector('.eggLine button:enabled')
      const indices = await page.evaluate(() =>
        [...document.querySelectorAll('.eggLine button')]
          .map((b, i) => [Number(b.textContent), i])
          .sort(([x], [y]) => x - y)
          .map((pair) => pair[1]),
      )
      for (const index of indices) await page.locator('.eggLine button').nth(index).click()
    }
    await result('Trail')
    await select('pattern')
    for (let i = 0; i < 5; i++) {
      await page.waitForFunction(() => document.querySelector('.train b')?.textContent === '?')
      const answer = await page.evaluate(() => {
        const chars = [...document.querySelectorAll('.train>span')].map((el) => el.textContent)
        const period = [2, 3, 4].find((n) => chars.every((v, i) => i < n || chars[i - n] === v))
        return chars[chars.length - period]
      })
      await page.locator('.spikes button').filter({ hasText: answer }).click()
    }
    await result('Spikes')
    await select('dig')
    // Play from revealed faces, remembering mismatches.
    const known = {}
    for (let turn = 0; turn < 12; turn++) {
      const cards = await page.evaluate(() =>
        [...document.querySelectorAll('.fossils button')].flatMap((b, i) => (b.disabled ? [] : [i])),
      )
      if (!cards.length) break
      const reveal = async (idx) => {
        const c = page.locator('.fossils button').nth(idx)
        await c.click()
        const dots = await c.locator('circle').count()
        if (dots) {
          known[idx] = dots
          return
        }
        const [a, op, b] = (await c.evaluate((el) => el.ariaLabel)).split(' ')
        const [num, den = 1] = a.split('/').map(Number)
        known[idx] =
          op === '×'
            ? num * Number(b)
            : op === '÷'
              ? num / Number(b)
              : num / den + (op === '−' ? -1 : 1) * Number(b || 0)
      }
      const first =
        cards.find((i) => cards.some((j) => i !== j && known[i] !== undefined && known[i] === known[j])) ??
        cards.find((i) => known[i] === undefined)
      await reveal(first)
      await reveal(
        cards.find((i) => i !== first && known[i] === known[first]) ??
          cards.find((i) => known[i] === undefined),
      )
      await page.waitForFunction(() => !document.querySelector('.fossils .up:enabled'))
    }
    await result('Pairs')
    assert.deepEqual(errors, [])
    console.log(
      'Practice selection, all variant layout checks and perfect rounds in all three new bonus games passed.',
    )
  } finally {
    await browser.close()
  }
})()
