// Plays both modes, a cup match and a phone in a real Chrome with real keys and touches, takes pictures, and fails on
// any error.
// Usage: node tools/check.mjs [outDir]
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch, sleep } from './chrome.mjs'
import { faultsInGuide } from './guide.mjs'

const out = path.resolve(process.argv[2] ?? 'dist/check')
fs.mkdirSync(out, { recursive: true })
const url = pathToFileURL(path.resolve('dist/index.html')).href
const faults = []
const expect = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) faults.push(what) }

// Each mode has a browser of its own: a page in the background is paused.
const browsers = []
/** Looks at the page before every picture: is the canvas showing with nothing on it, and is the ball there? */
const WATCH = `window.SEEN = { early: 0, ball: 0 }; requestAnimationFrame(function look() {
  if (window.THFC?.frames) return
  const c = document.querySelector('canvas'), b = document.querySelector('#loading')
  if (c && getComputedStyle(c).opacity !== '0') SEEN.early++
  if (b && getComputedStyle(b).display !== 'none') SEEN.ball++
  requestAnimationFrame(look)
})`
/** Waits until something is so, and says for how many seconds, or null after `limit` seconds. */
async function until(so, limit) {
  const start = Date.now()
  while (Date.now() - start < limit * 1000) {
    if (await so()) return (Date.now() - start) / 1000
    await sleep(100)
  }
  return null
}

