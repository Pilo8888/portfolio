// Builds Pilo's other projects and copies them into public/demos/, so the project cards
// on the portfolio can show each app really running.
//
//   node scripts/build-demos.mjs
//
// The projects are expected in the folders next to this one (see DEMOS below).
// Their own files are not changed: the base path and the router base are set only for this build.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const portfolio = path.resolve(here, '..')
const siblings = path.resolve(portfolio, '..')
// Used by build-pages.mjs, when the site is served from a sub-path such as /portfolio/
const prefix = (process.env.SITE_BASE ?? '/').replace(/\/$/, '')
const outRoot = process.env.DEMOS_OUT ? path.resolve(process.env.DEMOS_OUT) : path.join(portfolio, 'public', 'demos')

// replace: small edits made in memory while building, so apps with a router work under /demos/<slug>/
const DEMOS = [
  { slug: 'ai-time-machine', folder: 'AI time machine' },
  {
    slug: 'github-explorer',
    folder: 'query-github-explorer',
    replace: {
      file: 'src/main.tsx',
      from: 'createBrowserRouter(routes, {',
      to: "createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.slice(0, -1) || '/',",
    },
  },
  {
    slug: 'redux-kanban',
    folder: 'redux-kanban',
    replace: {
      file: 'src/main.jsx',
      from: '<BrowserRouter>',
      to: '<BrowserRouter basename={import.meta.env.BASE_URL}>',
    },
  },
]

for (const demo of DEMOS) {
  const root = path.join(siblings, demo.folder)
  if (!existsSync(path.join(root, 'node_modules', 'vite'))) {
    console.error(`Skipped ${demo.slug}: run "npm install" in ${root} first.`)
    process.exitCode = 1
    continue
  }
  // use each project's own copy of Vite, so its plugins and settings match
  const { build } = await import(pathToFileURL(path.join(root, 'node_modules/vite/dist/node/index.js')).href)
  const base = `${prefix}/demos/${demo.slug}/`
  let replaced = !demo.replace
  process.env.BASE_PATH = base
  process.chdir(root) // so the project's own Tailwind and PostCSS settings are found
  await build({
    root,
    base,
    logLevel: 'warn',
    build: { outDir: path.join(outRoot, demo.slug), emptyOutDir: true },
    plugins: demo.replace
      ? [
          {
            name: 'demo-router-base',
            enforce: 'pre',
            load(id) {
              const file = id.split('?')[0]
              if (path.resolve(file) !== path.join(root, demo.replace.file)) return
              const code = readFileSync(file, 'utf8')
              if (!code.includes(demo.replace.from)) return
              replaced = true
              return code.replace(demo.replace.from, demo.replace.to)
            },
          },
        ]
      : [],
  })
  if (!replaced) {
    console.error(`Warning: ${demo.slug}: could not set the router base (${demo.replace.file} has changed).`)
    process.exitCode = 1
  }
  console.log(`Built ${demo.slug} -> ${path.join(outRoot, demo.slug)}`)
}
