# Surviving Mars Stats

An **Nx 24 / Angular 22** monorepo hosting **standalone Surviving Mars landing location explorers** styled after the in-game Mission Control HUD (**Dark default** with **Aerospace Light Mode** toggle), backed by shared Atomic Design UI, 3D WebGL2 visualization, and off-main-thread CSV data libraries.

> Data attribution: Thanks to [ChoGGi](https://github.com/ChoGGi/SurvivingMars_Mods/tree/a2fdae7bc128150174d1c3e059e064000f87fb05/Map%20Locations) for providing the game CSV datasets.

## Standalone Applications & Deployment

| App | Local Dev Port | GitHub Pages Path | Workflow | Description |
| :--- | :---: | :--- | :--- | :--- |
| `apps/portal` | `http://localhost:4200/` | `/surviving-mars-stats/` | `.github/workflows/deploy-portal.yml` | Mission Control Hub linking both editions |
| `apps/vanilla` | `http://localhost:4201/` | `/surviving-mars-stats/vanilla/` | `.github/workflows/deploy-vanilla.yml` | Standalone Vanilla explorer (50,901 sites, 3D Mars globe, AG Grid) |
| `apps/relaunched` | `http://localhost:4202/` | `/surviving-mars-stats/relaunched/` | `.github/workflows/deploy-relaunched.yml` | Full Relaunched explorer (50,901 sites, hexagonal Tech Tree, 9 database pages) |

## Shared Libraries

- **`libs/shared-data` (`@sms/shared-data`)**: TypeScript schemas, 9-locale `LocaleService`, Web Worker `LandingLocationDataService`, `LandingLocationSelectionService`, and dark-default `ThemeService`.
- **`libs/shared-ui` (`@sms/shared-ui`)**: Surviving Mars HUD SCSS design system (`_tokens.scss`, `_game-hud.scss`, `_mat-theme-colors.scss`), Brad Frost Atomic Design components (`atoms`, `molecules`, `organisms`, `templates`), and AG Grid v37 `UiTableComponent` + custom filters.
- **`libs/mars-scene` (`@sms/mars-scene`)**: Interactive WebGL2 Three.js / `angular-three` Mars, atmosphere, Phobos, and Deimos scene with tangent hexagonal landing marker and in-scene HUD panel.

## Key Features

- **Authentic Game UI Modernization**: Deep space-navy glass panels (Vanilla) and desaturated obsidian/copper panels (Relaunched), `Rajdhani` + `Exo 2` aerospace typography, chamfered HUD accents, and 4-segment `sms-rating-bar` resource/threat meters.
- **Dark Mission-Control Default + Light Toggle**: Launches in dark HUD mode matching the in-game interface with full persistence in `localStorage` and AG Grid theme synchronization.
- **50,901 Landing Coordinates**: 8 game/DLC breakthrough datasets parsed off-main-thread via a dedicated Web Worker with caching and retryable errors.
- **Independent CI/CD**: Separate GitHub Pages workflows publish `portal/`, `vanilla/`, and `relaunched/` independently to `gh-pages`.

## Getting Started

Requires **Node.js `>=24.15.0`** and **Yarn 1.x**.

```sh
yarn install
yarn start:vanilla     # http://localhost:4201/
yarn start:portal      # http://localhost:4200/
yarn start:relaunched  # http://localhost:4202/
```

## Common Commands

| Command | Purpose |
| :--- | :--- |
| `yarn start` | Start Vanilla explorer (`nx serve vanilla`) |
| `yarn start:portal` | Start Portal hub (`nx serve portal`) |
| `yarn start:relaunched` | Start Relaunched standalone app (`nx serve relaunched`) |
| `yarn build` | Production build all 3 standalone apps |
| `yarn test` | Run Jest unit tests across all projects |
| `yarn lint` | Run ESLint across all projects |
| `yarn nx run e2e:e2e --project=chromium` | Run Playwright E2E checks across all 3 apps |

## Documentation

- [Architecture Reference](docs/ARCHITECTURE.md)
- [Technical Audit & Remediation History](docs/AUDIT.md)
