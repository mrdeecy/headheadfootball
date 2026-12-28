// Plays both modes and a cup match in a real Chrome with real key presses, takes pictures, and fails on any error.
// Usage: node tools/check.mjs [outDir]
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch, sleep } from './chrome.mjs'

const out = path.resolve(process.argv[2] ?? 'dist/check')
fs.mkdirSync(out, { recursive: true })
const url = pathToFileURL(path.resolve('dist/index.html')).href
const faults = []
const expect = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) faults.push(what) }

// Each mode has a browser of its own: a page in the background is paused.
const browsers = []
/** One page, with helpers. Every page is checked for errors at the end. */
async function open(name) {
  const b = await launch({ width: 1920, height: 1080 })
  browsers.push(b)
  const p = await b.newPage(url)
  await sleep(1200)
  return {
    ...p, name,
    see: n => p.shot(path.join(out, `${name}-${n}.png`)),
    tap: async (k, wait = 250) => { await p.press(k, 50); await sleep(wait) },
    playing: async () => !!(await p.eval('THFC.state() & 4')),
    memory: () => p.eval('THFC.memory()'),
    pointer: () => p.eval('document.querySelector("canvas").style.cursor'),
  }
}

async function untilOver(p, move, limit = 200) {
  const start = Date.now()
  let shots = 0
  while (await p.playing() && Date.now() - start < limit * 1000) {
    await move()
    if (shots < 8 && Date.now() - start > 2000 + shots * 5200) await p.see(`play-${shots++}`)
  }
  await sleep(1500)
  return !(await p.playing())
}

async function onePlayer(measured) {
  const p = await open('one')
  await p.see('title')
  await p.tap('Enter', 1200)
  await p.see('setup')
  for (let i = 0; i < 5; i++) await p.tap('Enter', 150)
  await p.tap('Enter', 900)
  expect(await p.playing(), '1 player: the match starts from the keyboard')
  await sleep(3000)
  const before = await p.memory()
  const speed = await p.frameTimes(6000)
  console.log('     1080p frame times (ms):', JSON.stringify(speed))
  // On a 144 Hz display gaps come in steps of 6.9 ms, so the slowest twentieth may take three steps (20.8 ms).
  expect(speed.fps > 57 && speed.p95 < 22, `1 player: at least 57 pictures a second at 1080p (${speed.fps}, p95 ${speed.p95} ms)`)
  measured()
  await p.press('Escape'); await sleep(400)
  expect(!(await p.playing()), '1 player: Esc pauses')
  await p.see('pause')
  await p.press('Escape'); await sleep(300)
  expect(await p.playing(), '1 player: Esc carries on')
  await p.press('KeyP'); await sleep(300)
  expect(!(await p.playing()), '1 player: P pauses')
  await p.press('KeyP'); await sleep(300)
  expect(await p.playing(), '1 player: P carries on')
  await sleep(2300)
  expect(await p.pointer() === 'none', 'the pointer hides during play')
  await p.point(...await at(p, ...PAUSE(0))); await sleep(200)
  expect(await p.pointer() === '', 'the pointer comes back when the mouse moves')
  await p.see('pause-button')
  await p.click(...await at(p, ...PAUSE(0))); await sleep(400)
  expect(!(await p.playing()), '1 player: the pause button pauses')
  await p.click(...await at(p, ...RESUME)); await sleep(400)
  expect(await p.playing(), '1 player: a click on "keep playing" carries on')
  // Chase the ball badly: forward, kick, back.
  const over = await untilOver(p, async () => {
    await p.press('KeyD', 350); await p.press('Space'); await p.press('KeyW', 150); await p.press('KeyA', 330)
  })
  expect(over, '1 player: the match ends in a result')
  await p.see('result')
  await p.tap('Enter', 1500)
  expect(await p.playing(), '1 player: rematch')
  expect(await p.memory() === before, `1 player: memory does not grow (${before} bytes)`)
  expect(await p.eval('THFC.sounds()') === 24, '1 player: all 24 sounds are ready')
  return p
}

/** The middle of the rematch button on the result screen, in the game's own 1600 by 900. */
const REMATCH = [800, 444]
const RESUME = [800, 400]
/** The pause button, which stays in the corner of a wider window. */
const PAUSE = side => [1544 + side, 50]
/** Where a point of the game is in the window. */
async function at(p, x, y) {
  const [left, top, high, side] = await p.eval('(()=>{const r=document.querySelector("canvas").getBoundingClientRect();return [r.left,r.top,r.height,THFC.side()]})()')
  return [left + (x + side) * high / 900, top + y * high / 900]
}

