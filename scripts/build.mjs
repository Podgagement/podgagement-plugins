// Writes the committed manifests and the tool sheet. `--check` fails when one is out of date instead.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { ROOT, manifests, toJson } from './manifests.mjs'
import { toolSheet } from './tool-sheet.mjs'

const check = process.argv.includes('--check')
const stale = []
const files = {
  ...Object.fromEntries(Object.entries(manifests).map(([path, value]) => [path, toJson(value)])),
  'submissions/tools.md': toolSheet,
}

for (const [path, next] of Object.entries(files)) {
  const file = new URL(path, ROOT)
  if ((await readFile(file, 'utf8').catch(() => null)) === next) continue
  stale.push(path)
  if (check) continue
  await mkdir(new URL('.', file), { recursive: true })
  await writeFile(file, next)
}

if (check && stale.length) {
  console.error(`Out of date: ${stale.join(', ')}\nRun \`npm run build\`.`)
  process.exit(1)
}
console.log(check ? 'Generated files are up to date.' : `Wrote ${stale.length} of ${Object.keys(files).length} files.`)
