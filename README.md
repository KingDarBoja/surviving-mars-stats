# Surviving Mars Stats

A client-side **Surviving Mars** landing location explorer featuring an interactive 3D Mars globe (with Phobos and Deimos), searchable AG Grid data table covering 50,901 coordinates per game/DLC dataset, breakthrough details, dark/light Material 3 theming, and 9-language localization.

> Data attribution: Thanks to [ChoGGi](https://github.com/ChoGGi/SurvivingMars_Mods/tree/a2fdae7bc128150174d1c3e059e064000f87fb05/Map%20Locations) for providing the game CSV datasets.

## Features

- **50,901 landing coordinates** across 8 game/DLC configurations (Base, Green Planet, Below & Beyond, GP+BB, and 20-breakthrough variants).
- **Off-main-thread CSV parsing** via a dedicated Web Worker with per-version in-memory caching, loading indicator, and retryable error handling.
- **Interactive 3D Mars scene** (`angular-three` + Three.js GLSL3 shaders + NASA Phobos/Deimos GLB models) with coordinate markers, smooth longitude rotation on row selection, delta-timed animation, and WebGL2 fallback UI.
- **Atomic Design UI** (`core/` services, `ui/atoms/`, `ui/molecules/`, `ui/organisms/`, `ui/templates/`, lazy-loaded `pages/`), strictly typed with `ChangeDetectionStrategy.OnPush`.
- **9-locale i18n** (`en`, `br`, `fr`, `ge`, `po`, `ru`, `sc`, `sp`, `tr`) backed by CSV dictionaries (`bt_names`, `bt_desc`, `locations`, `misc`).
- **Searchable, accessible AG Grid v37 filters** with Material 3 light/dark theme persistence.

## Tech Stack

- **Angular 22.3** (standalone components, signals, `OnPush`, zoneless) & **Nx 24.1**
- **Angular Material 22.3** (M3) & **Tailwind CSS 3**
- **AG Grid 37** (`ag-grid-angular` + `ag-grid-community`)
- **Three.js 0.187** & **angular-three 5.1.1** (stable)
- **TypeScript 6.0** (`strict: true`), **PapaParse 5.7**, **Jest 30.5**, **Playwright 1.66**, **ESLint 10**

## Getting Started

Requires **Node.js `>=24.15.0`** and **Yarn 1.x**.

```sh
yarn install
yarn start
```

Open `http://localhost:4200/` (hash routing enabled for GitHub Pages compatibility).

## Common Commands

| Command | Purpose |
| :--- | :--- |
| `yarn start` | Start local dev server (`nx serve`) |
| `yarn nx run surviving-mars-stats:build:production` | Build production bundle (`dist/surviving-mars-stats/`) |
| `yarn nx run surviving-mars-stats:test` | Run Jest unit tests |
| `yarn nx run surviving-mars-stats:lint` | Run ESLint checks (`0 errors, 0 warnings`) |
| `yarn nx run e2e:e2e` | Run Playwright E2E tests |
| `yarn nx run surviving-mars-stats:deploy` | Build and deploy to `gh-pages` |

## Documentation

- [Architecture Reference](docs/ARCHITECTURE.md)
- [Technical Audit & Remediation History](docs/AUDIT.md)
