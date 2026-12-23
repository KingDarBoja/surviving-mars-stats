# Architecture — `@surviving-mars-stats/source`

## 1. System Overview

`surviving-mars-stats` is a 100% client-side Single-Page Application (SPA) built with Angular 20 and managed in an Nx 21 workspace. It allows *Surviving Mars* players to search, filter, sort, and inspect **50,901 landing coordinates** across 8 game/DLC breakthrough configurations alongside an interactive WebGL2 3D scene depicting Mars, its atmosphere, Phobos, and Deimos.

- **Runtime Model**: Static browser SPA with zero backend services or databases.
- **Hosting Target**: GitHub Pages (`https://github.com/KingDarBoja/surviving-mars-stats`, base href `/surviving-mars-stats/`).
- **Data Model**: Static CSV datasets and image/texture assets served from `public/`, plus `.glsl` shaders (inlined as text) and `.glb` 3D models (emitted as files) bundled via `@angular/build:application`.

---

## 2. Technology Stack & Dependency Architecture

| Category | Packages / Tools | Version |
| :--- | :--- | :--- |
| **Workspace & Build** | `nx`, `@nx/angular`, `@angular/build`, `@angular/cli` | `21.4.0` / `20.1.6` |
| **Runtime & Framework** | `@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms`, `@angular/platform-browser` | `20.1.8` |
| **Async & Change Detection** | `rxjs`, `zone.js` | `~7.8.0` / `~0.15.0` |
| **UI & Styling** | `@angular/material`, `@angular/cdk`, `tailwindcss`, `postcss`, `autoprefixer` | `20.1.7` / `^3.0.2` |
| **Data Grid** | `ag-grid-angular` (uses `ag-grid-community` transitively) | `^34.0.2` |
| **3D Rendering** | `three`, `three-stdlib`, `angular-three`, `angular-three-soba`, `angular-three-plugin` | `^0.178.0` / `4.0.0-next.115` |
| **CSV Parsing** | `papaparse` (`@types/papaparse`) | `^5.5.3` |
| **Linting & Formatting** | `eslint`, `angular-eslint`, `@nx/eslint-plugin`, `prettier` | `^9.8.0` / `20.0.0` / `21.4.0` |
| **Testing** | `jest`, `jest-preset-angular`, `@playwright/test` | `30.0.5` / `15.0.0` / `^1.36.0` |
| **Deployment** | `angular-cli-ghpages`, Node.js | `^2.0.3` / `24` |

### Dependency Notes

- **`angular-three-soba` / `angular-three` Peer Dependencies**: `package.json` includes `@monogrid/gainmap-js`, `@pmndrs/vanilla`, `camera-controls`, `hls.js`, `maath`, `meshline`, `stats-gl`, `three-custom-shader-material`, `three-mesh-bvh`, and `troika-three-text` to satisfy `angular-three-soba` peer requirements, and `ngxtension` to satisfy `angular-three` peer requirements. They are not directly imported in `src/`.
- **Transitive Grid Import**: `ag-grid-community` is imported directly across `src/app/shared/ui-table/` and `icons-renderer.component.ts` but is currently resolved transitively via `ag-grid-angular` rather than declared directly in `package.json`.

---

## 3. Repository & Workspace Layout

