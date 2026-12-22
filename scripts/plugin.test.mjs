import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { CLAUDE_FILES, PLUGIN, ROOT, config, manifests, openaiMcp, openaiPlugin } from './manifests.mjs'

const read = path => readFileSync(new URL(path, ROOT), 'utf8')
const { tools } = JSON.parse(read('spec/tools.json'))
const skills = readdirSync(new URL(`${PLUGIN}/skills/`, ROOT)).filter(name => !name.startsWith('.'))
const skill = name => read(`${PLUGIN}/skills/${name}/SKILL.md`)

// Words with underscores that skills mention and that aren't tools.
const OTHER_NAMES = new Set(['plan_required'])

const matches = (schema, value) => {
  if (schema.anyOf) return schema.anyOf.some(option => matches(option, value))
  if (schema.enum) return schema.enum.includes(value)
  if (schema.type === 'array') return Array.isArray(value) && value.every(item => matches(schema.items, item))
  if (schema.type === 'integer' || schema.type === 'number')
    return typeof value === 'number' && value >= (schema.minimum ?? -Infinity) && value <= (schema.maximum ?? Infinity)
  return schema.type === typeof value
}

/** Splits `podcastId, rating: [1, 2]` into its inputs, ignoring commas inside brackets and quotes. */
const splitInputs = text => text.match(/(?:\[[^\]]*\]|"[^"]*"|[^,])+/g)?.map(part => part.trim()) ?? []

function checkCall(tool, inputs) {
  const { properties, required } = tools[tool].input
  const given = splitInputs(inputs).map(part => {
    const [, key, value] = part.match(/^(\w+)(?:: (.+))?$/s) ?? assert.fail(`${tool}: can't read "${part}"`)
    assert.ok(key in properties, `${tool} has no input "${key}"`)
    if (value) assert.ok(matches(properties[key], JSON.parse(value)), `${tool}: ${key} can't be ${value}`)
    return key
  })
  for (const key of required) assert.ok(given.includes(key), `${tool} needs "${key}"`)
}

for (const name of skills) {
  test(`skill ${name}`, () => {
    const text = skill(name)
    const [, front, body] = text.match(/^---\n(.+?)\n---\n(.+)$/s)
    const fields = Object.fromEntries(front.split('\n').map(line => line.match(/^(\w+): (.+)$/).slice(1)))
    assert.deepEqual(Object.keys(fields), ['name', 'description'])
    assert.equal(fields.name, name)
    assert.ok(fields.description.length <= 1024)
    assert.ok(!/: | #/.test(fields.description), 'YAML needs quotes for this description')

    for (const [, code] of body.matchAll(/`([^`\n]+)`/g)) {
      const [, tool, inputs] = code.match(/^([a-z]+(?:_[a-z]+)+)(?:\((.*)\))?$/) ?? []
      if (!tool || OTHER_NAMES.has(tool)) continue
      assert.ok(tool in tools, `there is no tool called ${tool}`)
      if (inputs !== undefined) checkCall(tool, inputs)
    }
  })
}

test('skills share the same ground rules', () => {
  const rules = name => skill(name).match(/## Before you start\n.+?(?=\n## |\nApple Podcasts shows)/s)?.[0].trim()
  const expected = rules('podcast-checkup')
  assert.ok(expected)
  for (const name of skills.filter(name => name !== 'podcast-setup')) assert.equal(rules(name), expected, name)
})

test('the README lists every skill', () => {
  const listed = [...read(`${PLUGIN}/README.md`).matchAll(/^\| `([\w-]+)`/gm)].map(match => match[1])
  assert.deepEqual(listed.sort(), [...skills].sort())
})

test("OpenAI's listing limits", () => {
  const { interface: listing, review, onboardingSkill } = openaiPlugin.extensions['com.openai']
  assert.ok(listing.displayName.length <= 30)
  assert.ok(listing.shortDescription.length <= 30)
  assert.ok(listing.longDescription.length <= 4000)
  assert.ok(listing.defaultPrompt.length <= 3 && listing.defaultPrompt.every(prompt => prompt.length <= 128))
  for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) assert.match(listing[key], /^https:\/\//)
  for (const key of ['composerIcon', 'logo']) read(`${PLUGIN}/${listing[key]}`)
  read(`${PLUGIN}/${onboardingSkill}`)
  assert.equal(review.test_cases.positive.length, 5)
  assert.equal(review.test_cases.negative.length, 3)
  for (const item of review.test_cases.positive) {
    for (const tool of item.tools_triggered.split(', ')) assert.ok(tool in tools, tool)
  }
  assert.equal(Object.keys(openaiMcp.mcpServers).length, 1)
})

test("Antigravity's description length", () => {
  assert.ok(config.description.length >= 120 && config.description.length <= 160, `${config.description.length} characters`)
})

test('icons are square PNGs', () => {
  const icon = file => readFileSync(new URL(`${PLUGIN}/${file}`, ROOT))
  for (const file of ['assets/icon.png', 'assets/icon-round.png']) {
    const png = icon(file)
    assert.equal(png.toString('latin1', 1, 4), 'PNG')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [512, 512])
  }
  assert.ok(icon('.claude-plugin/icon.png').equals(icon('assets/icon.png')), "Claude's copy of the icon is out of date")
})

test("Claude's files have one image, the icon, and never name it", () => {
  const files = readdirSync(new URL(PLUGIN, ROOT), { withFileTypes: true, recursive: true })
    .filter(entry => entry.isFile() && entry.name !== '.DS_Store')
    .map(entry => `${entry.parentPath}/${entry.name}`.split(`${PLUGIN}/`)[1])
    .filter(file => CLAUDE_FILES.includes(file.split('/')[0]))
  const isImage = file => /\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|otf)$/i.test(file)
  assert.deepEqual(files.filter(isImage), ['.claude-plugin/icon.png'])
  for (const file of files.filter(file => !isImage(file))) {
    assert.doesNotMatch(read(`${PLUGIN}/${file}`), /\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|otf)\b|\bicons?\b/i, file)
  }
})

test('the plugin folder has only plain files, and no contact details or secrets', () => {
  for (const entry of readdirSync(new URL(PLUGIN, ROOT), { withFileTypes: true, recursive: true })) {
    assert.ok(entry.isFile() || entry.isDirectory(), `${entry.name} is a link`)
    if (!entry.isFile() || entry.name.endsWith('.png') || entry.name === '.DS_Store') continue
    const text = readFileSync(`${entry.parentPath}/${entry.name}`, 'utf8')
    assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.\w+|pg[ko]_\w+/, entry.name)
  }
})

test('the license is stated everywhere', () => {
  read('LICENSE')
  assert.equal(read(`${PLUGIN}/LICENSE`), read('LICENSE'))
  assert.equal(read('zapier/LICENSE'), read('LICENSE'))
  for (const [path, value] of Object.entries(manifests)) {
    if (path.endsWith('/plugin.json')) assert.equal(value.license, config.license, path)
  }
})
