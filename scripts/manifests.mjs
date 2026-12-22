// Builds every platform's manifest from plugin.config.json, so names, descriptions, versions, and
// addresses can't drift apart.
import { readFileSync } from 'node:fs'

export const ROOT = new URL('../', import.meta.url)
export const PLUGIN = 'plugins/podgagement'
/** What Claude reads from the plugin's folder. Only these go on the `claude` branch. */
export const CLAUDE_FILES = ['.claude-plugin', '.mcp.json', 'LICENSE', 'README.md', 'skills']
export const config = JSON.parse(readFileSync(new URL('plugin.config.json', ROOT), 'utf8'))

const { name, version, description, author, homepage, repository, keywords, urls, mcp } = config
const license = config.license ? { license: config.license } : {}
const common = { name, version, description, author, homepage, repository, ...license, keywords }

const openaiInterface = {
  displayName: config.displayName,
  shortDescription: config.shortDescription,
  longDescription: config.longDescription,
  developerName: author.name,
  category: config.category,
  capabilities: config.capabilities,
  websiteURL: urls.website,
  supportURL: urls.support,
  privacyPolicyURL: urls.privacy,
  termsOfServiceURL: urls.terms,
  defaultPrompt: config.prompts,
  brandColor: config.brandColor,
  brandColorDark: config.brandColorDark,
  // The icon has its own dark background, so one file works in light and dark themes.
  composerIcon: './assets/icon.png',
  logo: './assets/icon.png',
}

const openai = { interface: openaiInterface, onboardingSkill: './skills/podcast-setup/SKILL.md' }

/** The portable Agent Plugins manifest. OpenAI's own settings live under `extensions`. */
export const agentPlugin = (openaiSettings = openai) => ({
  $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
  ...common,
  extensions: { 'com.openai': openaiSettings },
})

export const agentMcp = (server = {}) => ({
  $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
  mcpServers: { [name]: { type: 'streamable-http', url: mcp.url, ...server } },
})

// OpenAI requires the login details in the uploaded ZIP, but the open format's schema doesn't
// allow them in mcp.json. They go into the ZIP only, so the repo's copy stays valid elsewhere.
export const openaiPlugin = agentPlugin({
  ...openai,
  review: {
    test_cases: {
      positive: config.reviewCases.positive,
      negative: config.reviewCases.negative,
    },
    commerce: false,
    commerce_description: "This plugin doesn't sell anything or take payments.",
  },
  publication: { release_notes: config.releaseNotes },
})

export const openaiMcp = agentMcp({
  extensions: {
    'com.openai': {
      auth: {
        type: 'oauth',
        authorizationUrl: mcp.authorizationUrl,
        tokenUrl: mcp.tokenUrl,
        // Not `dcr`: OpenAI's plugin portal stayed on "Authorization required" with it.
        // OpenAI keeps the first upload's setting, so changing this needs a new draft.
        client: { mode: 'cimd' },
      },
    },
  },
})

export const geminiExtension = {
  name,
  version,
  description,
  mcpServers: { [name]: { type: 'http', url: mcp.url } },
  contextFileName: 'GEMINI.md',
}

/** Generated files that are committed, by path from the repo root. */
export const manifests = {
  // Gemini CLI's gallery finds extensions by searching GitHub for this file. The release has its own copy.
  'gemini-extension.json': { ...geminiExtension, contextFileName: 'gemini/GEMINI.md' },
  [`${PLUGIN}/plugin.json`]: agentPlugin(),
  [`${PLUGIN}/mcp.json`]: agentMcp(),
  [`${PLUGIN}/.claude-plugin/plugin.json`]: {
    ...common,
    displayName: config.displayName,
    privacyPolicyUrl: urls.privacy,
  },
  [`${PLUGIN}/.mcp.json`]: { mcpServers: { [name]: { type: 'http', url: mcp.url } } },
  [`${PLUGIN}/.cursor-plugin/plugin.json`]: {
    ...common,
    displayName: config.displayName,
    logo: 'assets/icon.png',
  },
  [`${PLUGIN}/.antigravity-plugin/plugin.json`]: {
    $schema: 'https://antigravity.google/schemas/v1/plugin.json',
    ...common,
    displayName: config.displayName,
    // Antigravity wants transparent space around the icon.
    logo: 'assets/icon-round.png',
    suggestedPrompts: config.prompts,
  },
  [`${PLUGIN}/mcp_config.json`]: { mcpServers: { [name]: { url: mcp.url } } },

  '.claude-plugin/marketplace.json': {
    name: config.marketplace,
    owner: author,
    description: 'Podgagement for AI apps.',
    plugins: [{ name, source: `./${PLUGIN}`, description, category: 'productivity' }],
  },
  '.cursor-plugin/marketplace.json': {
    name: config.marketplace,
    owner: { name: author.name },
    metadata: { description: 'Podgagement for AI apps.' },
    plugins: [{ name, source: `./${PLUGIN}`, description }],
  },
  '.agents/plugins/marketplace.json': {
    name: config.marketplace,
    interface: { displayName: config.displayName },
    plugins: [
      {
        name,
        source: { source: 'local', path: `./${PLUGIN}` },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: config.category,
      },
    ],
  },
}

export const toJson = value => `${JSON.stringify(value, null, 2)}\n`
