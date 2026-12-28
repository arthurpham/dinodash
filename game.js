const $ = (s) => document.querySelector(s),
  main = $('main'),
  modal = $('dialog'),
  content = $('#content')
const paths = {
  talk: '<path d="M5 5H35Q39 5 39 10V27Q39 31 35 31H19L9 38V31H5Q1 31 1 26V10Q1 5 5 5" fill="#93edcb"/><circle cx="11" cy="16" r="1.8"/><circle cx="29" cy="16" r="1.8"/><path d="M13 21Q20 28 27 21" fill="none"/>',
  coin: '<circle cx="20" cy="20" r="18" fill="#ffb41b"/><circle cx="20" cy="19" r="14" fill="#ffdc35" stroke="#ff9532"/><path d="M20 10L27 19 20 28 13 19Z" fill="#fff18a" stroke="#f49a18"/><path stroke="white" d="M8 13Q10 8 16 7"/>',
  star: '<path fill="#ffcf22" d="M17 5Q20 0 23 5L27 13 36 14Q41 15 37 20L30 26 32 35Q32 40 27 37L20 33 12 37Q7 40 8 34L10 26 3 19Q0 15 5 14L14 13Z"/><path stroke="#fff498" d="M9 17L16 16 20 8"/>',
  egg: '<path fill="#fff5cc" d="M20 1C10 1 3 18 4 26C6 43 35 44 36 25C36 16 29 1 20 1Z"/><g fill="#3fc384" stroke="none"><circle cx="16" cy="11" r="4"/><circle cx="27" cy="21" r="6"/><circle cx="13" cy="28" r="5"/><circle cx="24" cy="34" r="2"/></g>',
  audio:
    '<path d="M4 15H11L21 6V34L11 25H4Z" fill="#21b6ea"/><path d="M27 14Q33 20 27 26M32 9Q43 20 32 31" stroke-width="3.4" fill="none"/>',
  mute: '<path d="M4 15H11L21 6V34L11 25H4Z"/><path d="M27 15L37 25M37 15L27 25" stroke-width="4"/>',
  gear: '<path fill="#61cae3" d="M16 3H24L25 8 29 10 34 9 38 16 34 20 34 23 37 27 33 34 27 32 25 33 24 38H16L15 33 11 31 6 33 2 26 6 22 6 18 2 14 6 7 11 9 15 8Z"/><circle cx="20" cy="20" r="6" fill="white"/>',
  bulb: '<path fill="#ffcd23" d="M15 30C15 23 8 24 8 16A12 12 0 0 1 32 16C32 24 25 23 25 30Z"/><path d="M16 34H24M18 37H22M20 29V20L16 16M20 20L24 16"/><path stroke="white" d="M13 15Q13 11 17 10"/>',
  user: '<circle cx="20" cy="20" r="18" fill="#44bcfd"/><circle cx="20" cy="15" r="7" fill="white"/><path d="M7 32Q20 13 33 32Q20 44 7 32" fill="white"/>',
  swap: '<path d="M4 13H35L27 5M36 27H5L13 35" fill="none" stroke-width="4"/>',
  map: '<path fill="#ffdd78" d="M3 9L14 4 26 9 37 4V31L26 36 14 31 3 36Z"/><path d="M14 4V31M26 9V36" stroke="#cf9434"/><path d="M9 24Q12 12 21 20L30 14" stroke-dasharray="2 4" fill="none"/><path d="M26 12L34 18M34 12L26 18" stroke="#ed5431" stroke-width="3"/>',
}
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#112f49" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
  paths[k] +
  '</svg>'
document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)))
const worlds = ['Jungle', 'Sunset', 'Moonlight'],
  scenes = ['scene.svg', 'sunset.svg', 'night.svg']
const names = [
  'Sprout',
  'Scout',
  'Rosie',
  'Mango',
  'Splash',
  'Lilac',
  'Frost',
  'Ember',
  'Bubble',
  'Lemon',
  'Berry',
  'Mint',
]
function portrait(n) {
  return (
    '<img alt="' +
    names[n] +
    '" src="' +
    ['dino.svg', 'blue.svg', 'pink.svg', 'horn.svg', 'glide.svg', 'plates.svg'][n % 6] +
    '" style="filter:hue-rotate(' +
    [0, 0, 0, -64, -40, 279, 93, 155, 30, -34, 66, 170][n] +
    'deg)">'
  )
}
let data = readLocal() || { current: 0, sound: true, kids: [fresh(0)] }
let closingPanel = false
let awaitingLoad = !storage
let p = data.kids[data.current],
  busy = false,
  ctx,
  runFrame
