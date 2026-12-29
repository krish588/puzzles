# UPSC Puzzles

A React + Vite history matching game with a local player profile and sheet-driven puzzles.

Pairs load from the three tabs in the linked public Google Sheet, in tab order. Each tab needs columns `A`, `B`, `Fact`, and `Tag`. Blank rows and duplicates within a tab are ignored; the same pair on a different tab is kept. Each sheet's rows become consecutive puzzles of eight pairs on a 4×4 board, with a shorter final puzzle if needed. Completing a sheet automatically opens the next one. Adding rows automatically increases the puzzle count. If the sheet cannot load or has no usable pairs, the game reports the issue and uses its built-in pairs; use **Retry sheet** on the levels page after updating it.

All puzzles are temporarily unlocked. Set `ALL_LEVELS_UNLOCKED` to `false` in `src/gameData.js` to restore sequential unlocking.

## Run locally

Requires Node.js 20+.

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## GitHub Pages

Before the first deployment, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Pushing to `main` then runs `.github/workflows/deploy.yml`, builds the app, and publishes the `dist/` directory.

The project page URL is <https://krish588.github.io/puzzles/>.
