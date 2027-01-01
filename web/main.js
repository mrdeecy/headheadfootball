// Starts the game: sizes the canvas, listens to the keyboard, mouse and fingers, and plays the sounds.
const P1 = { KeyA: 1, KeyD: 2, KeyW: 4, Space: 8 }
const P2 = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 4, Enter: 8, NumpadEnter: 8 }
const TAPS = {
  ArrowUp: 1, KeyW: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 4, KeyA: 4, ArrowRight: 8, KeyD: 8,
  Enter: 16, NumpadEnter: 16, Space: 16, Escape: 32, KeyM: 64, KeyP: 256, KeyR: 512,
}
const AWAY = 128, PREFS = 251, PLAYING = 4, COVERED = 65536, STORE = 'top-heavy-fc', RECORD = 'top-heavy-fc-record'
// The sounds that are recordings: `Sound.Crowd`, `Sound.Missed` and `Sound.GoalClip`.
const CROWD_ID = 1, CHEER_ID = 9, MISSED_ID = 10, CLIP_ID = 53
// The crowd goes round after exactly this many seconds. Its file holds a little more at both ends, so the silence an
// mp3 begins with is never heard, and any stretch of this length joins up with itself.
const ROUND = 40, ROUND_FROM = 0.15
// How many drawing commands of a crowd picture that is not on show yet are done in one frame, and how many while the
// wipe hides everything and waits for the pictures a match begins with.
const TURN = 1200, RUSH = 6000

/**
 * Runs in a worker, so that the picture never waits: renders every sound, and any music asked for
 * in between.
 */
async function soundWorker() {
  let g, music = []
  const render = (kind, id) => {
    const { x } = g
    const frames = x[`thfc_${kind}_frames`](id)
    const b = g.floats(frames * 2)
    const got = g.guard(() => x[`thfc_${kind}_render`](id, b.ptr, b.n))
    const pcm = g.view(b, got * 2)
    const left = new Float32Array(got), right = new Float32Array(got)
    for (let i = 0; i < got; i++) { left[i] = pcm[2 * i]; right[i] = pcm[2 * i + 1] }
    x.blood_free(b.ptr, b.n * 4, 16)
    postMessage({ kind, id, left, right }, [left.buffer, right.buffer])
  }
  const playMusic = () => { while (music.length) render('track', music.shift()) }
  onmessage = async ({ data }) => {
    if (typeof data === 'number') {
      music.push(data)
      if (g) playMusic()
      return
    }
    const ready = await load(data)
    g = ready
    playMusic()
    // Sound 0 is the main theme again, which the music covers.
    for (const id of [...Array(g.x.thfc_sound_count()).keys()].slice(2)) {
      // A sound of no length is a recording, which the page has.
      if (g.x.thfc_sound_frames(id)) render('sound', id)
      // Let a wish for music in.
      await new Promise(r => setTimeout(r))
    }
  }
}

