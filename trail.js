// Each strand advances independently. Grades are starting points, not gates.
window.Trail = (() => {
  const topics = ['Number sense', 'Operations', 'Patterns & fractions', 'Geometry', 'Everyday math']
  const skills = [
    ['Count objects', 'Tens and ones', 'Hundreds', 'Round to tens', 'Digit values', 'Decimal places'],
    ['Within 5', 'Within 20', 'Within 100', 'Times and divide', 'Larger factors', 'Decimals & division'],
    [
      'Next number',
      'Missing numbers',
      'Skip counting',
      'Fraction bars',
      'Equivalent fractions',
      'Fraction operations',
    ],
    ['Shapes', 'Shape sides', 'Equal parts', 'Area and perimeter', 'Angles', 'Volume and coordinates'],
    [
      'Compare groups',
      'Tell time',
      'Coins, clocks & graphs',
      'Time & graphs',
      'Unit conversion',
      'Expressions and stories',
    ],
  ]
  const grade = (n) => (n ? 'Grade ' + n : 'Kindergarten')
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
  const pick = (a) => a[int(0, a.length - 1)]
  function mix(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(0, i)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  function setup(kid) {
    const m = kid.math
    const start = !m.turn ? 0 : m.unlocked === 4 ? 3 : m.unlocked === 3 ? 2 : 1
    return (kid.trail ??= {
      turn: 0,
      focus: -1,
      bag: [],
      review: [],
      tracks: topics.map(() => ({ level: start, right: 0, total: 0, recent: [] })),
    })
  }
  // Vary numerical rank independently of the on-screen shuffle. Prefer realistic
  // mistakes and fill any remaining slots with nearby values in the same units.
  function ranked(n, pool) {
    const values = [...new Set(pool)]
    const lower = values.filter((x) => x < n),
      upper = values.filter((x) => x > n)
    const rank = int(Math.max(0, 3 - upper.length), Math.min(3, lower.length))
    return mix([n, ...lower.slice(0, rank), ...upper.slice(0, 3 - rank)])
  }
  function options(n, step = 1, format = String, min = 0, max = Infinity, errors = []) {
    const nearby = mix([1, -1, 2, -2, 3, -3, 4, -4]).map((d) => n + d * step)
    return ranked(
      n,
      [...mix([...errors]), ...nearby].filter((x) => x >= min && x <= max),
    ).map(format)
  }
  const svg = (body, w = 180, h = 48) =>
    '<svg aria-hidden="true" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>'
  function dots(n, offset = 0, color = '#0ca88c') {
    return Array.from(
      { length: n },
      (_, i) =>
        '<circle cx="' +
        (offset + 10 + 18 * (i % 5)) +
        '" cy="' +
        (12 + 23 * Math.floor(i / 5)) +
        '" r="8" fill="' +
        color +
        '" stroke="#163953" stroke-width="1.5"/>',
    ).join('')
  }
  function bars(n, d) {
    return svg(
      Array.from(
        { length: d },
        (_, i) =>
          '<rect x="' +
          (2 + (i * 176) / d) +
          '" y="5" width="' +
          (176 / d - 2) +
          '" height="36" rx="3" fill="' +
          (i < n ? '#10bda6' : '#fff') +
          '" stroke="#15314b" stroke-width="2"/>',
      ).join(''),
    )
  }
  function doubleBars(a, b, c, d) {
    const row = (n, m, y) =>
      Array.from(
        { length: m },
        (_, k) =>
          '<rect x="' +
          (2 + (k * 176) / m) +
          '" y="' +
          y +
          '" width="' +
          (176 / m - 1) +
          '" height="17" fill="' +
          (k < n ? (y === 3 ? '#08a990' : '#ffb444') : 'white') +
          '" stroke="#17405c"/>',
      ).join('')
    return svg(row(a, b, 3) + row(c, d, 26))
  }
  function shape(n) {
    const points = Array.from({ length: n }, (_, i) => {
      const a = ((i + (n % 2 ? 0 : 0.5)) * 2 * Math.PI) / n
      return 26 + 23 * Math.sin(a) + ',' + (26 - 23 * Math.cos(a))
    })
    return svg(
      '<polygon points="' + points.join(' ') + '" fill="#56d8ce" stroke="#183e59" stroke-width="2.5"/>',
      52,
      52,
    )
  }
  function clock(h, m) {
    const hand = (v, r) =>
      '<path d="M50 50L' +
      (50 + Math.sin(v * 2 * Math.PI) * r) +
      ' ' +
      (50 - Math.cos(v * 2 * Math.PI) * r) +
      '" stroke="' +
      (r === 26 ? '#163953' : '#df5912') +
      '" stroke-width="5" stroke-linecap="round"/>'
    return svg(
      '<circle cx="50" cy="50" r="47" fill="white" stroke="#163953" stroke-width="4"/>' +
        Array.from(
          { length: 12 },
          (_, i) =>
            '<text text-anchor="middle" x="' +
            (50 + Math.sin((i * Math.PI) / 6) * 37) +
            '" y="' +
            (55 - Math.cos((i * Math.PI) / 6) * 37) +
            '" font-size="14">' +
            (i || 12) +
            '</text>',
        ).join('') +
        hand((h + m / 60) / 12, 26) +
        hand(m / 60, 32),
      100,
      100,
    )
  }
  function distract(n, errors) {
    return options(n, 1, String, 0, Infinity, errors)
  }
  function fractions(a, b, errors) {
    const pool = new Map()
    for (const [x, y] of [
      ...mix(errors),
      [a - 1, b],
      [a + 1, b],
      [a - 2, b],
      [a + 2, b],
      [a, 2 * b],
      [a, 3 * b],
      [a + 3, b],
    ]) {
      if (x >= 0 && !pool.has(x / y)) pool.set(x / y, x + '/' + y)
    }
    pool.set(a / b, a + '/' + b)
    return ranked(a / b, pool.keys()).map((value) => pool.get(value))
  }
  function arrayArt(cols, rows) {
    return svg(
      Array.from(
        { length: cols * rows },
        (_, n) =>
          '<circle r="4" fill="' +
          (Math.floor(n / cols) % 2 ? '#df731a' : '#058980') +
          '" cx="' +
          (5 + 10 * (n % cols)) +
          '" cy="' +
          (5 + 10 * Math.floor(n / cols)) +
          '"/>',
      ).join(''),
      cols * 10,
      rows * 10,
    )
  }
  function placeBlocks(n) {
    let cells = ''
    for (let i = 0; i < Math.floor(n / 100); i++)
      cells +=
        '<rect x="' +
        (1 + 15 * (i % 3)) +
        '" y="' +
        (1 + 15 * Math.floor(i / 3)) +
        '" width="13" height="13" fill="#128e91"/>'
    for (let i = 0; i < Math.floor(n / 10) % 10; i++)
      cells += '<rect x="' + (51 + 5 * i) + '" y="5" width="3" height="35" fill="#dd7315"/>'
    for (let i = 0; i < n % 10; i++)
      cells +=
        '<circle cx="' +
        (104 + 6 * (i % 3)) +
        '" cy="' +
        (14 + 8 * Math.floor(i / 3)) +
        '" r="2.5" fill="#355dab"/>'
    return svg(
      cells +
        '<g text-anchor="middle" font-size="13"><text x="23" y="58">100</text><text x="72" y="58">10</text><text x="110" y="58">1</text></g>',
      121,
      61,
    )
  }
  function blocks(n) {
    const tens = Math.floor(n / 10),
      ones = n % 10
    return svg(
      Array.from(
        { length: tens + ones },
        (_, j) =>
          '<rect x="' +
          (3 + 10 * j) +
          '" y="1" width="8" height="' +
          (j < tens ? 58 : 6) +
          '" fill="' +
          (j < tens ? '#089aa6' : '#fa8f32') +
          '" stroke="#183449"/>',
      ).join(''),
      (tens + ones) * 10 + 5,
      61,
    )
  }
  // A square is ten units. Show depth as a diagonal projection of each layer.
  function measureGrid(a, b, h) {
    const x = 19,
      y = 4 + 5 * h,
      w = a * 10,
      height = b * 10,
      dx = h * 6,
      dy = -h * 5
    const lines = (count, fn) =>
      Array.from({ length: count + 1 }, (_, i) => '<path d="' + fn(i) + '"/>').join('')
    let body = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + height + '" fill="#95e4ec"/>'
    if (h)
      body +=
        '<path d="M' +
        x +
        ' ' +
        y +
        'l' +
        dx +
        ' ' +
        dy +
        'h' +
        w +
        'l-' +
        dx +
        ' ' +
        -dy +
        'Z" fill="#a7ee9f"/><path d="M' +
        (x + w) +
        ' ' +
        y +
        'l' +
        dx +
        ' ' +
        dy +
        'v' +
        height +
        'l-' +
        dx +
        ' ' +
        -dy +
        'Z" fill="#46ac88"/>'
    body += lines(a, (i) => 'M' + (x + 10 * i) + ' ' + (y + height) + 'v-' + height + 'l' + dx + ' ' + dy)
    body += lines(b, (i) => 'M' + x + ' ' + (y + i * 10) + 'h' + w + 'l' + dx + ' ' + dy)
    if (h) body += lines(h, (i) => 'M' + (x + 6 * i) + ' ' + (y - 5 * i) + 'h' + w + 'v' + height)
    const label = (x, y, n) => '<text x="' + x + '" y="' + y + '">' + n + '</text>'
    return svg(
      '<g stroke="#144965" stroke-width=".8" fill="none">' +
        body +
        '</g><g font-size="17" text-anchor="middle" fill="#15314b">' +
        label(x + w / 2, y + height + 16, a) +
        label(8, y + height / 2 + 6, b) +
        (h ? label(x + w + dx + 9, 17, h) : '') +
        '</g>',
      x + w + dx + (h ? 19 : 4),
      y + height + 20,
    )
  }
  function puzzle(i, g, variant = int(0, counts[i][g] - 1)) {
    function q(prompt, answer, hint, example, art = '', choices = options(answer), speech = prompt) {
      return {
        strand: i,
        grade: g,
        variant,
        skill: skills[i][g],
        prompt,
        answer: String(answer),
        hint,
        example,
        art,
        visual: art,
        choices: choices.map(String),
        speech,
      }
    }
    return generators[i](g, variant, q)
  }
  const generators = [numberSense, operations, patterns, geometry, everyday]
  function numberSense(g, variant, q) {
    if (g === 4 && variant === 3) {
      const n = int(11, 98)
      return q(
        n + '/100 as a decimal?',
        (n / 100).toFixed(2),
        'Write two digits after the decimal point.',
        n + ' hundredths = ' + (n / 100).toFixed(2) + '.',
        '',
        options(n, 1, (x) => (x / 100).toFixed(2), 0, Infinity, [n * 10, n + 10, n - 10]),
      )
    }
    if (!g) {
      const n = int(1, 10)
      return q(
        'How many dots?',
        n,
        'Point to each dot once. Count left to right.',
        Array.from({ length: n }, (_, j) => j + 1).join(', ') + '. ' + n + ' dots.',
        svg(dots(n), 94),
        options(n),
        'Count the dots. ' + 'pop. '.repeat(n),
      )
    }
    if ((g === 3 && variant === 1) || (g === 5 && variant === 3) || ([1, 2].includes(g) && variant === 2)) {
      const base =
        g === 1 ? int(2, 9) * 10 : g === 2 ? int(2, 9) * 100 : g === 3 ? int(12, 98) * 10 : int(2, 9) * 10
      const offsets = pick([
        [-2, 2, -1, 1],
        [-8, -5, -4, -2],
        [-11, -1, 0, -5],
      ])
      const values = mix(offsets.map((d) => String((base + d) / (g === 5 ? 100 : 1))))
      const v = String(Math.max(...values.map(Number)))
      return q(
        'Choose the greatest number',
        v,
        'Compare digits from left to right.',
        'In order: ' + [...values].sort((a, b) => a - b).join(', ') + '. The greatest is ' + v + '.',
        '',
        values,
      )
    }
    if (g === 3) {
      const n = int(11, 98) * 10 + int(1, 9),
        v = Math.round(n / 10) * 10
      return q(
        'Round ' + n + ' to tens',
        v,
        'Look at the ones. Round up at 5 or more.',
        (n % 10) + ' ones means round ' + (n % 10 >= 5 ? 'up' : 'down') + ' to ' + v + '.',
        '',
        options(v, 10),
      )
    }
    const places = ['ones', 'tens', 'hundreds', 'thousands', 'ten-thousands']
    const pos = [0, variant, variant + 1, 0, variant + 2, variant + 1][g]
    const n = g === 5 ? int(1001, 9999) : int(10 ** (g === 4 ? 4 : g), 10 ** (g === 4 ? 5 : g + 1) - 1)
    const place = g === 5 ? ['', 'tenths', 'hundredths', 'thousandths'][pos] : places[pos]
    const digit = Math.floor(n / 10 ** (g === 5 ? 3 - pos : pos)) % 10
    const label = g === 5 ? (n / 1000).toFixed(3) : String(n)
    return q(
      'Which digit is in the ' + place + ' place?\n' + label,
      digit,
      g === 5
        ? 'Count ' + pos + ' places right of the decimal point.'
        : 'Count ' + (pos + 1) + ' places from the right.',
      label +
        ' has ' +
        digit +
        ' in the ' +
        place +
        ' place. It is worth ' +
        (g === 5 ? digit / 10 ** pos : digit * 10 ** pos) +
        '.',
      g === 1 ? blocks(n) : g === 2 ? placeBlocks(n) : '',
      options(digit, 1, String, 0, 9, Array.from(String(n), Number)),
    )
  }
  function operations(g, variant, q) {
    if ((g === 1 || g === 2) && variant === 2) {
      const a = int(5, g === 1 ? 10 : 60),
        b = int(2, g === 1 ? 9 : 33)
      const story = int(0, 2)
      if (story) {
        const total = a + b
        return q(
          story === 1
            ? total + ' eggs. ' + b + ' hatch. How many are left?'
            : total + ' red eggs, ' + b + ' blue. How many more red?',
          a,
          story === 1 ? 'Take away the eggs that hatched.' : 'Match one red to each blue. Count the extras.',
          total + ' − ' + b + ' = ' + a + '. Check by adding: ' + a + ' + ' + b + ' = ' + total + '.',
          '',
          distract(a, [a - 1, total + b, a + 1]),
        )
      }
      return q(
        a + ' eggs in a nest. ' + b + ' more arrive. How many now?',
        a + b,
        'More arrive. Add the two groups.',
        a + ' + ' + b + ' = ' + (a + b) + ' eggs.',
        '',
        distract(a + b, [a + b + 1, Math.abs(a - b), a + b - 1]),
      )
    }
    if (g === 3 && variant === 4) {
      const a = int(2, 9),
        b = int(2, 9)
      if (int(0, 1))
        return q(
          a * b + ' eggs shared equally in ' + a + ' nests. How many per nest?',
          b,
          'Share one egg per nest each round.',
          a * b + ' ÷ ' + a + ' = ' + b + '. Check: ' + a + ' × ' + b + ' = ' + a * b + '.',
          arrayArt(b, a),
          distract(b, [b - 1, b + 1, a * b - a]),
        )
      return q(
        a + ' nests with ' + b + ' eggs each. How many eggs?',
        a * b,
        'Each row is one nest. Count by ' + b + 's.',
        a + ' × ' + b + ' = ' + a * b + ' eggs.',
        arrayArt(b, a),
        distract(a * b, [a + b, a * (b - 1), a * (b + 1)]),
      )
    }
    if (g === 4 && variant === 3) {
      const a = int(5, 10),
        b = int(4, 9),
        n = a * b
      const wrong = Array.from({ length: n - 2 }, (_, i) => i + 2).filter((x) => n % x)
      const low = wrong.filter((x) => x < a)
      const near = wrong.filter((x) => x > a).slice(0, 5)
      return q(
        'Which is a factor of ' + n + '?',
        a,
        'A factor divides the number exactly.',
        n + ' ÷ ' + a + ' = ' + b + ', with none left.',
        '',
        ranked(a, [...mix(low), ...mix(near)]),
      )
    }
    if (g === 4 && variant === 4) {
      const n = int(12, 24),
        b = int(2, 8)
      return q(
        n + ' packs of ' + b + ' shells. Give away ' + b + '. How many remain?',
        (n - 1) * b,
        'One whole pack was given away.',
        n + ' − 1 = ' + (n - 1) + '. Then ' + (n - 1) + ' × ' + b + ' = ' + (n - 1) * b + '.',
        '',
        distract((n - 1) * b, [n * b, n + b, n - 1]),
      )
    }
    if (g <= 2 || (g === 3 && variant >= 2)) {
      // Sample the remainder first so kindergarten subtraction doesn't favor 1.
      const remainder = g === 0 && variant === 1 ? int(1, 4) : null
      const sum = remainder === null ? int([2, 7, 32, 230][g], [5, 20, 100, 999][g]) : int(remainder + 1, 5),
        a = remainder === null ? int(g >= 2 ? 11 : 1, sum - (g >= 2 ? 11 : 1)) : sum - remainder,
        b = sum - a
      const sub = variant % 2,
        x = sub ? sum : b,
        v = sub ? b : sum,
        op = sub ? '−' : '+'
      const tens = a - (a % 10),
        ones = a % 10,
        mid = x + (sub ? -tens : tens)
      const prompt = x + ' ' + op + ' ' + a
      if (g === 1) {
        if (sub && a <= 4) {
          const hops = Array.from({ length: a }, (_, i) => sum - i - 1)
          return q(
            prompt,
            v,
            'Count back ' + a + ' from ' + sum + '.',
            sum + ' → ' + hops.join(' → ') + '. So ' + prompt + ' = ' + v + '.',
          )
        }
        const start = sub ? a : Math.max(a, b),
          distance = sum - start
        const clue = sub
          ? 'Count up from ' + start + ' to ' + sum + '. How far did you go?'
          : 'Start at ' + start + ' and count on ' + distance + '.'
        const hops = Array.from({ length: distance }, (_, i) => start + i + 1)
        const work =
          start < 10 && sum > 10
            ? start +
              ' + ' +
              (10 - start) +
              ' = 10. Then 10 + ' +
              (sum - 10) +
              ' = ' +
              sum +
              '. ' +
              (sub ? 10 - start + ' + ' + (sum - 10) + ' = ' + v : prompt + ' = ' + v) +
              '.'
            : start + ' → ' + hops.join(' → ') + '. ' + distance + ' jumps. ' + prompt + ' = ' + v + '.'
        return q(prompt, v, clue, work)
      }
      const hint =
        g >= 2
          ? 'First ' + (sub ? 'subtract ' : 'add ') + tens + '. Then use the ' + ones + ' ones.'
          : sub
            ? 'Start at ' + sum + '. Count back ' + a + '.'
            : 'Count on ' + a + ' more from ' + b + '.'
      const steps =
        g >= 2
          ? x + ' ' + op + ' ' + tens + ' = ' + mid + '. ' + mid + ' ' + op + ' ' + ones + ' = ' + v + '.'
          : x + ' ' + op + ' ' + a + ' = ' + v + '. Check: ' + a + ' + ' + b + ' = ' + sum + '.'
      return q(
        prompt,
        v,
        hint,
        steps,
        g === 0 ? svg(sub ? dots(sum) : dots(b) + dots(a, 92, '#ffac31')) : '',
        g >= 2 ? distract(v, [v - 10, v + 10, mid]) : options(v),
        g === 0 ? x + ' dots ' + op + ' ' + a + ' dots.' : prompt,
      )
    }
    if (g === 5) {
      if (variant === 4) {
        const divisor = int(11, 39),
          v = int(11, 80),
          tens = v - (v % 10),
          rest = v % 10
        return q(
          divisor * v + ' ÷ ' + divisor,
          v,
          'Estimate with tens. Check by multiplying your answer by the divisor.',
          'Take ' +
            tens +
            ' groups of ' +
            divisor +
            '. ' +
            divisor * v +
            ' − ' +
            divisor * tens +
            ' = ' +
            divisor * rest +
            '. That makes ' +
            rest +
            ' more groups. ' +
            tens +
            ' + ' +
            rest +
            ' = ' +
            v +
            '.',
        )
      }
      const a = int(11, 98),
        b = int(2, 9),
        op = variant,
        v = [a * b, a, a + b, a - b][op],
        left = op === 1 ? a * b : a
      const f = (x) => (x / 10).toFixed(1),
        right = op < 2 ? b : f(b),
        sign = ['×', '÷', '+', '−'][op]
      return q(
        f(left) + ' ' + sign + ' ' + right,
        f(v),
        'Calculate with tenths as whole numbers, then divide the result by 10.',
        left + ' ' + sign + ' ' + b + ' = ' + v + ' tenths, or ' + f(v) + '.',
        '',
        options(v, 1, f, 0, Infinity, [v * 10, v - 10, v + 10, v - b, v + b]),
      )
    }
    const a = variant === 2 ? int(12, 35) : int(2, g === 3 ? 10 : 9),
      b = g === 3 ? int(2, 10) : int(12, 95),
      v = variant === 1 ? b : a * b
    const part = b > 10 && b % 10 ? b - (b % 10) : Math.floor(b / 2),
      rest = b - part
    const steps =
      variant === 1
        ? a * b +
          ' = ' +
          part * a +
          ' + ' +
          rest * a +
          '. Divide each by ' +
          a +
          '. ' +
          part +
          ' + ' +
          rest +
          ' = ' +
          b +
          '.'
        : part +
          ' × ' +
          a +
          ' = ' +
          part * a +
          '. ' +
          rest +
          ' × ' +
          a +
          ' = ' +
          rest * a +
          '. ' +
          part * a +
          ' + ' +
          rest * a +
          ' = ' +
          v +
          '.'
    return q(
      variant === 1 ? a * b + ' ÷ ' + a : b + ' × ' + a,
      v,
      variant === 1
        ? 'Split the dividend into two multiples of ' + a + '.'
        : 'Split ' + b + ' into ' + part + ' and ' + rest + '.',
      steps,
      g === 3 ? arrayArt(b, a) : '',
      distract(v, [v - a, v + a, a + b]),
    )
  }
  function patterns(g, variant, q) {
    if (g < 3) {
      const d = g === 2 ? [2, 5, 10][variant] : 1,
        n = int(1, g === 0 ? 8 : 60),
        v = n + 2 * d
      return q(
        n + ', ' + (n + d) + ', ?' + (g ? ', ' + (n + 3 * d) : ''),
        v,
        'How big is each jump?',
        'Jump by ' + d + '. ' + (n + d) + ' + ' + d + ' = ' + v + '.',
        g ? '' : svg(dots(n) + dots(n + 1, 92, '#ffac31')),
        options(v),
        g ? n + ', ' + (n + d) + ', blank, ' + (n + 3 * d) : n + ', ' + (n + 1) + '. What comes next?',
      )
    }
    if (g === 3 && variant === 1) {
      const d = pick([4, 6, 8]),
        n = int(1, d - 1),
        f = (x) => x + '/' + d
      const art = svg(
        '<path d="M10 23H170" stroke="#183549" stroke-width="2"/>' +
          Array.from(
            { length: d + 1 },
            (_, i) => '<path d="M' + (10 + (160 * i) / d) + ' 16v14" stroke="#183549" stroke-width="2"/>',
          ).join('') +
          '<circle cx="' +
          (10 + (160 * n) / d) +
          '" cy="23" r="6" fill="#ed5810"/><text x="6" y="45">0</text><text x="166" y="45">1</text>',
      )
      return q(
        'Where is the dot?',
        f(n),
        'Count the equal jumps from 0 to 1, then count jumps to the dot.',
        n + ' of ' + d + ' jumps gives ' + f(n) + '.',
        art,
        options(n, 1, f, 0, d),
        'The line from zero to one has ' +
          d +
          ' equal spaces. The dot is ' +
          n +
          ' jumps from zero. Which fraction?',
      )
    }
    if (g === 3 && variant === 2) {
      const d = pick([4, 6, 8]),
        v = int(3, d),
        f = (x) => x + '/' + d
      return q(
        'Which fraction is greatest?',
        f(v),
        'With equal denominators compare the top numbers.',
        v + ' is the largest numerator, so choose ' + f(v) + '.',
        '',
        mix([v, v - 1, v - 2, v - 3].map(f)),
      )
    }
    if (g === 3) {
      const d = pick([4, 6, 8]),
        a = int(1, d - 1),
        f = (x) => x + '/' + d
      return q(
        'What fraction is green?',
        f(a),
        'Count all equal parts below. Count green parts on top.',
        a + ' green parts out of ' + d + ' make ' + f(a) + '.',
        bars(a, d),
        options(a, 1, f, 0, d),
        'A bar has ' + d + ' equal parts. ' + a + ' are shaded. What fraction is shaded?',
      )
    }
    if (g === 4 && variant) {
      const d = int(5, 12),
        a = int(2, d - 1),
        b = int(1, a - 1),
        op = variant === 1 ? '+' : '−',
        v = variant === 1 ? a + b : a - b
      return q(
        a + '/' + d + ' ' + op + ' ' + b + '/' + d,
        v + '/' + d,
        'The pieces are the same size. Keep the denominator.',
        a + ' ' + op + ' ' + b + ' = ' + v + '. Keep pieces of size 1/' + d + ' to get ' + v + '/' + d + '.',
        doubleBars(a, d, b, d),
        fractions(v, d, [
          [v, d * 2],
          [v + 1, d],
          [v - 1, d],
        ]),
      )
    }
    if (g === 4) {
      const d = int(2, 6),
        a = int(1, d - 1),
        k = int(2, 5)
      return q(
        a + '/' + d + ' = ?/' + d * k,
        a * k,
        'Multiply top and bottom by the same number.',
        d + ' × ' + k + ' = ' + d * k + ', so the top is ' + a + ' × ' + k + ' = ' + a * k + '.',
        bars(a, d),
        distract(a * k, [a, a + k, a + d * k - d]),
      )
    }
    if (variant === 3) {
      const [d, e] = pick([
          [2, 3],
          [3, 4],
          [3, 5],
          [4, 5],
        ]),
        a = int(1, d - 1),
        b = int(1, e - 1),
        v = a * e + b * d
      return q(
        a + '/' + d + ' + ' + b + '/' + e,
        v + '/' + d * e,
        'Use ' + d * e + ' equal pieces for both bars.',
        a * e + '/' + d * e + ' + ' + b * d + '/' + d * e + ' = ' + v + '/' + d * e + '.',
        doubleBars(a, d, b, e),
        fractions(v, d * e, [
          [a + b, d + e],
          [a + b, d * e],
          [a * b, d * e],
        ]),
      )
    }
    const d = int(2, 5),
      a = int(1, d - 1),
      b = int(1, variant === 2 ? 2 * a - 1 : d * 2 - 1)
    const denom = variant ? 2 * d : 2 * d * d,
      v = variant === 1 ? a * 2 + b : variant === 2 ? a * 2 - b : a * b,
      op = ['×', '+', '−'][variant]
    const mistakes = variant
      ? [
          [a + b, 3 * d],
          [Math.abs(a - b), 2 * d],
          [v, d],
        ]
      : [
          [a + b, 3 * d],
          [a * b, 2 * d],
          [a + b, denom],
        ]
    return q(
      a + '/' + d + ' ' + op + ' ' + b + '/' + d * 2,
      v + '/' + denom,
      variant
        ? 'Double the first numerator and denominator to make equal parts.'
        : 'Multiply the numerators. Then multiply the denominators.',
      variant
        ? 2 * a + '/' + denom + ' ' + op + ' ' + b + '/' + denom + ' = ' + v + '/' + denom
        : a + ' × ' + b + ' over ' + d + ' × ' + d * 2 + ' gives ' + v + '/' + denom + '.',
      variant ? doubleBars(a, d, b, d * 2) : '',
      fractions(v, denom, mistakes),
    )
  }
  function geometry(g, variant, q) {
    if (g <= 1) {
      const n = variant + 3,
        names = ['Triangle', 'Square', 'Pentagon', 'Hexagon'],
        name = names[n - 3]
      return q(
        g ? 'How many sides?' : 'Name this shape',
        g ? n : name,
        'Trace each straight edge once.',
        'A ' + name.toLowerCase() + ' has ' + n + ' sides.',
        shape(n),
        g ? options(n) : mix(names),
        g
          ? 'Trace the edges. One tap for each side. ' + 'tap. '.repeat(n)
          : 'Name a shape with ' + n + ' equal straight sides.',
      )
    }
    if (g === 2) {
      const d = variant + 2
      return q(
        'How many equal parts?',
        d,
        'Count all the sections, including the white ones.',
        'Each section is one of ' + d + ' equal parts.',
        bars(1, d),
        options(d),
        'Count each section. ' + 'section. '.repeat(d),
      )
    }
    if (g === 4) {
      const deg = [pick([30, 45, 60]), 90, pick([120, 135, 150]), 180][variant],
        a = (deg * Math.PI) / 180
      const kind = deg < 90 ? 'Acute' : deg === 90 ? 'Right' : deg < 180 ? 'Obtuse' : 'Straight'
      const art = svg(
        '<path d="M95 48H50L' +
          (50 + 45 * Math.cos(a)) +
          ' ' +
          (48 - 45 * Math.sin(a)) +
          '" fill="none" stroke="#047b94" stroke-width="5"/>',
        100,
        54,
      )
      return q(
        'Name this angle',
        kind,
        'Compare it to a square corner, which measures 90 degrees.',
        deg +
          ' degrees is ' +
          (deg === 90
            ? 'exactly 90'
            : deg < 90
              ? 'less than 90'
              : deg === 180
                ? 'a straight line'
                : 'between 90 and 180') +
          '. Choose ' +
          kind +
          '.',
        art,
        mix(['Right', 'Straight', 'Acute', 'Obtuse']),
        'What kind of angle measures ' + deg + ' degrees?',
      )
    }
    if (g === 5 && variant) {
      const x = int(1, 5),
        y = int(1, 5),
        point = (a, b) => '(' + a + ', ' + b + ')'
      const nearby = (n) => pick([n - 1, n + 1].filter((v) => v >= 0 && v <= 5))
      const swap = x !== y && int(0, 1)
      const otherX = swap ? y : nearby(x),
        otherY = swap ? x : nearby(y)
      const grid = Array.from(
        { length: 6 },
        (_, j) =>
          '<path d="M12 ' +
          (6 + j * 12) +
          'h60 M' +
          (12 + j * 12) +
          ' 6v60" stroke="#8eafbc"/><text x="' +
          (9 + j * 12) +
          '" y="77">' +
          j +
          '</text><text x="1" y="' +
          (69 - j * 12) +
          '">' +
          j +
          '</text>',
      ).join('')
      return q(
        'Find the point',
        point(x, y),
        'Read across first, then up.',
        'Go right ' + x + ', then up ' + y + '. That is ' + point(x, y) + '.',
        svg(
          '<g font-size="10">' +
            grid +
            '</g><circle cx="' +
            (12 + x * 12) +
            '" cy="' +
            (66 - y * 12) +
            '" r="4" fill="#ea5017"/>',
          80,
          80,
        ),
        mix([point(x, y), point(otherX, y), point(x, otherY), point(otherX, otherY)]),
        'The dot is ' + x + ' steps to the right and ' + y + ' up. Which ordered pair?',
      )
    }
    const a = int(2, 9),
      b = int(2, 9),
      h = int(2, 6),
      vol = g === 5
    const formula = vol ? a + ' × ' + b + ' × ' + h : variant ? '2 × (' + a + ' + ' + b + ')' : a + ' × ' + b
    const v = vol ? a * b * h : variant ? 2 * (a + b) : a * b
    const dim = a + ' by ' + b + (vol ? ' by ' + h : '')
    const art = measureGrid(a, b, vol ? h : 0)
    const ask = vol ? 'Volume in cubes?' : variant ? 'Perimeter?' : 'Area in squares?'
    return q(
      ask + '\n' + dim,
      v,
      vol
        ? 'Count cubes in one layer, then multiply by the layers.'
        : variant
          ? 'Add all four sides.'
          : 'Count squares in one row, then multiply by rows.',
      formula + ' = ' + v + '.',
      art,
      distract(v, [vol ? a * b : variant ? a * b : 2 * (a + b), a + b + (vol ? h : 0), v + a]),
    )
  }
  function everyday(g, variant, q) {
    if (g === 0) {
      const a = int(1, 8),
        b = ((a + int(1, 7) - 1) % 8) + 1,
        v = Math.max(a, b)
      return q(
        'Count the bigger group',
        v,
        'Count each group separately.',
        'There are ' + a + ' green and ' + b + ' orange. ' + v + ' is the larger count.',
        svg(dots(a) + dots(b, 92, '#ffac31')),
        distract(v, [Math.min(a, b), a + b, Math.abs(a - b)]),
        'Which group is bigger? Green: ' + 'pop. '.repeat(a) + 'Orange: ' + 'pop. '.repeat(b),
      )
    }
    if (g === 1 || (g === 2 && variant === 2)) {
      const h = int(1, 12),
        m = g === 2 ? 5 * pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]) : variant ? 30 : 0,
        otherHour = pick([(h % 12) + 1, ((h + 10) % 12) + 1]),
        otherMinute = g === 1 ? (m ? 0 : 30) : pick([(60 - m) % 60, (m + 5) % 60, (m + 55) % 60]),
        f = (v, minute = m) => v + ':' + String(minute).padStart(2, '0')
      return q(
        'What time is it?',
        f(h),
        'The short hand tells the hour. The long hand tells minutes.',
        'The hour is ' + h + ' and ' + m + ' minutes have passed. It is ' + f(h) + '.',
        clock(h, m),
        mix([f(h), f(otherHour), f(h, otherMinute), f(otherHour, otherMinute)]),
        'The short hand is ' +
          (m ? 'past ' : 'at ') +
          h +
          '. The long hand points to ' +
          (m / 5 || 12) +
          '. What time is it?',
      )
    }
    if ((g === 2 && variant === 3) || (g === 3 && variant === 1)) {
      const a = int(3, 8),
        b = int(1, a - 1),
        v = g === 2 ? a + b : a - b
      const art = svg(
        '<rect x="52" y="2" width="' +
          a * 13 +
          '" height="18" fill="#ed4b39"/><rect x="52" y="26" width="' +
          b * 13 +
          '" height="18" fill="#1786ca"/><g font-size="15"><text x="1" y="16">Red</text><text x="1" y="40">Blue</text><text x="' +
          (55 + a * 13) +
          '" y="16">' +
          a +
          '</text><text x="' +
          (55 + b * 13) +
          '" y="40">' +
          b +
          '</text></g>',
      )
      return q(
        g === 2 ? 'How many eggs in all?' : 'How many more red eggs?',
        v,
        g === 2 ? 'Add the two bar values.' : 'Subtract the smaller bar from the larger.',
        a + (g === 2 ? ' + ' : ' − ') + b + ' = ' + v + '.',
        art,
        options(v),
        'Red eggs ' +
          a +
          '. Blue eggs ' +
          b +
          '. ' +
          (g === 2 ? 'How many in total?' : 'How many more red eggs?'),
      )
    }
    if (g === 2) {
      const n = int(2, 7),
        c = variant ? 10 : 5,
        v = n * c + 1
      const coins = svg(
        Array.from(
          { length: n + 1 },
          (_, i) =>
            '<circle cx="' +
            (14 + i * 27) +
            '" cy="14" r="12" fill="' +
            (i === n ? '#f9b274' : '#c4dee8') +
            '" stroke="#163b56"/><text text-anchor="middle" font-size="12" x="' +
            (14 + i * 27) +
            '" y="18">' +
            (i === n ? 1 : c) +
            '</text>',
        ).join(''),
        27 * (n + 1) + 1,
        28,
      )
      return q(
        n + (c === 5 ? ' nickels' : ' dimes') + ' and 1 penny.\nHow many cents?',
        v,
        'Each coin is worth ' + c + ' cents. Add one more cent.',
        n + ' × ' + c + ' + 1 = ' + v + ' cents.',
        coins,
        options(v, 5),
      )
    }
    if (g === 3) {
      const h = int(1, 9),
        m = int(1, 5) * 5,
        d = int(3, 15) * 5
      const clock = (t) => h + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')
      return q(
        clock(m) + ' to ' + clock(m + d) + '\nHow many minutes?',
        d,
        'Count by fives. One hour has 60 minutes.',
        m + d >= 60
          ? clock(m) +
              ' to ' +
              clock(60) +
              ' takes ' +
              (60 - m) +
              ' minutes. Then ' +
              (m + d - 60) +
              ' more. ' +
              (60 - m) +
              ' + ' +
              (m + d - 60) +
              ' = ' +
              d +
              '.'
          : m + d + ' − ' + m + ' = ' + d + ' minutes.',
        '',
        options(d, 5),
      )
    }
    if (g === 4) {
      const n = int(2, 12),
        [a, b, k] = [
          ['hours', 'minutes', 60],
          ['meters', 'cm', 100],
          ['feet', 'inches', 12],
        ][variant]
      return q(
        n + ' ' + a + ' = ? ' + b,
        n * k,
        'One ' + a.replace(/s$/, '').replace('feet', 'foot') + ' equals ' + k + ' ' + b + '.',
        n + ' × ' + k + ' = ' + n * k + ' ' + b + '.',
        '',
        options(n * k, k),
      )
    }
    const a = int(2, 9),
      b = int(2, 9),
      c = int(2, 9),
      v = (a + b) * c
    if (variant === 2)
      return q(
        c + ' nests each hold ' + (a * 10 + b) + ' eggs. ' + b + ' hatch per nest. How many remain?',
        c * a * 10,
        'Find what remains in one nest, then multiply.',
        a * 10 + b + ' − ' + b + ' = ' + a * 10 + '. Then ' + a * 10 + ' × ' + c + ' = ' + a * 10 * c + '.',
      )
    return q(
      variant
        ? '(' + a + ' + ' + b + ') × ' + c
        : c + ' nests each have ' + a + ' red and ' + b + ' blue eggs. How many eggs?',
      v,
      'Combine the two groups before multiplying.',
      a + ' + ' + b + ' = ' + (a + b) + '. Then ' + (a + b) + ' × ' + c + ' = ' + v + '.',
      '',
      distract(v, [a + b * c, v + c, v - c]),
    )
  }
  // The deck covers each distinct task before repeating. A grade change requires
  // independent evidence on every task, including the less frequent ones.
  const counts = [
    [1, 3, 3, 2, 4, 4],
    [2, 3, 3, 5, 5, 5],
    [1, 1, 3, 3, 3, 4],
    [4, 4, 3, 2, 4, 2],
    [1, 2, 4, 2, 3, 3],
  ]
  function reset(track, level) {
    Object.assign(track, { level, recent: [], evidence: [], deck: [], probe: false, parallel: null })
  }
  function next(kid) {
    const t = setup(kid)
    if (t.focus === -2) return MathQuest.question(kid.math)
    const due = t.review.find(
      (r) =>
        r.due <= t.turn &&
        (!r.after || Date.now() >= r.after) &&
        (t.focus < 0 || r.q.strand === t.focus) &&
        r.q.grade <= t.tracks[r.q.strand].level,
    )
    if (due && t.lastReview !== t.turn) return { ...due.q, turn: t.turn, replay: true, reviewId: due.id }
    if (!t.bag.length) t.bag = mix([0, 1, 2, 3, 4])
    const i = t.focus < 0 ? t.bag.pop() : t.focus,
      l = t.tracks[i]
    const spiral =
      l.level > 0 && !l.probe && !l.parallel && l.total > 0 && l.total % 11 === 0 && l.lastSpiral !== l.total
    const grade = spiral ? l.level - 1 : l.level
    const count = counts[i][grade]
    if (!l.deck?.length) l.deck = mix(Array.from({ length: counts[i][l.level] }, (_, j) => j))
    const variant = spiral ? int(0, count - 1) : (l.parallel?.variant ?? l.deck.pop())
    let item
    for (let j = 0; j < 12; j++) {
      item = puzzle(i, grade, variant)
      const id = item.prompt + item.art
      if (id !== t.last && id !== l.parallel?.id && !t.review.some((r) => r.q.prompt + r.q.art === id)) break
    }
    t.last = item.prompt + item.art
    return { ...item, turn: t.turn, spiral }
  }
  function trimReviews(t) {
    // Under heavy load, merge repeated practice of the same skill, preserving
    // the oldest due item. A distinct skill never displaces another skill.
    if (t.review.length <= 18) return
    const seen = new Set()
    t.review = t.review.filter(({ q, after }) => {
      const key = [q.strand, q.grade, q.variant ?? 0, !!after, !!q.later].join('/')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  function answer(kid, q, value) {
    if (q.strand === undefined) return MathQuest.answer(kid.math, q, value)
    const t = setup(kid),
      correct = value === q.answer
    if (t.turn !== q.turn) return { correct }
    t.turn++
    if (q.replay) t.lastReview = t.turn
    const l = t.tracks[q.strand],
      ok = correct && !q.helped
    if (!q.replay && !q.spiral) {
      l.total++
      if (ok) l.right++
    } else {
      l.reviews = (l.reviews || 0) + 1
      if (ok) l.recalled = (l.recalled || 0) + 1
    }
    if (q.replay) {
      const idx = t.review.findIndex((r) =>
        q.reviewId !== undefined ? r.id === q.reviewId : r.q.prompt === q.prompt && r.q.art === q.art,
      )
      if (idx >= 0) t.review.splice(idx, 1)
    }
    if (!ok || (q.replay && !q.later)) {
      const copy = { ...q, later: ok }
      if (!ok) delete copy.retention
      delete copy.helped
      delete copy.misses
      copy.choices = mix([...copy.choices])
      t.review.push({ id: t.turn, due: t.turn + (ok ? 10 : 2), q: copy })
      trimReviews(t)
    }
    if (q.replay && ok && q.later && !q.retention) {
      t.review.push({
        id: t.turn,
        due: t.turn + 1,
        after: Date.now() + 86400000,
        q: { ...q, retention: true, choices: mix([...q.choices]) },
      })
      trimReviews(t)
    }
    if (q.spiral) l.lastSpiral = l.total
    if (q.grade !== l.level || q.spiral) return { correct }
    if (q.replay) {
      l.parallel = { variant: q.variant ?? 0, id: q.prompt + q.art }
      return { correct }
    }
    l.parallel = null
    l.recent = [...l.recent.slice(-7), ok]
    const count = counts[q.strand][q.grade]
    const variant = q.variant ?? 0
    const need = count >= 3 ? 2 : 1
    l.evidence = [...(l.evidence || []), ok ? variant : -1].slice(-Math.max(12, 3 * count))
    const coverage = Array.from({ length: count }, (_, i) => i).every(
      (i) => l.evidence.filter((v) => v === i).length >= need,
    )
    const up = coverage && l.recent.filter(Boolean).length >= 6 && l.recent.slice(-2).every(Boolean)
    const down = l.recent.slice(-3).filter((x) => !x).length >= 2
    if (l.probe && !ok) l.parallel = { variant, id: q.prompt + q.art }
    l.probe = false
    if (down) reset(l, Math.max(0, l.level - 1))
    else if (up && l.level < 5) {
      reset(l, l.level + 1)
      l.probe = true
    }
    return { correct }
  }
  return { topics, skills, grade, setup, puzzle, next, answer, mix, int, counts, reset }
})()
