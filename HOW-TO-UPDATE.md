# How to update your portfolio

## The easy way: the hidden update board

1. Open your website (live or local).
2. Scroll to the bottom and click the **©** symbol (only the symbol, not the text after it).
3. A 6-digit code is sent to **pilochristian1@gmail.com**. Check your inbox (and Spam the first time).
   - Each code works for 5 minutes, and only in the box that asked for it.
   - When testing locally with `npm run dev`, the code appears in the VS Code terminal instead.
4. Type the code and press **Enter**. If the code is wrong, you can try again (5 tries per code). After that the box closes; click **©** again for a new code.
5. Change anything in the tabs: **Profile, Skills, Experience, Projects, Education**.
   - Lists with commas: `Python, FastAPI, AWS`
   - "What you did" in Experience: one point per line
   - "About me": leave an empty line between paragraphs
6. Click **Check**. The board closes and the page shows your changes.

- **On the live site:** the change is saved to GitHub, and everyone sees it in about a minute.
- **On your computer:** the change is written to `src/data/content.json`.

There is no fixed password. The code is created and checked on the server and never appears in the website code.
Server settings:
- live site: Netlify → Site configuration → Environment variables
- your computer: `.env.local` (never uploaded)

## Editing the file by hand

All content lives in one file: **`src/data/content.json`**.

> ⚠️ If you used the update board on the live site, run `git pull` first, so your computer gets those changes before you edit.

Run `npm run dev` to preview at http://localhost:5173. The page refreshes when you save.

Then publish:

```
git add .
git commit -m "Update content"
git push
```

## Colors and fonts

At the top of `src/index.css`.

## Git note for this computer

Git's data for this project is kept in `D:\project\Pilo projects\pilo-portfolio.git` (beside the project folder) because of a file-locking problem inside the project folder. **Don't delete that folder.** Git commands work normally.

## Project cards with a live preview

Each project card shows the real app running. The apps are built copies kept in `public/demos/`.

- A card shows a live preview when its **Live demo link** is filled in (for these three: `/demos/ai-time-machine/`, `/demos/github-explorer/`, `/demos/redux-kanban/`).
- After changing one of those projects, rebuild the copies with `node scripts/build-demos.mjs`, then commit and push. The script expects the project folders next to this one.

## Publishing to GitHub Pages

The public address is **https://pilo8888.github.io/portfolio/**. GitHub serves it from the `gh-pages` branch.

1. Run `npm run build:pages`. It builds the site and the three demos into `dist-pages/`.
2. Put the contents of `dist-pages/` on the `gh-pages` branch and push it.

The hidden update board needs a server, so it does not work on GitHub Pages. Edit `src/data/content.json` by hand instead.
