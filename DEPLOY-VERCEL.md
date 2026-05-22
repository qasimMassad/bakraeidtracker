# Deploy to Vercel — Step by Step

Total time: ~7 minutes. You'll need a GitHub account and a Vercel account (free; sign up at [vercel.com](https://vercel.com) using GitHub if you don't have one).

## Step 1 — Run the SQL in Supabase (1 min)

Skip this if you already did it.

1. Open your Supabase project → SQL Editor → New Query
2. Paste the contents of `supabase-setup.sql`
3. Click Run
4. You should see "Success. No rows returned."

## Step 2 — Push to GitHub (2 min)

From the project folder on your machine:

```bash
git init
git add .
git commit -m "Initial commit: Bakra Eid tracker"
git branch -M main
```

Create a new repo on GitHub:

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `bakra-eid-tracker` (or whatever you prefer)
3. **Set it to Private** — even though Vercel will handle credentials, private is safer for an internal tool
4. Don't initialize with README, .gitignore, or license — your local repo has those already
5. Click "Create repository"

GitHub will show you the push commands. Use these:

```bash
git remote add origin https://github.com/YOUR_USERNAME/bakra-eid-tracker.git
git push -u origin main
```

> Important: `config.js` is in `.gitignore`, so the version pushed to GitHub will only contain placeholders. The real credentials go into Vercel in the next step.

## Step 3 — Import the repo into Vercel (2 min)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click "Import" next to your `bakra-eid-tracker` repo
   - If you don't see it, click "Adjust GitHub App Permissions" and grant Vercel access to that repo
3. On the configuration screen:
   - **Framework Preset**: Other (should auto-detect)
   - **Root Directory**: leave as `./`
   - **Build Command**: leave as detected (`node build.js` — comes from `vercel.json`)
   - **Output Directory**: leave as `.`
4. **Expand "Environment Variables"** and add these two (case-sensitive):

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | `https://xxxxxxxxxxxx.supabase.co` (from Supabase → Settings → API) |
   | `SUPABASE_ANON_KEY` | `eyJhbGciOiJI...` (from Supabase → Settings → API → anon key) |

   Optional third variable:

   | Name | Value |
   |---|---|
   | `BOARD_ID` | `mindstorm-bakra-eid-2026` (only change if reusing for next year) |

5. Click "Deploy"

Vercel will:
- Pull your repo
- Run `node build.js` which writes a real `config.js` using the env vars
- Serve the result at a URL like `bakra-eid-tracker-xxxx.vercel.app`

Watch the build log. You should see:

```
✓  config.js generated from environment variables
   SUPABASE_URL: https://xxxxxxxxxxxx.supab...
   BOARD_ID: mindstorm-bakra-eid-2026
```

## Step 4 — Test it (1 min)

1. Open the URL Vercel gave you
2. The live indicator should turn green and say "Live · syncs in realtime"
3. Pick your name, mark a goal as Done
4. Open the same URL in an incognito window — you should see the update appear within 1-2 seconds without refreshing
5. If both windows show the bakra moving in sync, you're done

## Step 5 — (Optional) Custom domain

Vercel's default URL works fine, but if you want something cleaner like `eid.mindstorm.studio`:

1. Vercel project → Settings → Domains
2. Add your domain, follow the DNS instructions
3. SSL cert is automatic

## Sharing on Slack

Once the URL works, post in the relevant Slack channel. Vercel sets Open Graph tags so Slack will unfurl the page nicely.

Suggested message:

```
@here Pre-Eid goals tracker is live 🐐

Every team's goals from Tuesday's roll-up are on here — PMM, HXS, P42, Product Analyst, Publishing, Tools, Level Design.

Pick your name from the dropdown, mark goals as Not started / In progress / Done. The bakra walks closer to the qasai with every Done. Updates sync live across everyone.

Goal: get him to qasai before Eid holidays start.

[your vercel URL]
```

## Updating goals later

Edit the `teams` array at the top of `app.js`, commit, push. Vercel auto-deploys on every push to `main` — takes about 30 seconds. The team's existing progress on unchanged goal IDs is preserved.

## Troubleshooting

| Problem | Fix |
|---|---|
| Build fails with "Missing required environment variables" | You forgot to add `SUPABASE_URL` or `SUPABASE_ANON_KEY` in Vercel project settings. Add them → Redeploy |
| Page loads but shows yellow "Setup incomplete" banner | Build step didn't run. Check Vercel build logs. Ensure `vercel.json` is in the repo root |
| Live indicator red, "Connection issue" | Wrong Supabase URL or anon key. Re-check Vercel env vars match Supabase → Settings → API |
| Updates don't sync between windows | The Realtime line in `supabase-setup.sql` didn't run. Run just that line: `alter publication supabase_realtime add table public.tracker_state;` |
| Want to rotate credentials | Vercel → Settings → Environment Variables → edit → Redeploy. Old anon key still works until you regenerate it in Supabase |

## Security notes

- The repo is private, so the source is hidden, but the deployed `config.js` is publicly readable (anyone who opens DevTools on the live page can see the anon key). This is fine — Supabase anon keys are designed for client-side use
- Access to the data is controlled by RLS policies in `supabase-setup.sql`. The current policies allow anyone with the URL to edit (matches the "shared team link" model)
- If you want to restrict to authenticated users only (e.g. only Mindstorm employees with @mindstormstudios.com emails), the SQL needs updating — let me know and I'll provide the stricter policies + Supabase Auth setup
