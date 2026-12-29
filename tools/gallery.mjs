// Screenshots the artwork sheets. Usage: node tools/gallery.mjs <wasm> <outDir> <sheet[:t]>...
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch } from './chrome.mjs'
const [wasm, outDir, ...sheets] = process.argv.slice(2)
const host = fs.readFileSync(new URL('../web/host.js', import.meta.url), 'utf8')
fs.mkdirSync(outDir, { recursive: true })
const html = path.join(outDir, 'gallery.html')
fs.writeFileSync(html, `<!doctype html><body style="margin:0;overflow:hidden"><canvas width=1600 height=900></canvas><script>window.GALLERY=true;${host}
;(async()=>{window.g=await load(bytes('${fs.readFileSync(wasm).toString('base64')}'));window.b=g.floats(1500000);
window.show=(s,t)=>{const c=document.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineCap=c.lineJoin='round';const n=g.guard(()=>g.x.thfc_gallery(s,t,b.ptr,b.n));replay(c,g.view(b),n);return n}
window.ready=true})()</script>`)
const chrome = await launch({ width: 1600, height: 900 })
const page = await chrome.newPage(pathToFileURL(html).href)
while (!await page.eval('window.ready===true')) await new Promise(r => setTimeout(r, 50))
for (const s of sheets) {
  const [id, t = '0'] = s.split(':')
  const n = await page.eval(`show(${id},${t})`)
  await page.shot(path.join(outDir, `sheet-${id}${t === '0' ? '' : '-' + t}.png`))
  console.log(`sheet ${s}: ${n} numbers`)
}
if (page.errors.length) console.log('ERRORS', page.errors)
await chrome.close()
process.exit(page.errors.length ? 1 : 0)