```text
surviving-mars-stats/
├── .agents/skills/commit-message/   # Repo commit formatting skill & reference
├── .github/workflows/deploy.yml     # GitHub Actions build & deploy to gh-pages
├── e2e/                             # Playwright E2E project
│   ├── playwright.config.ts
│   └── src/example.spec.ts
├── public/                          # Copied verbatim to dist/ browser root
│   ├── data/                        # 8 MapData-Breakthroughs*.csv datasets (144.5 MB total w/ locale)
│   │   └── locale/                  # bt_names.csv, bt_desc.csv (active); locations.csv, misc.csv (unused)
│   ├── icons/
│   │   ├── disasters/               # 4 disaster PNG icons
│   │   ├── official/                # Vanilla & Relaunched logos
│   │   ├── research/                # 230 research PNGs (67 referenced)
│   │   └── resources/               # 12 resource PNGs (4 referenced)
│   ├── images/maps/                 # 45 landing map preview images (.png and 4 .jpg underground maps)
│   └── textures/                    # mars_4k_{color,normal,topo}.jpg + unused 8k_mars.jpg
├── src/
│   ├── index.html                   # Hosts Google Fonts (Roboto, Material Symbols Outlined) & <app-root>
│   ├── main.ts                      # Standalone bootstrapApplication(App, appConfig)
│   ├── styles.scss                  # Material M3 theme, Tailwind directives, AG Grid CSS vars, global utils
│   ├── _mat-theme-colors.scss       # Generated M3 tonal palettes (seed #904b3e)
│   ├── types.d.ts                   # Module declarations for *.glsl and *.glb imports
│   └── app/
│       ├── app.ts / app.scss        # Root shell (navigation + router-outlet)
│       ├── app.config.ts            # Providers, AG Grid registration, app initializer
│       ├── app.routes.ts            # Route table (currently eager-loaded)
│       ├── assets/
│       │   ├── glb/                 # NASA_Phobos.glb, NASA_Deimos.glb
│       │   └── shaders/             # GLSL3 vertex/fragment shaders (mars/, atmosphere/)
│       ├── components/
│       │   ├── navigation/          # Top toolbar, mobile menu, logo switcher, theme toggle
│       │   ├── landing-location/    # Container, AG Grid table/details panel, icon cell renderer
│       │   └── mars-scene/          # Angular Three scene, Mars, atmosphere, Phobos, Deimos
│       ├── pages/
│       │   ├── welcome/             # Landing page (/)
│       │   ├── vanilla/             # Vanilla explorer (/vanilla)
│       │   ├── relaunched/          # Placeholder page (/relaunched -> TBD)
│       │   └── faq/                 # Info, data credits, issue reporting (/faq)
│       └── shared/
│           ├── schemas/             # TS enums, types, mappings for maps, locations, breakthroughs, locales
│           ├── services/            # LocaleService (singleton CSV locale loader)
│           └── ui-table/            # Generic AG Grid wrapper, module registration, custom filters
├── nx.json / project.json           # Nx workspace & Angular build/deploy target definitions
├── tsconfig*.json                   # TypeScript project references
├── eslint.config.mjs                # Flat ESLint config (prefix rule: sms)
├── jest.config.ts / jest.preset.js  # Jest 30 unit test config
└── tailwind.config.js               # Tailwind v3 (preflight disabled)
```

---

## 4. High-Level System Architecture

```mermaid
flowchart TD
    GHP["GitHub Pages Static Host"] --> Assets["Static Assets (JS, CSS, CSV, PNG/JPG, GLB)"]
    Assets --> Browser["Browser Runtime (Angular 20 SPA)"]

    subgraph SPA["Angular Application Shell (App)"]
        Nav["NavigationComponent (Toolbar + Theme Toggle)"]
        Router["Angular Router (PathLocationStrategy)"]
        LocSvc["LocaleService (Singleton Root Service)"]

        subgraph Feature["Vanilla Landing Location Feature"]
            Mars3D["MarsScene (Angular Three + Three.js WebGL2)"]
            TableFeat["LandingLocationTableComponent"]
            Grid["UiTableComponent (AG Grid v34)"]
            TableFeat --> Grid
        end

        Router --> Welcome["WelcomeComponent (/)"]
        Router --> Vanilla["VanillaLandingLocationComponent (/vanilla)"]
        Router --> Relaunched["RelaunchedLandingLocationComponent (/relaunched)"]
        Router --> Faq["FaqComponent (/faq)"]
        Vanilla --> Mars3D
        Vanilla --> TableFeat
    end

    Browser --> SPA
    LocSvc -->|"bt_names.csv, bt_desc.csv"| Assets
    TableFeat -->|"MapData-Breakthroughs*.csv"| Assets
    Mars3D -->|"mars_4k_*.jpg, NASA_*.glb, *.glsl"| Assets
    Nav <-->|"preferred-theme"| LS["localStorage"]
```

