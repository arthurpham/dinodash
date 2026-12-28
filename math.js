// One serializable learner model per child. Only first attempts count as evidence.
;(() => {
  const names = ['Addition', 'Subtraction', 'Multiplication', 'Division']
  const ranges = [
    'Within 5',
    'Within 10',
    'Within 20',
    'Crossing 10',
    'Within 50',
    'Within 100',
    'Within 200',
    'Within 1,000',
  ]
  const tables = [
    'Pairs',
    '2s, 5s and 10s',
    '3s and 4s',
    'Through 5s',
    '6s to 9s',
    'Through 10s',
    'Through 12s',
    'Two-digit factors',
  ]
  const random = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
  const pick = (xs) => xs[random(0, xs.length - 1)]
  function shuffle(xs) {
    for (let i = xs.length - 1; i > 0; i--) {
      const j = random(0, i)
      ;[xs[i], xs[j]] = [xs[j], xs[i]]
    }
    return xs
  }
  function fresh() {
    return {
      tracks: [1, 1, 0, 0].map((level) => ({ level, right: 0, total: 0, recent: [] })),
      turn: 0,
      bag: [],
      reviews: [],
      history: [],
      unlocked: 2,
    }
  }
  function summary(s) {
    return s.tracks.map(({ level, right, total }, i) => ({
      skill: names[i],
      level: i >= s.unlocked ? 'Coming up' : (i < 2 ? ranges : tables)[level],
      right,
      total,
    }))
  }

  // Generate a fact family, then present either the forward or inverse operation.
  function fact(i, level) {
    let a, b
    if (i < 2) {
      if (level === 2) {
        a = random(11, 18)
        b = random(1, 19 - a)
      } else if (level === 3) {
        a = random(2, 9)
        b = random(11 - a, 9)
      } else {
        const max = [5, 10, 20, 20, 50, 100, 200, 999][level]
        const sum = random([2, 5, 0, 0, 21, 51, 101, 201][level], max)
        b = random(level <= 1 ? 1 : 6, level === 4 ? 9 : sum - 1)
        // Include adding/taking away zero and subtracting all of a set.
        if (level <= 1 && Math.random() < 0.12) b = i === 1 && Math.random() < 0.5 ? sum : 0
        a = sum - b
      }
      if (i === 0 && Math.random() < 0.4) [a, b] = [b, a]
      return i === 0 ? [a, b, a + b] : [a + b, b, a]
    }
    a = random(2, [5, 10, 10, 10, 10, 10, 12, 9][level])
    b = [
      2,
      pick([2, 5, 10]),
      pick([3, 4]),
      random(2, 5),
      random(6, 9),
      random(2, 10),
      random(7, 12),
      random(13, 39),
    ][level]
    if (i === 3 && level === 7) [a, b] = [b, a]
    return i === 2 ? [a, b, a * b] : [a * b, b, a]
  }
  function choices(n, a, b, i) {
    const near = i < 2 ? [1, 2, n > 15 ? 10 : 3, n > 100 ? 100 : 4] : [1, 2, i === 2 ? b : 3, i === 2 ? a : 4]
    const options = new Set([n])
    for (const step of shuffle(near.flatMap((x) => [x, -x]))) {
      const value = n + step
      if (value >= 0 && value <= 999) options.add(value)
      if (options.size === 4) break
    }
    return shuffle([...options])
  }
  function hint(i, a, b) {
    const x = Math.max(a, b),
      y = Math.min(a, b)
    if (i === 0) {
      if (!y) return 'Adding zero means putting no more dots in.'
      if (y <= 4) return 'Start at ' + x + '. Count on ' + y + ' more.'
      const gap = 10 - (x % 10)
      if (y < 10 && gap < y) return 'Add ' + gap + ' to reach ' + (x + gap) + '. Then add ' + (y - gap) + '.'
      if (y % 10 && y > 10) return 'Add ' + (y - (y % 10)) + ' to ' + x + '. Then add ' + (y % 10) + '.'
      return y >= 10
        ? 'Start at ' + x + '. Add ' + y / 10 + ' tens.'
        : 'Count on ' + y + ' more from ' + x + '.'
    }
    if (i === 1) {
      if (!b) return 'Taking away zero means keeping all the dots.'
      if (a === b) return 'Cross out every dot. How many are left?'
      if (b <= 4) return 'Start at ' + a + '. Count back ' + b + '.'
      if (a - b <= 4) return 'Count up from ' + b + ' to ' + a + '. How many jumps?'
      if (b < 10 && a % 10 && a % 10 < b)
        return (
          'Take away ' + (a % 10) + ' to reach ' + (a - (a % 10)) + '. Then take away ' + (b - (a % 10)) + '.'
        )
      if (b >= 10 && b % 10 === 0) return 'Start at ' + a + '. Take away ' + b / 10 + ' tens.'
      if (b > 10 && b % 10)
        return 'Take ' + (b - (b % 10)) + ' from ' + a + '. Then take away ' + (b % 10) + '.'
      return 'What goes in the gap? ' + b + ' + ? = ' + a
    }
    if (i === 2) {
      if (b <= 10 && (a <= 5 || b <= 5 || b === 10)) return 'Count by ' + b + 's, ' + a + ' times.'
      const split = x > 10 ? x - (x % 10) : 5
      return x === split
        ? 'Multiply ' + y + ' by 10, then multiply by ' + x / 10 + '.'
        : 'Add ' + y + ' × ' + split + ' and ' + y + ' × ' + (x - split) + '.'
    }
    if (a <= 40 && b <= 10) return 'Count groups of ' + b + ' until you reach ' + a + '.'
    const groups = a > b * 10 ? 10 : 5
    if (a <= b * groups) return 'Think backwards. ' + b + ' × ? = ' + a
    return (
      groups +
      ' groups of ' +
      b +
      ' make ' +
      groups * b +
      '. How many more groups make the last ' +
      (a - groups * b) +
      '?'
    )
  }
  // A second miss calls for a worked solution instead of another identical clue.
  function example(i, a, b, n) {
    if (i < 2) {
      const start = i === 0 ? Math.max(a, b) : a
      const steps = i === 0 ? Math.min(a, b) : b
      if (!steps) return 'Nothing changes. You still have ' + n + '.'
      if (steps <= 9) {
        const path = Array.from({ length: steps }, (_, k) => start + (i === 0 ? k + 1 : -k - 1))
        return 'Start at ' + start + '. Count ' + (i === 0 ? 'up' : 'back') + '. ' + path.join(', ') + '.'
      }
      const op = i === 0 ? ' + ' : ' − '
      const first = steps - (steps % 10 || 10)
      if (!first) return 'One ten is 10. ' + start + op + '10 = ' + n + '.'
      const part = i === 0 ? start + first : start - first
      return start + op + first + ' = ' + part + '. Then ' + part + op + (steps - first) + ' = ' + n + '.'
    }
    if (i === 2) {
      if (a <= 5) return a + ' groups of ' + b + '. ' + Array(a).fill(b).join(' + ') + ' = ' + n + '.'
      const split = a > 10 ? 10 : 5
      return (
        split +
        ' × ' +
        b +
        ' = ' +
        split * b +
        '. ' +
        (a - split) +
        ' × ' +
        b +
        ' = ' +
        (a - split) * b +
        '. Together they make ' +
        n +
        '.'
      )
    }
    return n + ' groups of ' + b + ' make ' + a + '. So ' + a + ' ÷ ' + b + ' = ' + n + '.'
  }
  function visual(i, a, b, n) {
    const size = i === 0 || i === 2 ? n : a
    if (size > (i < 2 ? 20 : 40) || (i >= 2 && (b > 10 || size / b > 10))) return ''
    const cols = i < 2 ? Math.min(10, size) : b
    const rows = size / cols > 5 ? cols : Math.ceil(size / cols)
    const across = Math.ceil(size / cols) > 5 ? size / cols : cols
    const swap = size / cols > 5
    let dots = ''
    for (let k = 0; k < size; k++) {
      const group = Math.floor(k / cols)
      const x = 8 + 16 * (swap ? group : k % cols)
      const y = 8 + 16 * (swap ? k % cols : group)
      const alt = i === 0 ? k >= a : i === 1 ? k >= n : group % 2
      dots +=
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="5.6" fill="' +
        (alt ? '#f2a326' : '#2396cf') +
        '" stroke="#173455" stroke-width=".8"/>'
      if (alt && i === 1)
        dots += '<path d="M' + (x - 6) + ' ' + (y + 6) + 'l12 -12" stroke="#173455" stroke-width="2.5"/>'
    }
    return (
      '<svg aria-hidden="true" style="display:block;margin:4px auto;width:' +
      across * 21 +
      'px;max-width:100%;max-height:86px" viewBox="0 0 ' +
      across * 16 +
      ' ' +
      rows * 16 +
      '">' +
      dots +
      '</svg>'
    )
  }
  function question(s) {
    const due = !s.lastReview && s.reviews.find((r) => r.due <= s.turn && r.level <= s.tracks[r.i].level)
    let i, level, triple, prompt
    if (due) {
      ;({ i, level, triple } = due)
    } else {
      if (!s.bag.length) {
        s.bag = shuffle(names.slice(0, s.unlocked).map((_, i) => i))
        if (s.bag.at(-1) === s.last) s.bag.reverse()
      }
      i = s.bag.pop()
      level = s.tracks[i].level
    }
    for (let tries = 0; tries < 20; tries++) {
      if (!due) triple = fact(i, level)
      prompt = triple[0] + ' ' + '+−×÷'[i] + ' ' + triple[1]
      if (due || (!s.history.includes(prompt) && !s.reviews.some((r) => r.prompt === prompt))) break
    }
    const [a, b, n] = triple
    return {
      i,
      level,
      triple,
      turn: s.turn,
      review: due?.stage || 0,
      prompt,
      answer: n,
      choices: choices(n, a, b, i),
      skill: names[i],
      hint: hint(i, a, b),
      example: example(i, a, b, n),
      visual: visual(i, a, b, n),
    }
  }
  function answer(s, q, value) {
    const correct = Number(value) === q.answer
    if (q.turn !== s.turn) return { correct }
    const { i, level, triple, prompt } = q
    const track = s.tracks[i]
    s.lastReview = !!q.review
    s.last = i
    s.turn++
    s.history = [...s.history.slice(-6), prompt]
    track.total++
    const independent = correct && !q.helped
    if (independent) track.right++
    s.reviews = s.reviews.filter((r) => r.prompt !== prompt)
    if (!independent || q.review === 1) {
      s.reviews.push({
        i,
        level,
        triple,
        prompt,
        due: s.turn + (independent ? 9 : 2),
        stage: independent ? 2 : 1,
      })
      s.reviews = s.reviews.slice(-10)
    }
    // Easier reviews consolidate learning but cannot promote a harder skill.
    if (level === track.level) {
      track.recent = [...track.recent.slice(-5), independent]
      const last = track.recent.slice(-3)
      const returning = level === track.practice
      // Short initial placement for confident learners, then steady practice.
      const quickStart = track.total <= 4 && track.right === track.total && last.length >= 2
      const mastered = returning
        ? track.recent.filter(Boolean).length >= 5
        : quickStart ||
          (last.length === 3 && last.every(Boolean)) ||
          track.recent.slice(-5).filter(Boolean).length >= 4
      // Probe once at a new difficulty. If the child needs help there,
      // return to familiar material and require more evidence before retrying.
      if ((track.probe && !independent) || last.filter((x) => !x).length >= 2) {
        track.level = Math.max(0, level - 1)
        track.practice = track.level
        track.recent = []
        track.probe = false
      } else if (mastered && level < 7) {
        track.level++
        track.recent = []
        track.probe = true
      } else {
        track.probe = false
      }
    }
    if (s.unlocked === 2 && s.tracks[0].level >= 3 && s.tracks[1].level >= 3) s.unlocked++
    if (s.unlocked === 3 && s.tracks[2].level >= 2) s.unlocked++
    return { correct }
  }
  window.MathQuest = { fresh, question, answer, summary, visual }
})()
