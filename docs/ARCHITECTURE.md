# Architecture — `@surviving-mars-stats/source`

## 1. System Overview

`surviving-mars-stats` is a 100% client-side Single-Page Application (SPA) built with **Angular 22.3** and **Nx 24.1**. It enables *Surviving Mars* players to search, filter, sort, localize, and inspect **50,901 landing coordinates** across 8 game/DLC breakthrough configurations alongside an interactive WebGL2 3D scene depicting Mars, its atmosphere, Phobos, and Deimos.

- **Runtime Model**: Static browser SPA with zero backend services or databases.
- **Hosting Target**: GitHub Pages (`baseHref: /surviving-mars-stats/`, hash routing via `withHashLocation()`).
- **UI Architecture**: Brad Frost's **Atomic Design** (`ui/atoms/`, `ui/molecules/`, `ui/organisms/`, `ui/templates/`, smart lazy-loaded `pages/`), strictly typed (`strict: true`) and using `ChangeDetectionStrategy.OnPush` across every component.

---

## 2. Technology Stack & Dependency Architecture

| Category | Packages / Tools | Version |
| :--- | :--- | :--- |
| **Workspace & Build** | `nx`, `@nx/angular`, `@angular/build`, `@angular/cli` | `24.1.1` / `22.3.2` |
| **Runtime & Framework** | `@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms`, `@angular/platform-browser` | `22.3.4` |
| **Async & Change Detection** | `rxjs`, Angular Zoneless (`provideZonelessChangeDetection`) | `~7.8.2` / `22.3.4` |
| **UI & Styling** | `@angular/material`, `@angular/cdk`, `tailwindcss` | `22.3.5` / `^3.0.2` |
| **Data Grid** | `ag-grid-angular` + explicit `ag-grid-community` | `^37.0.0` |
| **3D Rendering** | `three`, `angular-three`, `angular-three-soba`, `angular-three-plugin` | `~0.187.0` / `5.1.1` |
| **CSV Parsing** | `papaparse` (`@types/papaparse`) | `^5.7.2` |
| **Linting & Formatting** | `eslint`, `angular-eslint`, `typescript-eslint`, `prettier` | `^10.17.0` / `^22.9.0` / `^8.77.0` / `^3.10.3` |
| **Testing** | `jest`, `jest-preset-angular`, `@playwright/test` | `30.5.2` / `17.0.3` / `^1.66.1` |
| **Deployment** | `angular-cli-ghpages`, Node.js | `^3.1.2` / `>=24.15.0` |

### Compatibility Guardrails
- `typescript` is pinned to `~6.0.3` (`@angular/build@22.3.2` requires `>=6.0 <6.1`).
- `three` and `@types/three` are pinned to `~0.187.0` (`angular-three@5.1.1` enforces `<0.188.0`).
- `camera-controls` is held at `^2.8.0` (`angular-three-soba@5.1.1` peer requirement).

---

## 3. Repository Layout