function makeSpeaker(raw, recordings) {
  const Ctx = window.AudioContext
  if (!Ctx) return { cues() {}, music() {}, wake() {}, rest() {}, ready: () => 0, tracks: () => [] }
  const ctx = new Ctx()
  const out = ctx.createDynamicsCompressor()
  out.threshold.value = -12
  // A hard kick, a header and the post at the same moment can still go past full strength, which crackles. Up to 0.7
  // nothing changes; above that it bends gently and never reaches 1.
  const LOUDEST = 4, bend = Float32Array.from({ length: 4097 }, (_, i) => {
    const v = (i / 2048 - 1) * LOUDEST, a = Math.abs(v)
    return a < 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28))
  })
  out.connect(new GainNode(ctx, { gain: 1 / LOUDEST })).connect(new WaveShaperNode(ctx, { curve: bend })).connect(ctx.destination)
  const sounds = [], beds = [0, 1, 2].map(() => new GainNode(ctx, { gain: 0 }))
  for (const b of beds) b.connect(out)
  // The music rendered so far, the pieces on their way, and the one that is playing.
  const tracks = new Map(), coming = new Set()
  let asked = false, playing = null
  const src = `'use strict';const bytes=0;${load};(${soundWorker})()`
  const worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
  worker.onerror = e => console.error('sound worker: ' + e.message)
  const loop = (buffer, to) => {
    const s = new AudioBufferSourceNode(ctx, { buffer, loop: true })
    s.connect(to)
    s.start()
    return s
  }
  worker.onmessage = ({ data: { kind, id, left, right } }) => {
    const buf = new AudioBuffer({ length: left.length, numberOfChannels: 2, sampleRate: 48000 })
    buf.copyToChannel(left, 0)
    buf.copyToChannel(right, 1)
    if (kind === 'track') {
      coming.delete(id)
      tracks.set(id, buf)
      return
    }
    sounds[id] = buf
  }
  worker.postMessage(raw)
  // The goal clip and the cheer for the winner share a level of their own, like the music and the crowd. While that is
  // zero they stand still, so after a pause they go on where they were.
  const recorded = {}
  let clipNow = null, clipOn = false
  const LONG = [CROWD_ID, CHEER_ID, MISSED_ID, CLIP_ID]
  for (const [id, file] of Object.entries(recordings)) {
    ctx.decodeAudioData(bytes(file).buffer).then(buf => {
      // The ball's short hits play like the sounds made by code.
      if (!LONG.includes(+id)) { sounds[id] = buf; return }
      // An mp3 begins with a moment of silence.
      const from = Math.max(0, buf.getChannelData(0).findIndex(v => Math.abs(v) > 0.01)) / buf.sampleRate
      recorded[id] = { buf, from }
      if (+id === CROWD_ID) gather(buf)
    }).catch(e => console.warn(`Recording ${id} cannot be played: ${e.message}`))
  }
  // The crowd plays all the time, and its level says how excited it is. A calm crowd is a dull murmur far away. As it
  // rises it gets brighter, and more people join in: the same recording again, half way round.
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 900, Q: 0.3 }), more = new GainNode(ctx, { gain: 0 })
  tone.connect(beds[1])
  more.connect(tone)
  const gather = buffer => {
    for (const [to, at] of [[tone, 0], [more, ROUND / 2]]) {
      const s = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: ROUND_FROM, loopEnd: ROUND_FROM + ROUND })
      s.connect(to)
      s.start(0, ROUND_FROM + at)
    }
  }
  const crowdLevel = level => {
    const now = ctx.currentTime, up = Math.min(1, Math.max(0, (level - 0.1) / 0.6))
    beds[1].gain.setTargetAtTime(level, now, 0.18)
    tone.frequency.setTargetAtTime(900 * 11 ** up, now, 0.3)
    more.gain.setTargetAtTime(0.8 * up * up, now, 0.3)
  }
  const clipLevel = level => {
    const now = ctx.currentTime
    beds[2].gain.setTargetAtTime(level, now, 0.06)
    if (level > 0 === clipOn) return
    clipOn = level > 0
    if (!clipNow) return
    clipNow.playbackRate.cancelScheduledValues(now)
    clipNow.playbackRate.setValueAtTime(clipOn ? 1 : 0, clipOn ? now : now + 0.4)
  }
  const startClip = (id, after) => {
    clipNow?.stop()
    const { buf, from } = recorded[id]
    clipNow = new AudioBufferSourceNode(ctx, { buffer: buf, playbackRate: clipOn ? 1 : 0 })
    clipNow.connect(beds[2])
    clipNow.start(ctx.currentTime + after, from)
  }
  // The groan "oooo" comes from the crowd, so it follows the crowd's level: softer when a goal falls after all, and
  // silent when the game is muted.
  const groan = loud => {
    const { buf, from } = recorded[MISSED_ID], s = new AudioBufferSourceNode(ctx, { buffer: buf })
    s.connect(new GainNode(ctx, { gain: loud })).connect(beds[1])
    s.start(0, from)
  }
  const wake = () => { asked = true; if (ctx.state !== 'running') ctx.resume().catch(() => {}) }
  return {
    wake,
    rest(away) { if (away) ctx.suspend().catch(() => {}); else if (asked) wake() },
    ready: () => sounds.filter(Boolean).length + Object.keys(recorded).length,
    tracks: () => [playing?.id ?? -1, ...tracks.keys()],
    /** `d` holds the piece to play now, then those to have ready. One fades into the next. */
    music(d, n) {
      for (let i = 1; i < n; i++) {
        if (tracks.has(d[i]) || coming.has(d[i])) continue
        coming.add(d[i])
        worker.postMessage(d[i])
      }
      const wanted = tracks.get(d[0])
      // Until it is ready the last piece plays on.
      if (wanted && playing?.id !== d[0]) {
        const now = ctx.currentTime
        if (playing) {
          playing.gain.gain.cancelScheduledValues(now)
          playing.gain.gain.setTargetAtTime(0, now, 0.3)
          playing.source.stop(now + 2)
        }
        const gain = new GainNode(ctx, { gain: 0 })
        gain.gain.setTargetAtTime(1, now, 0.3)
        gain.connect(beds[0])
        playing = { id: d[0], gain, source: loop(wanted, gain) }
      }
      // A piece takes about 14 MB, so forget those with no use in sight.
      for (const id of tracks.keys()) if (id !== playing?.id && !d.subarray(0, n).includes(id)) tracks.delete(id)
    },
    cues(d, n) {
      beds[0].gain.setTargetAtTime(d[0], ctx.currentTime, 0.18)
      crowdLevel(d[1])
      clipLevel(d[2])
      if (ctx.state !== 'running') return
      for (let i = 3; i < n; i += 4) {
        if (d[i] === CLIP_ID || d[i] === CHEER_ID || d[i] === MISSED_ID) {
          // The cheer lets the first blast of the final whistle through.
          if (recorded[d[i]]) d[i] === MISSED_ID ? groan(d[i + 1]) : startClip(d[i], d[i] === CHEER_ID ? 0.3 : 0)
          continue
        }
        const buffer = sounds[d[i]]
        if (!buffer) continue
        const s = new AudioBufferSourceNode(ctx, { buffer, playbackRate: d[i + 3] })
        s.connect(new GainNode(ctx, { gain: d[i + 1] })).connect(new StereoPannerNode(ctx, { pan: d[i + 2] })).connect(out)
        s.start()
      }
    },
  }
}

