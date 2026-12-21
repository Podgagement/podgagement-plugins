// Saves a small copy of Podgagement's tool list (names, inputs, access, plan) from the public
// OpenAPI spec, so the checks can tell when a skill names a tool or input that doesn't exist.
// `--check` compares without saving and fails when the live spec has changed.
import { readFile, writeFile } from 'node:fs/promises'

const SPEC_URL = 'https://app.podgagement.com/api/v3/openapi.json'
const FILE = new URL('../spec/tools.json', import.meta.url)
// The REST API has these, but the AI server leaves them out, because directories don't allow tools
// that collect passwords or keys. People do these steps in Podgagement instead.
const NOT_ON_MCP = ['connect_buzzsprout', 'connect_captivate', 'connect_transistor']
const NOT_ON_MCP_INPUTS = { update_sponsor_kit_settings: ['password'] }
const KEEP = ['type', 'enum', 'format', 'pattern', 'minimum', 'maximum', 'minLength', 'maxLength', 'minItems', 'maxItems', 'default']

const response = await fetch(SPEC_URL)
if (!response.ok) throw new Error(`${SPEC_URL} returned ${response.status}`)
const spec = await response.json()

const resolve = schema =>
  schema?.$ref ? resolve(schema.$ref.split('/').slice(1).reduce((node, key) => node[key], spec)) : schema

function slim(raw) {
  const schema = resolve(raw)
  const out = Object.fromEntries(KEEP.filter(key => key in schema).map(key => [key, schema[key]]))
  const variants = schema.anyOf ?? schema.oneOf
  if (variants) out.anyOf = variants.map(slim)
  if (schema.items) out.items = slim(schema.items)
  if (schema.properties) {
    out.properties = Object.fromEntries(Object.entries(schema.properties).map(([key, value]) => [key, slim(value)]))
    if (schema.required?.length) out.required = [...schema.required].sort()
  }
  return out
}

const tools = {}
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(methods)) {
    if (!operation?.operationId || NOT_ON_MCP.includes(operation.operationId)) continue
    const body = operation.requestBody?.content?.['application/json']?.schema
    const input = { properties: {}, required: [] }
    for (const parameter of operation.parameters ?? []) {
      input.properties[parameter.name] = slim(parameter.schema)
      if (parameter.required) input.required.push(parameter.name)
    }
    if (body) {
      const { properties = {}, required = [] } = slim(body)
      Object.assign(input.properties, properties)
      input.required.push(...required)
    }
    for (const name of NOT_ON_MCP_INPUTS[operation.operationId] ?? []) {
      delete input.properties[name]
      input.required = input.required.filter(key => key !== name)
    }
    tools[operation.operationId] = {
      title: operation.summary,
      group: operation.tags[0],
      method: method.toUpperCase(),
      path,
      access: operation['x-access'],
      ...(operation['x-plan'] ? { plan: operation['x-plan'] } : {}),
      input,
    }
  }
}

const next = `${JSON.stringify({ source: SPEC_URL, version: spec.info.version, tools }, null, 1)}\n`
if (process.argv.includes('--check')) {
  if ((await readFile(FILE, 'utf8')) !== next) {
    console.error('The live API has changed since spec/tools.json was saved. Run `npm run spec`, then `npm run check`.')
    process.exit(1)
  }
  console.log('spec/tools.json matches the live API.')
} else {
  await writeFile(FILE, next)
  console.log(`Saved ${Object.keys(tools).length} tools.`)
}
