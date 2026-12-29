// Is agent.md complete? Lists every file of the game that the guide does not name, and every file it names that is
// gone. It cannot tell whether the words are still true. Usage: node tools/guide.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const FOLDERS = ['src', 'assets', 'web', 'tools']

function filesIn(dir) {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? filesIn(`${dir}/${e.name}`) : [`${dir}/${e.name}`])
}

/** Everything that is wrong with the guide, one line each. */
export function faultsInGuide() {
  const file = path.join(root, 'agent.md')
  if (!fs.existsSync(file)) return ['agent.md is missing']
  const guide = fs.readFileSync(file, 'utf8')
  const top = fs.readdirSync(root, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name)
  const there = [...top, ...FOLDERS.flatMap(filesIn)]
  // A name counts only with its folder, and only inside backticks: `src/game.blood`.
  const named = new Set([...guide.matchAll(/`([^`\n]+)`/g)].flatMap(m => m[1].split(/\s+/)))
  const forgotten = there.filter(f => !named.has(f)).map(f => `agent.md does not mention ${f}`)
  const gone = [...named]
    .filter(f => /^(src|assets|web|tools|pkg)\/[\w./-]+\w$/.test(f) && !fs.existsSync(path.join(root, f)))
    .map(f => `agent.md names ${f}, which is not there`)
  return [...forgotten, ...gone]
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const faults = faultsInGuide()
  for (const f of faults) console.log(f)
  console.log(faults.length ? `${faults.length} to put right in agent.md` : 'agent.md names every file of the game')
  process.exit(faults.length ? 1 : 0)
}
