# UPSC Puzzles

A React + Vite history matching game with a local player profile and 300 sequential levels.

The current levels use the built-in pair set. Google Sheets data can be connected after the sheet has real pair content and a CORS-enabled endpoint.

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
