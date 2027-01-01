// Records what the game really sends to the speakers over a match of two players, and checks the goal clip and the
// end of the match. It measures; it cannot tell how it sounds. Usage: node tools/listen.mjs [everything heard, as json]
import fs from 'node:fs'
import http from 'node:http'
import { launch, sleep } from './chrome.mjs'

let bad = 0
const expect = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad++ }

// Runs before the page: branches the sound off to a meter. Channels: all of it, the clip or the winner's cheer, the music,
// the crowd with its groan, the rest. It also keeps the game's memory, so that the ball can be put somewhere.
const TAP = `(() => {
  const join = AudioNode.prototype.connect, begin = AudioBufferSourceNode.prototype.start
  window.HEARD = { rows: [], starts: [] }
  let into, beds = 0
  const meter = \`registerProcessor('meter', class extends AudioWorkletProcessor {
    constructor() { super(); this.sum = [0, 0, 0, 0, 0]; this.top = 0; this.n = 0 }
    process(ins) {
      for (let k = 0; k < 5; k++) for (const ch of ins[k]) for (const v of ch) {
        this.sum[k] += v * v / 2
        if (!k) this.top = Math.max(this.top, Math.abs(v))
      }
      if (++this.n === 4) {
        this.port.postMessage([currentTime, this.top, ...this.sum.map(s => Math.sqrt(s / 512))])
        this.sum = [0, 0, 0, 0, 0]; this.top = 0; this.n = 0
      }
      return true
    }
  })\`
  AudioNode.prototype.connect = function (to, ...more) {
    if (to instanceof AudioDestinationNode) {
      into = [0, 1, 2, 3, 4].map(() => new GainNode(this.context, { channelCount: 2, channelCountMode: 'explicit' }))
      const src = URL.createObjectURL(new Blob([meter], { type: 'text/javascript' }))
      this.context.audioWorklet.addModule(src).then(() => {
        const m = new AudioWorkletNode(this.context, 'meter', { numberOfInputs: 5 })
        into.forEach((g, i) => join.call(g, m, 0, i))
        join.call(m, to)
        m.port.onmessage = e => HEARD.rows.push(e.data)
      })
      join.call(this, into[0])
    } else if (to instanceof DynamicsCompressorNode) {
      join.call(this, this instanceof GainNode ? into[[2, 3, 1][beds++]] : into[4])
    }
    return join.call(this, to, ...more)
  }
  AudioBufferSourceNode.prototype.start = function (...a) {
    const long = this.buffer.duration, once = a.length === 2 && !this.loop
    HEARD.starts.push({ t: Math.max(this.context.currentTime, a[0] || 0), ms: Math.round(long * 1000), clip: once && long > 4 && long < 7, cheer: once && long >= 7, groan: once && long < 4, loop: this.loop, rate: this.playbackRate.value })
    return begin.apply(this, a)
  }
  const make = WebAssembly.instantiate
  WebAssembly.instantiate = async (...a) => {
    const r = await make(...a), x = { ...r.instance.exports }
    x.thfc_game_new = (g, s, p) => { window.GAME = [g, x.thfc_game_size(), x.memory]; return r.instance.exports.thfc_game_new(g, s, p) }
    return { instance: { exports: x } }
  }
  // Finds the clock by what stands around it (phase before, golden, scorer, score, ball after), then moves the ball.
  window.PUT = (x, y, vx, vy, clock) => {
    const [g, n, m] = GAME, f = new Float32Array(m.buffer, g, n >> 2), u = new Uint32Array(m.buffer, g, n >> 2)
    const i = f.findIndex((v, i) => i > 1 && u[i - 2] < 4 && v > 0 && v <= 60 && u[i + 1] <= 1 && u[i + 2] <= 2 && u[i + 3] < 30 && u[i + 4] < 30 && f[i + 7] >= 30 && f[i + 7] <= 46 && Math.abs(f[i + 5]) < 2000)
    if (i < 0) return -1
    if (clock) f[i] = clock
    f.set([x, y], i + 5); f.set([vx, vy, x, y], i + 8)
    return u[i - 2]
  }
})()`

// A page from a file may not load the meter, so this computer serves it to itself.
const server = http.createServer((q, a) => { a.setHeader('content-type', 'text/html'); a.end(q.url === '/' ? fs.readFileSync('dist/index.html') : '') })
await new Promise(r => server.listen(0, '127.0.0.1', r))
const until = async (so, limit) => { for (const t = Date.now(); Date.now() - t < limit * 1000; await sleep(60)) if (await so()) return true; return false }