async function main() {
  const canvas = document.querySelector('canvas')
  const c = canvas.getContext('2d', { alpha: false })
  const raw = bytes(WASM)
  const g = await load(raw)
  const { x } = g

  let prefs = matchMedia('(prefers-reduced-motion: reduce)').matches ? 2 : 0
  try { prefs = +(localStorage.getItem(STORE) ?? prefs) & PREFS } catch { /* storage is off */ }
  const game = x.blood_alloc(x.thfc_game_size(), 16) >>> 0
  const seed = new Uint32Array(1)
  crypto.getRandomValues(seed)
  g.guard(() => x.thfc_game_new(game, seed[0] >>> 8, prefs))
  // The wins of all time: four whole numbers. Anything else that is stored there counts as nothing.
  const wins = g.floats(4)
  let kept = [0, 0, 0, 0]
  try {
    const old = JSON.parse(localStorage.getItem(RECORD))
    if (Array.isArray(old) && old.length === 4 && old.every(n => Number.isInteger(n) && n >= 0)) {
      g.view(wins).set(old)
      g.guard(() => x.thfc_recall(game, wins.ptr, wins.n))
      kept = old
    }
  } catch { /* storage is off, or what it holds is damaged */ }
  const list = g.floats(120000), layerList = g.floats(600000), cueList = g.floats(120), trackList = g.floats(8), mouse = g.floats(7 + 4 * MOVES)
  const speaker = makeSpeaker(raw, RECORDED)

  // `fans` is the first number of the pictures of this match, and `job` the one being drawn.
  let fans = -1, job = null
  // Whether the last frame drew some of one, which is work that soon ends.
  let ahead = false
  // The crowd is drawn here by the processor, a part at a time, and copied to its own canvas when
  // whole: the graphics chip is never held up, and no half-drawn stand is ever on show.
  const easel = document.createElement('canvas')
  const brush = easel.getContext('2d', { willReadFrequently: true })
  // The game is 16:9 and as large as fits. A wider window is filled too: menus and scores stay in
  // the middle with `side` more at each side, and the camera moves `near` times closer, so that the
  // goals still stand at the edges.
  let scale = 1, detail = 1, side = 0, near = 1
  const layers = new Map()
  // The pictures of the crowd in this match, one to a slot. The canvases are used again for the next.
  const crowd = Array.from({ length: FAN_SLOTS }, () => ({ canvas: null, id: -1 }))
  // A graphics card short of memory drops stored pictures, and they come back empty: draw them again.
  const forget = () => {
    layers.clear()
    for (const slot of crowd) slot.id = -1
    fans = -1
    job = null
    keeper.reset(scale, near)
  }
  const keeper = new Keeper(forget)
  canvas.addEventListener('contextrestored', forget)
  const fit = () => {
    const h = Math.min(innerHeight, innerWidth * VIEW_H / VIEW_W)
    const w = Math.min(innerWidth, h * (VIEW_W + 2 * MAX_SIDE) / VIEW_H)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const high = Math.max(180, Math.min(1440, Math.round(h * devicePixelRatio * detail)))
    const wide = Math.round(high * w / h)
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide
      canvas.height = high
      scale = high / VIEW_H
      side = Math.max(0, (wide / scale - VIEW_W) / 2)
      near = x.thfc_near(side)
      forget()
    }
  }
  fit()
  addEventListener('resize', fit)

  // Makes `l` a clear picture of this part of the world, in as much detail as the camera shows, and
  // returns what to draw on it with.
  const frameUp = (l, left, top, wide, high) => {
    Object.assign(l, { left, top, wide, high })
    l.width = Math.ceil(wide * scale * near)
    l.height = Math.ceil(high * scale * near)
    const lc = l.getContext('2d')
    lc.scale(l.width / wide, l.height / high)
    lc.translate(-left, -top)
    lc.lineCap = lc.lineJoin = 'round'
    return lc
  }
  const drawing = id => {
    const n = g.guard(() => x.thfc_layer(id, layerList.ptr, layerList.n))
    return g.view(layerList).subarray(0, n)
  }
  const paint = (l, id, left, top, wide, high) => {
    const d = drawing(id)
    replay(frameUp(l, left, top, wide, high), d, d.length)
    return l
  }
  // How far past each side of the game a stored picture must reach, for all that the camera sees.
  const past = () => Math.max(0, (VIEW_W / 2 + side) / near - VIEW_W / 2) + BLEED
  // Where a picture of the crowd lies: one side's half of the stand.
  const stand = id => {
    const right = (id - FANS_FIRST) % FAN_SLOTS >= FAN_SLOTS / 2
    const from = right ? VIEW_W / 2 - CROWD_REACH : -past()
    const to = right ? VIEW_W + past() : VIEW_W / 2 + CROWD_REACH
    return [from, CROWD_TOP, to - from, CROWD_FOOT - CROWD_TOP]
  }

  const begin = (n, id) => {
    frameUp(easel, ...stand(id))
    job = { slot: crowd[n], id, list: drawing(id).slice(), at: 0 }
  }
  // Draws up to `most` commands of the picture on the easel, and hangs it when it is whole.
  const work = most => {
    job.at = replay(brush, job.list, job.list.length, undefined, undefined, job.at, most)
    // Reading a dot makes the browser do the drawing now and not all of it at the end.
    brush.getImageData(0, 0, 1, 1)
    if (job.at < job.list.length) return
    const { slot, id } = job
    const l = slot.canvas ??= sheet(forget)
    const { left, top, wide, high, width, height } = easel
    Object.assign(l, { left, top, wide, high, width, height })
    l.getContext('2d').drawImage(easel, 0, 0)
    slot.id = id
    job = null
  }
  const layer = id => {
    if (id >= FANS_FIRST) {
      const n = (id - FANS_FIRST) % FAN_SLOTS
      fans = id - n
      if (crowd[n].id === id) return crowd[n].canvas
      // Until it is ready the calm picture of the same seats is shown, or the one from the match
      // before, which only happens behind the wipe or a menu. With neither, draw at once.
      const calm = n - n % 4
      if (crowd[calm].id < 0) {
        begin(calm, fans + calm)
        work(Infinity)
      }
      return crowd[calm].canvas
    }
    let l = layers.get(id)
    if (!l) {
      // Keep one stadium at a time; each layer is a full picture in memory.
      for (const k of layers.keys()) if (Math.floor(k / LAYERS) !== Math.floor(id / LAYERS)) layers.delete(k)
      const out = past()
      l = paint(sheet(forget), id, -out, -BLEED, VIEW_W + 2 * out, VIEW_H + 2 * BLEED)
      layers.set(id, l)
    }
    return l
  }

  // Draws the pictures of the crowd that are not on show yet, a little of one each frame, so that
  // neither a groan nor the first goal waits.
  const calmMissing = () => fans >= 0 && [0, 4, 8, 12].some(n => crowd[n].id !== fans + n)
  const prepare = most => {
    ahead = false
    if (fans < 0) return
    // The match may have changed under the picture on the easel.
    if (job && job.id - fans !== crowd.indexOf(job.slot)) job = null
    if (!job) {
      // One mood after another, for both sides and both halves.
      for (let mood = 0; mood < 4 && !job; mood++) {
        for (let n = mood; n < FAN_SLOTS && !job; n += 4) if (crowd[n].id !== fans + n) begin(n, fans + n)
      }
      if (!job) return
    }
    ahead = true
    work(most)
  }

  // A key counts as held until the next frame even when it is let go sooner.
  const down = [0, 0], tapped = [0, 0]
  let taps = 0, mx = -1, my = -1, moved = 0, click = 0, state = prefs, seen = -1e9
  const sides = [P1, P2]
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const tap = TAPS[e.code] ?? 0
    if (!tap) return
    touch = false
    e.preventDefault()
    speaker.wake()
    if (e.repeat) return
    taps |= tap
    sides.forEach((keys, i) => { const b = keys[e.code] ?? 0; down[i] |= b; tapped[i] |= b })
  })
  addEventListener('keyup', e => sides.forEach((keys, i) => { down[i] &= ~(keys[e.code] ?? 0) }))
  const away = () => { down.fill(0); taps |= AWAY }
  addEventListener('blur', away)
  document.addEventListener('visibilitychange', () => {
    // Some phones drop the pictures of a page in the background without saying so.
    if (document.hidden) away()
    else forget()
    speaker.rest(document.hidden)
  })
  const place = e => {
    const r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width * (VIEW_W + 2 * side) - side, (e.clientY - r.top) / r.height * VIEW_H]
  }
  const point = e => {
    [mx, my] = place(e)
    moved = 1
    seen = performance.now()
  }
  // Fingers: what each did since the last frame, in order. Blood decides what it means.
  let touch = matchMedia('(hover: none) and (pointer: coarse)').matches, lifted = false
  const fingers = []
  const finger = (e, what) => {
    const [x, y] = place(e)
    const id = e.pointerId % 65536
    const before = fingers.findLast(f => f[1] === id)
    if (what === 1 && before?.[0] === 1) { before[2] = x; before[3] = y; return }
    // Leave room for the fingers that lift.
    if (what === 1 && fingers.length >= MOVES - 6) return
    fingers.push([what, id, x, y])
  }
  const mouseLike = e => e.pointerType === 'mouse'
  addEventListener('pointermove', e => {
    if (!mouseLike(e)) finger(e, 1)
    else if (e.movementX || e.movementY || !touch) point(e)
  })
  addEventListener('pointerdown', e => {
    touch = !mouseLike(e)
    if (touch) finger(e, 0)
    // The first of two fingers in one frame chooses; the other is only for play.
    if (!click) point(e)
    click = 1
    speaker.wake()
    window.focus()
  })
  addEventListener('pointerup', e => {
    // A phone lets sound start when a finger lifts, not when it lands.
    speaker.wake()
    if (!mouseLike(e)) { finger(e, 2); lifted = true }
  })
  addEventListener('pointercancel', e => { finger(e, 3); lifted = true })
  addEventListener('contextmenu', e => { if (touch) e.preventDefault() })
  // A phone held upright shows a note, which a tap puts away. The match waits.
  const upright = matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 600px)')
  const note = document.querySelector('#turn')
  const turned = () => { note.hidden = !upright.matches; if (upright.matches) away() }
  upright.addEventListener('change', turned)
  turned()
  note.addEventListener('pointerdown', e => { e.stopPropagation(); note.hidden = true })

  // On a slow computer, draw fewer pixels: at most two steps down.
  let slowSum = 0, slowCount = 0
  const watch = dt => {
    if (dt > 0.1) return
    slowSum += dt
    if (++slowCount < 120) return
    if (slowSum / slowCount > 0.0195 && detail > 0.75) { detail *= 0.85; fit() }
    slowSum = slowCount = 0
  }

  let last = performance.now()
  const frame = now => {
    // The wipe stays closed until the calm crowd of the new match is drawn.
    const held = state & COVERED && calmMissing()
    const dt = held ? 0 : Math.max(0, (now - last) / 1000)
    last = now
    if (!ahead) watch(dt)
    const events = fingers.splice(0, MOVES)
    g.view(mouse).set([mx, my, moved, click, side, touch ? 1 : 0, events.length, ...events.flat()])
    const n = g.guard(() => x.thfc_frame(game, dt, down[0] | tapped[0], down[1] | tapped[1], taps, mouse.ptr, mouse.n, list.ptr, list.n))
    tapped.fill(0)
    taps = moved = click = 0
    // A finger that has gone points at nothing.
    if (lifted) { lifted = false; mx = my = -9999 }
    c.setTransform(scale, 0, 0, scale, side * scale, 0)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
    c.lineCap = c.lineJoin = 'round'
    prepare(held ? RUSH : TURN)
    replay(c, g.view(list), n, layer, keeper)
    speaker.music(g.view(trackList), x.thfc_music(game, trackList.ptr, trackList.n))
    speaker.cues(g.view(cueList), x.thfc_cues(game, cueList.ptr, cueList.n))
    const next = x.thfc_state(game)
    // During a match the pointer hides once the mouse has been still for two seconds.
    const cursor = next & PLAYING && now - seen > 2000 ? 'none' : ''
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor
    if ((next ^ state) & PREFS) try { localStorage.setItem(STORE, next & PREFS) } catch { /* storage is off */ }
    state = next
    x.thfc_record(game, wins.ptr, wins.n)
    const won = g.view(wins)
    if (kept.some((n, i) => n !== won[i])) {
      kept = [...won]
      try { localStorage.setItem(RECORD, JSON.stringify(kept)) } catch { /* storage is off */ }
    }
    window.THFC.fingers |= next >> 8 & 255
    if (!window.THFC.frames++) document.body.classList.add('ready')
    window.THFC.numbers = n
    requestAnimationFrame(frame)
  }
  // Read by tools/check.mjs.
  window.THFC = { frames: 0, numbers: 0, fingers: 0, tracks: speaker.tracks, sounds: speaker.ready, memory: () => x.memory.buffer.byteLength, state: () => state, record: () => kept, detail: () => detail, side: () => side }
  requestAnimationFrame(frame)
}

main().catch(e => {
  console.error(e)
  document.querySelector('#loading').hidden = true
  const p = document.querySelector('#trouble')
  p.hidden = false
  p.textContent = 'The game could not start: ' + e.message
})
