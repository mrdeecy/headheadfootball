// Plays many computer-vs-computer matches in parallel and reports how they went.
// Usage: node tools/rehearse.mjs <wasm> [matches per pairing] [powers]
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
const names = ['easy', 'normal', 'hard']
if (!isMainThread) {
  const { wasm, a, b, from, count, powers } = workerData
  const { instance } = await WebAssembly.instantiate(wasm, {})
  const x = instance.exports
  x.__wasm_call_ctors?.()
  const p = x.blood_alloc(48, 16) >>> 0
  const rows = []
  for (let s = from; s < from + count; s++) {
    x.thfc_rehearse(s, a, b, powers, p, 12)
    rows.push([...new Float32Array(x.memory.buffer, p, 12)])
  }
  parentPort.postMessage(rows)
} else {
  const wasm = fs.readFileSync(process.argv[2])
  const n = Number(process.argv[3] ?? 200)
  const powers = process.argv[4] === 'powers' ? 1 : 0
  const pairs = [[0, 0], [1, 1], [2, 2], [1, 0], [0, 1], [2, 1], [1, 2], [2, 0]]
  const t0 = performance.now()
  const run = ([a, b]) => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, a, b, from: 1, count: n, powers } })
    w.on('message', rows => ok({ a, b, rows })); w.on('error', no)
  })
  const queue = [...pairs], results = []
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) results.push(await run(queue.shift())) }))
  results.sort((p, q) => pairs.findIndex(k => k[0] === p.a && k[1] === p.b) - pairs.findIndex(k => k[0] === q.a && k[1] === q.b))
  for (const { a, b, rows } of results) {
    const avg = i => rows.reduce((s, r) => s + r[i], 0) / rows.length
    const wins = rows.filter(r => r[0] > r[1]).length, loss = rows.filter(r => r[1] > r[0]).length
    console.log(`${names[a]} v ${names[b]}`.padEnd(17),
      `won ${(100 * wins / rows.length).toFixed(0)}% lost ${(100 * loss / rows.length).toFixed(0)}%`.padEnd(20),
      `goals ${avg(0).toFixed(2)}-${avg(1).toFixed(2)} max ${Math.max(...rows.map(r => r[0] + r[1]))}`.padEnd(26),
      `secs ${avg(2).toFixed(0)} (max ${Math.max(...rows.map(r => r[2])).toFixed(0)})`.padEnd(20),
      `kicks ${avg(3).toFixed(0)} headers ${avg(4).toFixed(0)} posts ${avg(5).toFixed(1)} freed ${avg(6).toFixed(2)} left ${(100 * avg(7)).toFixed(0)}% power-ups ${avg(8).toFixed(1)}-${avg(9).toFixed(1)}`,
      powers ? `by ball ${avg(10).toFixed(1)} of ${avg(11).toFixed(1)}` : '',
      rows.some(r => r[2] >= 599) ? 'UNFINISHED' : '')
  }
  console.log(`${results.length * n} matches in ${((performance.now() - t0) / 1000).toFixed(1)}s`)
}