```text
surviving-mars-stats/
├── .github/workflows/
│   ├── ci.yml                       # PR + push checks (lint, test, build:production)
│   └── deploy.yml                   # verify gate job -> build-and-deploy to gh-pages
├── docs/
│   ├── ARCHITECTURE.md
│   └── AUDIT.md
├── e2e/                             # Playwright E2E project
├── public/
│   ├── data/                        # 8 MapData-Breakthroughs*.csv datasets (50,901 rows each)
│   │   └── locale/                  # bt_names.csv, bt_desc.csv, locations.csv, misc.csv (9 locales)
│   ├── icons/                       # 4 disaster PNGs, 2 logos, 67 research PNGs, 4 resource decals
│   ├── images/maps/                 # 45 landing map previews (41 .png surface + 4 .jpg underground)
│   └── textures/                    # mars_4k_color.jpg, mars_4k_normal.jpg, mars_4k_topo.jpg
├── src/
│   ├── index.html                   # Hosts <sms-root> and Google Fonts
│   ├── main.ts                      # bootstrapApplication(App, appConfig)
│   ├── styles.scss                  # Single Material M3 theme, Tailwind v3, AG Grid CSS vars
│   ├── _mat-theme-colors.scss       # Generated M3 tonal palettes (seed #904b3e)
│   ├── test-mocks/                  # Jest mock for csv-worker.factory.ts
│   └── app/
│       ├── app.ts / app.config.ts / app.routes.ts
│       ├── core/services/           # ThemeService, LandingLocationSelectionService
│       ├── ui/
│       │   ├── atoms/               # 7 pure OnPush primitives
│       │   ├── molecules/           # 6 composed UI molecules
│       │   ├── organisms/           # NavigationBar, LocationSummaryCard, BreakthroughListCard
│       │   └── templates/           # AppShellTemplate, ContentPageTemplate, LandingExplorerTemplate
│       ├── components/
│       │   ├── landing-location/    # ResourceIconRenderer (AG Grid adapter for sms-icon-stat)
│       │   └── mars-scene/          # MarsCanvas (WebGL2 fallback), MarsScene, Mars, Atmosphere, Moons
│       ├── pages/                   # Lazy-loaded smart route components (welcome, vanilla, relaunched, faq)
│       └── shared/
│           ├── schemas/             # TS enums/types/helpers (incl. getSurvivingMarsMapImagePath)
│           ├── services/            # LocaleService (9 locales), LandingLocationDataService + Worker
│           └── ui-table/            # Generic UiTableComponent, module register, upgraded custom filters
└── tsconfig*.json                   # Strict TS 6.0 (app, spec, worker)
```

---

## 4. High-Level System Architecture

```mermaid
flowchart TD
    GHP["GitHub Pages Static Host"] --> Assets["Static Assets (JS, CSS, Worker, CSV, PNG/JPG, GLB)"]
    Assets --> Browser["Browser Runtime (Angular 22 SPA, Zoneless + OnPush)"]

    subgraph Shell["App Shell (<sms-root> -> AppShellTemplate)"]
        Nav["NavigationBarComponent (ThemeService + LocaleService)"]
        Router["Angular Router (HashLocation + loadComponent)"]

        subgraph Vanilla["Lazy VanillaLandingLocationComponent"]
            Mars["MarsCanvasComponent (WebGL2 Fallback -> MarsScene)"]
            Cards["LocationSummaryCard + BreakthroughListCard"]
            Table["UiTableComponent (AG Grid v37, lazy modules)"]
        end

        Router --> Welcome["WelcomeComponent (lazy)"]
        Router --> Vanilla
        Router --> Relaunched["RelaunchedLandingLocationComponent (lazy)"]
        Router --> Faq["FaqComponent (lazy)"]
    end

    Browser --> Shell
    DataSvc["LandingLocationDataService (shareReplay Cache)"] --> Worker["csv-parser.worker.ts (PapaParse)"]
    Vanilla --> DataSvc
    SelSvc["LandingLocationSelectionService (Signal)"] <--> Vanilla
    SelSvc --> Mars
    Nav <-->|"preferred-theme / preferred-locale"| LS["localStorage (try/catch)"]
```

---

## 5. Data & Localization Pipeline

```mermaid
flowchart LR
    Select["GameVersionSelectComponent"] --> Stream["_selectedGameVersion$ (BehaviorSubject)"]
    Stream -->|"switchMap"| DataSvc["LandingLocationDataService"]
    DataSvc -->|"cache hit"| Cache["Map<VersionId, Observable>"]
    DataSvc -->|"cache miss"| Http["HttpClient.get(csvPath, text)"]
    Http --> Worker["csv-parser.worker.ts (Web Worker)"]
    Worker --> Format["formatRows() + LocaleService"]
    Format --> Cache
    Cache --> Rows["rowData Signal -> UiTableComponent"]
    Rows -->|"rowSelected"| SelSvc["LandingLocationSelectionService"]
    SelSvc --> Summary["LocationSummaryCard"]
    SelSvc --> BTList["BreakthroughListCard"]
    SelSvc --> Globe["MarsMeshComponent (marker + lerp rotation)"]
```

