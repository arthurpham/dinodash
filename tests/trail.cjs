const assert = require('node:assert/strict')
global.window = {}
require('../math.js')
global.MathQuest = window.MathQuest
require('../trail.js')
const { puzzle, next, answer, setup } = window.Trail
for (let i = 0; i < 5; i++)
  for (let g = 0; g <= 5; g++)
    for (let j = 0; j < 400; j++) {
      const variant = j % window.Trail.counts[i][g],
        q = puzzle(i, g, variant)
      assert.equal(q.choices.length, 4)
      assert.equal(new Set(q.choices).size, 4)
      assert(q.choices.includes(q.answer), JSON.stringify(q))
      assert(q.example.toLowerCase().includes(q.answer.toLowerCase()), q.example + ' vs ' + q.answer)
      assert(!/undefined|NaN|Infinity/.test(JSON.stringify(q)))
      const n = Number(q.answer),
        nums = q.prompt.match(/\d+(?:\.\d+)?/g)?.map(Number) || []
      const [x, y, z, w] = nums
      const circles = q.art.match(/<circle /g)?.length || 0
      if (i === 0 && g === 0) assert.equal(n, circles)
      if (q.prompt.includes('greatest number')) {
        assert.equal(n, Math.max(...q.choices.map(Number)))
        continue
      }
      if (i === 0 && g === 3) assert.equal(n, 10 * Math.round(x / 10))
      if (i === 0 && g === 4 && variant === 3) {
        assert.equal(n, x / 100)
        continue
      }
      if (i === 0 && [1, 2, 4, 5].includes(g)) {
        const places = [
          'ones',
          'tens',
          'hundreds',
          'thousands',
          'ten-thousands',
          'tenths',
          'hundredths',
          'thousandths',
        ]
        const pos = places.findIndex((p) => q.prompt.includes(' ' + p + ' place'))
        assert.equal(
          n,
          Number(
            q.prompt
              .split('\n')[1]
              .split('.')
              [pos > 4 ? 1 : 0].at(pos > 4 ? pos - 5 : -1 - pos),
          ),
        )
      }
      if (i === 1) {
        if (q.prompt.includes('more arrive')) {
          assert.equal(n, x + y)
          continue
        }
        if (q.prompt.includes('hatch') || q.prompt.includes('more red')) {
          assert.equal(n, x - y)
          continue
        }
        if (q.prompt.includes('shared equally')) {
          assert.equal(n, x / y)
          continue
        }
        if (q.prompt.includes('nests')) {
          assert.equal(n, x * y)
          continue
        }
        if (q.prompt.includes('factor')) {
          assert.equal(x % n, 0)
          assert.equal(q.choices.filter((a) => x % a === 0).length, 1)
          continue
        }
        if (q.prompt.includes('packs')) {
          assert.equal(n, x * y - z)
          continue
        }
        const op = q.prompt.split(' ')[1]
        assert(Math.abs(n - { '+': x + y, '−': x - y, '×': x * y, '÷': x / y }[op]) < 1e-7, q.prompt)
      }
      if (i === 2 && g <= 2) assert.equal(n, 2 * y - x)
      if (q.answer.includes('/')) {
        const vals = q.choices.map((f) => {
          const [a, b] = f.split('/')
          return Number(a) / Number(b)
        })
        assert.equal(new Set(vals).size, 4)
      }
      if (i === 2 && g === 3 && variant === 2)
        assert.equal(
          Number(q.answer.split('/')[0]),
          Math.max(...q.choices.map((f) => Number(f.split('/')[0]))),
        )
      if (i === 2 && g === 3 && variant === 1) {
        const [a, b] = q.answer.split('/').map(Number)
        assert.equal(b, q.art.match(/<path/g).length - 2)
        assert.equal(+q.art.match(/cx="([^"]+)/)[1], 10 + (160 * a) / b)
      }
      if (i === 2 && g === 3 && !variant)
        assert.equal(q.answer, (q.art.match(/#10bda6/g) || []).length + '/' + q.art.match(/<rect/g).length)
      if (i === 2 && g === 4)
        assert.equal(variant ? q.answer : n * y, variant ? (variant === 1 ? x + z : x - z) + '/' + y : x * z)
      if (i === 2 && g === 5) {
        const [a, b] = q.answer.split('/').map(Number)
        assert.equal(
          a * y * w,
          b * (variant === 1 || variant === 3 ? x * w + y * z : variant === 2 ? x * w - y * z : x * z),
        )
      }
      if (i === 3 && g === 2) assert.equal(n, q.art.match(/<rect/g).length)
      if (i === 3 && g === 3) assert.equal(n, variant ? 2 * (x + y) : x * y)
      if (i === 3 && g === 5 && variant === 0) assert.equal(n, x * y * z)
      if (i === 4 && g === 0)
        assert.equal(n, Math.max(q.art.match(/#0ca88c/g).length, q.art.match(/#ffac31/g).length))
      if (i === 4 && q.prompt === 'What time is it?') {
        const hands = q.speech.match(/\d+/g).map(Number)
        assert.equal(q.answer, hands[0] + ':' + String((hands[1] * 5) % 60).padStart(2, '0'))
      }
      if (i === 4 && q.art.includes('<rect')) {
        const [a, b] = q.speech.match(/\d+/g).map(Number)
        assert.equal(n, g === 2 ? a + b : a - b)
      }
      if (i === 4 && g === 2 && variant < 2) assert.equal(n, x * (q.prompt.includes('nickels') ? 5 : 10) + 1)
      if (i === 4 && g === 3 && !variant) assert.equal(n, (z - x) * 60 + w - y)
      if (i === 4 && g === 4)
        assert.equal(n, x * (q.prompt.includes('feet') ? 12 : q.prompt.includes('meters') ? 100 : 60))
      if (i === 4 && g === 5)
        assert.equal(n, variant === 2 ? x * (y - z) : variant ? (x + y) * z : x * (y + z))
    }
for (const [i, grades] of window.Trail.counts.entries())
  for (const [g, count] of grades.entries())
    for (let v = 0; v < count; v++) {
      const ranks = [0, 0, 0, 0]
      for (let j = 0; j < 400; j++) {
        const q = puzzle(i, g, v)
        if (q.answer.includes(':') || q.answer.startsWith('(')) {
          const values = q.choices.map((c) => c.match(/\d+/g))
          for (const axis of [0, 1]) {
            const entries = values.map((v) => v[axis])
            assert.equal(new Set(entries).size, 2)
            assert.equal(entries.filter((v) => v === entries[0]).length, 2)
          }
          if (q.answer.includes(':')) continue // Whole and half hours have fixed minutes per variant.
          const [x, y] = q.answer.match(/\d+/g)
          ranks[
            Number(x === String(Math.max(...values.map((v) => v[0])))) * 2 +
              Number(y === String(Math.max(...values.map((v) => v[1]))))
          ]++
          continue
        }
        const value = (x) => {
          const [a, b = 1] = x.split('/').map(Number)
          return a / b
        }
        if (!q.choices.every((x) => Number.isFinite(value(x)))) break
        assert(q.choices.every((x) => value(x) >= 0))
        if (q.prompt.includes('greatest')) break
        ranks[q.choices.filter((x) => value(x) < value(q.answer)).length]++
      }
      assert(Math.max(...ranks) < 200, JSON.stringify({ i, g, v, ranks }))
    }
const kid = { math: MathQuest.fresh() },
  t = setup(kid)
for (let j = 0; j < 250; j++) {
  const q = next(kid)
  answer(kid, q, q.answer)
  answer(kid, q, q.answer)
}
assert(t.tracks.every((l) => l.level === 5 && l.total + l.reviews === 50))
t.focus = 1
const a = next(kid)
answer(kid, a, 'wrong')
const b = next(kid)
b.helped = true
answer(kid, b, b.answer)
assert.equal(t.tracks[1].level, 4)
assert.equal(t.tracks[2].level, 5)
const other = { math: MathQuest.fresh() }
const missed = next(other)
answer(other, missed, 'no')
for (let i = 0; i < 2; i++) {
  const q = next(other)
  answer(other, q, q.answer)
}
const replay = next(other)
assert.equal(replay.prompt, missed.prompt)
assert.equal(replay.replay, true)
const track = other.trail.tracks[replay.strand]
const before = JSON.stringify(track.recent)
assert.equal(next(other).reviewId, replay.reviewId)
answer(other, replay, replay.answer)
assert.equal(JSON.stringify(track.recent), before)
assert(other.trail.review.some((r) => r.due === other.trail.turn + 10))
// A retry must not replace new practice, and the next-day check must respect the clock.
for (let i = 0; i < 10; i++) {
  const item = next(other)
  assert(!item.replay)
  answer(other, item, item.answer)
}
const later = next(other)
assert.equal(later.prompt, missed.prompt)
assert(later.replay && later.later)
answer(other, later, later.answer)
const tomorrow = other.trail.review[0].after
assert(tomorrow > Date.now())
const now = Date.now
try {
  Date.now = () => tomorrow - 1
  for (let i = 0; i < 2; i++) {
    const item = next(other)
    assert(!item.replay)
    answer(other, item, item.answer)
  }
  Date.now = () => tomorrow
  const retained = next(other)
  assert(retained.retention && retained.replay)
  answer(other, retained, 'wrong')
  for (let i = 0; i < 15; i++) {
    const item = next(other)
    answer(other, item, item.answer)
  }
  assert(other.trail.review.some((r) => r.after === tomorrow + 86400000))
  Date.now = () => tomorrow + 86400000
  const retry = next(other)
  assert(retry.retention)
  answer(other, retry, retry.answer)
  assert.equal(other.trail.review.length, 0)
} finally {
  Date.now = now
}
const struggling = { math: MathQuest.fresh() }
let lastWasReview = false
for (let i = 0; i < 50; i++) {
  const item = next(struggling)
  assert(!(item.replay && lastWasReview))
  lastWasReview = item.replay
  const skill = (r) => [r.q.strand, r.q.grade, r.q.variant].join('/')
  const previous = new Set(struggling.trail.review.map(skill))
  answer(struggling, item, 'wrong')
  for (const r of struggling.trail.review) previous.delete(skill(r))
  assert.equal(previous.size, 0)
}
for (let grade = 0; grade < 5; grade++)
  for (let strand = 0; strand < 5; strand++) {
    const k = { math: MathQuest.fresh() },
      s = setup(k)
    s.focus = strand
    const l = s.tracks[strand]
    l.level = grade
    const seen = new Set()
    for (let turn = 0; turn < Math.max(6, window.Trail.counts[strand][grade] * 2); turn++) {
      const q = next(k)
      assert.equal(q.grade, grade)
      seen.add(q.variant)
      answer(k, q, q.answer)
    }
    assert.equal(l.level, grade + 1)
    assert.equal(seen.size, window.Trail.counts[strand][grade])
    answer(k, next(k), 'wrong')
    assert.equal(l.level, grade + 1)
    answer(k, next(k), 'wrong')
    assert.equal(l.level, grade)
  }
for (let g = 2; g <= 4; g++)
  for (let j = 0; j < 2; j++) {
    const item = puzzle(1, g, j)
    assert(item.example.split('=').length >= 3)
  }
console.log(
  'Passed 12,000 mixed trail cases, grade transitions, hints, reviews and independent skill levels.',
)
