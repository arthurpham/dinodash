const key = 'dinoDash1'
// Preserve usable profiles when an old or incomplete save is encountered.
function fresh(i) {
  return {
    name: 'Player ' + (i + 1),
    math: MathQuest.fresh(),
    stars: 0,
    round: 1,
    coins: 0,
    skin: 0,
    world: 0,
    owned: [0],
    maps: [0],
  }
}
let storage = true
const whole = (x, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(x) && x >= 0 && x <= max
function validDeck(l, size) {
  const inRange = (x) => whole(x, size - 1)
  return (
    [l.deck, l.seen].every((a) => a == null || (Array.isArray(a) && a.every(inRange))) &&
    (l.parallel == null || (inRange(l.parallel.variant) && typeof l.parallel.id === 'string')) &&
    (l.evidence == null || (Array.isArray(l.evidence) && l.evidence.every((x) => x === -1 || inRange(x))))
  )
}
function validArithmetic(t) {
  return (
    whole(t?.turn) &&
    Array.isArray(t.tracks) &&
    t.tracks.length === 4 &&
    t.tracks.every(
      (l, i) => whole(l?.level, 7) && whole(l.total) && whole(l.right, l.total) && Array.isArray(l.recent),
    ) &&
    Array.isArray(t.bag) &&
    t.bag.every((i) => whole(i, 3))
  )
}
function validQuestion(q) {
  return (
    q &&
    typeof q.prompt === 'string' &&
    typeof q.hint === 'string' &&
    whole(q.turn) &&
    Array.isArray(q.choices) &&
    q.choices.length === 4 &&
    q.choices.includes(q.answer) &&
    q.choices.every((v) => typeof v === 'string' || Number.isFinite(v)) &&
    new Set(q.choices.map(String)).size === 4 &&
    [q.prompt, q.hint, q.example].every((v) => typeof v === 'string' && !v.includes('<')) &&
    [q.art, q.visual].every(
      (v) =>
        v === undefined ||
        (typeof v === 'string' &&
          !/<(?!\/?(?:svg|g|path|circle|rect|polygon|text)\b)|\bon\w+\s*=|href|url\s*\(/i.test(v)),
    ) &&
    typeof q.visual === 'string' &&
    typeof q.example === 'string' &&
    (q.misses == null || (Array.isArray(q.misses) && !q.misses.includes(q.answer))) &&
    ((whole(q.strand, 4) &&
      whole(q.grade, 5) &&
      typeof q.speech === 'string' &&
      typeof q.art === 'string' &&
      (q.variant === undefined || whole(q.variant, Trail.counts[q.strand][q.grade] - 1))) ||
      (q.strand === undefined &&
        whole(q.i, 3) &&
        Array.isArray(q.triple) &&
        q.triple.length === 3 &&
        q.triple.every((x) => whole(x))))
  )
}
function readLocal() {
  try {
    const raw = localStorage.getItem(key)
    const result = normalizeSave(raw)
    storage = true
    if (result.repaired) {
      try {
        localStorage.setItem(key + '.recovery', raw)
      } catch {
        storage = false
      }
    }
    return result.data
  } catch {
    storage = false
    return null
  }
}
function normalizeSave(raw) {
  if (!raw) return { data: null, repaired: false }
  let repaired = false
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    return { data: null, repaired: true }
  }
  if (!Array.isArray(saved?.kids) || !saved.kids.length) {
    return { data: null, repaired: true }
  }
  if (!whole(saved.current, saved.kids.length - 1)) {
    saved.current = 0
    repaired = true
  }
  saved.kids = saved.kids.map((k, i) => {
    const blank = fresh(i)
    if (!k || typeof k !== 'object' || Array.isArray(k)) {
      repaired = true
      return blank
    }
    if (repairArithmetic(k, blank)) repaired = true
    if (repairTrail(k)) repaired = true
    if (k.q && (!validQuestion(k.q) || (k.q.strand !== undefined && !k.trail))) {
      delete k.q
      repaired = true
    }
    for (const field of ['stars', 'coins', 'round']) {
      if (!whole(k[field]) || (field === 'round' && !k.round)) {
        k[field] = blank[field]
        repaired = true
      }
    }
    if (k.stars > 5) {
      k.stars = 5
      repaired = true
    }
    if (typeof k.name !== 'string' || !k.name.trim()) {
      k.name = blank.name
      repaired = true
    }
    if (repairCollections(k)) repaired = true
    return k
  })

  migrateAges(saved)
  return { data: { kids: saved.kids, current: saved.current, sound: saved.sound !== false }, repaired }
}

function repairArithmetic(k, blank) {
  let repaired = false
  if (
    !validArithmetic(k.math) ||
    !Array.isArray(k.math.history) ||
    !Array.isArray(k.math.reviews) ||
    !k.math.reviews.every(
      (r) =>
        whole(r?.i, 3) && Array.isArray(r.triple) && r.triple.length === 3 && r.triple.every((x) => whole(x)),
    ) ||
    ![2, 3, 4].includes(k.math.unlocked)
  ) {
    k.math = blank.math
    delete k.q
    repaired = true
  }
  return repaired
}
function repairTrail(k) {
  let repaired = false
  if (k.trail !== undefined) {
    const t = k.trail
    if (!t || typeof t !== 'object' || Array.isArray(t)) {
      delete k.trail
      delete k.q
      repaired = true
    } else {
      if (!whole(t.turn)) {
        t.turn = 0
        delete k.q
        repaired = true
      }
      if (!Number.isInteger(t.focus) || t.focus < -2 || t.focus > 4) {
        t.focus = -1
        repaired = true
      }
      if (!Array.isArray(t.bag) || !t.bag.every((i) => whole(i, 4))) {
        t.bag = []
        repaired = true
      }
      const reviews = Array.isArray(t.review)
        ? t.review.filter((r) => whole(r?.due) && validQuestion(r.q) && whole(r.q.strand, 4))
        : []
      if (reviews.length !== t.review?.length) repaired = true
      t.review = reviews
      t.tracks = Trail.counts.map((sizes, i) => {
        const l = t.tracks?.[i]
        if (!whole(l?.level, 5) || !whole(l.total) || !whole(l.right, l.total)) {
          repaired = true
          if (k.q?.strand === i) delete k.q
          return { level: 0, total: 0, right: 0, recent: [] }
        }
        if (!Array.isArray(l.recent) || !l.recent.every((x) => typeof x === 'boolean')) {
          l.recent = []
          repaired = true
        }
        for (const field of ['deck', 'seen', 'parallel', 'evidence']) {
          if (!validDeck({ [field]: l[field] }, sizes[l.level])) {
            delete l[field]
            repaired = true
          }
        }
        return l
      })
    }
  }
  return repaired
}
function repairCollections(k) {
  let repaired = false
  for (const [field, list, end] of [
    ['skin', 'owned', 11],
    ['world', 'maps', 2],
    ['gear', 'closet', 18],
  ]) {
    if (field === 'gear' && k.gear === undefined && !k.closet) continue
    if (!Array.isArray(k[list]) || !k[list].includes(0) || !k[list].every((x) => whole(x, end))) {
      k[list] = [0]
      repaired = true
    }
    if (!k[list].includes(k[field])) {
      k[field] = 0
      repaired = true
    }
  }
  return repaired
}
function migrateAges(saved) {
  if (saved.kids.some((k) => 'age' in k)) {
    const active = saved.kids[saved.current]
    saved.kids = saved.kids.filter(
      (k, i) => k.math.turn || k.trail?.turn || k.q?.helped || k.name !== 'Player ' + (i + 1),
    )
    if (!saved.kids.length) saved.kids.push(fresh(0))
    saved.current = Math.max(0, saved.kids.indexOf(active))
    if (saved.kids.length === 1 && saved.kids[0].name === 'Player 2') saved.kids[0].name = 'Player 1'
    for (const k of saved.kids) {
      delete k.age
      if (!k.math.turn && !k.trail?.turn && !k.q?.helped) {
        k.math = MathQuest.fresh()
        delete k.q
      }
    }
  }
}
