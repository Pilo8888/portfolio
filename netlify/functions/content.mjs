// ─────────────────────────────────────────────
//  Netlify function: POST /api/content
//  Powers the hidden update board (login flow is explained in server/contentApi.js).
//
//  Environment variables (Netlify → Site configuration → Environment variables):
//    ADMIN_EMAIL      where login codes are sent
//    AUTH_SECRET      a long random string used to sign codes and sessions
//    RESEND_API_KEY   API key from resend.com (sends the code email)
//    GITHUB_TOKEN     fine-grained GitHub token with "Contents: Read and write" on the portfolio repo
//  Optional: MAIL_FROM, GITHUB_OWNER (default Pilo8888), GITHUB_REPO (default portfolio),
//            GITHUB_BRANCH (default main)
// ─────────────────────────────────────────────
import { handleContentAction, sendCodeWithResend } from '../../server/contentApi.js'
import { saveToGitHub } from '../../server/github.js'

const json = (data, status) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let body
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  const env = process.env
  const { status, data } = await handleContentAction(body, env, {
    sendCode: (to, code) => {
      if (!env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set.')
      return sendCodeWithResend(env, to, code)
    },
    saveContent: (content) => saveToGitHub(env, content),
  })
  return json(data, status)
}

export const config = { path: '/api/content' }