function save() {
  try {
    // Preserve changes made to other players in a different tab.
    const saved = readLocal()
    if (!storage) return
    if (awaitingLoad) {
      awaitingLoad = false
      if (saved) {
        data = saved
        p = data.kids[data.current]
        if (modal.open) closePanel()
        stopRun()
        draw(false)
        return
      }
    }
    if (saved)
      saved.kids.forEach((kid, i) => {
        if (i !== data.current) data.kids[i] = kid
      })
    if (storage) localStorage.setItem(key, JSON.stringify(data))
  } catch {
    storage = false
  }
}
function stopRun() {
  main.classList.remove('popping')
  $('#jump').hidden = false
  $('#run').onpointerdown = null
  cancelAnimationFrame(runFrame)
  $('#run').hidden = true
  main.classList.remove('running')
  document.querySelectorAll('.prize').forEach((e) => e.remove())
  $('#jumper').style.transform = ''
}
function followLocal() {
  const saved = readLocal()
  if (!saved || !saved.kids[data.current]) return
  const changed = JSON.stringify(p) !== JSON.stringify(saved.kids[data.current])
  const rosterChanged = saved.kids.length !== data.kids.length
  data.sound = saved.sound
  if (!changed) {
    saved.kids.forEach((kid, i) => {
      if (i !== data.current) data.kids[i] = kid
    })
    if (rosterChanged && modal.open && $('#addPlayer')) $('#profile').click()
    hud()
    return
  }
  // If another tab hatched this egg, do not award a second bonus.
  if (!$('#run').hidden) stopRun()
  if (modal.open) closePanel()
  data.kids = saved.kids
  p = data.kids[data.current]
  if (!busy) draw(false)
}
window.addEventListener('storage', (e) => {
  if (e.key === key) followLocal()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) followLocal()
})
function tone(...notes) {
  if (!data.sound || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + i * 0.1
      osc.frequency.value = f
      g.gain.setValueAtTime(0.001, t)
      g.gain.linearRampToValueAtTime(0.065, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.23)
      osc.connect(g).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.24)
    })
  } catch {}
}
function speak(str) {
  if (!window.speechSynthesis) return
  speechSynthesis.cancel()
  const msg = new SpeechSynthesisUtterance(
    str
      .replaceAll('?/', 'what over ')
      .replaceAll('/', ' over ')
      .replaceAll('−', ' minus ')
      .replaceAll('×', ' times ')
      .replaceAll('÷', ' divided by ')
      .replaceAll('+', ' plus ')
      .replaceAll('=', ' equals '),
  )
  msg.lang = 'en-US'
  msg.rate = 0.83
  speechSynthesis.speak(msg)
}
function hud() {
  $('#cash').textContent = p.coins
  $('#player').textContent = p.name
  $('#track').innerHTML =
    Array.from(
      { length: 5 },
      (_, i) => '<i class="' + (p.stars <= i ? 'off' : '') + '">' + icon('star') + '</i>',
    ).join('') +
    '<i>' +
    icon('egg') +
    '</i>'
  $('#track').ariaLabel = p.stars + ' of 5 stars toward an egg'
  $('#stage').textContent = worlds[p.world] + ' • ' + p.round
  $('#sound').innerHTML = '<i>' + icon(data.sound ? 'audio' : 'mute') + '</i>'
  $('#sound').ariaLabel = data.sound ? 'Mute effects' : 'Enable effects'
}
function draw(write = true) {
  hud()
  $('#land').style.backgroundImage = 'url("' + scenes[p.world] + '")'
  $('#jumper').className = 'species' + (p.skin % 6)
  $('#jumper').innerHTML = portrait(p.skin) + costume(p.gear)
  const q = (p.q ??= Trail.next(p))
  const problem = $('#problem')
  $('#nudge').hidden = true
  problem.setAttribute('aria-label', q.speech || q.prompt)
  const facts = q.strand === undefined
  const equation = facts || (!q.art && /^[0-9.]+ [×÷+−] [0-9.]+$/.test(q.prompt))
  problem.className = equation ? 'equation' : q.art ? 'illustrated' : 'word'
  $('#expression').textContent = q.prompt
  if (q.art) $('#expression').insertAdjacentHTML('beforeend', q.art)
  if (
    q.art &&
    (q.skill === 'Tell time' ||
      q.skill === 'Volume and coordinates' ||
      q.skill === 'Area and perimeter' ||
      q.prompt === 'What time is it?')
  )
    problem.classList.add('diagram')
  $('#problem strong').innerHTML = equation ? '= <em>?</em>' : ''
  problem.style.fontSize =
    (equation
      ? Math.min(3.32, 29 / (q.prompt.length + 3))
      : q.art
        ? 1.16
        : q.prompt.length > 36
          ? 1.18
          : q.prompt.length > 20
            ? 1.4
            : 1.8) + 'rem'
  $('#practice').textContent = facts ? 'Facts ▾' : (q.grade ? 'Grade ' + q.grade : 'Grade K') + ' ▾'
  $('#practice').ariaLabel = 'Choose practice · ' + (q.skill || 'Math')
  $('#answers').replaceChildren()
  for (const value of q.choices) {
    const b = document.createElement('button')
    b.textContent = value
    b.disabled = q.misses?.includes(value) || false
    if (String(value).length >= 4) b.style.fontSize = Math.min(2.1, 11 / String(value).length) + 'rem'
    b.onclick = () => choose(value, b)
    $('#answers').append(b)
  }
  if (write) save()
  if (p.stars >= 5) egg()
  else if (p.autoRead && !modal.open && !closingPanel && !busy) readQuestion()
}
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
function burst(el) {
  if (reduced) return
  const r = el.getBoundingClientRect()
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      s = document.createElement('i')
    s.className = 'dust'
    s.innerHTML = icon('star')
    s.style.left = r.x + r.width / 2 + 'px'
    s.style.top = r.y + r.height / 2 + 'px'
    main.append(s)
    s.animate(
      [
        { transform: 'scale(.4)' },
        {
          transform: 'translate(' + Math.cos(a) * 135 + 'px,' + Math.sin(a) * 135 + 'px) rotate(170deg)',
          opacity: 0,
        },
      ],
      600,
    ).onfinish = () => s.remove()
  }
}
function choose(value, b) {
  if (busy || modal.open || !$('#run').hidden) return
  if (p.stars >= 5) return egg()
  const keyboard = document.activeElement === b && b.matches(':focus-visible')
  const q = p.q
  if (!Trail.answer(p, q, value).correct) {
    ;(q.misses ??= []).push(value)
    b.disabled = true
    tone(247, 196)
    save()
    if (q.misses.length === 1) {
      if (!reduced)
        b.animate(
          [
            { transform: 'translateX(-6px)' },
            { transform: 'translateX(6px)' },
            { transform: 'translateX(0)' },
          ],
          240,
        )
      $('#nudge').textContent = q.hint
      $('#nudge').hidden = false
      if (p.autoRead) speak(q.hint)
      if (keyboard) $('#answers button:enabled').focus()
    } else showHint(true)
    return
  }
  $('#nudge').hidden = true
  busy = true
  p.stars++
  p.coins++
  p.q = Trail.next(p)
  save()
  hud()
  burst(b)
  if ($('#problem').className === 'equation') {
    $('#problem').style.fontSize = Math.min(3.32, 28 / (q.prompt.length + 2 + String(value).length)) + 'rem'
    $('#problem strong').textContent = '= ' + value
  }
  b.classList.add('winner')
  $('#praise').textContent = ['Great!', 'Nice!', 'Awesome!', 'Super!', 'Egg time!'][p.stars - 1]
  if (!reduced)
    $('#jumper').animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(-22%) rotate(-6deg)' },
        { transform: 'translateY(0)' },
      ],
      550,
    )
  tone(523, 659, 784)
  setTimeout(() => {
    busy = false
    $('#praise').textContent = ''
    draw()
    if (keyboard && !modal.open) $('#answers button:enabled')?.focus()
  }, 900)
}
function show(title, html, locked = false) {
  modal.className = ''
  $('#close').hidden = locked
  modal.oncancel = (e) => {
    if (locked) e.preventDefault()
  }
  content.innerHTML = '<h2>' + title + '</h2>' + html
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
const btn = (id, label, cls = 'primary') =>
  '<button id="' + id + '" class="' + cls + '">' + label + '</button>'
function closePanel() {
  closingPanel = modal.open
  modal.close()
  window.speechSynthesis?.cancel()
}
$('#close').onclick = closePanel
modal.onclose = () => {
  closingPanel = false
  if (modal.open) return
  window.speechSynthesis?.cancel()
  if (busy || !$('#run').hidden) return
  if (p.autoRead && p.stars < 5) readQuestion()
  if (p.stars >= 5) egg()
  else if (
    document.activeElement === document.body ||
    document.activeElement.matches(':disabled') ||
    modal.contains(document.activeElement)
  )
    $('#answers button:enabled')?.focus({ preventScroll: true })
}
function showHint(retry = false) {
  if (busy) return
  const q = p.q
  q.helped = true
  save()
  const clue = q.misses?.length >= 2 && q.example ? q.example : q.hint
  show(
    retry ? 'Try again!' : 'A little clue',
    '<p>' +
      q.prompt +
      ($('#problem').classList.contains('equation') ? ' = ?' : '') +
      '</p>' +
      q.visual +
      '<p>' +
      clue +
      '</p>' +
      btn('listen', '<i>' + icon('audio') + '</i> Hear clue', '') +
      btn('back', 'I’m ready!'),
  )
  if (p.autoRead) speak(clue)
  $('#listen').onclick = () => speak((q.speech || q.prompt) + '. ' + clue)
  $('#back').onclick = () => {
    closePanel()
    $('#answers button:enabled')?.focus({ preventScroll: true })
  }
}
$('#hint').onclick = () => showHint()
function readQuestion() {
  if (busy) return
  const q = p.q
  const prompt = $('#problem').classList.contains('equation')
    ? 'What is ' + q.prompt + '?'
    : q.speech.replaceAll('?,', 'blank,')
  const choices = q.choices
    .map((v, i) => ['Top left', 'Top right', 'Bottom left', 'Bottom right'][i] + '. ' + v)
    .join('. ')
  speak((!$('#nudge').hidden ? q.hint + '. ' : '') + prompt + '. ' + choices)
}
$('#read').onclick = readQuestion
$('#sound').onclick = () => {
  data.sound = !data.sound
  save()
  hud()
  tone(659)
}
$('#profile').onclick = () => {
  if (busy) return
  show(
    'Who’s playing?',
    '<div class="grid">' +
      data.kids
        .map((kid, i) =>
          btn(
            'kid' + i,
            portrait(kid.skin) + '<span></span>' + (kid.round - 1) + ' eggs',
            i === data.current ? 'selected' : '',
          ),
        )
        .join('') +
      '</div>' +
      btn('addPlayer', '+ Add player') +
      '<p>Progress stays in this browser.</p>',
  )
  $('#addPlayer').onclick = () => {
    show(
      'New player',
      '<form><input maxlength="10" aria-label="New player name" placeholder="Player ' +
        (data.kids.length + 1) +
        '"><label class="readChoice"><input type="checkbox" id="readChoice">Read to me</label><button class="primary">Start playing</button></form><p>Start small. The puzzles adapt as you play.</p>',
    )
    $('form').onsubmit = (e) => {
      e.preventDefault()
      const i = data.kids.length,
        kid = fresh(i)
      kid.name = $('input').value.trim() || kid.name
      kid.autoRead = $('#readChoice').checked
      data.kids.push(kid)
      data.current = i
      p = kid
      closePanel()
      draw()
    }
  }
  data.kids.forEach((kid, i) => {
    const b = $('#kid' + i)
    b.querySelector('span').textContent = kid.name
    b.onclick = () => {
      data.current = i
      p = data.kids[i]
      closePanel()
      draw()
    }
  })
}
$('#settings').onclick = () => {
  if (busy) return
  show(
    'Player progress',
    '<form><input maxlength="10" aria-label="Player name"><button>Save name</button></form><p>' +
      (p.round - 1) +
      ' eggs hatched</p><p>First tries without hints</p>' +
      Trail.setup(p)
        .tracks.map(
          (t, i) =>
            '<div class="row"><span>' +
            Trail.topics[i] +
            ' · ' +
            (t.level || 'K') +
            '<br>' +
            Trail.skills[i][t.level] +
            '</span><span>' +
            t.right +
            ' / ' +
            t.total +
            '</span></div>',
        )
        .join('') +
      '<p>Arithmetic drills</p>' +
      MathQuest.summary(p.math)
        .map(
          (s) =>
            '<div class="row"><span>' +
            s.skill +
            '<br>' +
            s.level +
            '</span><span>' +
            s.right +
            ' / ' +
            s.total +
            '</span></div>',
        )
        .join('') +
      '<p>Skills get harder as you succeed. Tricky facts come back for practice.</p><p>' +
      (storage ? 'Saved in this browser on this device.' : 'Saving unavailable in this browser.') +
      '</p>' +
      btn('autoRead', 'Read aloud · ' + (p.autoRead ? 'On' : 'Off'), '') +
      btn('how', 'How to play', ''),
  )
  $('#autoRead').onclick = () => {
    p.autoRead = !p.autoRead
    save()
    $('#autoRead').textContent = 'Read aloud · ' + (p.autoRead ? 'On' : 'Off')
    if (p.autoRead) speak('I will read each question for you.')
    else window.speechSynthesis?.cancel()
  }
  $('input').value = p.name
  $('form').onsubmit = (e) => {
    e.preventDefault()
    p.name = $('input').value.trim() || p.name
    save()
    hud()
    closePanel()
  }
  $('#how').onclick = () =>
    show(
      'How to play',
      '<p>Pick your player at the bottom left. Solve five puzzles to hatch an egg. Hints are free!</p><p>Use the grade button to change topics or starting level. Pick a bonus game or hatch right away. Spend coins on new worlds and gear in My dinos. Pick a buddy in My dinos.</p><p>Take a break after any round. This browser saves your place automatically.</p>',
    )
}
function gallery(map) {
  if (busy) return
  const list = map ? worlds : names,
    owned = map ? p.maps : p.owned,
    prop = map ? 'world' : 'skin'
  show(
    map ? 'Worlds' : 'My dinos',
    map ? '<p>' + p.coins + ' coins to spend</p>' : '<p>Hatch eggs to meet new dinos!</p>',
  )
  const grid = document.createElement('div')
  grid.className = 'grid'
  content.append(grid)
  if (!map) {
    grid.insertAdjacentHTML('beforebegin', btn('dressUp', 'Dino gear · ' + p.coins + ' coins'))
    $('#dressUp').onclick = wardrobe
  }
  list.forEach((name, i) => {
    const b = document.createElement('button'),
      cost = i * 10,
      have = owned.includes(i)
    b.innerHTML =
      (map ? '<img style="width:100%;border-radius:.5rem" src="' + scenes[i] + '">' : portrait(i)) +
      name +
      (have ? '' : map ? ' · ' + cost + ' coins' : ' · Egg ' + i)
    if (p[prop] === i) b.className = 'selected'
    b.disabled = !have && (!map || p.coins < cost)
    b.onclick = () => {
      if (!have) {
        owned.push(i)
        p.coins -= cost
      }
      p[prop] = i
      closePanel()
      draw()
      tone(523, 784)
    }
    grid.append(b)
  })
}
$('#book').onclick = () => gallery(false)
$('#map').onclick = () => gallery(true)
function egg() {
  bonusMenu()
}
function finish(coins, mode = 'Dash', longest = null) {
  if (p.stars < 5) return
  const latest = readLocal()?.kids[data.current]
  if (latest && latest.round > p.round) {
    followLocal()
    return
  }
  const record = mode && coins > (p[mode] || 0)
  const bestKey = mode + 'Streak'
  if (longest !== null) p[bestKey] = Math.max(longest, Number(p[bestKey]) || 0)
  if (mode) p[mode] = Math.max(coins, p[mode] || 0)
  stopRun()
  const n = p.round % names.length,
    found = !p.owned.includes(n)
  if (found) p.owned.push(n)
  p.stars = 0
  p.round++
  p.coins += coins
  save()
  hud()
  show(
    found ? 'Meet ' + names[n] + '!' : names[n] + ' is here!',
    '<div class="reward">' +
      portrait(n) +
      '</div>' +
      (longest !== null
        ? '<p>' + mode + ' · ' + longest + ' in a row · Best ' + p[bestKey] + '</p>'
        : mode
          ? '<p>' +
            (coins === 10 ? 'Perfect 10! ' : record ? 'New best! ' : '') +
            mode +
            ' best · ' +
            p[mode] +
            '/10</p>'
          : '') +
      '<p>5 math coins + ' +
      coins +
      ' bonus coins</p>' +
      btn('equip', 'Play with ' + names[n]) +
      btn('same', 'Keep ' + names[p.skin], '') +
      '<p>Progress saved' +
      (storage ? ' · Good time for a break!' : ' in memory only') +
      '</p>',
    true,
  )
  content.insertAdjacentHTML('beforeend', btn('buyGear', 'Dino gear · ' + p.coins + ' coins', ''))
  $('#buyGear').onclick = () => {
    closePanel()
    draw()
    wardrobe()
  }
  $('#equip').onclick = () => {
    p.skin = n
    closePanel()
    draw()
  }
  $('#same').onclick = () => {
    closePanel()
    draw()
  }
  tone(523, 659, 784, 1046)
}
function startPop() {
  closePanel()
  main.classList.add('running', 'popping')
  $('#jump').hidden = true
  $('#run').hidden = false
  let elapsed = 0,
    last = performance.now(),
    coins = 0,
    spawned = 0
  $('#skip').onclick = () => finish(coins, 'Pop')
  function frame(t) {
    elapsed += Math.min(0.05, (t - last) / 1000)
    last = t
    if (spawned < 10 && elapsed > spawned * 1.08 + 0.25) {
      const b = document.createElement('button')
      b.className = 'prize bubble'
      b.ariaLabel = 'Pop coin'
      b.innerHTML = icon('coin')
      b.style.left = 13 + ((spawned * 31 + p.round * 13) % 74) + '%'
      b.style.top = 39 + ((spawned * 61 + p.round * 11) % 44) + '%'
      b.onclick = () => {
        coins++
        tone(660, 990)
        burst(b)
        b.remove()
      }
      $('#run').append(b)
      const a = b.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.8)' },
          { transform: 'translate(-50%,-50%)', offset: 0.18 },
          { transform: 'translate(-50%,-50%) translateY(-15vh)' },
        ],
        { duration: 3200, fill: 'forwards' },
      )
      a.onfinish = () => b.remove()
      spawned++
    }
    $('#distance').textContent = 'Pop!  ' + coins + ' / 10'
    if (elapsed > 13.5 || coins === 10) finish(coins, 'Pop')
    else runFrame = requestAnimationFrame(frame)
  }
  runFrame = requestAnimationFrame(frame)
}
function startRun() {
  closePanel()
  main.classList.add('running')
  $('#run').hidden = false
  $('#jumper img').src += '#run'
  $('#jumper').className = 'species' + (p.skin % 6)
  let elapsed = 0,
    last = performance.now(),
    jumpAt = -1,
    coins = 0
  const speed = 0.44 + Math.min(0.16, (p.round - 1) * 0.012)
  const spacing = 1.26 - Math.min(0.24, (p.round - 1) * 0.016)
  const prizes = Array.from({ length: 10 }, (_, i) => {
    const el = document.createElement('i')
    el.className = 'prize'
    el.innerHTML = icon('coin')
    $('#run').append(el)
    const pattern = ['0110110110', '0101010101', '1001101001', '1101011011', '0010111001'][(p.round - 1) % 5]
    const high = pattern[i] === '1'
    let rock
    if (high) {
      rock = document.createElement('i')
      rock.className = 'prize rock'
      rock.innerHTML =
        '<svg viewBox="0 0 60 45"><path d="M3 40L12 14 33 5 49 14 57 40Z" fill="#996657" stroke="#382938" stroke-width="4"/><path d="M13 16L33 8 43 15 22 21Z" fill="#f6bf80"/><path d="M22 21L43 15 53 37 30 37Z" fill="#653f42"/></svg>'
      $('#run').append(rock)
    }
    return { el, rock, time: 1.9 + i * spacing, high }
  })
  function jump() {
    if (elapsed - jumpAt < 0.77) return
    jumpAt = elapsed
    tone(330, 494)
  }
  $('#run').onpointerdown = (e) => {
    if (e.target !== $('#skip')) jump()
  }
  $('#jump').textContent = 'Jump over rocks!'
  $('#jump').onclick = (e) => {
    if (!e.detail) jump()
  }
  $('#skip').onclick = () => finish(coins)
  let airborne = false
  function frame(t) {
    elapsed += Math.min(0.05, (t - last) / 1000)
    last = t
    const phase = Math.min(1, (elapsed - jumpAt) / 0.77),
      height = Math.sin(phase * Math.PI) * 0.27
    $('#jumper').style.transform = 'translateY(' + -height * innerHeight + 'px)'
    $('#distance').textContent = 'Coins  ' + coins + ' / 10 · Best ' + (p.Dash || 0)
    if (airborne && phase === 1 && !reduced)
      $('#jumper').animate([{ scale: '1.08 .85' }, { scale: '1 1' }], 175)
    airborne = phase < 1
    const mid = $('#hero').offsetHeight * 0.5
    for (const item of prizes) {
      const dx = (item.time - elapsed) * speed,
        y = item.high ? 0.255 + Math.cos(dx * 8) * 0.025 : 0.025
      if (item.rock?.isConnected) {
        item.rock.style.left = 'calc(' + (19 + dx * 100) + '% - 1.45rem)'
        if (dx < -0.24) item.rock.remove()
        if (dx < 0.02 && dx > -0.02 && !item.passed) {
          item.passed = true
          if (height < 0.08) {
            if (coins > 0) {
              coins--
              $('#praise').textContent = '−1 coin'
              setTimeout(() => {
                if ($('#praise').textContent === '−1 coin') $('#praise').textContent = ''
              }, 640)
            }
            tone(180, 150)
            if (!reduced)
              $('#jumper').animate([{ rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '0deg' }], 300)
          }
        }
      }
      if (!item.el.isConnected) continue
      if (dx < -0.3) {
        item.el.remove()
        continue
      }
      item.el.style.left = 'calc(' + (19 + dx * 100) + '% - 1.45rem)'
      item.el.style.bottom = 'calc(' + (23 + y * 100) + '% + ' + mid + 'px - 1.45rem)'
      if (Math.abs(dx) < 0.074 && Math.abs(height - y) < 0.102) {
        coins++
        tone(880, 1175)
        burst(item.el)
        item.el.remove()
      }
    }
    if (elapsed > 2.65 + 9 * spacing) finish(coins)
    else runFrame = requestAnimationFrame(frame)
  }
  runFrame = requestAnimationFrame(frame)
}
document.addEventListener('keydown', (e) => {
  if (
    !$('#run').hidden &&
    !$('#jump').hidden &&
    ['Space', 'ArrowUp'].includes(e.code) &&
    e.target !== $('#skip')
  ) {
    e.preventDefault()
    if (!e.repeat) $('#jump').click()
  }
})

