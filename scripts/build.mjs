// Writes the committed manifests. `--check` fails when one is out of date instead.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { ROOT, manifests, toJson } from './manifests.mjs'

const check = process.argv.includes('--check')
const stale = []

for (const [path, value] of Object.entries(manifests)) {
  const file = new URL(path, ROOT)
  const next = toJson(value)
  if ((await readFile(file, 'utf8').catch(() => null)) === next) continue
  stale.push(path)
  if (check) continue
  await mkdir(new URL('.', file), { recursive: true })
  await writeFile(file, next)
}

if (check && stale.length) {
  console.error(`Out of date: ${stale.join(', ')}\nEdit plugin.config.json, then run \`npm run build\`.`)
  process.exit(1)
}
console.log(check ? 'Manifests are up to date.' : `Wrote ${stale.length} of ${Object.keys(manifests).length} manifests.`)
