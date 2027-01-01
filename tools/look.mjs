// Takes pictures of every screen. Usage: node tools/look.mjs <outDir>
import { launch, sleep } from './chrome.mjs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const out = process.argv[2]
const b = await launch({ width: 1280, height: 720 })
try {
  const p = await b.newPage(pathToFileURL(path.resolve('dist/index.html')).href)
  const shot = n => p.shot(path.join(out, n + '.png'))
  const press = async (k, wait = 250) => { await p.press(k, 50); await sleep(wait) }
  await sleep(2500); await shot('title')
  await press('ArrowDown'); await press('ArrowDown'); await press('ArrowDown'); await press('Enter', 1500); await shot('help')
  await press('Escape', 900); for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight']) await press(k); await press('Enter', 1500); await shot('record')
  await press('Escape', 900); await press('Enter', 1500); await shot('setup1')
  await press('Enter'); await press('ArrowRight'); await press('Enter'); await press('Enter'); await press('ArrowRight', 800); await shot('setup2')
  await press('Enter', 200); await press('Enter', 200); await press('Enter', 350); await shot('wipe'); await sleep(1200); await shot('count')
  await sleep(2400); await shot('kickoff')
  await p.down('KeyD'); await sleep(900); await p.press('Space', 60); await sleep(80); await shot('play1')
  await p.up('KeyD'); await sleep(1500); await shot('play2')
  await press('Escape', 700); await shot('pause')
  console.log(await p.eval('JSON.stringify({f:THFC.frames,n:THFC.numbers,s:THFC.sounds(),m:THFC.memory()})'), 'errors', p.errors)
} finally { await b.close() }
