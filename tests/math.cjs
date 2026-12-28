const assert = require('node:assert/strict')
global.window = {}
require('../math.js')
const { fresh, question, answer, summary } = window.MathQuest
{
  const s = fresh()
  assert.equal(s.unlocked, 2)
  for (let t = 0; t < 140; t++) {
    const q = question(s)
    answer(s, q, q.answer)
    assert.equal(s.turn, t + 1)
    answer(s, q, q.answer)
    assert.equal(s.turn, t + 1)
  }
  assert.equal(s.unlocked, 4)
  assert(s.tracks.every((x) => x.level === 7))
  assert(summary(s).every((x) => x.total === x.right))
  for (let t = 0; t < 200; t++) {
    const q = question(s)
    q.helped = t % 2 === 0
    answer(s, q, q.helped ? q.answer : -1)
  }
  assert(s.tracks.every((x) => x.level === 0))
  assert.equal(
    summary(s).reduce((sum, x) => sum + x.right, 0),
    140,
  )
}
const s = fresh()
const first = question(s)
answer(s, first, -1)
for (let t = 0; t < 2; t++) {
  const q = question(s)
  assert.notEqual(first.prompt, q.prompt)
  answer(s, q, q.answer)
}
assert.equal(question(s).prompt, first.prompt)
for (let i = 0; i < 4; i++)
  for (let level = 0; level < 8; level++) {
    const s = fresh()
    s.unlocked = 4
    s.tracks[i].level = level
    for (let t = 0; t < 500; t++) {
      s.bag = [i]
      const q = question(s)
      const [a, b, n] = q.triple
      assert.equal(n, [a + b, a - b, a * b, a / b][i])
      assert(q.prompt.length <= 10)
      assert.equal(q.choices.length, 4)
      assert.equal(new Set(q.choices).size, 4)
      assert(q.choices.includes(n))
      assert(q.choices.every((x) => Number.isInteger(x) && x >= 0 && x <= 999))
      assert(q.hint && !q.hint.includes('undefined'))
      assert(q.example && q.example.includes(String(n)) && !q.example.includes('undefined'))
      if (q.visual) assert.equal(q.visual.match(/<circle/g).length, i % 2 === 0 ? n : a)
    }
  }
// Every wrong first attempt has just one effect. A new challenge is provisional.
{
  const s = fresh()
  const step = (success) => {
    s.bag = [0]
    const q = question(s)
    answer(s, q, success ? q.answer : -1)
    return s.tracks[0].level
  }
  assert.deepEqual([step(true), step(true)], [1, 2])
  assert.equal(step(false), 1)
  for (let i = 0; i < 4; i++) assert.equal(step(true), 1)
  assert.equal(step(true), 2)
  assert.equal(step(true), 2)
  assert.equal(step(false), 2)
  assert.equal(step(false), 1)
}
console.log(
  'Passed 16,000 math cases, adaptive progression, worked examples, hints, retries, and review checks.',
)