---

## 5. Application Bootstrap & Lifecycle

Module-level initialization registers required AG Grid modules before Angular bootstraps. During `provideAppInitializer`, the app configures Material Symbols Outlined as the default `MatIconRegistry` font set and blocks startup until `LocaleService` downloads and parses breakthrough names and descriptions.

```mermaid
sequenceDiagram
    participant Browser
    participant Main as main.ts / app.config.ts
    participant AG as ModuleRegistry (AG Grid)
    participant Icons as MatIconRegistry
    participant Locale as LocaleService
    participant App as App & NavigationComponent

    Browser->>Main: Load bundle & execute main.ts
    Main->>AG: registerAgGridModules() (12 modules)
    Main->>Main: Provide Router, HttpClient, ZoneCD, NgtRenderer
    Main->>Icons: Set default font set to material-symbols-outlined
    Main->>Locale: initializeLocaleData()
    Locale->>Browser: GET ./data/locale/bt_names.csv & bt_desc.csv (forkJoin)
    Browser-->>Locale: CSV text payloads
    Locale->>Locale: Papa.parse & mapBreakthroughLocale()
    Main-->>App: Bootstrap complete (render <app-root>)
    App->>Browser: Read localStorage["preferred-theme"]
    App->>Browser: Toggle html.dark-mode & body[data-ag-theme-mode]
    App->>Browser: Render active route via <router-outlet>
```

---

## 6. Routing & Component Hierarchy

### Route Table (`src/app/app.routes.ts`)

| Path | Component | Loading | Notes |
| :--- | :--- | :--- | :--- |
| `''` | `WelcomeComponent` | Eager | Landing page with overview copy |
| `'vanilla'` | `VanillaLandingLocationComponent` | Eager | Renders `LandingLocationComponent` (3D scene + table) |
| `'relaunched'` | `RelaunchedLandingLocationComponent` | Eager | Placeholder (`<h2>TBD</h2>`) |
| `'faq'` | `FaqComponent` | Eager | Credits ChoGGi CSV source & GitHub issue tracker |
| `''` | `redirectTo: ''` | Eager | Unreachable duplicate after `''` component route |
| `'**'` | `redirectTo: ''` | Eager | Wildcard fallback to welcome page |

`NavigationComponent` listens to `Router.events` (`NavigationEnd`) and switches the toolbar logo between `icons/official/vanilla_logo_base.png` and `icons/official/relaunched_logo_base.png` when `event.url === '/relaunched'`.

### Component Hierarchy

```mermaid
flowchart TD
    App["App (app-root, OnPush)"]
    App --> Nav["NavigationComponent (sms-navigation-bar)"]
    App --> Outlet["router-outlet"]

    Outlet --> Welcome["WelcomeComponent (sms-welcome)"]
    Outlet --> Relaunched["RelaunchedLandingLocationComponent (sms-relaunched-landing-location)"]
    Outlet --> Faq["FaqComponent (sms-faq)"]
    Outlet --> Vanilla["VanillaLandingLocationComponent (sms-vanilla-landing-location)"]

    Vanilla --> LL["LandingLocationComponent (sms-landing-location)"]
    LL --> Canvas["NgtCanvas (angular-three/dom)"]
    Canvas --> MarsScene["MarsScene (sms-mars-scene)"]
    MarsScene --> MarsMesh["MarsMeshComponent (sms-mars-mesh)"]
    MarsScene --> AtmosMesh["MarsAtmosphereMeshComponent (sms-atmosphere-mesh)"]
    MarsScene --> Phobos["PhobosComponent (sms-phobos)"]
    MarsScene --> Deimos["DeimosComponent (sms-deimos)"]

    LL --> LLTable["LandingLocationTableComponent (sms-landing-location-table)"]
    LLTable --> UiTable["UiTableComponent (sms-ui-table)"]
    UiTable --> IconRend["ResourceIconRenderer (sms-resource-icon-renderer, OnPush)"]
    UiTable --> SetFilter["CustomSetFilterComponent (sms-custom-set-filter)"]
    UiTable --> ArrFilter["CustomArrayFilterComponent (sms-custom-array-filter)"]
```