async function twoPlayers() {
  const p = await open('two')
  await p.click(960, 619)                 // "2 players"
  await sleep(1200)
  await p.see('setup')
  await p.click(1090, 506); await sleep(300) // next stadium
  await p.click(960, 847); await sleep(1200) // "Kick off!"
  expect(await p.playing(), '2 players: the match starts from the mouse')
  await sleep(2800)
  // Player 1 drives forward, player 2 only defends now and then.
  const over = await untilOver(p, async () => {
    await p.down('KeyD'); await sleep(300)
    for (let i = 0; i < 4; i++) { await p.press('Space', 40); await sleep(140) }
    await p.up('KeyD')
    // Someone still hammering kick at the whistle must not start a rematch by accident,
    // but the result does answer to kick after a moment, so stop there.
    if (!(await p.playing())) return
    await p.press('ArrowUp', 100)
    await p.press('KeyA', 500 + Math.random() * 500)
    await p.press('Enter', 40)
  })
  expect(over, '2 players: the match ends in a result, and late kicks do not skip it')
  await p.see('result')
  await p.resize(700, 900); await sleep(500)
  const size = await p.eval('(()=>{const r=document.querySelector("canvas").getBoundingClientRect();return [r.width,r.height]})()')
  expect(Math.abs(size[0] / size[1] - 16 / 9) < 0.01 && size[0] <= 700, `the picture fits a small window (${size})`)
  await p.see('small')
  // Wide windows, up to twice as wide as the game itself, are filled to both sides.
  for (const [w, h] of [[1919, 963], [2560, 1080], [1920, 540]]) {
    await p.resize(w, h); await sleep(700)
    const r = await p.eval('(()=>{const c=document.querySelector("canvas"),r=c.getBoundingClientRect();return [r.left,r.top,r.width,r.height,c.width/r.width,c.height/r.height]})()')
    expect(r[0] === 0 && r[1] === 0 && r[2] === w && r[3] === h, `the picture fills a ${w} by ${h} window`)
    expect(Math.abs(r[4] - r[5]) < 0.005, `nothing is stretched at ${w} by ${h}`)
    await p.see(`wide-${w}`)
  }
  // The result's buttons still answer where they are drawn: the first one is a rematch.
  await p.resize(2560, 1080); await sleep(700)
  await p.click(...await at(p, ...REMATCH)); await sleep(1500)
  expect(await p.playing(), 'the mouse lands on the buttons in a wide window')
  await p.click(...await at(p, ...PAUSE(await p.eval('THFC.side()')))); await sleep(400)
  expect(!(await p.playing()), 'the pause button works in a wide window')
  await p.see('wide-pause')
  return p
}

async function cup() {
  const p = await open('cup')
  await p.tap('ArrowDown'); await p.tap('ArrowDown'); await p.tap('Enter', 1500)
  await p.see('pick')
  for (let i = 0; i < 3; i++) await p.tap('Enter', 300)
  await sleep(1500)
  await p.see('draw')
  await p.tap('Enter', 1500)
  expect(await p.playing(), 'cup: the first round starts from the draw')
  await p.see('count')
  const over = await untilOver(p, async () => {
    await p.press('KeyD', 350); await p.press('Space'); await p.press('KeyW', 150); await p.press('KeyA', 330)
  })
  expect(over, 'cup: the match ends in a result')
  await p.see('result')
  // After a win the draw comes next; after a defeat the same match starts again.
  await p.tap('Enter', 1800)
  if (!(await p.playing())) {
    await p.see('draw-after')
    await p.tap('Enter', 1500)
  }
  expect(await p.playing(), 'cup: the result leads to the next match')
  return p
}

try {
  // The second mode starts once the speed has been measured, so that it cannot slow it down.
  const quiet = Promise.withResolvers()
  const one = onePlayer(quiet.resolve)
  one.catch(quiet.reject)
  await quiet.promise
  for (const p of await Promise.all([one, twoPlayers(), cup()])) {
    expect(p.errors.length === 0, `${p.name}: no console errors ${p.errors.join(' | ')}`)
  }
} finally { await Promise.all(browsers.map(b => b.close())) }
console.log(faults.length ? `${faults.length} checks failed` : `all checks passed; pictures in ${out}`)
process.exit(faults.length ? 1 : 0)
