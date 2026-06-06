# CLAUDE.md

Guidance for Claude Code when working in this repository. Read this first.

## Project

`@popovandrii/ui-elements` — a lightweight, zero-dependency TypeScript UI component
library (SpinBox, Select, Switch, ButtonGroup, Button). Vanilla TS + SCSS, built with
Vite into ES/CJS/UMD bundles plus standalone theme CSS.

## Environment: Docker + Node

This project runs inside Docker (`node:24-alpine`), **not** on the host. Node/npm are not
installed on the host machine — do not try to run `npm`/`node`/`npx` directly.

```sh
docker compose up -d --build      # start the dev container (vite-dev)
docker compose exec vite-dev sh   # shell into the container
```

Inside the container:

```sh
npm install
npm run dev      # vite dev server (playground) on port 5173
npm run build    # build to ./dist (node build.js)
npm run test     # vitest
npm run lint     # eslint
npm run format   # prettier
```

Before running the dev server, confirm port **5173** is free.

## Conventions

- **Language: English only** for all commit messages, code comments, and identifiers.
- **No copyright / co-author trailers in commits.** Keep commit messages clean — subject
  line plus optional body, nothing else.
- Follow the existing code style: per-component `SelectorMap` interface, `AbortController`
  for listener teardown, `destroy()` + re-init lifecycle, custom events named
  `ui-<component>-change`.
- Run `npm run format` and `npm run lint` before committing.

## Layout

- `src/*.ts` — components; `src/index.ts` is the public barrel.
- `src/scss/` — styles and themes.
- `playground/` — manual demo + the only unit tests (`*.test.ts`).
- `dist/` — build output (committed).
- `BUG.md` — known issues. `TODO.md` — planned features.

## Tracking files

- When you find a defect, add it to `BUG.md`.
- When a feature is planned, add it to `TODO.md`.
