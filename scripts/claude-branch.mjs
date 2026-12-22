// Updates the `claude` branch, which Claude's directory follows. Claude refuses a new plugin that has
// any image besides its icon, or any text that names an image, so the branch has the same plugin
// without the files that only other apps read. `--push` sends it to GitHub.
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CLAUDE_FILES, PLUGIN, ROOT, config } from './manifests.mjs'

const BRANCH = 'claude'
const cwd = fileURLToPath(ROOT)
const git = (args, env = {}) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const tryGit = args => {
  try {
    return git(args)
  } catch {
    return ''
  }
}

const paths = CLAUDE_FILES.map(file => `${PLUGIN}/${file}`)
if (git(['status', '--porcelain', '--', ...paths])) throw new Error('Commit the plugin first. This uses the last commit.')

tryGit(['fetch', '--quiet', 'origin', BRANCH])
const parent = tryGit(['rev-parse', '--verify', '--quiet', `refs/remotes/origin/${BRANCH}`])

// Builds the files in a separate index, so your checkout isn't touched.
const index = { GIT_INDEX_FILE: `${git(['rev-parse', '--absolute-git-dir'])}/claude-index` }
let tree
try {
  git(['read-tree', '--empty'], index)
  for (const line of git(['ls-tree', '-r', 'HEAD', '--', ...paths]).split('\n')) {
    const [, mode, hash, path] = line.match(/^(\d+) blob (\w+)\t(.+)$/)
    git(['update-index', '--add', '--cacheinfo', `${mode},${hash},${path}`], index)
  }
  tree = git(['write-tree'], index)
} finally {
  rmSync(index.GIT_INDEX_FILE, { force: true })
}

if (parent && git(['rev-parse', `${parent}^{tree}`]) === tree) {
  console.log('The claude branch is up to date.')
} else {
  const trailers = git(['log', '-1', '--format=%(trailers)'])
  const message = `Podgagement for Claude ${config.version}, from ${git(['rev-parse', '--short', 'HEAD'])}`
  const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message, ...(trailers ? ['-m', trailers] : [])])
  if (process.argv.includes('--push')) {
    git(['push', '--quiet', 'origin', `${commit}:refs/heads/${BRANCH}`])
    console.log(`Pushed ${commit.slice(0, 7)} to the claude branch.`)
  } else console.log(`Made ${commit.slice(0, 7)}. Run again with --push to send it.`)
}