---

## 7. Data Architecture & Reactive Data Pipeline

### Static Dataset Inventory (`public/data/`)

Each map dataset contains **50,901 rows** representing Martian landing coordinates.

| Version ID | Label | File | Breakthrough Columns | Size |
| :--- | :--- | :--- | :---: | ---: |
| `BASE` | Base game (No DLCs) | `MapData-Breakthroughs.csv` | 13 | 14.94 MB |
| `GREEN_PLANET` | Green Planet DLC | `MapData-Breakthroughs_GP.csv` | 13 | 15.15 MB |
| `BELOW_AND_BEYOND` | Below and Beyond DLC | `MapData-Breakthroughs_BB.csv` | 13 | 14.99 MB |
| `GP_BB` | Green Planet + Below and Beyond DLCs | `MapData-Breakthroughs_GP-BB.csv` | 13 | 15.18 MB |
| `BASE_20` | Base game (20 Breakthroughs) | `MapData-Breakthroughs_20.csv` | 20 | 20.81 MB |
| `GP_20` | Green Planet DLC (20 Breakthroughs) | `MapData-Breakthroughs_GP_20.csv` | 20 | 21.13 MB |
| `BB_20` | Below and Beyond DLC (20 Breakthroughs) | `MapData-Breakthroughs_BB_20.csv` | 20 | 20.89 MB |
| `GP_BB_20` | Green Planet + B&B DLC (20 Breakthroughs) | `MapData-Breakthroughs_GP-BB_20.csv` | 20 | 21.18 MB |

**Locale CSVs (`public/data/locale/`)** — 9 language columns (`en, br, fr, ge, po, ru, sc, sp, tr`):

- `bt_names.csv` (68 lines) — Active; loaded by `LocaleService` (`en`, `br`, `fr` parsed).
- `bt_desc.csv` (869 lines) — Active; loaded by `LocaleService` (`en`, `br`, `fr` parsed; game tags stripped via `removeStyling`).
- `locations.csv` (28 lines) — Present on disk, not loaded.
- `misc.csv` (23 lines) — Present on disk, not loaded.

### Reactive Pipeline

```mermaid
flowchart LR
    Select["MatSelect (Game Version)"] --> Subject["_selectedGameVersion$ (BehaviorSubject)"]
    Subject -->|"switchMap"| Fetch["HttpClient.get(path, text)"]
    Fetch --> Parse["Papa.parse (header, dynamicTyping, skipEmptyLines)"]
    Parse --> Format["formatRows()"]
    Locale["LocaleService.getBreakthroughLocale()"] --> Format
    MapI18N["SurvivingMarsMapNameI18N"] --> Format
    Format --> RowSig["rowData Signal"]
    RowSig --> Grid["UiTableComponent (AG Grid)"]
    Grid -->|"rowSelected output"| SelSig["selectedLocation Signal"]
    SelSig --> Details["Map Preview & Details Card"]
    SelSig --> BTList["Breakthroughs List (first 4 styled .sms-bt-pa)"]
```

`formatRows()` performs the following transformations per row:

1. Pads latitude (`2` digits) and longitude (`3` digits) to build `coordinates` (`00S:000E`) and `coordinates_view` (`0S0E`).
2. Iterates `Breakthrough 1` through `Breakthrough 20`, collects defined entries, and resolves each to `{ id, name_loc, desc_loc }` via `LocaleService`.
3. Builds `breakthroughs_view` (`string[]` of English names) for grid formatting and array filtering.
4. Resolves `map_name_view` from `SurvivingMarsMapNameI18N` and trims `named_location`.
5. Computes `sum_resources` (`Metals + Concrete + Water + Rare Metals`) and `sum_disasters` (`Dust Storms + Dust Devils + Meteors + Cold Waves`).

