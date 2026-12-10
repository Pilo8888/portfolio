import { readFile, writeFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { handleContentAction, sendCodeWithResend } from './server/contentApi.js'

// During `npm run dev`, this stands in for the Netlify function in netlify/functions/content.mjs.
// - Settings come from .env.local
// - If RESEND_API_KEY is not set, the login code is printed in this terminal instead of emailed
// - Saving writes straight to src/data/content.json
function localContentApi() {
  return {
    name: 'local-content-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      const log = server.config.logger

      server.middlewares.use('/api/content', async (req, res) => {
        const send = (status, data) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }
        if (req.method !== 'POST') return send(405, { error: 'Method not allowed' })
        let raw = ''
        for await (const chunk of req) raw += chunk
        let body
        try {
          body = JSON.parse(raw || '{}')
        } catch {
          return send(400, { error: 'Invalid JSON' })
        }

        const { status, data } = await handleContentAction(body, env, {
          sendCode: async (to, code) => {
            if (env.RESEND_API_KEY) return sendCodeWithResend(env, to, code)
            log.info(`\n  🔑  Update-board code: ${code}   (local dev, not emailed)\n`, { timestamp: true })
          },
          saveContent: (content) =>
            writeFile('src/data/content.json', JSON.stringify(content, null, 2) + '\n', 'utf8'),
        })
        send(status, data)
      })
    },
  }
}

// During `npm run dev`, serve each project demo in public/demos/<name>/ with its own index.html
// (the live site on Netlify does this by itself).
function localDemos() {
  return {
    name: 'local-demos',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = /^\/demos\/([\w-]+)\/(?!assets\/)[^.?]*(\?.*)?$/.exec(req.url)
        if (!match) return next()
        try {
          const html = await readFile(`public/demos/${match[1]}/index.html`)
          res.setHeader('Content-Type', 'text/html')
          res.end(html)
        } catch {
          next()
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // SITE_BASE is set by scripts/build-pages.mjs when the site is served from a sub-path (GitHub Pages)
  base: process.env.SITE_BASE || '/',
  plugins: [react(), localContentApi(), localDemos()],
  server: {
    host: '127.0.0.1', // so http://localhost:5173 and http://127.0.0.1:5173 both work in every browser
    port: 5173,
    open: true, // open the browser automatically
  },
})
