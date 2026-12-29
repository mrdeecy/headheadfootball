// The page's side of the game: canvas, keyboard, fingers, sound and nothing else. Every decision is made in
// Blood. `WASM` is filled in by tools/build.mjs.
'use strict'

const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0))
const VIEW_W = 1600, VIEW_H = 900, BLEED = 80
// The scenery in src/art/stage.blood runs this far past each side, and BLEED more for the camera.
const MAX_SIDE = 800
// The stadium's layers are numbered below FANS_FIRST, three to a stadium; from there on come the
// pictures of the crowd, sixteen to a match (src/art/fans.blood). The fans of one side stay between
// these heights, and reach this far over the middle.
const LAYERS = 3, FANS_FIRST = 100, FAN_SLOTS = 16
const CROWD_TOP = 320, CROWD_FOOT = 700, CROWD_REACH = 290
// The most finger events for one frame; see src/touch.blood.
const MOVES = 16

/** Loads the game module and wraps the calls that pass arrays. */
async function load(raw) {
  const { instance } = await WebAssembly.instantiate(raw, {})
  const x = instance.exports
  x.__wasm_call_ctors?.()
  const floats = n => ({ ptr: x.blood_alloc(n * 4, 16) >>> 0, n })
  // Memory can move when it grows, so views are made fresh each time.
  const view = (b, n = b.n) => new Float32Array(x.memory.buffer, b.ptr, n)
  const guard = f => {
    try { return f() } catch (e) {
      const p = x.__blood_last_trap_ptr?.() >>> 0
      if (p) {
        const mem = new Uint8Array(x.memory.buffer, p, 400)
        const end = mem.indexOf(0)
        e.message += ' | ' + new TextDecoder().decode(mem.slice(0, end < 0 ? 400 : end))
      }
      throw e
    }
  }
  return { x, floats, view, guard }
}

const css = new Map()
/** A CSS colour for a 24-bit number and an alpha. */
function colour(rgb, a) {
  if (a >= 1) {
    let s = css.get(rgb)
    if (!s) css.set(rgb, s = '#' + rgb.toString(16).padStart(6, '0'))
    return s
  }
  return `rgba(${rgb >> 16},${rgb >> 8 & 255},${rgb & 255},${a.toFixed(3)})`
}

/** A canvas for a stored picture. `lost` runs when the browser had to drop what was drawn on it. */
function sheet(lost) {
  const k = document.createElement('canvas')
  k.addEventListener('contextrestored', lost)
  return k
}

/** Stores pictures of the parts that `Pen.keep` marks, so an unchanged part is drawn only once. */
class Keeper {
  parts = new Map()
  scale = 1
  near = 1
  constructor(lost) { this.lost = lost }
  /** Forgets every picture, for a canvas of a new size or a camera at a new distance. */
  reset(scale, near) { this.parts.clear(); this.scale = scale; this.near = near }

  draw(c, id, x, y, w, h, d) {
    let part = this.parts.get(id)
    const same = part && part.d.length === d.length && part.d.every((v, i) => v === d[i])
    if (!same) {
      // It may be moving, so draw it as it is and store it only if it then stays still.
      if (!part) this.parts.set(id, part = { canvas: null })
      part.d = d.slice()
      part.fresh = false
      c.save()
      replay(c, d, d.length)
      c.restore()
      return
    }
    if (!part.fresh) {
      // Things on the pitch are drawn larger when the camera is near.
      const t = c.getTransform()
      const s = Math.max(this.scale, Math.min(this.scale * this.near, Math.hypot(t.a, t.b)))
      const k = part.canvas ??= sheet(this.lost)
      const wide = Math.ceil(w * s), high = Math.ceil(h * s)
      const kc = k.getContext('2d')
      if (k.width !== wide || k.height !== high) { k.width = wide; k.height = high }
      kc.setTransform(1, 0, 0, 1, 0, 0)
      kc.clearRect(0, 0, wide, high)
      kc.setTransform(wide / w, 0, 0, high / h, 0, 0)
      kc.translate(-x, -y)
      kc.lineCap = kc.lineJoin = 'round'
      kc.save()
      replay(kc, d, d.length)
      kc.restore()
      part.fresh = true
    }
    c.drawImage(part.canvas, x, y, w, h)
  }
}

/**
 * Replays a list of drawing commands from src/art/pen.blood. A long list may be replayed in turns:
 * at most `most` commands from `from` on. Returns where it stopped.
 */
function replay(c, d, n, layers, keeper, from = 0, most = Infinity) {
  let i = from
  while (i < n && most-- > 0) {
    switch (d[i]) {
      case 1: c.save(); i += 1; break
      case 2: c.restore(); i += 1; break
      case 3: c.translate(d[i + 1], d[i + 2]); i += 3; break
      case 4: c.rotate(d[i + 1]); i += 2; break
      case 5: c.scale(d[i + 1], d[i + 2]); i += 3; break
      case 6: c.beginPath(); i += 1; break
      case 7: c.moveTo(d[i + 1], d[i + 2]); i += 3; break
      case 8: c.lineTo(d[i + 1], d[i + 2]); i += 3; break
      case 9: c.quadraticCurveTo(d[i + 1], d[i + 2], d[i + 3], d[i + 4]); i += 5; break
      case 10: c.bezierCurveTo(d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6]); i += 7; break
      case 11: c.ellipse(d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6], d[i + 7]); i += 8; break
      case 12: c.closePath(); i += 1; break
      case 13: c.fillStyle = colour(d[i + 1], d[i + 2]); c.fill(); i += 3; break
      case 14: c.strokeStyle = colour(d[i + 1], d[i + 2]); c.lineWidth = d[i + 3]; c.stroke(); i += 4; break
      case 15: {
        const g = c.createLinearGradient(d[i + 1], d[i + 2], d[i + 3], d[i + 4])
        g.addColorStop(0, colour(d[i + 5], d[i + 6])); g.addColorStop(1, colour(d[i + 7], d[i + 8]))
        c.fillStyle = g; c.fill(); i += 9; break
      }
      case 16: {
        const g = c.createRadialGradient(d[i + 1], d[i + 2], d[i + 3], d[i + 1], d[i + 2], d[i + 4])
        g.addColorStop(0, colour(d[i + 5], d[i + 6])); g.addColorStop(1, colour(d[i + 7], d[i + 8]))
        c.fillStyle = g; c.fill(); i += 9; break
      }
      case 17: c.globalAlpha = d[i + 1]; i += 2; break
      case 18: c.clip(); i += 1; break
      case 19: {
        const l = layers?.(d[i + 1])
        if (l) c.drawImage(l, d[i + 2] + l.left, d[i + 3] + l.top, l.wide, l.high)
        i += 4; break
      }
      case 20: c.globalCompositeOperation = d[i + 1] ? 'lighter' : 'source-over'; i += 2; break
      case 21: c.rect(d[i + 1], d[i + 2], d[i + 3], d[i + 4]); i += 5; break
      case 22: c.roundRect(d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]); i += 6; break
      case 23: {
        const from = i + 7, to = from + d[i + 6]
        if (keeper) {
          keeper.draw(c, d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d.subarray(from, to))
          i = to
        } else i = from
        break
      }
      default: throw new Error(`unknown drawing command ${d[i]} at ${i}`)
    }
  }
  return i
}