$('#practice').onclick = () => {
  if (busy) return
  const t = Trail.setup(p)
  let start = null,
    focus = t.focus
  show(
    'Practice trail',
    '<p>Starting level</p><div id="levels"></div><p>What shall we practice?</p><div id="topics"></div><small id="choice"></small>' +
      btn('apply', 'Let’s play!'),
  )
  function render() {
    $('#levels').replaceChildren()
    $('#topics').replaceChildren()
    function option(box, label, selected, action) {
      const b = document.createElement('button')
      b.textContent = label
      b.setAttribute('aria-pressed', selected)
      b.onclick = action
      $(box).append(b)
    }
    option('#levels', 'Auto', start === null, () => {
      start = null
      render()
    })
    for (let g = 0; g <= 5; g++)
      option('#levels', g || 'K', start === g, () => {
        start = g
        if (focus === -2) focus = -1
        render()
      })
    ;['Mixed trail', ...Trail.topics, 'Arithmetic drills'].forEach((label, j) => {
      const i = j === 6 ? -2 : j - 1
      option('#topics', label, focus === i, () => {
        focus = i
        if (i === -2) start = null
        render()
      })
    })
    $('#choice').textContent =
      focus === -2
        ? 'The original four operations, at your pace.'
        : (focus >= 0 ? Trail.skills[focus][start ?? t.tracks[focus].level] + '. ' : '') +
          (start === null
            ? 'Continue at your own levels.'
            : 'Start at ' + Trail.grade(start) + '. Difficulty keeps adapting.')
  }
  render()
  $('#apply').onclick = () => {
    if (start !== null)
      t.tracks.forEach((track, i) => {
        if (focus === -1 || focus === i) {
          Trail.reset(track, start)
        }
      })
    if (focus !== t.focus || start !== null) {
      t.focus = focus
      t.bag = []
      delete p.q
    }
    closePanel()
    draw()
  }
}
// Recover the active learner without resetting other players or their collections.
try {
  draw()
} catch (error) {
  try {
    localStorage.setItem(key + '.recovery', localStorage.getItem(key))
  } catch {
    storage = false
  }
  console.warn('Recovering an unreadable practice session.', error)
  delete p.q
  delete p.trail
  p.math = MathQuest.fresh()
  draw()
}