- **LocaleService**: Loads all 4 CSVs (`bt_names.csv`, `bt_desc.csv`, `locations.csv`, `misc.csv`) via `forkJoin` during `provideAppInitializer` with graceful `catchError` fallback (`localeLoadError` signal). Supports all **9** languages (`en`, `br`, `fr`, `ge`, `po`, `ru`, `sc`, `sp`, `tr`), persisted safely in `localStorage`.
- **Caching & Recovery**: `LandingLocationDataService` caches formatted datasets per version with `shareReplay({ bufferSize: 1, refCount: false })` and evicts failed requests on error so retries succeed.

---

## 6. Atomic Design UI Hierarchy

| Layer | Components (`sms-*`) | Role |
| :--- | :--- | :--- |
| **Atoms** | `stat-row`, `panel-header`, `map-preview-image` (inline SVG fallback), `icon-stat`, `theme-toggle-button`, `brand-logo` (`<a>`-wrapped), `external-link` | Pure single-purpose `OnPush` primitives |
| **Molecules** | `stat-group`, `breakthrough-item`, `game-version-select`, `nav-links`, `faq-section`, `locale-select` | Composed controls & display items |
| **Organisms** | `navigation-bar`, `location-summary-card`, `breakthrough-list-card`, `ui-table` | Self-contained feature sections |
| **Templates** | `app-shell-template`, `content-page-template`, `landing-explorer-template` | Slot-based responsive layout skeletons |
| **Pages** | `WelcomeComponent`, `VanillaLandingLocationComponent`, `RelaunchedLandingLocationComponent`, `FaqComponent` | Smart lazy-loaded routes connecting services & organisms |

---

## 7. 3D Visualization Subsystem (`src/app/components/mars-scene/`)

- `MarsCanvasComponent` performs a `webgl2` capability check and renders `<ngt-canvas>` when supported or an accessible fallback card otherwise.
- `MarsScene` applies Mars's `-25.2°` axial tilt declaratively; `MarsAtmosphereMeshComponent` applies `[scale]="[1.25, 1.25, 1.25]"` declaratively with corrected GLSL3 `vec4(position, 1.0)`.
- `MarsMeshComponent` uses `FrontSide` shading and wraps the planet sphere + `MarsHexMarkerComponent` inside a rotating `<ngt-group>`. Selecting a table row updates `LandingLocationSelectionService`, computes the marker position via `latLonToCartesian()` and surface-normal orientation via `getSurfaceNormalQuaternion()`, and smoothly interpolates longitude toward the camera (`getTargetPlanetYRotation()`). When cleared, Mars resumes idle delta-timed rotation.
- `MarsHexMarkerComponent` renders a pointy-top hexagonal landing marker tangent to the Martian surface (translucent hex fill, crisp hex outline ring, delta-timed pulsing outer hex halo, and central beacon dot) along with a 3D-projected `NgtsHTML` badge displaying the selected coordinates and map name.
- `MarsCanvasComponent` isolates the WebGL2 viewport (`isolation: isolate`) and renders a collapsible in-scene Map Name HUD panel reusing `LocationSummaryCardComponent` in compact mode so all localized map stats, resources, and disasters remain visible directly within the scene.
- `PhobosComponent` and `DeimosComponent` load NASA GLB models with delta-scaled orbital/self rotations.

---

## 8. Theming, Build & CI/CD

- **Theming**: Single `@include mat.theme(...)` on `html` emitting Material 3 `light-dark(...)` tokens; `html.dark-mode` sets `color-scheme: dark;` and `body[data-ag-theme-mode]` syncs AG Grid v37 (`styles`: `15.19 kB`).
- **Build Budgets**: Lazy routes keep initial bundle at `~1.51 MB` (`1.6mb` warning / `2mb` error, `0` polyfills chunk), lazy `vanilla` chunk at `~1.42 MB`, `csv-parser-worker` at `19.79 kB`, and CSS at `16.45 kB`.
- **CI/CD**:
  - `.github/workflows/ci.yml`: Runs `lint`, `test`, and `build:production` on PRs and pushes to `main` (`contents: read`, Yarn cache).
  - `.github/workflows/deploy.yml`: Runs a `verify` gate job before `build-and-deploy` (`contents: write`) publishes via `angular-cli-ghpages` (`^3.1.2`).
