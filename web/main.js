// Starts the game: sizes the canvas, listens to the keyboard and mouse, and plays the sounds.
const P1 = { KeyA: 1, KeyD: 2, KeyW: 4, Space: 8 }
const P2 = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 4, Enter: 8, NumpadEnter: 8 }
const TAPS = {
  ArrowUp: 1, KeyW: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 4, KeyA: 4, ArrowRight: 8, KeyD: 8,
  Enter: 16, NumpadEnter: 16, Space: 16, Escape: 32, KeyM: 64,
}
const AWAY = 128, PREFS = 3, PLAYING = 4, STORE = 'top-heavy-fc'

/** Runs in a worker: renders every sound, the short ones first, so the picture never waits. */
async function soundWorker() {
  onmessage = async ({ data }) => {
    const g = await load(data)
    const n = g.x.thfc_sound_count()
    const ids = [...Array(n).keys()]
    for (const id of [...ids.slice(2), 1, 0]) {
      const frames = g.x.thfc_sound_frames(id)
      const b = g.floats(frames * 2)
      const got = g.guard(() => g.x.thfc_sound_render(id, b.ptr, b.n))
      const pcm = g.view(b, got * 2)
      const left = new Float32Array(got), right = new Float32Array(got)
      for (let i = 0; i < got; i++) { left[i] = pcm[2 * i]; right[i] = pcm[2 * i + 1] }
      postMessage({ id, left, right }, [left.buffer, right.buffer])
    }
    close()
  }
}

function makeSpeaker(raw) {
  const Ctx = window.AudioContext
  if (!Ctx) return { cues() {}, wake() {}, rest() {}, ready: () => 0 }
  const ctx = new Ctx()
  const out = ctx.createDynamicsCompressor()
  out.threshold.value = -12
  out.connect(ctx.destination)
  const sounds = [], beds = []
  let asked = false
  const src = `'use strict';const bytes=0;${load};(${soundWorker})()`
  const worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })))
  worker.onerror = e => console.error('sound worker: ' + e.message)
  worker.onmessage = ({ data: { id, left, right } }) => {
    const buf = new AudioBuffer({ length: left.length, numberOfChannels: 2, sampleRate: 48000 })
    buf.copyToChannel(left, 0)
    buf.copyToChannel(right, 1)
    sounds[id] = buf
    // The music and the crowd play all the time; only their loudness changes.
    if (id < 2) {
      const s = new AudioBufferSourceNode(ctx, { buffer: buf, loop: true })
      beds[id] = ctx.createGain()
      beds[id].gain.value = 0
      s.connect(beds[id]).connect(out)
      s.start()
    }
  }
  worker.postMessage(raw)
  const wake = () => { asked = true; if (ctx.state === 'suspended') ctx.resume().catch(() => {}) }
  return {
    wake,
    rest(away) { if (away) ctx.suspend().catch(() => {}); else if (asked) wake() },
    ready: () => sounds.filter(Boolean).length,
    cues(d, n) {
      for (const i of [0, 1]) beds[i]?.gain.setTargetAtTime(d[i], ctx.currentTime, 0.18)
      if (ctx.state !== 'running') return
      for (let i = 2; i < n; i += 4) {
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
  const list = g.floats(120000), layerList = g.floats(600000), cueList = g.floats(120), mouse = g.floats(4)
  const speaker = makeSpeaker(raw)

  // The picture is always 16:9, as large as fits.
  let scale = 1, detail = 1
  const layers = new Map(), keeper = new Keeper()
  const fit = () => {
    const w = Math.min(innerWidth, innerHeight * 16 / 9)
    canvas.style.width = `${w}px`
    canvas.style.height = `${w * 9 / 16}px`
    const wide = Math.max(320, Math.min(2560, Math.round(w * devicePixelRatio * detail)))
    if (canvas.width !== wide) {
      canvas.width = wide
      canvas.height = Math.round(wide * 9 / 16)
      scale = wide / VIEW_W
      layers.clear()
      keeper.reset(scale)
    }
  }
  fit()
  addEventListener('resize', fit)

  let stage = 0
  const layer = id => {
    let l = layers.get(id)
    if (!l) {
      stage = Math.floor(id / 7)
      // Keep one stadium at a time; each layer is a full picture in memory.
      for (const k of layers.keys()) if (Math.floor(k / 7) !== Math.floor(id / 7)) layers.delete(k)
      l = document.createElement('canvas')
      l.width = Math.ceil((VIEW_W + 2 * BLEED) * scale)
      l.height = Math.ceil((VIEW_H + 2 * BLEED) * scale)
      const lc = l.getContext('2d')
      lc.scale(l.width / (VIEW_W + 2 * BLEED), l.height / (VIEW_H + 2 * BLEED))
      lc.translate(BLEED, BLEED)
      lc.lineCap = lc.lineJoin = 'round'
      const n = g.guard(() => x.thfc_layer(id, layerList.ptr, layerList.n))
      replay(lc, g.view(layerList), n)
      layers.set(id, l)
    }
    return l
  }

  // Draws the layers that are not on show yet, one a frame, so that the first goal does not wait
  // for the cheering crowd. The picture then covers the corner used here.
  const prepare = () => {
    for (let id = stage * 7; id < stage * 7 + 7; id++) {
      if (!layers.has(id)) { c.drawImage(layer(id), 0, 0, 8, 8); return }
    }
  }

  // A key counts as held until the next frame even when it is let go sooner.
  const down = [0, 0], tapped = [0, 0]
  let taps = 0, mx = -1, my = -1, moved = 0, click = 0, state = prefs
  const sides = [P1, P2]
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const tap = e.code === 'KeyP' && state & PLAYING ? 32 : TAPS[e.code] ?? 0
    if (!tap) return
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
    if (document.hidden) away()
    speaker.rest(document.hidden)
  })
  const point = e => {
    const r = canvas.getBoundingClientRect()
    mx = (e.clientX - r.left) / r.width * VIEW_W
    my = (e.clientY - r.top) / r.height * VIEW_H
    moved = 1
  }
  addEventListener('pointermove', point)
  addEventListener('pointerdown', e => { point(e); click = 1; speaker.wake(); window.focus() })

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
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    watch(dt)
    g.view(mouse).set([mx, my, moved, click])
    const n = g.guard(() => x.thfc_frame(game, dt, down[0] | tapped[0], down[1] | tapped[1], taps, mouse.ptr, mouse.n, list.ptr, list.n))
    tapped.fill(0)
    taps = moved = click = 0
    c.setTransform(scale, 0, 0, scale, 0, 0)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
    c.lineCap = c.lineJoin = 'round'
    if (layers.size) prepare()
    replay(c, g.view(list), n, layer, keeper)
    speaker.cues(g.view(cueList), x.thfc_cues(game, cueList.ptr, cueList.n))
    const next = x.thfc_state(game)
    if (next !== state) {
      canvas.style.cursor = next & PLAYING ? 'none' : ''
      try { localStorage.setItem(STORE, next & PREFS) } catch { /* storage is off */ }
      state = next
    }
    window.THFC.frames++
    window.THFC.numbers = n
    requestAnimationFrame(frame)
  }
  // Read by tools/check.mjs.
  window.THFC = { frames: 0, numbers: 0, sounds: speaker.ready, memory: () => x.memory.buffer.byteLength, state: () => state, detail: () => detail }
  requestAnimationFrame(frame)
}

main().catch(e => {
  console.error(e)
  const p = document.querySelector('#trouble')
  p.hidden = false
  p.textContent = 'The game could not start: ' + e.message
})
