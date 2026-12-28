// Artwork uses the same coordinate system as the dinosaur sprites.
const outfits = [
  'No gear',
  'Star pin',
  'Bow tie',
  'Flower',
  'Bandana',
  'Sun specs',
  'Snow goggles',
  'Headphones',
  'Explorer lamp',
  'Wizard hat',
  'Pirate hat',
  'Honeybee',
  'Butterfly',
  'Jet pack',
  'Fairy wings',
  'Fire wings',
  'Balloons',
  'Orbit',
  'Royal cape',
]
function overlay(body) {
  return (
    '<svg class="gear" aria-hidden="true" viewBox="0 0 500 464" fill="none" stroke="#17304b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' +
    body +
    '</svg>'
  )
}
function costume(id) {
  const gold = '#ffca2b',
    red = '#f54b59',
    blue = '#37cced',
    purple = '#9b63eb'
  const circle = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
  const path = (d, c) => '<path d="' + d + '" fill="' + c + '"/>'
  const star = (x, y, r) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    r +
    ')">' +
    path('M0 -39L12 -13 40 -10 20 10 25 39 0 25 -25 39 -20 10 -40 -10 -12 -13Z', gold) +
    '</g>'
  const wing = (a, b) =>
    path('M197 289Q87 110 5 149Q13 209 71 222L35 227Q48 270 119 270L91 292Q144 318 197 289Z', a) +
    path('M174 277Q115 209 51 178Q87 229 174 277Z', b)
  let body = ''
  switch (id) {
    case 1:
      body = star(223, 280, 0.95)
      break
    case 2:
      body =
        path('M228 280Q138 207 162 313Q189 325 228 280Q293 340 295 264Q286 238 228 280Z', purple) +
        circle(228, 281, 18, gold)
      break
    case 3:
      for (let i = 0; i < 6; i++)
        body += circle(204 + Math.cos(i * 1.047) * 30, 92 + Math.sin(i * 1.047) * 30, 21, '#ff91ce')
      body += circle(204, 92, 22, gold)
      break
    case 4:
      body =
        path('M168 106Q226 -3 378 42L410 78Q313 49 168 106L111 54 174 60 138 17 200 36Z', red) +
        star(270, 52, 0.58)
      break
    case 5:
    case 6: {
      const c = id === 5 ? gold : blue
      body = path('M158 133L225 116M309 124L337 119', 'none')
      for (const [x, y, r] of [
        [268, 137, 55],
        [375, 112, 39],
      ]) {
        body +=
          circle(x, y, r, c) +
          circle(x, y, r - 9, '#213956cf') +
          path('M' + (x - r / 2) + ' ' + y + 'l20 -20m-4 29 25 -25', 'none').replace(
            '<path',
            '<path stroke="white"',
          )
      }
      break
    }
    case 7:
      body =
        '<path d="M178 140Q149 -12 335 15" stroke-width="26"/><path d="M178 140Q149 -12 335 15" stroke="#54defd" stroke-width="12"/>' +
        circle(169, 156, 42, purple) +
        circle(169, 156, 28, blue) +
        star(169, 156, 0.46)
      break
    case 8:
      body =
        path('M161 111Q254 28 395 43L406 76Q270 57 158 144Z', '#824937') +
        circle(310, 63, 37, gold) +
        circle(310, 63, 24, '#ffffc6')
      break
    case 9:
      body =
        path('M162 65Q251 18 207 -66Q302 -50 358 38L419 52Q331 32 142 100Z', purple) +
        star(261, 6, 0.61) +
        star(212, -67, 0.52)
      break
    case 10:
      body =
        path('M156 97L130 18Q180 47 222 -14Q282 -70 359 0L408 -6 389 56Q263 43 156 97Z', '#293854') +
        star(272, 12, 0.87)
      break
    case 11:
    case 12:
      body =
        '<g class="flutter">' +
        (id === 11
          ? circle(49, 105, 24, 'white') +
            circle(87, 105, 24, 'white') +
            path('M13 133Q45 75 105 123Q121 176 49 169Z', gold) +
            path('M48 116L39 156M70 116L62 165', 'none') +
            circle(91, 134, 4, '#142c40')
          : circle(31, 103, 33, '#f88ae0') +
            circle(98, 92, 36, blue) +
            circle(46, 147, 24, blue) +
            circle(100, 143, 25, '#f88ae0') +
            path('M67 98L76 154M65 101L45 74M65 101L76 62', '#15334d')) +
        '</g>'
      break
    case 13:
      body =
        path('M143 300L13 376 39 320 6 321 92 266Z', gold) +
        path('M79 271L158 192Q222 175 190 239L128 321Z', blue) +
        path('M79 271L128 321 104 330 61 287Z', red) +
        circle(151, 239, 19, 'white')
      break
    case 14:
      body = wing('#a2ffff', '#b195ff')
      break
    case 15:
      body = wing('#ff5f32', gold)
      break
    case 16:
      body =
        path('M13 87L149 231 86 42', 'none') +
        circle(30, 81, 38, red) +
        circle(89, 42, 45, blue) +
        star(89, 42, 0.65)
      break
    case 17:
      body =
        '<g class="flutter"><ellipse cx="277" cy="7" rx="110" ry="23" fill="none" stroke="#ffda32" stroke-width="14"/>' +
        star(200, 25, 0.63) +
        star(386, -5, 0.52) +
        '</g>'
      break
    case 18:
      body =
        path('M210 263Q114 167 8 232Q79 254 35 333Q119 269 210 288Z', purple) +
        path('M35 333Q119 269 210 288', 'none').replace('<path', '<path stroke="#ffcd23" stroke-width="14"') +
        star(187, 274, 0.85)
  }
  return body ? overlay(body) : ''
}
function wardrobe() {
  p.closet ??= [0]
  p.gear ??= 0
  show('Dino gear', '<p>' + p.coins + ' coins · Pick a look</p><div class="grid shop"></div>')
  outfits.forEach((label, id) => {
    const cost = 5 + 5 * Math.floor((id - 1) / 2),
      have = p.closet.includes(id)
    const b = document.createElement('button')
    b.innerHTML =
      '<div class="dress">' +
      portrait(p.skin) +
      costume(id) +
      '</div>' +
      label +
      '<small>' +
      (id === p.gear ? 'Wearing' : have ? 'Wear' : cost + ' coins') +
      '</small>'
    b.disabled = !have && cost > p.coins
    if (id === p.gear) b.className = 'selected'
    b.onclick = () => {
      if (!have) {
        p.coins -= cost
        p.closet.push(id)
      }
      p.gear = id
      closePanel()
      draw()
      tone(523, 659, 880)
      burst($('#jumper'))
    }
    $('.shop').append(b)
  })
}
