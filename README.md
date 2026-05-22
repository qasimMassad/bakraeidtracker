# Bakra Eid Pre-Holiday Goals Tracker

A shared, real-time goals tracker for Mindstorm Studios — every goal closed walks the bakra one step closer to qurbani. Built for the pre-Eid sprint across PMM, HXS, P42, Product Analyst, Publishing, Tools, and Level Design.

![Bakra approaches the qasai](https://img.shields.io/badge/bakra-walking-orange) ![Stack](https://img.shields.io/badge/stack-HTML%20%2B%20Supabase-green)

## What it does

- Lists every pre-Eid goal grouped by team, with owner attribution
- Each goal has three states: Not started, In progress, Done
- A whimsical bakra walks from left to right across a desert scene, position tied to overall completion
- Quips above the scene change as the bakra gets closer to the qasai
- Recent activity feed shows who marked what, when
- Realtime sync across all connected teammates via Supabase Realtime
- Mobile-friendly so teammates can update from their phones
- Eid Mubarak completion banner appears at 100%

## Stack

- **Frontend**: Pure HTML + CSS + vanilla JS — no build step
- **Backend**: Supabase (Postgres + Realtime)
- **Hosting**: Anything that serves static files (GitHub Pages, Vercel, Netlify, Cloudflare Pages)

## Setup — 4 steps

### Step 1: Run the SQL in Supabase

1. Open your Supabase project → SQL Editor → New Query
2. Paste the contents of [`supabase-setup.sql`](./supabase-setup.sql)
3. Click Run

This creates the `tracker_state` table, enables Row Level Security, sets policies for shared edit access, and turns on Realtime.

### Step 2: Get your credentials

In your Supabase project:

1. Settings → API
2. Copy the **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
3. Copy the **anon / public** key (a long JWT starting with `eyJ...`)

> The `anon` key is safe to expose in client-side code — that's what it's designed for. Security is enforced by the RLS policies in step 1, not by hiding the key.

### Step 3: Fill in `config.js`

Open [`config.js`](./config.js) and replace the placeholders:

```javascript
window.APP_CONFIG = {
  SUPABASE_URL: 'https://xxxxxxxxxxxx.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJI...',
  BOARD_ID: 'mindstorm-bakra-eid-2026'
};
```

> `config.js` is in `.gitignore` so your credentials never get committed. Use `config.example.js` as a reference for teammates cloning the repo.

### Step 4: Deploy

**Option A — GitHub Pages (simplest)**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/bakra-eid-tracker.git
git push -u origin main
```

Then in GitHub: Settings → Pages → Source: `main` branch → Save. URL appears in ~30 seconds.

Since `config.js` is gitignored, you need to push it manually for GitHub Pages to work. Two options:

1. **Quick**: temporarily remove `config.js` from `.gitignore`, commit, push, then re-add to gitignore. The repo will need to stay private to keep credentials safe.
2. **Better**: keep gitignored, use Vercel or Netlify instead (next option) which injects env vars at deploy.

**Option B — Vercel (recommended for env vars)**

1. Push the repo to GitHub *without* `config.js`
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
4. Add a `vercel.json` to write these into `config.js` at build time (see optional advanced setup below)

**Option C — Netlify**

Same as Vercel — push to GitHub, import in Netlify, set env vars, add a build command that generates `config.js`.

### Step 5 (optional): Run locally to test

You can't just open `index.html` directly because browsers block fetching `config.js` from `file://` URLs in some cases. Easiest local server:

```bash
# Python (built-in)
python3 -m http.server 8000

# Or with Node
npx serve .
```

Then open http://localhost:8000

## Testing it works

1. Open the deployed URL in two browser windows (or one normal + one incognito)
2. Pick different names from the "I am" dropdown in each
3. Mark a goal as Done in window 1
4. Window 2 should update within 1-2 seconds (Realtime) — if not, within 30 seconds (polling fallback)
5. The bakra should advance in both windows
6. The activity feed should show "[Your name] marked '...' as Done"

If the live indicator shows red and says "Connection issue" — check the browser console for errors. Most likely cause: wrong URL or anon key in `config.js`.

## Editing goals

All goals live in [`app.js`](./app.js) at the top in the `teams` array. To add, remove, or rename a goal:

1. Edit the `teams` array — each goal needs a unique `id`, the `text`, and an `owner`
2. Save, commit, push
3. Teammates' browsers auto-load the new list on next page load
4. Existing state for unchanged goal IDs is preserved

To reset all progress: click the "Reset everything (admin)" button at the bottom — wipes everyone's state. There's a confirmation prompt.

## Customizing

- **People dropdown**: edit the `PEOPLE` array in `app.js`
- **Quips**: edit the `QUIPS` array (each is `[min%, max%, text]`)
- **Colors**: edit the `:root` CSS variables in `index.html`
- **Default board ID**: change `BOARD_ID` in `config.js` — useful if you want to reuse this tracker for next year without losing this year's history

## Sharing on Slack

Once deployed, paste the URL into Slack. The bakra and the page render properly because of the Open Graph tags in the HTML head — Slack will unfurl it as a preview card.

Suggested message:

```
@here Pre-Eid goals tracker is live 🐐

Every team's goals from the Sunday roll-up are on here. Pick your name from the dropdown, mark your goals as you knock them out. The bakra walks closer to the qasai with every Done.

Let's get him there before the holidays.

[your deployed URL]
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Yellow "Setup incomplete" banner | `config.js` still has placeholders — fill in real Supabase credentials |
| Live indicator red, "Connection issue" | Check browser console. Usually wrong URL/key or RLS policies missing |
| Updates don't sync across windows | Verify the SQL ran fully — especially `alter publication supabase_realtime add table public.tracker_state;` |
| "Save failed" toast | Check RLS policies allow `insert` and `update` for anon role |
| Bakra clipped on mobile | Refresh — viewBox is responsive but Safari sometimes caches dimensions |

## License

Internal Mindstorm Studios use. Bakra design and quips are deliberately whimsical — handle with humour.
