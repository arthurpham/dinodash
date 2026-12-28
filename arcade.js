function decorateBonus(text) {
  modal.className = 'bonusPanel'
  content.insertAdjacentHTML(
    'afterbegin',
    '<button id="sayGame" class="circle" aria-label="Listen to instructions"><i>' +
      icon('audio') +
      '</i></button>',
  )
  $('#sayGame').onclick = () => speak(text)
  if (p.autoRead) speak(text)
  const header = document.createElement('div')
  header.className = 'panorama'
  header.style.backgroundImage = $('#land').style.backgroundImage
  header.innerHTML =
    '<div class="dress">' +
    portrait(p.skin) +
    costume(p.gear) +
    '</div><div class="treasure">' +
    icon('egg') +
    '</div>'
  content.prepend(header)
}
const bone =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-40 24 24)" stroke="#6c4227" stroke-width="2.7"><path fill="#fff4cb" d="M12 18C6 5 -5 18 3 24C-4 31 6 41 13 30L35 30C42 42 52 30 45 24C52 16 41 7 35 18Z"/><path d="M14 26H32" stroke="#dfb579"/></g></svg>'
// Three untimed activities share the same hatch and reward rules as Dash and Pop.
function bonusMenu() {
  const games = [
    ['go', 'Dino Dash', 'Jump for coins', 'coin', startRun],
    ['pop', 'Bubble Pop', 'Tap the bubbles', 'star', startPop],
    ['order', 'Egg Trail', 'Smallest first', 'egg', () => playPuzzle('Trail')],
    ['dig', 'Fossil Pairs', 'Find the pairs', 'map', () => playPuzzle('Pairs')],
    ['pattern', 'Spike Studio', 'Finish the pattern', 'bulb', () => playPuzzle('Spikes')],
  ]
  show(
    'You earned an egg!',
    '<p>Choose your bonus</p><div class="grid arcade"></div>' + btn('hatch', 'Just hatch', ''),
    true,
  )
  decorateBonus(
    'You earned an egg! ' +
      games.map(([id, title, detail]) => title + '. ' + detail).join('. ') +
      '. Or choose Just hatch.',
  )
  const row = $('.arcade')
  for (const [id, title, detail, symbol, play] of games) {
    row.insertAdjacentHTML(
      'beforeend',
      btn(
        id,
        '<i>' + (id === 'dig' ? bone : icon(symbol)) + '</i>' + title + '<small>' + detail + '</small>',
        '',
      ),
    )
    $('#' + id).onclick = play
  }
  $('#hatch').onclick = () => finish(0, '')
}
function revealFossil(el, text) {
  el.classList.add('up')
  el.ariaLabel = text
  el.textContent = text
  if (text.includes('/')) {
    const [top, bottom] = text.split('/')
    const stack = document.createElement('span')
    stack.className = 'fractionStack'
    for (const value of [top, bottom]) {
      const part = document.createElement('span')
      part.textContent = value
      stack.append(part)
    }
    el.replaceChildren(stack)
  } else if (text.length >= 6 && !text.startsWith('●')) el.classList.add('wideFact')
}
function playPuzzle(mode) {
  const { mix, int } = Trail
  const grade = Trail.setup(p).tracks[mode === 'Spikes' ? 2 : mode === 'Pairs' ? 1 : 0].level
  const pairs = mode === 'Pairs',
    order = mode === 'Trail'
  const title = order ? 'Egg Trail' : pairs ? 'Fossil Pairs' : 'Spike Studio'
  const instruction = order
    ? 'Tap the eggs from smallest to largest.'
    : pairs
      ? 'Flip two tiles. Match equal values!'
      : 'Tap the next spike in the pattern.'
  show(
    title,
    '<p>' +
      instruction +
      '</p><div id="puzzle"></div><p id="cheer" role="status"></p>' +
      btn('done', 'Finish', ''),
    true,
  )
  decorateBonus(title + '. ' + instruction)
  let streak = 0,
    longest = 0,
    score = 0,
    blocked = false
  const focusNext = () => {
    if (
      modal.matches(':focus-within') === false ||
      document.activeElement === modal ||
      document.activeElement.matches(':disabled')
    )
      area.querySelector('button:enabled')?.focus({ preventScroll: true })
  }
  const area = $('#puzzle'),
    cheer = $('#cheer')
  const live = () => modal.open && area.isConnected && p.stars >= 5
  const done = () => {
    if (live()) finish(score, mode, longest)
  }
  $('#done').onclick = done
  function say(text = '') {
    if (text && text !== 'Nice!') {
      streak = 0
      if (p.autoRead) speak(text)
    }
    cheer.textContent = (streak >= 2 ? '✨ ' + streak + ' in a row!' : text) + '  ' + score + ' / 10'
  }
  function win(el, amount) {
    streak++
    longest = Math.max(longest, streak)
    score += amount
    say('Nice!')
    tone(660, 884)
    burst(el)
    if (score === 10) {
      blocked = true
      setTimeout(done, 650)
    }
  }
  function tile(label, click) {
    const b = document.createElement('button')
    b.innerHTML = label
    b.onclick = () => {
      if (!blocked && live()) click(b)
    }
    area.append(b)
    return b
  }
  function label(n) {
    return grade === 5 ? (n / 10).toFixed(1) : String(n)
  }
  function eggs() {
    area.className = 'eggLine'
    area.replaceChildren()
    const base = int(0, [4, 12, 52, 90, 200, 75][grade]),
      step = [1, 1, 2, 5, 11, 3][grade]
    let next = 0
    for (const n of mix([0, 1, 2, 3, 4])) {
      const b = tile(icon('egg') + '<span>' + label(base + 1 + n * step) + '</span>', (el) => {
        if (n !== next) {
          say('Find a smaller egg.')
          tone(240)
          return
        }
        el.disabled = true
        next++
        win(el, 1)
        focusNext()
        if (next === 5 && score < 10) {
          blocked = true
          setTimeout(() => {
            if (live()) {
              blocked = false
              eggs()
            }
          }, 500)
        }
      })
      b.ariaLabel = label(base + 1 + n * step)
    }
    const small = [...area.children].sort((a, b) => Number(a.textContent) - Number(b.textContent))[0]
    small.classList.add('demo')
    focusNext()
  }
  function fossils() {
    area.className = 'fossils'
    let first
    const base = int(2, 6),
      factor = int(2, 9)
    const faces = Array.from({ length: 5 }, (_, j) => {
      const a = base + j
      const step = (j % 3) + 1
      if (grade === 5) return [(a / 10).toFixed(1), j % 2 ? a * 10 + '/100' : a + '/10']
      if (grade === 4) return [a + '/12', a * (step + 1) + '/' + 12 * (step + 1)]
      if (grade === 3) return [String(a * factor), j % 2 ? a * factor * 2 + ' ÷ 2' : a + ' × ' + factor]
      if (grade === 2) return [String(a + 20), j % 2 ? a + 20 + step + ' − ' + step : a + 10 + ' + 10']
      if (grade === 1) return [String(a), j % 2 ? a + step + ' − ' + step : a - step + ' + ' + step]
      return [String(a), '●'.repeat(a)]
    })
    const cards = mix(faces.flatMap((pair, id) => pair.map((text) => ({ id, text }))))
    function hide(b) {
      b.innerHTML = bone
      b.ariaLabel = 'Hidden fossil ' + ([...area.children].indexOf(b) + 1)
      b.classList.remove('up', 'wideFact')
    }
    cards.forEach(({ id, text }) => {
      const b = tile('', (el) => {
        if (first?.el === el) return
        revealFossil(el, text)
        if (text.startsWith('●')) {
          el.innerHTML =
            '<svg viewBox="0 0 50 40">' +
            Array.from(
              text,
              (_, i) =>
                '<circle fill="#075b6c" cx="' +
                (5 + 10 * (i % 5)) +
                '" cy="' +
                (10 + 18 * Math.floor(i / 5)) +
                '" r="4"/>',
            ).join('') +
            '</svg>'
          el.ariaLabel = text.length + ' dots'
        } else el.ariaLabel = text
        if (p.autoRead) speak(el.ariaLabel)
        if (!first) {
          first = { el, id }
          tone(392)
          return
        }
        const prev = first
        first = null
        if (prev.id === id) {
          prev.el.disabled = el.disabled = true
          win(el, 2)
          focusNext()
        } else {
          blocked = true
          say('Remember their spots.')
          setTimeout(() => {
            if (live()) {
              hide(prev.el)
              hide(el)
              blocked = false
            }
          }, 1050)
        }
      })
      hide(b)
    })
    area.firstChild.classList.add('demo')
    focusNext()
  }
  function spikes() {
    area.className = 'spikes'
    area.replaceChildren()
    const symbols = ['●', '▲', '★', '■'],
      colors = ['#007db2', '#c54408', '#8551ce', '#048054']
    const count = grade < 1 ? 2 : grade < 3 ? 3 : 4
    const palette = mix(Array.from({ length: count }, (_, i) => i))
    const rule = (
      grade < 1
        ? [0, 1]
        : grade < 3
          ? [
              [0, 1, 2],
              [0, 0, 1],
              [0, 1, 1],
            ][int(0, 2)]
          : [
              [0, 1, 2, 1],
              [0, 1, 0, 2],
              [0, 1, 2, 3],
              [0, 0, 1, 2],
            ][int(0, 3)]
    ).map((i) => palette[i])
    const size = rule.length * 2 + int(0, 1),
      target = rule[size % rule.length]
    const glyph = (i) => '<span style="color:' + colors[i] + '">' + symbols[i] + '</span>'
    const shapeNames = ['circle', 'triangle', 'star', 'square']
    $('#sayGame').onclick = () =>
      speak(
        instruction +
          ' ' +
          Array.from({ length: size }, (_, i) => shapeNames[rule[i % rule.length]]).join(', ') +
          '. What comes next?',
      )
    const line = document.createElement('div')
    line.className = 'train'
    line.innerHTML =
      Array.from({ length: size }, (_, i) => glyph(rule[i % rule.length])).join('') + '<b>?</b>'
    Array.from(line.children).forEach((plate, i) => {
      const arc = Math.sin((Math.PI * i) / size)
      plate.style.height = 2.05 + arc * 0.82 + 'rem'
      plate.style.transform = 'rotate(' + (i / size - 0.5) * 30 + 'deg)'
    })
    line.insertAdjacentHTML('beforeend', stego)
    area.append(line)
    for (let i = 0; i < count; i++)
      tile(glyph(i), (el) => {
        if (i !== target) {
          say('Look for the repeat.')
          el.disabled = true
          tone(247)
          focusNext()
          return
        }
        line.querySelector('b').innerHTML = glyph(i)
        win(el, 2)
        blocked = true
        if (score < 10)
          setTimeout(() => {
            if (live()) {
              blocked = false
              spikes()
            }
          }, 650)
      }).ariaLabel = shapeNames[i]
    focusNext()
  }
  say()
  if (order) eggs()
  else if (pairs) fossils()
  else spikes()
}