In the Breakthroughs details list, the first 4 breakthroughs (`idx < 4`) receive the `.sms-bt-pa` class to highlight planetary anomaly breakthroughs.

### Domain Schema Modules (`src/app/shared/schemas/`)

| File | Key Exports | Responsibility |
| :--- | :--- | :--- |
| `breakthrough-schemas.ts` | `SurvivingMarsBreakthroughVersions`, `BreakthroughMapping`, `BreakthroughIcon`, `BreakthroughLocaleSchema` | Maps 8 dataset variants, 67 breakthrough names ↔ IDs ↔ icon slugs |
| `landing-location-schemas.ts` | `LandingLocationSchema`, `LandingLocationTopography`, `SurvivingMarsNamedLocation`, `SurvivingMarsNamedLocationMapping` | Raw CSV column typing, 4 topography types, 26 named Martian regions |
| `map-name-schemas.ts` | `SurvivingMarsMapName`, `SurvivingMarsMapId`, `SurvivingMarsMapNameI18N` | 45 map template enum IDs (41 surface + 4 underground B&B maps) and display labels |
| `locale-schemas.ts` | `LocaleSchema` | `{ en, br, fr }` localized string contract |

---

## 8. Data Grid Subsystem (`src/app/shared/ui-table/`)

### Modular AG Grid Registration (`ui-table.register.ts`)

Only required AG Grid Community v34 modules are registered globally at module evaluation in `app.config.ts`:

- `CellStyleModule`, `ClientSideRowModelModule`, `CustomFilterModule`, `NumberFilterModule`, `PaginationModule`, `PinnedRowModule`, `QuickFilterModule`, `RowApiModule`, `RowSelectionModule`, `RowStyleModule`, `TextFilterModule`, `TooltipModule`.

### `UiTableComponent<TData>`

- Signal-based API: required inputs `gridId`, `rowData`, `colDefs`; optional inputs `initialState`, `rowSelection` (defaults to `singleRow` with `enableClickSelection: true`); outputs `gridReady`, `rowSelected`.
- Uses AG Grid v34 programmatic theming (`themeMaterial.withPart(iconSetMaterial)`) with named parameter modes (`light-mode` and `dark-mode`) activated via `document.body.dataset.agThemeMode`.
- Enables pagination, truncated-cell tooltips (`500ms` show / `5000ms` hide), header text wrapping, auto header height, and default filter action buttons (`apply`, `clear`, `reset`, `cancel`).

### Columns, Renderers & Custom Filters

- **Column Groups**:
  - `Geography`: `Topography` (visible), `Altitude`, `Temperature`, `Difficulty` (shown when expanded).
  - `Disasters` (`openByDefault: true`): `sum_disasters` (when closed), `Dust Devils`, `Dust Storms`, `Meteors`, `Cold Waves` (when open).
  - `Resources` (`openByDefault: true`): `sum_resources` (when closed), `Concrete`, `Water`, `Metals`, `Rare Metals` (when open).
- **`ResourceIconRenderer`**: Implements `ICellRendererAngularComp` with `OnPush` change detection; reads `colDef.context.iconName` (`GameIcons` enum) and renders the corresponding icon PNG from `icons/disasters/` or `icons/resources/deposit_decal_*.png` alongside the numeric value.
- **`CustomSetFilterComponent`**: Implements `IFilterAngularComp` using Material checkboxes in a scrollable list (`max-height: 240px`) for single-value set columns (`Named Location`, `Map Name`, `Topography`). Applies immediately on checkbox toggle.
- **`CustomArrayFilterComponent`**: Implements `IFilterAngularComp` for array columns (`Breakthroughs`). Supports `AND` (configured for breakthroughs — row must contain *every* selected option) and default `OR` matching; batches filter updates behind explicit `Apply` / `Reset` buttons.

---

## 9. 3D Visualization Subsystem (`src/app/components/mars-scene/`)