/** One page, with helpers. Every page is checked for errors at the end. */
async function open(name, phone = false) {
  const b = await launch(phone ? { width: 844, height: 390 } : { width: 1920, height: 1080 })
  browsers.push(b)
  const p = await b.newPage(url, { phone, first: WATCH })
  // The menu answers once it has run for a moment, and that takes longer while other browsers start.
  await until(() => p.eval('window.THFC?.frames > 30'), 15)
  await sleep(600)
  const seen = await p.eval('SEEN')
  expect(seen.early === 0 && seen.ball > 0 && await p.eval('getComputedStyle(document.querySelector("canvas")).opacity === "1"'),
    `${name}: only the loading ball shows until the first picture (${JSON.stringify(seen)})`)
  return {
    ...p, name, crashGpu: b.crashGpu,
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
  p.heard = []
  while (await p.playing() && Date.now() - start < limit * 1000) {
    await move()
    const track = await p.eval('THFC.tracks()[0]')
    if (p.heard.at(-1) !== track) p.heard.push(track)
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
  // Still alone: while other browsers start, one look at the page can take longer than the limit.
  const full = await painted(p)
  p.crashGpu().catch(() => {}); await sleep(300)
  const back = await until(async () => await painted(p) > 50, 8)
  expect(full > 50 && back !== null, `the picture comes back when the graphics card forgets it (${full} points, then ${await painted(p)} after ${back} s)`)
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
  music(p)
  await p.see('result')
  await p.tap('Enter', 1500)
  expect(await p.playing(), '1 player: rematch')
  expect(await p.memory() === before, `1 player: memory does not grow (${before} bytes)`)
  // The main theme is music, so it is not among the sounds.
  expect(await p.eval('THFC.sounds()') === 59, '1 player: all 51 sounds and the eight recordings are ready')
  return p
}

/** How many of 60 points along the pitch and the sky are neither black nor bare white. */
const painted = p => p.eval(`(()=>{
  const c=document.querySelector('canvas'),s=document.createElement('canvas');s.width=20;s.height=3
  const q=s.getContext('2d',{willReadFrequently:true});[0.12,0.86,0.97].forEach((y,i)=>q.drawImage(c,0,c.height*y,c.width,2,0,i,20,1))
  const d=q.getImageData(0,0,20,3).data;let n=0
  for(let i=0;i<240;i+=4){const v=d[i]+d[i+1]+d[i+2];if(v>40&&v<750)n++}
  return n})()`)

/** Three pieces in a match, after the menu's theme if that was still fading out. */
function music(p) {
  const three = p.heard.slice(-3)
  expect(new Set(three).size === 3 && (p.heard.length === 3 || p.heard.length === 4 && p.heard[0] === 0), `${p.name}: three pieces of music in the match (${p.heard})`)
}

/** The middle of the rematch button on the result screen, in the game's own 1600 by 900. */
const REMATCH = [800, 444]
const RESUME = [800, 400]
/** The button of the wins and losses in the main menu. */
const RECORD = [936, 716]
/** The pause button, which stays in the corner of a wider window. */
const PAUSE = side => [1544 + side, 50]
/** Where a point of the game is in the window. */
async function at(p, x, y) {
  const [left, top, high, side] = await p.eval('(()=>{const r=document.querySelector("canvas").getBoundingClientRect();return [r.left,r.top,r.height,THFC.side()]})()')
  return [left + (x + side) * high / 900, top + y * high / 900]
}

/** The round arrow on a card, for the mouse and for a finger, and the name beside it as 4060 shades of green. */
const SPIN = (card, finger) => finger ? [466 + card * 1000, 534] : [470 + card * 1000, 528]
const named = (p, card) => p.eval(`(()=>{
  const c=document.querySelector('canvas'),k=c.height/900,s=document.createElement('canvas');s.width=145;s.height=28
  const q=s.getContext('2d',{willReadFrequently:true});q.drawImage(c,(${110 + card * 1000}+THFC.side())*k,506*k,290*k,56*k,0,0,145,28)
  return [...q.getImageData(0,0,145,28).data].filter((_,i)=>i%4===1)})()`)
/** Another name changes a thousand points and more. A change of the page's drawing detail moves only soft edges. */
const other = (a, b) => a.filter((v, i) => Math.abs(v - b[i]) > 60).length > 200
/** One press of the round arrow: another name on this card after the spin, and the same one as before on the other. */
async function spin(p, card, finger) {
  const was = [await named(p, 0), await named(p, 1)]
  const spot = await at(p, ...SPIN(card, finger))
  await (finger ? p.touch(...spot) : p.click(...spot)); await sleep(300)
  await p.see(`spin-${card}`)
  await sleep(1500)
  const now = [await named(p, 0), await named(p, 1)]
  expect(other(now[card], was[card]) && !other(now[1 - card], was[1 - card]), `${p.name}: the round arrow picks another player for card ${card + 1} only`)
}

async function twoPlayers() {
  const p = await open('two')
  await p.click(960, 619)                 // "2 players"
  await sleep(1200)
  await p.see('setup')
  await spin(p, 0, false)
  await spin(p, 1, false)
  await p.click(760, 506); await sleep(300) // one back from the first stadium is RANDOM
  await p.see('random')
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
  // The match was counted once, for two players, and the count is still there when the page opens again.
  const count = await p.eval('localStorage.getItem("top-heavy-fc-record")')
  expect(/^\[0,0,(1,0|0,1)\]$/.test(count), `the match is in the record (${count})`)
  await p.eval('location.reload()').catch(() => {})
  await sleep(500)
  await until(() => p.eval('window.THFC?.frames > 30').catch(() => false), 15)
  expect(await p.eval('JSON.stringify(THFC.record())') === count, 'the record is still there after a reload')
  await p.resize(1920, 1080); await sleep(700)
  await p.click(...await at(p, ...RECORD)); await sleep(1300)
  await p.see('record')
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
  music(p)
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

const [LEFT, RIGHT, JUMP, KICK] = [1, 2, 4, 8]

/** Every stadium and both styles of control, with several fingers at once. */
async function phone() {
  const p = await open('phone', true)
  const side = await p.eval('THFC.side()')
  const spot = (x, y) => at(p, x, y)
  const tap = async (x, y, wait = 400) => { await p.touch(...await spot(x, y)); await sleep(wait) }
  const land = async (id, x, y) => p.land(id, ...await spot(x, y))
  const slide = async (id, x, y) => p.slide(id, ...await spot(x, y))
  /** The buttons the fingers have pressed since this was last asked. */
  const pressed = async () => { await sleep(120); return p.eval('(()=>{const f=THFC.fingers;THFC.fingers=0;return f})()') }
  await tap(861, 570, 1300)
  await p.see('help')
  await tap(535, 820, 1200)
  let most = 0
  // The five stadiums one after the other, and RANDOM after the last.
  for (let i = 0; i < 6; i++) {
    await tap(560, 440, 1300)
    if (i) await tap(981, 380)
    if (i === 1) { await p.see('setup'); await spin(p, 0, true); await spin(p, 1, true) }
    if (i === 5) await p.see('random')
    await tap(800, 756, 1300)
    expect(await p.playing(), `phone: a match starts in ${i < 5 ? `stadium ${i + 1}` : 'a random stadium'}`)
    await sleep(700)
    await p.see(`stadium-${i + 1}`)
    most = Math.max(most, await p.eval('THFC.tracks().length - 1'))
    if (i < 5) { await tap(1532 + side, 62); await tap(1040, 526, 1300) }
  }
  expect(most > 0 && most <= 5, `phone: no more than five pieces of music are kept (${most})`)
  await sleep(1800)
  await pressed()
  await land(1, 448 - side, 786)
  expect(await pressed() === RIGHT, 'phone: the right button runs')
  await land(2, 283 - side, 650); await land(3, 1300, 500)
  expect(await pressed() === RIGHT + JUMP + KICK, 'phone: run, jump and kick at once')
  await p.see('buttons')
  await p.lift(3); await p.lift(2); await slide(1, 118 - side, 800); await sleep(100)
  await pressed()
  expect(await pressed() === LEFT, 'phone: a thumb slides to the other button')
  await p.lift(1); await sleep(100)
  await pressed()
  await tap(1532 + side, 62)
  expect(!(await p.playing()) && await pressed() === 0, 'phone: a tap on pause pauses, and is not a kick')
  await tap(800, 764)
  await p.see('pause')
  await tap(...RESUME)
  expect(await p.playing() && await pressed() === 0, 'phone: "keep playing" is not a kick')
  await tap(1100, 400, 0)
  expect(await pressed() === KICK, 'phone: swipe style, a tap kicks')
  await land(1, 700, 600); await slide(1, 780, 600)
  expect(await pressed() === RIGHT, 'phone: a swipe runs')
  await land(2, 1200, 500); await slide(1, 785, 510)
  expect(await pressed() === RIGHT + JUMP + KICK, 'phone: swipe, run, jump and kick at once')
  await p.see('swipe')
  await p.lift(2); await slide(1, 690, 560); await sleep(100)
  await pressed()
  expect(await pressed() === LEFT, 'phone: swiping back turns round')
  await p.lift(1)
  expect(await p.eval('localStorage.getItem("top-heavy-fc") & 16') === 16, 'phone: the style is remembered')
  // The rest of the match in the swipe style, then out by touch.
  const before = await p.memory()
  const over = await untilOver(p, async () => {
    await land(1, 600, 600); await slide(1, 680, 600); await sleep(350)
    await tap(1200, 500, 60); await slide(1, 600, 590); await sleep(250); await p.lift(1)
  })
  expect(over, 'phone: the match ends in a result')
  music(p)
  await p.see('result')
  await tap(...REMATCH, 1500)
  expect(await p.playing() && await p.memory() === before, 'phone: rematch, and memory does not grow')
  const shown = () => p.eval('!document.querySelector("#turn").hidden')
  expect(!(await shown()), 'phone: no note while it is on its side')
  await p.resize(390, 844); await sleep(500)
  expect(await shown() && !(await p.playing()), 'phone: held upright it asks to be turned, and the match waits')
  await p.see('upright')
  await p.resize(844, 390); await sleep(500)
  expect(!(await shown()), 'phone: the note goes when it is turned')
  return p
}

const missing = faultsInGuide()
expect(!missing.length, `agent.md names every file of the game${missing.map(m => `\n     ${m}`).join('')}`)

try {
  // The second mode starts once the speed has been measured, so that it cannot slow it down.
  const quiet = Promise.withResolvers()
  const one = onePlayer(quiet.resolve)
  one.catch(quiet.reject)
  await quiet.promise
  for (const p of await Promise.all([one, twoPlayers(), cup(), phone()])) {
    expect(p.errors.length === 0, `${p.name}: no console errors ${p.errors.join(' | ')}`)
  }
} finally { await Promise.all(browsers.map(b => b.close())) }
console.log(faults.length ? `${faults.length} checks failed` : `all checks passed; pictures in ${out}`)
process.exit(faults.length ? 1 : 0)