// The puzzle plates follow the curve of the illustrated back.
const stego = `<svg class="stego" aria-hidden="true" viewBox="0 0 350 90">
<defs><linearGradient id="limeSkin" x2="0" y2="1"><stop stop-color="#ccfa57"/><stop offset="1" stop-color="#4fc751"/></linearGradient></defs>
<ellipse cx="179" cy="81" rx="130" ry="6" fill="#072d33" opacity=".55"/>
<g stroke="#174239" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">
<path fill="#299c52" d="M105 48L105 74Q110 82 135 77L130 47M206 48L206 74Q208 79 233 76L230 43"/>
<path fill="url(#limeSkin)" d="M3 37Q33 53 58 20Q75 1 141 4L241 6Q270 7 294 38L304 52Q266 73 181 70L111 65Q26 70 3 37Z"/>
<path fill="#ffe48c" stroke="none" d="M103 49Q218 61 283 40L288 54Q228 81 103 62"/>
<path fill="url(#limeSkin)" d="M79 36Q68 57 71 74Q85 85 106 77L102 56M240 42Q235 56 243 78Q260 86 277 77L275 54"/>
<path fill="#fff4ca" d="M80 78q3 -10 9 1q5 -10 9 0M252 79q5 -10 10 1q5 -10 10 -1"/>
<path fill="#fb6530" d="M274 41L236 19 242 32 226 36 264 52Q281 68 301 51L291 34Z"/>
<path fill="url(#limeSkin)" d="M276 50C251 34 271 -2 305 1Q329 -2 333 21Q350 23 347 39C342 65 290 64 276 50Z"/>
<path fill="#fff0b3" stroke="none" d="M293 37Q320 42 345 34Q341 58 313 57Q296 55 293 37"/>
<g fill="white"><ellipse cx="293" cy="23" rx="11" ry="14"/><ellipse cx="317" cy="18" rx="8" ry="11"/></g>
<g fill="#252039" stroke="none"><ellipse cx="296" cy="24" rx="7" ry="10"/><ellipse cx="319" cy="18" rx="5" ry="8"/><circle cx="332" cy="30" r="2"/><circle cx="341" cy="29" r="2"/></g>
<path fill="#ff7685" d="M298 39Q321 45 339 38Q319 62 298 39Z"/>
</g><g fill="white"><circle cx="294" cy="19" r="3.5"/><circle cx="318" cy="14" r="2.5"/></g>
<ellipse cx="283" cy="38" rx="7" ry="4" fill="#ff9d67"/>
<g fill="#44ad49"><circle cx="116" cy="22" r="8"/><circle cx="138" cy="30" r="5"/><circle cx="204" cy="24" r="9"/><circle cx="220" cy="33" r="4"/></g>
<path fill="none" d="M78 19Q102 9 166 11" stroke="#f1ffa9" stroke-width="4" stroke-linecap="round"/>
</svg>`
