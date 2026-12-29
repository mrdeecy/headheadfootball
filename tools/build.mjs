// Builds dist/index.html, the whole game in one file. Usage: node tools/build.mjs
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const at = (...p) => path.join(root, ...p)
const extra = [path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Blood', 'bin'), 'C:\\Program Files\\LLVM\\bin']
// Windows spells it "Path", so change whichever name is in use.
const name = Object.keys(process.env).find(k => k.toUpperCase() === 'PATH')
const env = { ...process.env, [name]: [...extra, process.env[name]].join(path.delimiter) }

fs.mkdirSync(at('dist'), { recursive: true })
const wasm = at('dist', 'thfc.wasm')
fs.rmSync(wasm, { force: true })
execFileSync('blood', ['build', '.', '--target', 'wasm32-unknown-unknown', '--emit', 'cdylib', '--release', '-o', wasm], { cwd: root, env, stdio: 'inherit' })

const read = f => fs.readFileSync(at('web', f), 'utf8')
// The recordings, by the number of their sound. The ball's are WAV files, since an mp3 begins with a silence.
const recorded = Object.entries({
  1: 'stadium-crowd.mp3', 9: 'victory-crowd.mp3', 10: 'missed-goal.mp3', 53: 'goal-celebration.mp3',
  2: 'kick-one.wav', 3: 'kick-two.wav', 4: 'ball-head.wav', 58: 'ball-grass.wav',
}).map(([id, file]) => `${id}: '${fs.readFileSync(at('assets', 'sounds', file)).toString('base64')}'`)
const code = `const RECORDED = { ${recorded.join(', ')} }\nconst WASM = '${fs.readFileSync(wasm).toString('base64')}'\n${read('host.js')}\n${read('main.js')}`
// The tab's icon is in the page too: the picture as drawn, and small dots for browsers that cannot draw it.
const icon = f => fs.readFileSync(at('web', f)).toString('base64')
const page = read('index.html').replace('/*GAME*/', () => code)
  .replace('/*ICON_PNG*/', () => icon('icon.png')).replace('/*ICON_SVG*/', () => icon('icon.svg'))
fs.writeFileSync(at('dist', 'index.html'), page)
console.log(`dist/index.html: ${Math.round(page.length / 1024)} KB`)
