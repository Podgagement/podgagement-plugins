// Makes the files to upload or paste when submitting, in dist/. It publishes nothing.
import { execFileSync } from 'node:child_process'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { PLUGIN, ROOT, config, geminiExtension, openaiMcp, openaiPlugin, toJson } from './manifests.mjs'

const { name, version } = config
const path = relative => fileURLToPath(new URL(relative, ROOT))
const run = (command, args, cwd = path('.')) => execFileSync(command, args, { cwd, encoding: 'utf8' }).trim()
const license = ['LICENSE']

await rm(path('dist'), { recursive: true, force: true })

async function stage(folder, shared, files) {
  const target = path(`dist/${folder}`)
  await mkdir(target, { recursive: true })
  for (const item of shared) await cp(path(`${PLUGIN}/${item}`), `${target}/${item}`, { recursive: true })
  for (const [file, text] of Object.entries(files)) await writeFile(`${target}/${file}`, text)
  return target
}

// ChatGPT and Codex
const chatgpt = await stage('chatgpt', ['skills', 'assets', 'README.md', ...license], {
  'plugin.json': toJson(openaiPlugin),
  'mcp.json': toJson(openaiMcp),
})
run('zip', ['-qrDX', `../${name}-chatgpt-${version}.zip`, '.', '-x', '*.DS_Store'], chatgpt)

// Gemini CLI. The manifest has to sit at the root, so this is attached to a GitHub release.
const gemini = await stage('gemini-cli', ['skills', 'README.md', ...license], {
  'gemini-extension.json': toJson(geminiExtension),
  'GEMINI.md': await readFile(path('gemini/GEMINI.md'), 'utf8'),
})
run('tar', ['--exclude', '.DS_Store', '-czf', `../${name}-gemini-cli.tar.gz`, '.'], gemini)

// Catalog entries for Grok Build and Hermes Agent, pinned to the current commit.
const sha = run('git', ['rev-parse', 'HEAD'])
const dirty = run('git', ['status', '--porcelain', '--', PLUGIN])
await writeFile(
  path('dist/grok-build-entry.json'),
  toJson({
    name,
    description: config.description,
    category: 'productivity',
    source: { source: 'url', url: `${config.repository}.git`, sha, path: PLUGIN },
    homepage: config.homepage,
    keywords: ['podgagement', 'lovethepodcast', 'followthepodcast', 'podcastfeedback'],
    domains: config.domains,
  }),
)
const disclosure =
  "Agent Plugins package (plugin.json + mcp.json + skills/), configuration and instructions only, with no local code. Every tool call goes to Podgagement's server at https://mcp.podgagement.com, after an OAuth login where the member picks which podcasts to share and whether access is read-only. Results can include listeners' and sponsors' names, messages, and email addresses. With read and write access, tools can change settings, publish pages and widgets, invite or remove team members, and delete some items; the skills say to ask first. The tools are served by the remote server and are not covered by the pinned sha."
await writeFile(
  path('dist/hermes-podgagement.yaml'),
  `name: ${name}
title: ${config.displayName}
repo: ${config.repository}
sha: ${sha}
subdir: ${PLUGIN}
version: "${version}"
description: ${JSON.stringify(`${config.description} ${disclosure}`)}
maintainer: ${config.author.name}
tier: community
category: tools
docs_url: ${config.repository}/tree/master/${PLUGIN}
image: ${config.repository.replace('https://github.com/', 'https://raw.githubusercontent.com/')}/${sha}/submissions/assets/banner.png
requires_hermes: ">=0.21.6"
readme: true
platforms: []
capabilities:
  provides_tools: []
  provides_hooks: []
  provides_middleware: []
  requires_env: []
`,
)

console.log(`Made dist/ for ${name} ${version} at ${sha.slice(0, 7)}.`)
if (dirty) console.warn('The plugin has uncommitted changes. Commit and push, then run this again before using the catalog entries.')
