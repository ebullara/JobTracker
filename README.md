# Job tracker

Applications slip away when they live in bookmarks, inbox tabs, and scattered notes. This board keeps every role in one place, from the first save through an interview, an offer, or a rejection.

**Live demo:** https://dist-hnkncg3p9-bella-bullara.vercel.app/

![Job tracker board with saved, applied, and interview applications](docs/board.png)

## Stack

- [React](https://react.dev/) for the interface
- [Next.js](https://nextjs.org/) for the route and the production build
- [TypeScript](https://www.typescriptlang.org/) for the data model

If you know JavaScript and want a guided pass through this code, start with [LEARNING.md](LEARNING.md).

There is no server and no account.

## Why localStorage

A tracker like this has one user and a short list of roles. A database would add setup without helping the actual job, which is remembering where each application stands. The list is stored in this browser under the key `job-tracker.applications`. Refreshing the page keeps it. Clearing site data for this origin removes it, and the list does not follow you to another computer.

## Run it

```bash
npm install
npm run dev
```

Open the URL Next prints, usually http://localhost:3000.

`npm run build` creates the production app. [Vercel](https://vercel.com/) detects Next.js from this repo. [Netlify](https://www.netlify.com/) uses the Next.js plugin in `netlify.toml`.
