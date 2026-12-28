// Builds dist/index.html, the whole game in one file. Usage: node tools/build.mjs
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const at = (...p) => path.join(root, ...p)
const extra = [path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Blood', 'bin'), 'C:\\Program Files\\LLVM\\bin']
// Windows spells it "Path", so change whichever name is in use.
const name = Object.keys(process.env).find(k => k.toUpperCase() === 'PATH')
const env = { ...process.env, [name]: [...extra, process.env[name]].join(path.delimiter) }

fs.mkdirSync(at('dist'), { recursive: true })
const wasm = at('dist', 'thfc.wasm')
fs.rmSync(wasm, { force: true })
execFileSync('blood', ['build', '.', '--target', 'wasm32-unknown-unknown', '--emit', 'cdylib', '--release', '-o', wasm], { cwd: root, env, stdio: 'inherit' })

const read = f => fs.readFileSync(at('web', f), 'utf8')
const code = `const WASM = '${fs.readFileSync(wasm).toString('base64')}'\n${read('host.js')}\n${read('main.js')}`
const page = read('index.html').replace('/*GAME*/', () => code)
fs.writeFileSync(at('dist', 'index.html'), page)
console.log(`dist/index.html: ${Math.round(page.length / 1024)} KB`)
