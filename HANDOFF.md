# Job tracker handoff

Use this file to continue work in a new chat. The app is a job-application board at `C:\Users\ebull\Docs\JobTracker`. Git remote is `https://github.com/ebullara/JobTracker.git`, branch `main`, tracking `origin/main`. Do not commit or push unless the user asks. Do not rewrite history. The log already has two “Initial commit” commits (`7b97fa1`, then `5a4dfcf`) and `b4de858` (“Update live demo link in README and add .env to .gitignore”).

This repo is the project. It was moved here so it would look like it started in `C:\Users\ebull\Docs\JobTracker`, not in `C:\Users\ebull\Docs\BellaBullara\job-tracker`. Do not recreate a `cursor/job-application-tracker` path, and do not delete leftover files in the old folder unless the user asks.

The meal planner from the same stretch of work is a different repo: `C:\Users\ebull\Docs\MealPlanner`, remote `https://github.com/ebullara/MealPlanner.git`. Its own notes are in that folder’s `HANDOFF.md`. Job tracker uses port 3000. The meal planner uses 3001 when 3000 is taken.

## What it is

One user keeps roles on a board: Saved, Applied, Interview, Offer, Rejected. There is no account and no server. The list is stored in this browser.

Live demo: https://job-tracker-vert-xi.vercel.app

That demo is the Vercel project `job-tracker` on the team at https://vercel.com/bella-bullara. `vercel.json` only sets `"framework": "nextjs"`. `netlify.toml` builds with `npm run build` and `@netlify/plugin-nextjs`. README screenshot is `docs/board.png`.

## Run it

```bash
npm install
npm run dev
```

Open the URL Next prints, usually http://localhost:3000. `npm run typecheck` is `tsc --noEmit`. `npm run build` is the production build.

After any UI, layout, or client-state change, verify it in the browser: add or edit a role, move its status, search, filter, and reload so the saved list is still there.

## How it behaves

- The catalog starts empty. “Load examples” replaces the list with three sample roles (Northwind, Lumen Lab, Harbor). Each sample id is a new `crypto.randomUUID()`, so loading examples again creates new ids and drops the previous list.
- Add inserts at the front with `crypto.randomUUID()`. Edit updates the matching id. The form remounts through `key={editing ? editing.id : `new-${formKey}`}` because `ApplicationForm` only reads `initial` on its first render.
- Search matches company or role. Status chips filter the board. The header shows both the total count and the visible count. An empty search result says “Nothing matches”. A brand-new list says “No applications yet”.
- A card can change status from its own select, which moves it between columns. Remove still uses `window.confirm`. The meal planner replaced that pattern with an in-app dialog. This app has not.
- `visible` and `columns` are derived during render. Do not store them in `useState`.

## Data

`src/App.tsx` owns the list. It is a client component (`'use client'`). `src/app/page.tsx` only renders `<App />`.

- Storage key: `job-tracker.applications`.
- Load in `useEffect`, then set `ready`. Save only after `ready`, so the server pass cannot overwrite stored roles with `[]`.
- `loadApplications` returns `[]` when the key is missing, invalid, or not an array. Each item must pass `isApplication`.
- `Status` is `'saved' | 'applied' | 'interview' | 'offer' | 'rejected'`, derived from `STATUSES`. Add a column by adding one entry to that array. The type, the form, and the board follow it.
- `JSON.parse` is stored as `unknown` and narrowed with `isApplication`. Keep that boundary check.

A dev overlay that points at the “Loading your applications…” paragraph can appear in the Cursor browser because that browser injects `data-cursor-ref` before React hydrates. Leave the `ready` gate in place. A normal browser does not add that attribute.

## Files

- `src/app/layout.tsx` — document and tab title. Uncommitted change on `main`: title text is `Job tracker` instead of the committed `Job Tracker`. Do not commit it unless asked.
- `src/app/page.tsx` — the `/` route.
- `src/App.tsx` — state, search, filter, save, load examples.
- `src/applications.ts` — types, storage, samples, date formatting.
- `src/components/ApplicationForm.tsx` — add and edit form.
- `src/components/Board.tsx` — columns and cards.
- `src/styles.css` — board styling.
- `LEARNING.md` — a guided pass for someone who knows JavaScript and is new to this React and TypeScript. The header already shows `visible.length`, which is the exercise in section 4. Do not add that line again.
- `next.config.ts` — `turbopack.root` is this folder, `experimental.agentUpgrade` is false, and the export sets `agentRules: false` so Next does not regenerate `AGENTS.md`.
- `.env.local` exists and `.env*` is gitignored. Do not read it into a commit or a chat summary.

## Do not do unless asked

Commit, push, redeploy the Vercel demo, change the meal planner, or replace `window.confirm` just because the meal planner did.