Rendered via `angular-three` (`provideNgtRenderer()` in `app.config.ts`) and `NgtCanvas` inside `LandingLocationComponent` (`height: 420px`, camera `[0, 0, 16]`, lookAt `[0, 0, 0]`, clear color `'black'`, shadows enabled).

### Scene Graph

```mermaid
flowchart TD
    Canvas["NgtCanvas (camera [0,0,16], shadows=true)"] --> Scene["MarsScene"]
    Scene --> BG["ngt-color background (#303030)"]
    Scene --> Sun["DirectionalLight (0xffddaa, intensity 18, pos [-16,0,10], ortho shadow [-20..20])"]

    Scene --> PlanetGrp["marsPlanetGroup (tilt -25.2 deg Z)"]
    PlanetGrp --> Mars["MarsMeshComponent"]
    Mars --> ShadowSphere["Shadow Overlay Sphere (r=6.85, 64x64, MeshStandardMaterial, MultiplyBlending)"]
    Mars --> ShaderSphere["Mars Sphere (r=6.8, 64x64, GLSL3 ShaderMaterial, 4k color/normal/bump)"]

    PlanetGrp --> Atmos["MarsAtmosphereMeshComponent"]
    Atmos --> AtmosSphere["Atmosphere Sphere (r=6.8, 64x64, scale 1.25, BackSide, AdditiveBlending, GLSL3 Fresnel)"]

    Scene --> OrbitGrp["marsOrbitGroup"]
    OrbitGrp --> Phobos["PhobosComponent (NASA_Phobos.glb, pos [-10,1,0], scale 0.016)"]
    OrbitGrp --> Deimos["DeimosComponent (NASA_Deimos.glb, pos [10,-2,0], scale 0.016)"]
```

### Asset & Shader Loading Pipeline

- `project.json` configures `@angular/build:application` loaders: `".glsl": "text"` (inlines shader source strings) and `".glb": "file"` (emits hashed binary URLs).
- `src/types.d.ts` declares ambient modules for `*.glsl` and `*.glb`.
- `MarsMeshComponent` loads `mars_4k_color.jpg`, `mars_4k_normal.jpg`, and `mars_4k_topo.jpg` via `textureResource` (`angular-three-soba/loaders`) and binds them as `uniform sampler2D` values once resolved.
- `PhobosComponent` and `DeimosComponent` load `NASA_Phobos.glb` and `NASA_Deimos.glb` via `gltfResource` (`angular-three-soba/loaders`), enabling `castShadow` and `receiveShadow` across all child meshes.
- Custom shaders (`src/app/assets/shaders/`):
  - `marsVertex.glsl` / `marsFragment.glsl`: GLSL3 shader combining diffuse color, normal perturbation, bump offset, and an Atomic Tangerine (`rgb(255,157,111)`) inner rim glow.
  - `atmosphereVertex.glsl` / `atmosphereFragment.glsl`: GLSL3 Fresnel glow (`BackSide`, `AdditiveBlending`) in Atomic Tangerine.

### Current Architectural Boundary

`MarsScene` is currently decorative and fully decoupled from `LandingLocationTableComponent` — selecting a coordinate row does not yet place a marker on Mars or orient the camera.

---

## 10. Theming & Styling Architecture

1. **Material 3 Palettes (`src/_mat-theme-colors.scss`)**: Generated with `ng generate @angular/material:theme-color` from seed `#904b3e` (Mars terracotta primary, warm tertiary, matching neutral/error tonal ramps).
2. **Global Token Bridge (`src/styles.scss`)**:
   - Applies `@include mat.theme(...)` with Roboto typography and density `0`.
   - Overrides `mat-icon` color (`--mat-sys-on-primary`) and `mat-toolbar` surface/text tokens.
   - Maps `--mat-sys-*` Material system variables onto AG Grid CSS variables (`--ag-background-color`, `--ag-selected-row-background-color`, `--ag-foreground-color`, `--ag-border-color`, `--ag-header-column-resize-handle-color`) and custom scrollbar styling.
   - Defines global helper classes: `.sms-border`, `.sms-border-top`, `.sms-image`, `.sms-header`, `.sms-bt-pa`.
