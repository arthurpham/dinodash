// Bundle the game and artwork into a single file for offline play.
const fs = require('node:fs')
const read = (path) => fs.readFileSync(path, 'utf8')
const uri = (path) =>
  'data:' +
  (path.endsWith('.svg') ? 'image/svg+xml' : 'font/woff2') +
  ';base64,' +
  fs.readFileSync(path).toString('base64')
const css = read('style.css').replace(/url\(([^)]+)\)/g, (_, path) => 'url(' + uri(path) + ')')
const assets = Object.fromEntries(
  ['horn', 'glide', 'plates', 'dino', 'blue', 'pink', 'scene', 'night', 'sunset'].map((name) => [
    name + '.svg',
    uri(name + '.svg'),
  ]),
)
const game = read('game.js').replace(/'(\w+\.svg)'/g, (_, path) => "'" + assets[path] + "'")
const licenses = ['fredoka', 'lilita-one']
  .map((f) => read('node_modules/@fontsource/' + f + '/LICENSE'))
  .join('\n')
// Expose the build revision for deployment checks without changing the game screen.
const revision = process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA || ''
const marker = /^[0-9a-f]{40}$/i.test(revision) ? revision : 'local'
const html = read('index.html')
  .replace('<title>', '<meta name="dinodash-revision" content="' + marker + '"><title>')
  .replace('src="dino.svg"', 'src="' + assets['dino.svg'] + '"')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace(
    /<script src="math.js".*<\/script>/,
    () =>
      '<script>' +
      ['math.js', 'trail.js', 'arcade.js', 'storage.js', 'wardrobe.js'].map(read).join('\n;\n') +
      '</script><script>' +
      game +
      '</script>\n<!--\n' +
      licenses +
      '\n-->',
  )
fs.writeFileSync('Dino Dash.html', html)
fs.writeFileSync('public/index.html', html)
