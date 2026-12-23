# Eden's memory game

A simple memory game made with love for my daughter Eden.

- **Standard mode**: find all the pairs. Your time and attempts become a score, and the top 10 per board size go on the leaderboard.
- **Eden's mode**: flip any card freely, with no score and no clock.
- **Two players**: take turns; a found pair earns another turn, and the most pairs wins.

## Install as an app

The game is an installable web app (PWA). On Chrome, Edge or Android, use the **📲 Install the app** button on the start screen. On iPhone or iPad, open it in Safari and choose **Share → Add to Home Screen**. Once installed, it opens offline too: Eden's mode and two-player work without a connection, while the leaderboard needs one.

## Setup

```sh
npm install
cp .env.example .env   # set VITE_BACKEND_URL to the scores/images backend
```

`VITE_BACKEND_URL` is read at **build time**, so rebuild after you change it.

## Scripts

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Dev server at http://localhost:3000 |
| `npm test`        | Unit and integration tests (Vitest) |
| `npm run lint`    | ESLint                              |
| `npm run format`  | Prettier                            |
| `npm run build`   | Type-check and build into `dist/`   |
| `npm run preview` | Serve the production build locally  |

## Deployment

Vercel deploys `main` to production and builds a preview for every pull request. Set `VITE_BACKEND_URL` in the Vercel project settings. GitHub Actions runs lint, the formatting check, tests and the build on every PR.

## Code layout

- `src/game/`: game logic. `gameReducer.ts` is the single source of truth (pure and unit tested), and `useMemoryGame.ts` adds fetching and timers.
- `src/components/`: presentational components, each with a colocated CSS Module.
- `src/api/`: backend calls through one shared axios client.