3. **Runtime Theme Switching (`NavigationComponent`)**:
   - Persists `'light' | 'dark'` in `localStorage` under `preferred-theme`.
   - Toggles `dark-mode` class on `<html>` (`color-scheme: dark`) and sets `document.body.dataset.agThemeMode` to `'dark-mode'` or `'light-mode'`.
4. **Tailwind CSS v3 (`tailwind.config.js`)**: Configured with `corePlugins.preflight: false` so Tailwind's reset does not break Angular Material component styling.

---

## 11. Build, Testing & Deployment Architecture

### Nx Targets (`project.json`, `nx.json`, `e2e/project.json`)

| Target | Executor | Purpose |
| :--- | :--- | :--- |
| `surviving-mars-stats:build` | `@angular/build:application` | Production build (`baseHref: /surviving-mars-stats/`, `outputHashing: all`, budgets `1mb`/`3mb` initial, `4kb`/`8kb` component style) |
| `surviving-mars-stats:serve` | `@angular/build:dev-server` | Local dev server (`http://localhost:4200`) |
| `surviving-mars-stats:serve-static` | `@nx/web:file-server` | Static SPA preview of `dist/surviving-mars-stats/browser` |
| `surviving-mars-stats:lint` | `@nx/eslint:lint` | Flat ESLint check on `./src` |
| `surviving-mars-stats:test` | `@nx/jest:jest` | Unit tests via Jest 30 + `jest-preset-angular` |
| `surviving-mars-stats:deploy` | `angular-cli-ghpages:deploy` | Builds (`noBuild` defaults to `false`) and pushes `dist/surviving-mars-stats/browser` to `gh-pages` |
| `e2e:e2e` | `@nx/playwright/plugin` (inferred) | Runs Playwright against Chromium, Firefox, and WebKit |

### CI/CD Pipeline (`.github/workflows/deploy.yml`)

```mermaid
flowchart LR
    Push["Push to main"] --> Checkout["actions/checkout@v5"]
    Checkout --> GitCfg["Configure Deploy Bot git user"]
    GitCfg --> Node["actions/setup-node@v4 (Node 24)"]
    Node --> Install["yarn install --frozen-lockfile"]
    Install --> Deploy["yarn nx run surviving-mars-stats:deploy (GH_TOKEN)"]
    Deploy --> Pages["gh-pages branch (GitHub Pages)"]
```

---

## 12. Architectural Trade-offs & Target Evolution

| Current Decision | Trade-off | Target Evolution |
| :--- | :--- | :--- |
| **Static CSVs in `public/data/`** | Zero backend cost & simple hosting, but 144.5 MB repo footprint and 15–21 MB client downloads | Dictionary-encoded JSON / compressed binary format or pre-split chunks; keep raw CSVs outside deployed bundle |
| **Main-thread PapaParse in table component** | Minimal code, but blocks UI thread and re-fetches on every version switch | Dedicated data service with in-memory cache (`Map`/`shareReplay`), Web Worker parsing, loading/error signals |
| **Eager route loading** | Simple route config, but forces Three.js + AG Grid into a 2.27 MB initial bundle | Lazy `loadComponent` routes so `/` and `/faq` stay lightweight |
| **Decoupled 3D scene & table** | Clean separation during initial build, but Mars globe is non-interactive | Shared signal state service to pin selected lat/lon on Mars and animate camera toward the chosen landing zone |
| **Partial `LocaleService` (3 of 9 locales)** | Fast bootstrap, but English is hardcoded in templates | Parse all 9 CSV locales + `locations.csv` / `misc.csv` with a reactive `activeLocale` signal |
| **Deploy-only GitHub Action** | Fast setup, but no PR quality checks or SPA 404 fallback | Separate CI workflow (`lint`, `test`, `build`) gating deployment + generated `404.html` SPA redirect |
