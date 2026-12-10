// Builds the whole site for GitHub Pages into dist-pages/.
//
//   npm run build:pages
//
// GitHub Pages serves the site from https://<user>.github.io/<repo>/, so every link needs that
// sub-path. Change SITE_BASE below if the repository is renamed.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SITE_BASE = '/portfolio/'

const portfolio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(portfolio, 'dist-pages')
const env = { ...process.env, SITE_BASE, DEMOS_OUT: path.join(out, 'demos') }
const run = (args) => execFileSync(process.execPath, args, { cwd: portfolio, env, stdio: 'inherit' })

run([path.join(portfolio, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir'])
run([path.join(portfolio, 'scripts/build-demos.mjs')]) // replaces the copied demos with ones built for the sub-path
writeFileSync(path.join(out, '.nojekyll'), '') // tell GitHub Pages to serve the files as they are
console.log('Done: ' + out)
