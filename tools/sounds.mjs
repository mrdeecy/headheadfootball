// Renders every sound with the built wasm and checks it. Usage: node tools/sounds.mjs <wasm> [outDir]
import fs from 'node:fs'
import path from 'node:path'
const [wasmPath, outDir] = process.argv.slice(2)
const { instance } = await WebAssembly.instantiate(fs.readFileSync(wasmPath), {})
const x = instance.exports
x.__wasm_call_ctors?.()
let bad = 0, total = 0

function save(name, s) {
  fs.mkdirSync(outDir, { recursive: true })
  const b = Buffer.alloc(44 + s.length * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(192000, 28)
  b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(s.length * 2, 40)
  s.forEach((v, i) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2))
  fs.writeFileSync(path.join(outDir, name), b)
}

/// Loudness of an interleaved stereo loop: the ear's weighting of ITU-R BS.1770, without gating.
function loudness(s) {
  let sum = 0
  for (const side of [0, 1]) {
    let y = Float64Array.from({ length: s.length / 2 }, (_, i) => s[i * 2 + side])
    for (const [b0, b1, b2, a1, a2] of [[1.53512486, -2.69169619, 1.19839281, -1.69065929, 0.73248077], [1, -2, 1, -1.99004745, 0.99007225]]) {
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0
      y = y.map(v => { const o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; return o })
    }
    sum += y.reduce((t, v) => t + v * v, 0) / y.length
}
  return -0.691 + 10 * Math.log10(sum + 1e-12)
}

for (let id = 0; id < x.thfc_sound_count(); id++) {
  const frames = x.thfc_sound_frames(id)
  if (!frames) { console.log(String(id).padStart(2), 'recorded, so there is nothing to make'); continue }
  const ptr = x.blood_alloc(frames * 8, 16) >>> 0
  const t0 = performance.now()
  let wrote
  try { wrote = x.thfc_sound_render(id, ptr, frames * 2) } catch (e) {
    const p = x.__blood_last_trap_ptr?.() >>> 0
    console.log(id, 'TRAP', e.message, p ? Buffer.from(x.memory.buffer, p, 200).toString('latin1').split('\0')[0] : '')
    process.exit(1)
}
  const ms = performance.now() - t0
  total += ms
  const s = new Float32Array(x.memory.buffer, ptr, wrote * 2).slice()
  x.blood_free(ptr, frames * 8, 16)
  let peak = 0, sum = 0, finite = true
  for (const v of s) { if (!Number.isFinite(v)) finite = false; peak = Math.max(peak, Math.abs(v)); sum += v * v }
  const seam = Math.max(Math.abs(s[0] - s[s.length - 2]), Math.abs(s[1] - s[s.length - 1]))
  const ok = finite && peak > 0.05 && peak < 0.99 && (id > 0 || seam < 0.1)
  if (!ok) bad++
  console.log(String(id).padStart(2), ok ? 'ok ' : 'BAD', `${(wrote / 48000).toFixed(2)}s`, `peak ${peak.toFixed(3)}`, `rms ${Math.sqrt(sum / s.length).toFixed(4)}`, `seam ${seam.toFixed(3)}`, `render ${ms.toFixed(0)}ms`)
  if (outDir) save(`${id}.wav`, s)
}
// The match tunes: two channels, a clean seam and one loudness for all of them.
const first = []
for (let id = 0; id < x.thfc_track_count(); id++) {
  const frames = x.thfc_track_frames(id)
  const ptr = x.blood_alloc(frames * 8, 16) >>> 0
  const t0 = performance.now()
  const wrote = x.thfc_track_render(id, ptr, frames * 2)
  const ms = performance.now() - t0
  total += ms
  const s = new Float32Array(x.memory.buffer, ptr, wrote * 2).slice()
  x.blood_free(ptr, frames * 8, 16)
  let peak = 0, finite = true
  for (const v of s) { if (!Number.isFinite(v)) finite = false; peak = Math.max(peak, Math.abs(v)) }
  const lufs = loudness(s)
  if (id === 0) first.push(lufs)
  // The step from the last frame to the first is no bigger than the steps inside the loop.
  const seam = Math.max(Math.abs(s[0] - s[s.length - 2]), Math.abs(s[1] - s[s.length - 1]))
  let step = 0
  for (let i = 2; i < s.length; i++) step = Math.max(step, Math.abs(s[i] - s[i - 2]))
  const seconds = wrote / 48000
  const ok = finite && wrote === frames && seconds >= 24 && seconds <= 40 && peak > 0.2 && peak < 0.89 && Math.abs(lufs - first[0]) < 1 && seam <= step && ms < 2500
  if (!ok) bad++
  console.log('track', id, ok ? 'ok ' : 'BAD', `${seconds.toFixed(2)}s`, `peak ${peak.toFixed(3)}`, `loudness ${lufs.toFixed(1)} LUFS`, `seam ${seam.toFixed(4)} (largest step ${step.toFixed(3)})`, `render ${ms.toFixed(0)}ms`)
  if (outDir) save(`track${id}.wav`, s)
}
console.log(`total ${total.toFixed(0)}ms, memory ${(x.memory.buffer.byteLength / 1048576).toFixed(0)} MiB, ${bad} bad`)
process.exit(bad ? 1 : 0)