/** A match of two players in a browser of its own. */
async function match() {
  const b = await launch({ width: 1280, height: 720 })
  const p = await b.newPage(`http://127.0.0.1:${server.address().port}/`, { first: TAP })
  await until(() => p.eval('window.THFC?.frames > 30'), 15)
  await sleep(600)
  await p.click(640, 413); await sleep(1200)      // "2 players"
  await until(() => p.eval('THFC.sounds() === 59'), 30)
  await p.click(640, 565); await sleep(1200)      // "Kick off!"
  const playing = () => p.eval('!!(THFC.state() & 4)')
  const clips = () => p.eval('HEARD.starts.filter(s => s.clip).length')
  /** Player 1 attacks and player 2 runs out of the goal, until `so`. */
  async function attack(so, limit) {
    await p.down('KeyD'); await p.down('ArrowLeft')
    const done = await until(async () => {
      if (await so()) return true
      await p.press('Space', 40); await sleep(80)
      if (Math.random() < 0.3) await p.press('ArrowUp', 120)
      if (Math.random() < 0.2) { await p.up('KeyD'); await p.press('KeyA', 200 + 500 * Math.random()); await p.press('KeyW', 120); await p.down('KeyD') }
    }, limit)
    await p.up('KeyD'); await p.up('ArrowLeft')
    return done
  }
  return {
    p, playing, attack,
    /** Plays until the ball may be moved, then lays it in the goal. */
    goal: async (n, clock = 0) => await attack(async () => await clips() < n && await p.eval('PUT(800, 300, 0, 0)') === 1, 20) &&
      until(async () => { await p.eval(`PUT(60, 680, 0, 0, ${clock})`); return await clips() >= n }, 3),
    now: () => p.eval('HEARD.rows.at(-1)?.[0] ?? 0'),
    async stop() { const heard = await p.eval('HEARD'); await b.close(); return { ...heard, errors: p.errors } },
  }
}

/** Two goals; a pause during the second one, then mute during a third. */
async function goalsOnly() {
  const m = await match(), marks = {}
  const first = await m.goal(1); await sleep(3600)
  const second = await m.goal(2); await sleep(700)
  marks.pause = await m.now(); await m.p.press('KeyP'); await sleep(1300)
  marks.held = !(await m.playing())
  marks.on = await m.now(); await m.p.press('KeyP'); await sleep(2400)
  marks.back = await m.playing()
  if (await m.goal(3)) { await sleep(600); marks.mute = await m.now(); await m.p.press('KeyM'); await sleep(900); marks.loud = await m.now(); await m.p.press('KeyM') }
  return { marks, goals3: [first, second, !!marks.mute], ...await m.stop() }
}
/** The ball's own sounds: the file's length in ms tells which one it is. */
const LEFT = 430
const BALL = { 300: "player 1's kick", 310: "player 2's kick", 190: 'the head or body', 240: 'the grass' }
/** Both players stand still. The ball drops on a head and on the grass, and lies at each one's foot for a kick. */
async function theBall() {
  const m = await match()
  await until(async () => await m.p.eval('PUT(800, 300, 0, 0)') === 1, 10)
  for (let i = 0; i < 6; i++) {
    for (const [x, way, key] of [[LEFT, 1, 'Space'], [1600 - LEFT, -1, 'Enter']]) {
      // Away from the other sounds, so that each is measured alone.
      await m.p.eval(`PUT(${x + way * 62}, 730, 0, 0)`); await m.p.press(key, 40); await sleep(260)
      await m.p.eval('PUT(800, 500, 0, 300)'); await sleep(420)
      await m.p.eval(`PUT(${x}, 420, 0, ${300 + 100 * i})`); await sleep(420)
    }
  }
  return m.stop()
}
/** A whole match. */
async function toTheEnd() {
  const m = await match()
  // One goal decides it, with a few seconds left; then both stand still.
  await m.goal(1, 6)
  const over = await until(async () => !(await m.playing()), 80)
  // Long enough for the winner's cheer to die away by itself.
  await sleep(9500)
  return { over, ...await m.stop() }
}
/** The crowd with the ball in the middle, then near a goal; the bar is hit; and it is hit again, but the ball goes in. */
async function theStands() {
  const m = await match(), marks = {}
  const hold = async (seconds, ...ball) => { for (const t = Date.now(); Date.now() - t < seconds * 1000; await sleep(30)) await m.p.eval(`PUT(${ball})`) }
  const groans = () => m.p.eval('HEARD.starts.filter(s => s.groan).length')
  await until(async () => await m.p.eval('PUT(800, 300, 0, 0)') === 1, 10)
  await hold(5, 800, 300, 0, 0); marks.calm = await m.now()
  await hold(2.5, 330, 300, 0, 0); marks.near = await m.now()
  await hold(3.5, 800, 300, 0, 0); marks.before = await m.now()
  marks.shot = await m.now()
  await m.p.eval('PUT(330, 480, -1100, 0)'); await sleep(700); marks.one = await groans()
  await hold(3.4, 800, 300, 0, 0)
  // Off the bar and in.
  marks.again = await m.now()
  await m.p.eval('PUT(330, 480, -1100, 0)'); await until(() => m.p.eval(`HEARD.starts.some(s => s.ms === 900 && s.t > ${marks.again})`), 2)
  await m.p.eval('PUT(60, 680, 0, 0)'); await sleep(900); marks.two = await groans()
  marks.goals = await m.p.eval('HEARD.starts.filter(s => s.clip).length')
  return { marks, ...await m.stop() }
}
const [{ rows, starts, marks, goals3, errors }, last, stands, ball] = await Promise.all([goalsOnly(), toTheEnd(), theStands(), theBall()])
server.close()
expect(goals3.every(Boolean), `three goals were scored (${goals3})`)
expect(last.over, 'the other match came to its end')

