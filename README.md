# Eden's memory game

A simple memory game made with love for my daughter Eden.

- **Standard mode**: find all the pairs. Your time and attempts become a score, and the top 10 per board size go on the leaderboard.
- **Eden's mode**: flip any card freely, with no score and no clock.

## Setup

```sh
npm install
cp .env.example .env   # set VITE_BACKEND_URL to the scores/images backend
```

`VITE_BACKEND_URL` is read at **build time**, so rebuild after you change it.

## Scripts

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Dev server at http://localhost:3000   |
| `npm test`        | Unit and integration tests (Vitest)   |
| `npm run lint`    | ESLint                                |
| `npm run format`  | Prettier                              |
| `npm run build`   | Type-check and build into `dist/`     |
| `npm run preview` | Serve the production build locally    |
| `npm run deploy`  | Build and publish `dist/` to gh-pages |

## Docker

```sh
docker compose up --build   # http://localhost:3000
```

Compose passes `VITE_BACKEND_URL` from `.env` to the image as a build arg, and nginx serves the static build.

## Code layout

- `src/game/`: game logic. `gameReducer.ts` is the single source of truth (pure and unit tested), and `useMemoryGame.ts` adds fetching and timers.
- `src/components/`: presentational components, each with a colocated CSS Module.
- `src/api/`: backend calls through one shared axios client.
