// Saves src/data/content.json to the GitHub repo through the GitHub API.
// The new commit makes Netlify rebuild the live site (about 1 minute).
const FILE_PATH = 'src/data/content.json'

export async function saveToGitHub(env, content) {
  if (!env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set on the server.')
  const owner = env.GITHUB_OWNER || 'Pilo8888'
  const repo = env.GITHUB_REPO || 'portfolio'
  const branch = env.GITHUB_BRANCH || 'main'
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${FILE_PATH}`
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-editor',
  }

  const current = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers })
  if (!current.ok) throw new Error(`Could not read the file on GitHub (status ${current.status}).`)
  const { sha } = await current.json()

  const saved = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'Update portfolio content from the site editor',
      content: Buffer.from(JSON.stringify(content, null, 2) + '\n', 'utf8').toString('base64'),
      sha,
      branch,
    }),
  })
  if (!saved.ok) throw new Error(`GitHub refused the update (status ${saved.status}).`)
}
