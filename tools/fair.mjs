// Plays every player against every other and reports how often each one wins. `worth` also replays
// each star with nothing and with Freeze in its place and reports who scored first after it.
// Usage: node tools/fair.mjs <wasm> [matches per pairing and side] [level 0-2] [off|shared|own|worth]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
const names = ['Rusty', 'Nana Boo', 'Brine', 'Zuzu', 'Dr Fizz', 'Mo Hawk', 'Mr Clunk', 'Queen Kaboom', 'Chef Bisque', 'Cosmo', 'DJ Loop', 'Helga', 'King']
if (!isMainThread) {
  const { wasm, left, n, level, gifts } = workerData
  const { instance } = await WebAssembly.instantiate(wasm, {})
  const x = instance.exports
  x.__wasm_call_ctors?.()
  const p = x.blood_alloc(72, 16) >>> 0
  const rows = []
  for (const a of left) for (let b = 0; b < 13; b++) if (a !== b) for (let s = 1; s <= n; s++) {
    // The first twelve keep the seeds they had before there were thirteen.
    const seed = a < 12 && b < 12 ? s * 131 + a * 12 + b : 1000000 + s * 1009 + a * 13 + b
    if (gifts === 3) x.thfc_star_worth(seed, a, b, level, p, 18)
    else x.thfc_rehearse_cast(seed, a, b, level, gifts, p, 14)
    rows.push([a, b, ...new Float32Array(x.memory.buffer, p, gifts === 3 ? 18 : 14)])
  }
  parentPort.postMessage(rows)
} else {
  const wasm = fs.readFileSync(process.argv[2])
  const n = Number(process.argv[3] ?? 20), level = Number(process.argv[4] ?? 1), mode = process.argv[5] ?? 'own'
  const t0 = performance.now()
  const parts = [[0, 5, 10], [1, 6, 11], [2, 7, 12], [3, 8], [4, 9]]
  const rows = (await Promise.all(parts.map(left => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, left, n, level, gifts: { off: 0, shared: 1, own: 2, worth: 3 }[mode] } })
    w.on('message', ok); w.on('error', no)
  })))).flat()
  if (mode === 'worth') {
    const worth = names.map(() => ({ won: 0, played: 0, sum: Array(8).fill(0) }))
    for (const r of rows) for (const s of [0, 1]) {
      const k = worth[r[s]], mine = r[18 + s], theirs = r[19 - s]
      k.played++; k.won += mine > theirs ? 1 : mine === theirs ? 0.5 : 0
      for (let i = 0; i < 8; i++) k.sum[i] += r[2 + 8 * s + i]
    }
    console.log('             won    stars | scored first, winner-rival, in the 8 s after a star  | gain | reached')
    worth.forEach((k, i) => {
      const [stars, ...f] = k.sum, pc = v => 100 * v / stars
      const pair = j => `${pc(f[j]).toFixed(0).padStart(2)}-${pc(f[j + 1]).toFixed(0).padEnd(2)}`
      console.log(names[i].padEnd(13), `${(100 * k.won / k.played).toFixed(1)}%`.padStart(6), (stars / k.played).toFixed(2).padStart(5),
        `| star ${pair(0)}  nothing ${pair(2)}  freeze ${pair(4)} |`, (pc(f[0] - f[1]) - pc(f[2] - f[3])).toFixed(0).padStart(4), '|', `${pc(f[6]).toFixed(0)}%`.padStart(4))
    })
    console.log(`level ${level}: ${worth[0].played} matches each, ${((performance.now() - t0) / 1000).toFixed(1)} s`)
    process.exit(0)
  }
  const side = names.map(() => ({ won: 0, played: 0, made: 0, let: 0, stars: 0 }))
  for (const r of rows) for (const s of [0, 1]) {
    const k = side[r[s]], mine = r[2 + s], theirs = r[3 - s]
    k.played++; k.won += mine > theirs ? 1 : mine === theirs ? 0.5 : 0; k.made += mine; k.let += theirs; k.stars += r[14 + s]
  }
  side.forEach((k, i) => console.log(names[i].padEnd(13), `${(100 * k.won / k.played).toFixed(1)}%`.padStart(6), ` goals ${(k.made / k.played).toFixed(2)}-${(k.let / k.played).toFixed(2)}  stars ${(k.stars / k.played).toFixed(2)}`))
  const avg = f => rows.reduce((s, r) => s + f(r), 0) / rows.length
  console.log(`${mode}, level ${level}: ${side[0].played} matches each, bubbles ${avg(r => r[13]).toFixed(1)}, stars won ${avg(r => r[14] + r[15]).toFixed(2)}, goals ${avg(r => r[2] + r[3]).toFixed(2)}, freed ${avg(r => r[8]).toFixed(2)}, longest ${Math.max(...rows.map(r => r[4])).toFixed(0)} s, ${((performance.now() - t0) / 1000).toFixed(1)} s`)
}
