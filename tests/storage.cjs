const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const context = vm.createContext({})
context.window = context
for (const name of ['math', 'trail', 'storage']) {
  vm.runInContext(fs.readFileSync(name + '.js', 'utf8'), context)
}
const { fresh, normalizeSave, Trail, MathQuest } = context
const player = fresh(0)
const t = Trail.setup(player)
function check() {
  const raw = JSON.stringify({ kids: [player], sound: true, current: 0 })
  const result = normalizeSave(raw)
  assert.equal(result.repaired, false, player.q?.prompt)
  assert.deepEqual(JSON.parse(JSON.stringify(result.data)), JSON.parse(raw))
}
for (let i = 0; i < 5; i++) {
  for (let grade = 0; grade <= 5; grade++) {
    Trail.reset(t.tracks[i], grade)
    for (let variant = 0; variant < Trail.counts[i][grade]; variant++) {
      player.q = { ...Trail.puzzle(i, grade, variant), turn: t.turn }
      check()
    }
  }
}
for (let i = 0; i < 100; i++) {
  player.q = Trail.next(player)
  check()
  Trail.answer(player, player.q, i % 4 ? player.q.answer : 'miss')
}
t.focus = -2
for (let i = 0; i < 60; i++) {
  player.q = MathQuest.question(player.math)
  check()
  MathQuest.answer(player.math, player.q, player.q.answer)
}
const raw = JSON.stringify({ kids: [player], sound: true, current: 0 })
t.tracks[0].deck = [99]
t.tracks[1].evidence = 'bad'
t.tracks[3].parallel = { variant: 99 }
t.review.push(null)
const repaired = normalizeSave(JSON.stringify({ kids: [player], sound: true, current: 0 }))
assert(repaired.repaired)
const recovered = repaired.data.kids[0].trail
assert.equal(recovered.review.length, JSON.parse(raw).kids[0].trail.review.length)
for (let i = 0; i < 5; i++) {
  assert.equal(recovered.tracks[i].level, t.tracks[i].level)
  assert.equal(recovered.tracks[i].total, t.tracks[i].total)
}
assert.equal(normalizeSave(JSON.stringify(repaired.data)).repaired, false)
console.log('Passed save round trips across all variants, reviews, drills and partial repairs.')