const mean = (k, from, to, of = rows) => { const r = of.filter(v => v[0] >= from && v[0] < to); return Math.sqrt(r.reduce((s, v) => s + v[k] ** 2, 0) / Math.max(1, r.length)) }
const [ALL, CLIP, MUSIC, CROWD, SHORT] = [2, 3, 4, 5, 6], dB = (a, c) => 20 * Math.log10((a + 1e-9) / (c + 1e-9))
const beds = (from, to, of) => Math.hypot(mean(MUSIC, from, to, of), mean(CROWD, from, to, of))
const goals = starts.filter(s => s.clip).map(s => s.t)
goals.forEach((t, i) => {
  const first = rows.find(v => v[0] >= t && v[CLIP] > 0.02)
  expect(first && first[0] - t < 0.05, `goal ${i + 1}: the clip is heard at once (${first ? Math.round((first[0] - t) * 1000) : '-'} ms)`)
  const [c, s] = [CLIP, SHORT].map(k => mean(k, t + 0.2, t + 0.9)), m = beds(t + 0.2, t + 0.9)
  expect(dB(c, m) > 6 && dB(c, s) > 3, `goal ${i + 1}: the clip is the loudest thing (${dB(c, m).toFixed(1)} dB over music and crowd, ${dB(c, s).toFixed(1)} dB over the rest)`)
})
const [one] = goals
const start = starts.find(s => s.t > one + 2 && s.ms === 520)      // the whistle of the next kick-off
const quiet = rows.find(v => v[0] > one + 1 && v[CLIP] < 0.002)
expect(quiet && start && quiet[0] < start.t, `it has faded before the next kick-off (after ${(quiet?.[0] - one).toFixed(2)} s; kick-off after ${(start?.t - one).toFixed(2)} s)`)
console.log('     the clip over the celebration: ' + Array.from({ length: 9 }, (_, i) => mean(CLIP, one + i * 0.4, one + i * 0.4 + 0.4).toFixed(3)).join(' '))
expect(marks.held && marks.back, 'P pauses and carries on')
expect(mean(CLIP, marks.pause + 0.5, marks.on) < 0.002, 'pausing silences it')
expect(mean(CLIP, marks.on + 0.25, marks.on + 0.7) > 0.01, 'and it goes on after the pause')
if (marks.mute) expect(mean(ALL, marks.mute + 1.0, marks.loud) < 0.01 || mean(CLIP, marks.mute + 0.5, marks.loud) < 0.002, 'mute silences it')
const end = last.starts.findLast(s => s.ms === 1900)?.t
const near = last.starts.filter(s => s.t >= end && !s.loop)
const cheer = near.find(s => s.cheer)?.t, at = (a, b, k = CLIP) => mean(k, cheer + a, cheer + b, last.rows)
expect(near.filter(s => s.cheer).length === 1 && !near.some(s => s.clip || [420, 1050, 1450].includes(s.ms)), 'the match ends with the whistle and one cheer for the winner, without clip, horn, popper or firework')
expect(cheer - end > 0.1 && cheer - end < 0.5, `the cheer comes in after the whistle (${Math.round((cheer - end) * 1000)} ms)`)
expect(dB(at(0.3, 3), at(0.3, 3, MUSIC)) > 6, `and stands above the music (${dB(at(0.3, 3), at(0.3, 3, MUSIC)).toFixed(1)} dB)`)
const steps = Array.from({ length: 12 }, (_, i) => at(i * 0.7, i * 0.7 + 0.7))
expect(steps.slice(1, 7).every((v, i) => dB(v, steps[i]) > -3), 'it carries on without a dip while the winner dances')
expect(steps[11] < 0.1 * steps[0], 'and dies away')
console.log('     the cheer, in steps of 0.7 s: ' + steps.map(v => v.toFixed(3)).join(' '))
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ rows, starts, marks, last }))
for (const [ms, name] of Object.entries(BALL)) {
  const { rows: r, starts: s } = ball, all = s.filter(v => v.ms === +ms)
  // How soon the short sounds rise after the start, and how far they stand above music and crowd.
  const heard = all.map(v => {
    const w = r.filter(q => q[0] >= v.t && q[0] < v.t + 0.1), top = Math.max(0, ...w.map(q => q[SHORT]))
    return { after: ((w.find(q => q[SHORT] > top / 2)?.[0] ?? 9) - v.t) * 1000, over: dB(top, beds(v.t, v.t + 0.1, r)) }
  }).filter(v => Number.isFinite(v.over))
  const mid = k => heard.map(v => v[k]).sort((a, b) => a - b)[heard.length >> 1]
  expect(all.length > 1 && mid('after') < 35, `${name}: ${all.length} times, heard after ${mid('after')?.toFixed(0)} ms, ${mid('over')?.toFixed(1)} dB over music and crowd, speed ${Math.min(...all.map(v => v.rate)).toFixed(2)} to ${Math.max(...all.map(v => v.rate)).toFixed(2)}`)
}
const peak = Math.max(...ball.rows.map(v => v[1]), ...rows.map(v => v[1]), ...last.rows.map(v => v[1]), ...stands.rows.map(v => v[1]))
expect(peak < 1, `nothing distorts (highest peak ${peak.toFixed(2)})`)
console.log(`     in play: music and crowd ${beds(one - 1.5, one - 0.2).toFixed(3)}; clip ${mean(CLIP, one, one + 1).toFixed(3)}; the cheer ${at(0.3, 2.5).toFixed(3)} over music ${beds(end + 0.5, end + 2.5, last.rows).toFixed(3)}`)
{
  const { rows: r, starts: s, marks: k } = stands, crowd = (a, b) => mean(CROWD, a, b, r)
  const calm = crowd(k.calm - 2, k.calm), near = crowd(k.near - 1, k.near), ring = s.find(v => v.ms === 900 && v.t > k.shot && v.t < k.shot + 0.5)?.t, groan = s.find(v => v.groan)?.t
  expect(calm > 0.01 && calm < 0.05, `the crowd murmurs while little happens (${calm.toFixed(3)}, music ${mean(MUSIC, k.calm - 2, k.calm, r).toFixed(3)})`)
  expect(dB(near, calm) > 3, `and rises with the ball near a goal (${dB(near, calm).toFixed(1)} dB)`)
  expect(k.one === 1 && groan - ring > 0.1 && groan - ring < 0.35, `one groan, ${Math.round((groan - ring) * 1000)} ms after the bar rings`)
  const loud = crowd(groan + 0.2, groan + 1), clip = mean(CLIP, one, one + 1)
  expect(dB(loud, near) > 3, `it stands out from the crowd (${dB(loud, near).toFixed(1)} dB over a rising one; ${loud.toFixed(3)})`)
  expect(loud < clip, `and a goal is louder still (${dB(clip, loud).toFixed(1)} dB)`)
  console.log('     the crowd from the ring on: ' + Array.from({ length: 10 }, (_, i) => crowd(ring + i * 0.3, ring + i * 0.3 + 0.3).toFixed(3)).join(' '))
  expect(k.two === 1 && k.goals === 1, 'no groan when it goes in off the bar')
}
expect(!errors.length && !last.errors.length && !stands.errors.length && !ball.errors.length, `no errors ${[...errors, ...last.errors, ...stands.errors, ...ball.errors].join(' | ')}`)
process.exit(bad ? 1 : 0)
