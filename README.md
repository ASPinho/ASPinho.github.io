# Arkiteq Apps

[![Test and deploy](https://github.com/ASPinho/ASPinho.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/ASPinho/ASPinho.github.io/actions/workflows/deploy.yml)

Personal site and small web apps by André Pinho, live at **[arkiteq.dev](https://arkiteq.dev)**.

## What's inside

| Route | What it does |
| --- | --- |
| `/`, `/resume` | Portfolio landing page: profile, links and projects |
| `/game-picker` | Board game shelf with player, duration and genre filters, plus "Pick for me" |
| `/game-picker/ek` | Exploding Kittens helper: setup tables per player count and expansion card interactions |
| `/ffg` | Countdown for the Friendly Fire Games event |

## Tech stack

- React 18 + TypeScript
- React Router v6
- Vite (dev server and build)
- Vitest + React Testing Library
- GitHub Actions + GitHub Pages for CI/CD

## Project layout

```
.
├── .github/workflows/deploy.yml   # test, build and deploy pipeline
└── arkiteq-home/                  # the React app
    ├── index.html                 # Vite entry page
    ├── vite.config.ts             # build and test config
    ├── public/                    # static files, CNAME, SPA 404 redirect
    └── src/
        ├── routes/                # one component per page
        ├── components/            # shared UI pieces
        ├── scripts/               # data and helper functions
        ├── styles/                # CSS theme
        └── __tests__/             # unit and page tests
```

## Running locally

Requires Node.js 22.

```bash
cd arkiteq-home
npm ci
npm run dev        # dev server on http://localhost:3000
npm test           # tests in watch mode
npm run test:ci    # tests once, as CI runs them
npm run typecheck  # TypeScript check
npm run build      # type check + production build in build/
npm run preview    # serve the production build locally
```

## Deployment

Every push to `main` runs the [Test and deploy](.github/workflows/deploy.yml) workflow:

1. installs dependencies and runs the test suite,
2. type-checks and builds the app,
3. publishes `arkiteq-home/build` to GitHub Pages.

Pull requests run steps 1 and 2 only, so broken changes are caught before they reach `main`.

Client-side routes work on GitHub Pages through the [spa-github-pages](https://github.com/rafgraph/spa-github-pages) redirect in `public/404.html`.
