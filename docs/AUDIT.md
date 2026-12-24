# Technical Audit — `@surviving-mars-stats/source`

## 1. Audit Metadata

| Field | Value |
| :--- | :--- |
| **Project** | `@surviving-mars-stats/source` (`KingDarBoja/surviving-mars-stats`) |
| **Audit Date** | `2026-12-23` |
| **Audited Commit** | `34aa881` |
| **Core Framework** | Angular `20.1.8` (standalone components, signals), Nx `21.4.0` |
| **UI & Data Grid** | Angular Material `20.1.7` (M3), Tailwind CSS `^3.0.2`, AG Grid `34.0.2` (`ag-grid-angular`) |
| **3D Stack** | Three.js `^0.178.0`, `angular-three` `4.0.0-next.115`, `angular-three-soba` `4.0.0-next.115` |
| **Data & Parsing** | PapaParse `^5.5.3`, RxJS `~7.8.0` |
| **Testing & Tooling** | Jest `30.0.5`, Playwright `^1.36.0`, ESLint `^9.8.0` (`@nx/eslint-plugin` `21.4.0`), TypeScript `~5.8.2` |
| **Runtime / Deploy** | Node `24`, `angular-cli-ghpages` `^2.0.3` (GitHub Pages) |

---

## 2. Executive Summary & Health Scorecard

### Summary

`surviving-mars-stats` is a well-scoped, purely client-side Angular 20 fan application for exploring Surviving Mars landing coordinates (50,901 locations per game/DLC dataset) paired with an interactive 3D Mars, Phobos, and Deimos scene.

**Key Strengths**

- Modern Angular 20 standalone architecture using signals, `@if`/`@for`/`@let` control flow, and `provideAppInitializer`.
- Modular AG Grid v34 setup registering only 12 required community modules in `src/app/shared/ui-table/ui-table.register.ts`.
- Cohesive Material 3 light/dark theming bridged cleanly to AG Grid via CSS custom properties (`--mat-sys-*` / `--ag-*`).
- Custom GLSL 3.00 ES shaders for Mars and its atmosphere alongside NASA GLB models for Phobos and Deimos.
- ESLint passes with zero errors (7 warnings).

**Core Risks**

- **Broken test suite**: `yarn nx run surviving-mars-stats:test` fails immediately due to a deleted `./nx-welcome` import, and the E2E spec asserts stale boilerplate text.
- **Data & asset integrity defects**: 84 rows in every CSV reference `BlankBigCratersCMix_01` (not in `SurvivingMarsMapName`), and 6 map images 404 due to naming/extension mismatches.
- **Heavy asset & bundle footprint**: ~173 MB of static assets under `public/` and `src/app/assets/` (including ~16 MB of demonstrably unused files) and a **2,327.3 KB** eagerly loaded initial JS bundle.
- **Disabled TypeScript strict mode** and unguarded `APP_INITIALIZER` / `LocaleService` lookups.
- **Missing CI quality gates** (no PR workflow, no lint/test before deploy) and **no GitHub Pages SPA fallback** for deep links.

### Health Scorecard

| Dimension | Initial Rating | Post-Remediation Rating | Notes |
| :--- | :---: | :---: | :--- |
| **Correctness & Data Integrity** | Poor | **Good** | All `C-02`–`C-05`, `M-01` defects fixed; 45/45 maps & 0 unknown CSV entries |
| **Testing & Quality Gates** | Critical | **Good** | **11/11 Jest suites (35/35 tests)** + updated Playwright spec + PR CI workflow |
| **Performance & Asset Footprint** | Poor | **Good** | Initial bundle **`2.91 MB` → `1.55 MB`**, CSS **`-33%`**, dead assets **`-15.75 MB`**, Web Worker CSV parsing |
| **Type Safety & Code Quality** | Fair | **Excellent** | TS 6.0 `strict: true`, **0** TS errors, **0** ESLint errors, **0** ESLint warnings, 100% `OnPush` |
| **3D Rendering & WebGL** | Fair | **Good** | Delta-timed, `FrontSide`, `w=1.0`, WebGL2 fallback, tangent 3D hex marker (`MarsHexMarkerComponent`), in-scene Map Name HUD panel (`MarsCanvasComponent`) |
| **Accessibility & UX** | Fair | **Good** | Searchable accessible filters, mobile theme toggle, `<a>` logo, 9-locale picker, inline SVG fallback |
| **Security & Privacy** | Good | **Excellent** | `rel="noopener noreferrer"`, no `placehold.co`, job-scoped CI permissions |
| **CI/CD & Deployment** | Fair | **Good** | `ci.yml` PR checks, `verify` gate on `deploy.yml`, `withHashLocation()` SPA routing |
| **Documentation & Maintainability** | Fair | **Good** | Full Atomic Design refactor, aligned `sms` prefix, updated `README.md`, `ARCHITECTURE.md`, `AUDIT.md` |

---

## 3. Detailed Findings

Findings are grouped by severity (`Critical`, `High`, `Medium`, `Low`).

### Critical

#### C-01: Broken Unit Test Suite & Stale E2E Placeholder — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Repaired `src/app/app.spec.ts`, updated `e2e/src/example.spec.ts`, added unit specs for `LocaleService`, `map-name-schemas`, `CustomSetFilterComponent`, and `CustomArrayFilterComponent`, and enabled `esModuleInterop: true` + `target: "es2022"` in `tsconfig.spec.json`. Verified `5/5 suites, 12/12 tests passed` in `2.65s`.

- **Files**:
  - `src/app/app.spec.ts` (line 3)
  - `e2e/src/example.spec.ts` (line 7)
  - `src/app/pages/welcome/welcome.component.html` (line 2)
- **Evidence**:
  - `src/app/app.spec.ts` imports `NxWelcome` from `./nx-welcome`, which no longer exists. Running `yarn nx run surviving-mars-stats:test` fails immediately with `Cannot find module './nx-welcome'` (`Test Suites: 1 failed, 1 total; Tests: 0 total`).
  - `e2e/src/example.spec.ts` expects `page.locator('h1').innerText()` to contain `'Welcome'`, whereas `welcome.component.html` renders `<h1>Surviving Mars - Landing Location</h1>`.
  - No unit tests exist for `LocaleService`, `LandingLocationTableComponent`, `CustomArrayFilterComponent`, `CustomSetFilterComponent`, `ResourceIconRenderer`, or `NavigationComponent`.
- **Impact**: Automated verification of application behavior is completely non-functional.
- **Recommended Fix**:
  - Update `src/app/app.spec.ts` to test the real `App` component with router testing providers and mocked `LocaleService`.
  - Update `e2e/src/example.spec.ts` to assert actual headings/routes (and add smoke checks for `/vanilla`, `/relaunched`, and `/faq`).
  - Add targeted unit tests for `LocaleService`, `CustomSetFilterComponent`, `CustomArrayFilterComponent`, and row-formatting logic.

#### C-02: Schema-to-CSV & Map Image Mismatches (84 Affected Rows per CSV, 6 Broken Map Image Paths) — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Renamed `BlankBigCraterCMix_01`/`02` to `BlankBigCratersCMix_01`/`02`, fixed `'Big Heart Mix 03'`, and added `getSurvivingMarsMapImagePath()` in `map-name-schemas.ts` (used by `landing-location-table.component.ts`). Verified 45/45 images exist and 0 unknown map names across all 8 CSVs.

- **Files**:
  - `src/app/shared/schemas/map-name-schemas.ts` (lines 19–20, 75)
  - `src/app/components/landing-location/landing-location-table.component.ts` (lines 119, 469)
  - `public/data/MapData-Breakthroughs*.csv`
  - `public/images/maps/`
- **Evidence**:
  - `SurvivingMarsMapName` defines `BlankBigCraterCMix_01` and `BlankBigCraterCMix_02` (singular `Crater`). However, validation across all 8 CSV files (50,901 rows each) confirms they contain `BlankBigCratersCMix_01` (plural `Craters`) — **84 rows per CSV**. The image assets are also plural: `public/images/maps/BlankBigCratersCMix_01.png` and `BlankBigCratersCMix_02.png`.
  - `public/images/maps/` stores `BlankUnderground_01.jpg` through `BlankUnderground_04.jpg` as `.jpg`, while `landing-location-table.component.ts` (line 119) hardcodes `'images/maps/' + selLoc.map_name + '.png'`.
  - Together, **6 out of 45** enum entries (`BlankBigCraterCMix_01`, `BlankBigCraterCMix_02`, `BlankUnderground_01`–`04`) fail to resolve to a matching `.png` asset.
  - Additionally, `src/app/shared/schemas/map-name-schemas.ts` (line 75) contains a typo: `'Big Hear Mix 03'` instead of `'Big Heart Mix 03'`.
- **Impact**: `SurvivingMarsMapNameI18N[jr['Map Name']]` resolves to `undefined` for 84 coordinates in every dataset, breaking display and Map Name filtering; selecting those crater maps or any underground map triggers a 404 image request.
- **Recommended Fix**:
  - Rename `BlankBigCraterCMix_01` / `BlankBigCraterCMix_02` to `BlankBigCratersCMix_01` / `BlankBigCratersCMix_02` in `map-name-schemas.ts`.
  - Standardize the 4 underground images to `.png` or map each `SurvivingMarsMapId` to its exact filename/extension via a helper map.
  - Fix `'Big Hear Mix 03'` to `'Big Heart Mix 03'`.
  - Add a schema-to-CSV/asset integrity check script to CI.

#### C-03: Missing GitHub Pages SPA Routing Fallback — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Enabled `withHashLocation()` in `provideRouter(appRoutes, withHashLocation())` inside `src/app/app.config.ts` so deep links and refreshes on `/vanilla`, `/relaunched`, and `/faq` never 404 on GitHub Pages.

- **Files**:
  - `src/app/app.config.ts` (line 39)
  - `project.json` (lines 32, 54–62)
- **Evidence**: `app.config.ts` configures `provideRouter(appRoutes)` with the default `PathLocationStrategy`, while `project.json` deploys to GitHub Pages via `angular-cli-ghpages:deploy` (`baseHref: "/surviving-mars-stats/"`, `noNojekyll: true`) without generating a `404.html` redirect or using `withHashLocation()`.
- **Impact**: Direct navigation or hard refresh on `/surviving-mars-stats/vanilla`, `/relaunched`, or `/faq` returns GitHub Pages' HTTP 404 page instead of booting the Angular router.
- **Recommended Fix**: Either add a build/post-build step that emits a GitHub Pages `404.html` SPA redirect (or copies `index.html` to `404.html` if acceptable for status codes), or switch to `withHashLocation()` in `provideRouter`.

#### C-04: Unclosed `<ngt-group>` Tag in `PhobosComponent` Template — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Added closing `</ngt-group>` tag in `src/app/components/mars-scene/phobos-mesh.component.ts`.

- **File**: `src/app/components/mars-scene/phobos-mesh.component.ts` (lines 20–29)
- **Evidence**: Line 20 opens `<ngt-group #phobosOrbitGroup>` and the template terminates after `<ngt-mesh>` without a closing `</ngt-group>`.
- **Impact**: Malformed template markup reliant on lenient HTML/Angular template parsing; fragile under compiler upgrades or scene graph refactors.
- **Recommended Fix**: Add the missing `</ngt-group>` closing tag.

#### C-05: Unhandled Errors in `APP_INITIALIZER` & Unsafe Lookups in `LocaleService` — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Added `localeLoadError` signal, `catchError` fallback, O(1) `Map` indexing, and null-safe fallbacks in `LocaleService`; simplified `initializerLocaleFn` in `app.config.ts` and removed startup `console.log` calls.

- **Files**:
  - `src/app/app.config.ts` (lines 22–33, 42–51)
  - `src/app/shared/services/locale.service.ts` (lines 52–57, 84–106)
- **Evidence**:
  - `initializerLocaleFn()` uses `lastValueFrom(localeService.initializeLocaleData())` inside `provideAppInitializer` with no `catchError` or retry/fallback. Any HTTP failure fetching `bt_names.csv` or `bt_desc.csv` rejects the initializer promise and halts bootstrap.
  - `mapBreakthroughLocale()` runs `config.names.find(...)` and `config.desc.find(...)` and immediately reads `.name_en`, `.name_br`, and `.name_fr` without null guards.
  - `getBreakthroughLocale(name)` calls `name.trim()` and returns `this._breakthroughLocales[brId]` with no guard for missing/unknown names.
- **Impact**: Transient network failures or minor CSV discrepancies crash either startup or table rendering.
- **Recommended Fix**:
  - Handle fetch errors gracefully in `initializeLocaleData()` (or defer loading to the landing-location route with a retryable error UI).
  - Use `Map` lookups with null guards and safe fallback strings in `LocaleService`.

---

### High

#### H-01: Massive Static Asset Footprint (~173 MB) & Unused Shipped Assets — **PARTIALLY RESOLVED (Phase 2)**

- **Status**: ✅ Dead assets pruned in Phase 2 — removed **172 unused files (15.75 MB)**: `public/textures/8k_mars.jpg` (`8.01 MB`), `163` unused PNGs in `public/icons/research/`, and `8` unused PNGs in `public/icons/resources/`. `public/` dropped from `167.71 MB` to `151.96 MB` (verified: `67/67` breakthrough icons, `4/4` resource decals, `45/45` maps, `3/3` 4k textures). Remaining active footprint (`144.5 MB` CSVs + `5.33 MB` GLBs) is reserved for optional future compression/binary encoding.

- **Directories**: `public/data/`, `public/textures/`, `public/icons/research/`, `public/icons/resources/`, `src/app/assets/glb/`
- **Evidence**:

| Directory | Files | Total Size | Unused / Unoptimized Detail |
| :--- | ---: | ---: | :--- |
| `public/data/` | 12 | **144.50 MB** | 8 uncompressed CSVs (14.94–21.18 MB each, 50,901 rows each) + 4 locale CSVs; `locations.csv` (4.6 KB) and `misc.csv` (2.6 KB) are never loaded |
| `public/textures/` | 4 | **11.19 MB** | `8k_mars.jpg` (**8.01 MB**) is commented out in `mars-mesh.component.ts` and never loaded |
| `public/icons/research/` | 230 | **10.77 MB** | **163 of 230 PNGs (7.63 MB)** are not referenced by `BreakthroughIcon` (67 entries) |
| `public/icons/resources/` | 12 | **0.35 MB** | **8 of 12 PNGs** (`deposit_*.png`, `res_*.png`) are unused; only the 4 `deposit_decal_*.png` files are active |
| `src/app/assets/glb/` | 2 | **5.33 MB** | `NASA_Phobos.glb` (**3.76 MB**) + `NASA_Deimos.glb` (**1.56 MB**), uncompressed (no Draco/Meshopt) |

- **Impact**: Inflated repository clone size, slow GitHub Pages deployments, unnecessary network transfer for active users, and wasted CDN/storage footprint (~**16 MB** of purely dead textures/icons alone, plus 5.33 MB uncompressed GLBs and 144.5 MB raw CSVs).
- **Recommended Fix**:
  - Remove or archive unused assets (`8k_mars.jpg`, 163 unreferenced research PNGs, 8 unused resource PNGs) — immediate ~16 MB reduction.
  - Compress GLB models with Draco or Meshopt and consider WebP/AVIF for textures and map previews.
  - Evaluate compact binary/JSON/dictionary-encoded formats (or split/indexed shards) for the 8 map datasets so clients avoid downloading 15–21 MB of repetitive text strings.

#### H-02: Oversized Eagerly Loaded Initial JS Bundle (2.27 MB Raw) — **RESOLVED (Phase 2)**

- **Status**: ✅ Resolved. Converted all 4 routes in `src/app/app.routes.ts` to lazy `loadComponent` (also removing the duplicate `''` redirect route), moved `registerAgGridModules()` into `src/app/shared/ui-table/ui-table.component.ts`, and tightened production initial budgets in `project.json` to `1.5mb` warning / `2mb` error.
- **Result**: Initial bundle dropped from **`2.91 MB`** (**`638.55 kB`** transfer) to **`1.40 MB`** (**`313.51 kB`** transfer), with zero budget warnings. Lazy chunks: `vanilla-component` `1.53 MB` (`333.47 kB` transfer), `faq-component` `1.57 kB`, `welcome-component` `829 B`, `relaunched-component` `356 B`. (Remaining initial weight is mostly `three` via root `provideNgtRenderer()`.)

#### H-03: Synchronous Main-Thread CSV Parsing, No Caching, and Missing Loading/Error States — **RESOLVED (Phase 2)**

- **Status**: ✅ Resolved (also completes **M-07** Step 1). Extracted `LandingLocationDataService` (`src/app/shared/services/landing-location-data.service.ts`) with a dedicated Web Worker (`csv-parser.worker.ts`, `worker-DAPWGGZN.js` `19.78 kB` / `6.69 kB` transfer), per-version `shareReplay` caching with error eviction, typed breakthrough keys, and unit tests (`landing-location-data.service.spec.ts`). Refactored `LandingLocationTableComponent` to use `takeUntilDestroyed`, default `BASE` selection, indeterminate loading bar, and error banner with Retry.

#### H-04: TypeScript Strict Mode Disabled — **RESOLVED (Phase 2)**

- **Status**: ✅ Resolved. Enabled `"strict": true` in `tsconfig.json`, fixed nullability in `icons-renderer.component.ts` (`signal<number | null>(null)`, `@if (value() !== null)`, optional chaining on `params.colDef?.context?.iconName`), and added a safe `getBreakthroughIcon(id)` helper in `landing-location-table.component.ts`. Verified `tsc --noEmit` on `app`, `spec`, and `worker` tsconfigs plus `test`, `lint`, and `build:production`.

#### H-05: Outdated Platform Baseline, Pre-Release 3D Packages & Phantom Direct Dependency (`ag-grid-community`) — **RESOLVED (Phase 0)**

- **Status**: ✅ Resolved across Steps `0.1–0.6` (`280dc0a`, `05d7a2c`, `3f1d63b`, `dc249b2`, `837df72`, plus Step `0.6`).
- **Post-Migration Baseline**: Angular `22.3.4` (`Material`/`CDK` `22.3.5`, `CLI`/`Build` `22.3.2`), Nx `24.1.1`, TypeScript `~6.0.3`, stable `angular-three` / `soba` / `plugin` `5.1.1`, `three` `~0.187.0` (`camera-controls` held at `^2.8.0`), `ag-grid-angular` `^37.0.0` with **explicit `ag-grid-community` `^37.0.0`**, Jest `30.5.2` / `jest-preset-angular` `17.0.3`, Playwright `^1.66.1`, ESLint `^10.17.0` / `angular-eslint` `^22.9.0`, `angular-cli-ghpages` `^3.1.2`.

#### H-06: Missing CI Quality Gates & Workflow Hardening — **RESOLVED (Phase 2)**

- **Status**: ✅ Resolved. Added `.github/workflows/ci.yml` (`pull_request` + `push` on `main` running `lint`, `test`, and `build:production` with `contents: read` and Yarn caching). Hardened `.github/workflows/deploy.yml` with a `verify` gate job (`contents: read`), job-scoped `contents: write` on `build-and-deploy`, Yarn caching, and removed commented legacy steps.

---

### Medium

#### M-01: Rare Metals Omitted from Location Details Panel — **RESOLVED (Phase 1)**

- **Status**: ✅ Resolved. Split `"Metals & Rare Metals"` into separate `Metals` (`selLoc.metals`) and `Rare Metals` (`selLoc.rare_metals`) rows in `src/app/components/landing-location/landing-location-table.component.ts`.

- **File**: `src/app/components/landing-location/landing-location-table.component.ts` (lines 189–193)
- **Evidence**: The details card labels the row `"Metals & Rare Metals"`, but the template binds only `{{ selLoc ? selLoc.metals : '---' }}`. `selLoc.rare_metals` is never displayed in the summary panel (it only appears in the AG Grid table).
- **Impact**: Misleading UI label and missing resource metric in the selected-location summary.
- **Recommended Fix**: Render `Metals` and `Rare Metals` as separate rows (or display both values explicitly).

#### M-02: 3D Rendering Performance, Frame-Rate Coupling, and Shader Edge Cases — **RESOLVED (Phase 3 Step 3.6)**

- **Status**: ✅ Resolved. Switched all `mars-scene` components to `ChangeDetectionStrategy.OnPush`, applied static axial tilt and atmosphere scale declaratively (removing per-frame constant writes), scaled all rotations by `state.delta`, switched Mars shader to `FrontSide`, removed unused `onAttachSphere`, fixed `atmosphereVertex.glsl` homogeneous `w = 1.0`, and added `MarsCanvasComponent` with WebGL2 capability detection and accessible fallback UI.

- **Files**:
  - `src/app/components/mars-scene/mars-scene.component.ts` (lines 136–146)
  - `src/app/components/mars-scene/mars-mesh.component.ts` (lines 41–44, 143–149, 181–186)
  - `src/app/components/mars-scene/mars-atmosphere-mesh.component.ts` (lines 68–77)
  - `src/app/components/mars-scene/phobos-mesh.component.ts` (lines 76–91)
  - `src/app/components/mars-scene/deimos-mesh.component.ts` (lines 78–94)
  - `src/app/assets/shaders/atmosphere/atmosphereVertex.glsl` (line 8)
  - `src/app/assets/shaders/mars/marsFragment.glsl` (lines 20–62)
- **Evidence**:
  - **Frame-rate coupling**: All rotations use fixed per-frame increments (`rotateY(0.00007)`, `rotateY(0.004)`, `rotateX(0.002)`, `rotateY(0.001)`, `rotateY(0.002)`, `rotateX(0.005)`) without multiplying by `state.delta`. Animations run ~2.4× faster on 144 Hz displays than 60 Hz displays.
  - **Per-frame constant mutations**: `mars-scene.component.ts` reassigns `marsPlanetGroupEl.rotation.z = this._marsTiltAngle` every frame; `mars-atmosphere-mesh.component.ts` calls `atmosphereMeshEl.scale.set(1.25, 1.25, 1.25)` every frame.
  - **Redundant geometry/material cost**: `mars-mesh.component.ts` sets `side: DoubleSide` on an opaque sphere and overlays a second 64×64 sphere (`overlayGeoArgs`, `MultiplyBlending`) solely to catch directional-light shadows.
  - **Shader correctness**: `atmosphereVertex.glsl` multiplies by `vec4(position, 0.9)` (non-unit `w` homogeneous coordinate); `marsFragment.glsl` adds tangent-space `normalFromMap` directly to view-space `vertexNormal` without a tangent-bitangent-normal (TBN) matrix.
  - **Compatibility & interactivity**: Both shaders specify `GLSL3` (WebGL2 required) with no fallback UI if WebGL2 context creation fails. The 3D scene has no orbit/camera controls and is not yet coupled to table row selection.
- **Impact**: Inconsistent animation speed, unnecessary GPU/CPU overhead, inaccurate normal lighting, and blank canvas on WebGL2-unsupported environments.
- **Recommended Fix**: Multiply rotations by `state.delta`, set static tilt/scale declaratively via template bindings/inputs, switch Mars shader to `FrontSide`, fix `vec4(position, 1.0)` in `atmosphereVertex.glsl`, adopt proper TBN or standard PBR material, and add WebGL2 error fallback.

#### M-03: Unmanaged RxJS Subscriptions — **RESOLVED (Phase 3 Step 3.4)**

- **Status**: ✅ Resolved. `LandingLocationTableComponent` (`H-03`) and `NavigationBarComponent` (`Step 3.4`) both use `takeUntilDestroyed(this.destroyRef)`.

- **Files**:
  - `src/app/components/landing-location/landing-location-table.component.ts` (lines 438–445)
  - `src/app/components/navigation/navigation.component.ts` (lines 46–59)
- **Evidence**: Both `gridReady()` and `NavigationComponent.constructor()` call `.subscribe()` on long-lived observables without `takeUntilDestroyed()` or teardown logic.
- **Impact**: Potential duplicate subscriptions if `gridReady` fires again or leaked listeners across component lifecycles.
- **Recommended Fix**: Use `takeUntilDestroyed()` (or `toSignal` / async pipe).

#### M-04: Custom AG Grid Filter Logic & Usability Issues — **RESOLVED (Phase 3 Step 3.3)**

- **Status**: ✅ Resolved. Both `CustomSetFilterComponent` and `CustomArrayFilterComponent` were upgraded to `ChangeDetectionStrategy.OnPush` with Angular signals, search input boxes, accessible `<mat-checkbox>{{ label }}</mat-checkbox>` labels, unified Clear/Reset controls, explicit filter model types (`SetFilterModel`, `ArrayFilterModel`), and optional chaining on `filterParams?.operation`.

- **Files**:
  - `src/app/shared/ui-table/custom-set-filter/custom-set-filter.component.ts` (lines 17–24, 38–56, 58–63)
  - `src/app/shared/ui-table/custom-array-filter/custom-array-filter.component.ts` (lines 20–28, 90)
- **Evidence**:
  - `CustomSetFilterComponent`: when `filterParams.options` is provided, `selectedValues` starts empty (`new Set()`), whereas the fallback `extractUniqueValues()` initializes it with all unique values selected. It also lacks a search box and Reset/Clear button despite filtering 45 map names and 26 named locations.
  - `CustomArrayFilterComponent`: lacks a search box for 67 breakthroughs; `<label [for]="option">` targets `<mat-checkbox [id]="option">` rather than wrapping the label text inside `<mat-checkbox>` (creating fragile/potentially duplicate DOM IDs); line 90 accesses `this.params.colDef.filterParams.operation` without optional chaining.
- **Impact**: Inconsistent UX, poor keyboard/screen-reader association for checkboxes, and hard-to-use long dropdown lists.
- **Recommended Fix**: Place label text directly inside `<mat-checkbox>`, add search/filter inputs and consistent Clear/Reset controls, unify initial selection state, and safely access `filterParams?.operation`.

#### M-05: Navigation, Routing, Storage, and Accessibility Defects — **RESOLVED (Phase 3 Step 3.4)**

- **Status**: ✅ Resolved. Duplicate `''` route removed (`H-02`); `NavigationBarComponent` matches `event.urlAfterRedirects` path; `ThemeService` validates `localStorage` inside `try/catch`; mobile `<mat-menu>` includes theme toggle; `sms-brand-logo` wraps `<img>` inside `<a routerLink="./">`; FAQ external links include `rel="noopener noreferrer"` (Phase 1).

- **Files**:
  - `src/app/app.routes.ts` (lines 24–28)
  - `src/app/components/navigation/navigation.component.ts` (lines 51–56, 86–93)
  - `src/app/components/navigation/navigation.component.html` (lines 4–10, 44–57)
  - `src/app/pages/faq/faq.component.html` (lines 18, 28)
- **Evidence**:
  - ~~`app.routes.ts` contains an unreachable duplicate route `{ path: '', redirectTo: '', pathMatch: 'full' }` directly after `{ path: '', component: WelcomeComponent }`.~~ **✅ Fixed in Phase 2 (`H-02`)**.
  - `navigation.component.ts` compares `event.url === '/relaunched'`, which misses URLs with query parameters/fragments or redirects; `event.urlAfterRedirects` (path-only) is safer.
  - `navigation.component.ts` calls `localStorage.getItem`/`setItem` without `try/catch` and casts the stored value with `as Theme` without validation.
  - `navigation.component.html` omits the light/dark theme toggle from the mobile `<mat-menu>`, and places `routerLink="./"` directly on an `<img>` instead of wrapping it in an `<a>` element (not keyboard focusable).
  - ~~`faq.component.html` uses `target="_blank"` without `rel="noopener noreferrer"` on external links.~~ **✅ Fixed in Phase 1** (`rel="noopener noreferrer"` added to both anchors).
- **Impact**: Dead route config, broken mobile theme switching, keyboard/accessibility barriers, potential exceptions in privacy-restricted browser modes, and reverse-tabnabbing lint/security gap on older browsers.
- **Recommended Fix**: Remove the duplicate route, match `urlAfterRedirects` pathname, validate `localStorage` access with `try/catch`, wrap the logo in `<a>`, add theme toggle to the mobile menu, and add `rel="noopener noreferrer"`.

#### M-06: Change Detection, Styling Duplication & Third-Party Placeholder — **RESOLVED (Phase 3 Step 3.8)**

- **Status**: ✅ Resolved. All components use `ChangeDetectionStrategy.OnPush` (zero `Eager` usages, strict ESLint rule restored to `'error'`); removed duplicate `@include mat.theme(...)` in `src/styles.scss` (`styles` dropped **`22.73 kB` → `15.19 kB`**); replaced `placehold.co` with inline SVG (`sms-map-preview-image`); removed startup `console.log` calls (`C-05`).

- **Files**:
  - `src/app/` (component decorators)
  - `src/styles.scss` (lines 14–55)
  - `src/app/components/landing-location/landing-location-table.component.ts` (line 125)
  - `src/app/app.config.ts` (lines 25, 29)
- **Evidence**:
  - Only `App` and `ResourceIconRenderer` use `ChangeDetectionStrategy.OnPush`; the remaining 12 components use default change detection.
  - `src/styles.scss` calls `@include mat.theme(...)` twice (`html` and `html.dark-mode`), duplicating emitted theme CSS.
  - ~~When no row is selected, `landing-location-table.component.ts` loads `https://placehold.co/240x160` externally (breaks offline, introduces a third-party network request/privacy leak).~~ **✅ Replaced by inline SVG in `sms-map-preview-image` (Phase 3 Step 3.2)**.
  - `app.config.ts` retains `console.log` startup logs.
- **Impact**: Extra change-detection work in table/3D views, slightly bloated stylesheet, unnecessary external request, and noisy console output.
- **Recommended Fix**: Adopt `ChangeDetectionStrategy.OnPush` across components, consolidate Material dark-theme emission (`color-scheme: dark` with `mat.theme` emitting light/dark variables once or using `theme-type`), replace `placehold.co` with a local SVG/CSS placeholder, and remove startup `console.log` calls.

#### M-07: Monolithic UI Structure & Lack of Atomic Component Granularity — **RESOLVED (Phase 3 Step 3.5)**

- **Status**: ✅ Resolved. Completed full Brad Frost Atomic Design migration: `core/services/` (`ThemeService`, `LandingLocationSelectionService`), `shared/services/` (`LandingLocationDataService` + Web Worker, 9-locale `LocaleService`), `ui/atoms/` (7 primitives + inline SVG fallback), `ui/molecules/` (6 molecules + upgraded AG Grid filters), `ui/organisms/` (`NavigationBar`, `LocationSummaryCard`, `BreakthroughListCard`), `ui/templates/` (`AppShellTemplate`, `ContentPageTemplate`, `LandingExplorerTemplate`), and smart `OnPush` lazy pages. Removed monolithic `navigation` and `landing-location` components.

- **Files**:
  - `src/app/components/landing-location/landing-location-table.component.ts` (610 lines)
  - `src/app/components/landing-location/landing-location.component.ts`
  - `src/app/components/navigation/navigation.component.html`
  - `src/app/app.ts`
  - `src/app/pages/relaunched/relaunched.component.ts`
- **Evidence**:
  - `LandingLocationTableComponent` combines 6 distinct responsibilities in a single 610-line file: HTTP data fetching, CSV parsing, row transformation, the Map Preview & Details card (with 13 copy-pasted flex key/value metric blocks), the scrollable Breakthroughs list card, the game-version `<mat-select>`, and AG Grid column definitions.
  - `NavigationComponent` duplicates navigation links across the desktop toolbar and the mobile `<mat-menu>` (directly contributing to the missing mobile theme toggle noted in **M-05**).
  - `LandingLocationComponent` hardcodes the Vanilla scene + table layout directly rather than exposing a reusable page template for the upcoming `/relaunched` edition.
- **Impact**: High coupling between UI rendering and data fetching, low unit testability, duplicated markup, and impending code duplication when `/relaunched` is implemented.
- **Recommended Fix**: Refactor the UI layer incrementally following Brad Frost's **Atomic Design** hierarchy (`Atoms → Molecules → Organisms → Templates → Pages`), as detailed in **Section 5**.

---

### Low

#### L-01: Active ESLint Warnings (7 Warnings) — **RESOLVED (Phase 3 Step 3.8)**

- **Status**: ✅ Resolved. `yarn nx run surviving-mars-stats:lint --output-style=static` reports **`0 errors, 0 warnings`** (all 4 `no-explicit-any` filter warnings, 2 unused `ui-table` imports, 1 unused `onAttachSphere` param, and all 15 temporary `prefer-on-push` warnings eliminated).

Output of `yarn nx run surviving-mars-stats:lint` (`0 errors, 7 warnings`):

| File | Line | Rule | Detail |
| :--- | ---: | :--- | :--- |
| `src/app/components/mars-scene/mars-mesh.component.ts` | 196 | `@typescript-eslint/no-unused-vars` | Unused parameter `event` in `onAttachSphere` |
| `src/app/shared/ui-table/custom-array-filter/custom-array-filter.component.ts` | 115, 122 | `@typescript-eslint/no-explicit-any` | `getModel()` and `setModel(model: any)` |
| `src/app/shared/ui-table/custom-set-filter/custom-set-filter.component.ts` | 73, 79 | `@typescript-eslint/no-explicit-any` | `getModel()` and `setModel(model: any)` |
| `src/app/shared/ui-table/ui-table.component.ts` | 5, 11 | `@typescript-eslint/no-unused-vars` | Unused imports `colorSchemeLight`, `HeaderValueGetterParams` |

- **Recommended Fix**: Clean up unused imports/parameters and define explicit filter model interfaces.

#### L-02: Configuration & Documentation Hygiene — **RESOLVED (Phase 3 Step 3.9)**

- **Status**: ✅ Resolved. Aligned `project.json` `prefix` and `app.ts`/`index.html` root selector to `sms` (removing the `eslint-disable-next-line`), deleted leftover `migrations.json` (`Step 0.1`), implemented 9-locale i18n (`Step 3.1`), resolved `ResourceIconRenderer` `0` falsy check (`H-04`), rewrote `README.md`, and synced `docs/ARCHITECTURE.md` and `docs/AUDIT.md`. (`RelaunchedLandingLocationComponent` remains an intentional `TBD` placeholder until Relaunched game CSV data is released.)

- **Selector prefix mismatch**: `project.json` specifies `"prefix": "app"`, while `eslint.config.mjs` enforces `"sms"` (requiring `eslint-disable-next-line` in `src/app/app.ts`).
- **Boilerplate & leftover files**: `README.md` is unmodified Nx starter boilerplate; `migrations.json` remains in the repository root; `RelaunchedLandingLocationComponent` (`src/app/pages/relaunched/relaunched.component.ts`) is a `<h2>TBD</h2>` stub.
- ~~**Incomplete i18n**: All locale CSVs contain 9 languages (`en`, `br`, `fr`, `ge`, `po`, `ru`, `sc`, `sp`, `tr`), `LocaleService` parses only 3 (`en`, `br`, `fr`), templates hardcode `.en`, and `locations.csv` / `misc.csv` are unused. `LocaleService.removeStyling()` relies on hardcoded `.replaceAll` calls rather than a small regex/sanitizer helper.~~ **✅ Resolved in Phase 3 (Step 3.1)** (`LocaleService` now loads all 4 CSVs / 9 locales with `activeLocale` signal, regex tag stripper, and `ThemeService` / `LandingLocationSelectionService` added under `src/app/core/services/`).
- ~~**Latent falsy bug**: `ResourceIconRenderer` (`src/app/components/landing-location/icons-renderer.component.ts`) uses `@if (value())`, which hides `0` if future datasets (e.g., Relaunched) include zero-value resources/disasters (current CSV values range `1–4`).~~ **✅ Fixed in Phase 2 (`H-04`)** (`@if (value() !== null)`).

---

## 4. Verification Evidence Summary

All checks executed during this audit were read-only:

| Check | Command / Scope | Result |
| :--- | :--- | :--- |
| **ESLint** | `yarn nx run surviving-mars-stats:lint` | Pass — `0 errors, 7 warnings` |
| **Unit Tests** | `yarn nx run surviving-mars-stats:test` | Fail — `Cannot find module './nx-welcome'` (`src/app/app.spec.ts:3`) |
| **CSV-to-Schema Validation** | All 8 `public/data/MapData-Breakthroughs*.csv` (50,901 rows each) | `unknownMaps: ["BlankBigCratersCMix_01"]` (84 rows/CSV); `unknownNamed: []`; `unknownTopo: []`; `unknownBts: []` |
| **Resource/Disaster Range** | `MapData-Breakthroughs.csv` numeric columns | All 8 resource/disaster columns range `1–4` (`0` count: `0`) |
| **Asset Reference Check** | `BreakthroughIcon` (67), `SurvivingMarsMapName` (45), `public/icons/resources` (12) | 0 missing breakthrough icons, 163/230 unused research PNGs (7.63 MB), 8/12 unused resource PNGs, 6 missing map PNGs (2 plural crater PNGs, 4 `.jpg` underground maps) |
| **Locale Parity Check** | `BreakthroughMapping` (67 IDs) vs `bt_names.csv` & `bt_desc.csv` | 0 missing IDs in either locale CSV |
| **Existing Dist Bundle** | `dist/surviving-mars-stats/browser/` | `main-PX2DFR43.js` 2,327.3 KB, `polyfills` 33.8 KB, `index.html` 26.0 KB, `styles` 22.1 KB, `favicon.ico` 14.7 KB |
| **CI/Deploy Schema** | `.github/workflows/deploy.yml` & `angular-cli-ghpages/deploy/schema.json` | Verified `noBuild` defaults to `false` (deploy runs build) |
| **Package Registry Audit** | Live `registry.npmjs.org` metadata for 35+ packages (`2026-12-23`) | Verified latest compatible targets: Angular `22.3.4` (`Material 22.3.5`, `CLI/Build 22.3.2`), Nx `24.1.1`, `angular-three`/`soba` `5.1.1`, AG Grid `37.0.0`, TypeScript `6.0.3` (`<6.1`), Three.js `0.187.0` (`<0.188`), `jest-preset-angular` `17.0.3`, `angular-cli-ghpages` `3.1.2` |
| **Post-Migration Lint** | `yarn nx run surviving-mars-stats:lint --output-style=static` | Pass — `0 errors, 22 warnings` (7 pre-existing + 15 temporary `prefer-on-push` warnings tracked for **M-06**) |
| **Post-Migration Build** | `yarn nx run surviving-mars-stats:build:production --output-style=static` | Pass — `main-WQFFEMPO.js` `2.85 MB`, `polyfills` `36.59 kB`, `styles` `22.64 kB` (`2.91 MB` initial / `638.55 kB` transfer; near `3 MB` error budget — reinforces **H-02**) |
| **Post-Phase 1 Unit Tests** | `yarn nx run surviving-mars-stats:test --output-style=static` | Pass — `5/5 suites, 12/12 tests passed` (`2.65s`) |
| **Post-H-02 Lazy Bundle** | `yarn nx run surviving-mars-stats:build:production --output-style=static` | Pass (0 budget warnings) — initial **`1.40 MB`** (`313.51 kB` transfer), lazy `vanilla` `1.53 MB` (`333.47 kB` transfer) |
| **Post-Phase 2 Strict Verification** | `tsc --noEmit` (`app`/`spec`/`worker`) + `test` + `lint` + `build:production` | Pass — 0 TS errors (`strict: true`), `6/6 suites, 15/15 tests` (`1.91s`), `0` lint errors, initial `1.40 MB` (`314.59 kB` transfer) + `worker` `19.79 kB` |
| **Final Post-Phase 3 Verification** | `tsc --noEmit` (`app`/`spec`/`worker`) + `test` + `lint` + `build:production` | Pass — **0 TS errors**, **`9/9 suites, 28/28 tests`**, **`0 errors, 0 warnings`**, initial `1.55 MB` (`1.6mb` warn budget), CSS `15.19 kB` (`-33%`) |
| **Post-Hex Marker & In-Scene Panel Verification** | `tsc --noEmit` (`app`/`spec`/`worker`) + `test` + `lint` + `build:production` | Pass — **0 TS errors**, **`11/11 suites, 35/35 tests`**, **`0 errors, 0 warnings`**, initial `1.55 MB` (`341.58 kB` transfer), lazy `vanilla` `1.42 MB`, CSS `16.45 kB` |
| **Post-Zoneless Migration Verification** | `tsc --noEmit` (`app`/`spec`/`worker`/`e2e`) + `test` (`setupZonelessTestEnv`) + `lint` (`app`/`e2e`) + `build:production` + Playwright Chromium E2E | Pass — **0 TS errors**, **`11/11 suites, 36/36 tests`**, **`0 errors, 0 warnings`**, initial **`1.51 MB`** (`329.43 kB` transfer, **`0` polyfills chunk**), lazy `vanilla` `1.42 MB` (`317.29 kB` transfer), `csv-parser-worker` `19.79 kB` (`6.69 kB` transfer), CSS `16.45 kB`, Playwright Chromium **`3/3 passed`** (`window.Zone === undefined`, AG Grid Web Worker load, row selection -> `.scene-info-panel`) |

---

## 5. UI Refactoring Proposal — Brad Frost's Atomic Design

### 5.1 Rationale & Design Principles

Refactoring the UI around Brad Frost's five-stage **Atomic Design** methodology (`Atoms → Molecules → Organisms → Templates → Pages`) directly addresses several audited findings (**M-07**, **M-01**, **M-04**, **M-05**, **M-06**, **H-03**, and **C-01**):

1. **Strict presentational boundary**: Every `Atom`, `Molecule`, and `Organism` should be pure and presentational — `ChangeDetectionStrategy.OnPush`, signal-based `input()` / `output()` APIs, and zero `HttpClient` or router side effects.
2. **Data orchestration at the `Page` layer**: HTTP fetching, PapaParse Web Worker execution, in-memory caching, and row transformation move into a dedicated `LandingLocationDataService` under `core/services/`, injected only by smart `Page` components.
3. **3D scene isolation**: WebGL2/Three.js scene components (`MarsScene`, `MarsMeshComponent`, `MarsAtmosphereMeshComponent`, `PhobosComponent`, `DeimosComponent`) stay inside a dedicated `features/mars-scene/` boundary instead of being forced into 2D DOM atoms, and plug into page templates via content projection.
4. **Reuse for `/relaunched`**: A slot-based `sms-landing-explorer-template` lets the future Relaunched page reuse the entire explorer layout and organism library with zero duplicated markup.

### 5.2 Current-to-Atomic Component Mapping

| Atomic Level | Proposed Component (`sms-*`) | Current Source / Origin | Responsibility |
| :--- | :--- | :--- | :--- |
| **Atom** | `sms-stat-row` | 13 repeated metric rows in `landing-location-table.component.ts` (lines 135–240) | Label + formatted value (`m.`, `℃`, fallback `'---'`) |
| **Atom** | `sms-panel-header` | `.sms-header` headings in `landing-location-table.component.ts` | Standardized panel heading (`Map Name`, `Breakthroughs`) |
| **Atom** | `sms-map-preview-image` | `landing-location-table.component.ts` (lines 114–129) | Map preview image with local SVG fallback (replaces `placehold.co`) and centralized `.png`/`.jpg` path resolution (**C-02**) |
| **Atom** | `sms-icon-stat` | `icons-renderer.component.ts` (wrapped by AG Grid `ResourceIconRenderer` adapter) | Icon PNG + numeric rating (fixes falsy `0` check in **L-02**) |
| **Atom** | `sms-theme-toggle-button` | `navigation.component.html` (lines 25–33) | Accessible light/dark icon toggle reusable in desktop toolbar and mobile menu |
| **Atom** | `sms-brand-logo` | `navigation.component.html` (lines 4–10) | Keyboard-accessible `<a>`-wrapped Vanilla/Relaunched logo (**M-05**) |
| **Atom** | `sms-external-link` | `faq.component.html` | Standardized anchor enforcing `target="_blank" rel="noopener noreferrer"` (**M-05**) |
| **Molecule** | `sms-stat-group` | `Resources` / `Disasters` grids in `landing-location-table.component.ts` (lines 182–243) | Group heading + list of `sms-stat-row` atoms (separates `Metals` and `Rare Metals`, fixing **M-01**) |
| **Molecule** | `sms-breakthrough-item` | `landing-location-table.component.ts` (lines 253–271) | Research icon + title (`.sms-bt-pa` highlight for planetary anomalies, `idx < 4`) + description |
| **Molecule** | `sms-game-version-select` | `landing-location-table.component.ts` (lines 279–286) | Material `<mat-select>` bound to version options + loading/disabled state |
| **Molecule** | `sms-nav-links` | Duplicated desktop/mobile links in `navigation.component.html` | Config-driven navigation link list rendered as toolbar buttons or menu items |
| **Molecule** | `sms-faq-section` | `faq.component.html` | Question heading + answer content slot + divider |
| **Molecule** | `sms-custom-set-filter` | `src/app/shared/ui-table/custom-set-filter/` | Searchable checkbox set filter with consistent Reset/Apply controls & accessible `<mat-checkbox>` labels (**M-04**) |
| **Molecule** | `sms-custom-array-filter` | `src/app/shared/ui-table/custom-array-filter/` | Searchable checkbox array filter (`AND`/`OR`) with Reset/Apply & accessible labels (**M-04**) |
| **Organism** | `sms-navigation-bar` | `NavigationComponent` | Composes `sms-brand-logo`, `sms-nav-links`, `sms-theme-toggle-button`, and mobile `<mat-menu>` (with theme toggle) |
| **Organism** | `sms-location-summary-card` | Left panel of `landing-location-table.component.ts` | Composes `sms-panel-header`, `sms-map-preview-image`, geography `sms-stat-row`s, and Resources/Disasters `sms-stat-group`s |
| **Organism** | `sms-breakthrough-list-card` | Right panel of `landing-location-table.component.ts` | Composes `sms-panel-header`, scrollable `sms-breakthrough-item` list, and empty state |
| **Organism** | `sms-ui-table` | `UiTableComponent` | Generic AG Grid v34 organism wiring `ResourceIconRenderer`, `sms-custom-set-filter`, and `sms-custom-array-filter` |
| **Organism** | `sms-mars-canvas` / `sms-mars-scene` | `LandingLocationComponent` canvas host + `MarsScene` | Self-contained 3D feature boundary (`MarsMesh`, `MarsAtmosphereMesh`, `Phobos`, `Deimos`) projected into template |
| **Template** | `sms-app-shell-template` | `src/app/app.ts` | Persistent `sms-navigation-bar` + centered `.sms-border` frame with router/content slot |
| **Template** | `sms-landing-explorer-template` | `LandingLocationComponent` + `LandingLocationTableComponent` grid layout | Responsive page skeleton with named content slots (`scene`, `summary`, `breakthroughs`, `controls`, `table`) |
| **Template** | `sms-content-page-template` | Prose layout shared by `Welcome` and `FAQ` | Consistent article/section spacing and typography container |
| **Page** | `WelcomePageComponent` | `src/app/pages/welcome/` (`/`) | Populates `sms-content-page-template` |
| **Page** | `VanillaLandingLocationPageComponent` | `src/app/pages/vanilla/` (`/vanilla`) | Connects `LandingLocationDataService` (Vanilla CSVs) + `LocaleService` + organisms inside `sms-landing-explorer-template` |
| **Page** | `RelaunchedLandingLocationPageComponent` | `src/app/pages/relaunched/` (`/relaunched`) | Reuses `sms-landing-explorer-template` and all organisms once Relaunched datasets are ready |
| **Page** | `FaqPageComponent` | `src/app/pages/faq/` (`/faq`) | Populates `sms-content-page-template` with `sms-faq-section` molecules and `sms-external-link` atoms |

### 5.3 Atomic Composition Diagram

```mermaid
flowchart TD
    subgraph Pages["Pages (Smart / Route-Level)"]
        VP["VanillaLandingLocationPage (/vanilla)"]
        RP["RelaunchedLandingLocationPage (/relaunched)"]
    end

    subgraph Templates["Templates (Layout Skeletons)"]
        LET["LandingExplorerTemplate (named slots)"]
    end

    subgraph Organisms["Organisms (Complex UI Sections)"]
        MC["MarsCanvas / MarsScene (3D Feature Boundary)"]
        LSC["LocationSummaryCard"]
        BLC["BreakthroughListCard"]
        UIT["UiTable (AG Grid v34)"]
    end

    subgraph Molecules["Molecules (Grouped Controls & Items)"]
        SG["StatGroup"]
        BI["BreakthroughItem"]
        GVS["GameVersionSelect"]
        CSF["CustomSetFilter"]
        CAF["CustomArrayFilter"]
    end

    subgraph Atoms["Atoms (Single-Purpose Primitives)"]
        SR["StatRow"]
        PH["PanelHeader"]
        MPI["MapPreviewImage"]
        IS["IconStat"]
    end

    VP --> LET
    RP --> LET
    LET --> MC
    LET --> LSC
    LET --> BLC
    LET --> GVS
    LET --> UIT

    LSC --> PH
    LSC --> MPI
    LSC --> SR
    LSC --> SG
    SG --> SR

    BLC --> PH
    BLC --> BI

    UIT --> IS
    UIT --> CSF
    UIT --> CAF
```

### 5.4 Proposed Target Directory Structure

```text
src/app/
├── core/
│   ├── schemas/                  # breakthrough, landing-location, map-name, locale schemas
│   └── services/
│       ├── locale.service.ts
│       ├── landing-location-data.service.ts
│       └── theme.service.ts
├── ui/
│   ├── atoms/                    # Pure OnPush primitives (sms-stat-row, sms-panel-header, ...)
│   │   ├── brand-logo/
│   │   ├── external-link/
│   │   ├── icon-stat/
│   │   ├── map-preview-image/
│   │   ├── panel-header/
│   │   ├── stat-row/
│   │   └── theme-toggle-button/
│   ├── molecules/                # Composed UI units
│   │   ├── breakthrough-item/
│   │   ├── custom-array-filter/
│   │   ├── custom-set-filter/
│   │   ├── faq-section/
│   │   ├── game-version-select/
│   │   ├── nav-links/
│   │   └── stat-group/
│   ├── organisms/                # Self-contained feature sections
│   │   ├── breakthrough-list-card/
│   │   ├── location-summary-card/
│   │   ├── navigation-bar/
│   │   └── ui-table/
│   └── templates/                # Slot-based layout skeletons
│       ├── app-shell-template/
│       ├── content-page-template/
│       └── landing-explorer-template/
├── features/
│   └── mars-scene/               # WebGL2 / Angular Three 3D boundary
└── pages/                        # Lazy-loaded smart route components
    ├── faq/
    ├── relaunched/
    ├── vanilla/
    └── welcome/
```

### 5.5 Incremental Migration Strategy (Strangler Pattern)

Execute the refactoring incrementally so the app stays green and deployable after every step:

- [x] **1. Extract Core Services**: Move theme persistence into `core/services/theme.service.ts` (with `try/catch` and validation) and move HTTP/CSV parsing/caching out of `LandingLocationTableComponent` into `core/services/landing-location-data.service.ts`.
- [x] **2. Build `ui/atoms/`**: Implement `stat-row`, `panel-header`, `map-preview-image`, `icon-stat`, `theme-toggle-button`, `brand-logo`, and `external-link` with `ChangeDetectionStrategy.OnPush`, signal inputs, and focused Jest unit tests.
- [x] **3. Compose `ui/molecules/`**: Extract `stat-group` (splitting `Metals` and `Rare Metals`), `breakthrough-item`, `game-version-select`, `nav-links`, `faq-section`, and upgrade `custom-set-filter` / `custom-array-filter` with search and accessible labels.
- [x] **4. Split `ui/organisms/`**: Decompose `LandingLocationTableComponent` into `location-summary-card`, `breakthrough-list-card`, and `ui-table`; refactor `NavigationComponent` into `navigation-bar` using shared `nav-links` and `theme-toggle-button`.
- [x] **5. Introduce `ui/templates/` & Wire Lazy `pages/`**: Add `app-shell-template`, `content-page-template`, and `landing-explorer-template`, then connect lazy-loaded `welcome`, `vanilla`, `relaunched`, and `faq` page components in `app.routes.ts`.

---

## 6. Dependency Update & Framework Migration Plan (Angular 22 + Nx 24)

Target versions and peer constraints below were verified directly against `https://registry.npmjs.org/` on `2026-12-23`.

### 6.1 Target Platform Baseline & Hard Compatibility Constraints

Before updating any package, enforce these five compatibility guardrails from upstream `peerDependencies` and `engines`:

1. **Node.js `>=24.15.0` (or `>=26.0.0`)**: Required by `@angular/core@22.3.4`, `@angular/cli@22.3.2`, and `@angular/build@22.3.2` (`^22.22.3 || ^24.15.0 || >=26.0.0`). Update `package.json` `engines.node` from `"24"` to `">=24.15.0"` and confirm `actions/setup-node@v4` in `.github/workflows/deploy.yml` resolves `>=24.15.0`.
2. **TypeScript `~6.0.3` (do NOT upgrade to `7.x`)**: Latest npm TypeScript is `7.1.2`, but `@angular/build@22.3.2` and `@angular/compiler-cli@22.3.4` strictly require `typescript: ">=6.0 <6.1"`, `typescript-eslint@8.77.0` requires `<6.1.0`, and `nx@24.1.1` requires `^5.8.0 || ^6.0.0`. Pin to `~6.0.3`.
3. **Three.js `~0.187.0` & `@types/three` `~0.187.0` (do NOT upgrade to `0.188.0`)**: Latest npm `three` is `0.188.0`, but `angular-three@5.1.1` and `angular-three-soba@5.1.1` enforce `three: ">=0.157.0 <0.188.0"`. Pin both to `~0.187.0` until `angular-three` widens its peer range.
4. **`camera-controls` `^2.8.0` (do NOT upgrade to `3.x`)**: Latest npm `camera-controls` is `3.1.2`, but `angular-three-soba@5.1.1` requires `camera-controls: "^2.8.0"`. Stay on 2.x.
5. **SWC Toolchain Minimums**: `nx@24.1.1` requires `@swc/core: "^1.15.8"` and `@swc-node/register: "^1.11.1"`, and `@swc/core@1.16.32` requires `@swc/helpers: ">=0.5.17"`. All three must upgrade together.

### 6.2 Complete Package Upgrade Matrix

#### Angular Core, Material & Runtime

| Package | Current | Target | Peer / Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/forms`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/router` | `20.1.8` | `22.3.4` | Requires `rxjs ^6.5.3 \|\| ^7.4.0`, `zone.js ~0.15.0 \|\| ~0.16.0`, Node `^22.22.3 \|\| ^24.15.0 \|\| >=26` |
| `@angular/material`, `@angular/cdk` | `20.1.7` | `22.3.5` | Matches `@angular/core ^22.0.0 \|\| ^23.0.0` |
| `rxjs` | `~7.8.0` | `~7.8.2` | Stay on v7 (v9 is beta) |
| `zone.js` | `~0.15.0` | `~0.16.4` | Supported by Angular 22 (zoneless can be evaluated later) |
| `papaparse` | `^5.5.3` | `^5.7.2` | Minor/patch update |

#### Nx Workspace, Angular Build & Compiler Toolchain

| Package | Current | Target | Peer / Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `nx`, `@nx/angular`, `@nx/devkit`, `@nx/eslint`, `@nx/eslint-plugin`, `@nx/jest`, `@nx/js`, `@nx/playwright`, `@nx/web`, `@nx/workspace` | `21.4.0` | `24.1.1` | `@nx/angular@24.1.1` supports Angular `20–22` (`>=20.0.0 <23.0.0`) |
| `@angular/build`, `@angular/cli`, `@angular-devkit/core`, `@angular-devkit/schematics`, `@schematics/angular` | `20.1.6` / `~20.1.0` | `22.3.2` | Requires Node `>=24.15.0` (or `^22.22.3` / `>=26`), `typescript >=6.0 <6.1` |
| `@angular/compiler-cli`, `@angular/language-service` | `20.1.8` | `22.3.4` | Matches `@angular/core`; requires `typescript >=6.0 <6.1` |
| `typescript` | `~5.8.2` | `~6.0.3` | Strictly `<6.1`; do **not** install `7.1.2` |
| `@swc/core` | `~1.5.7` | `^1.16.32` | Required by `nx@24.1.1` (`^1.15.8`) |
| `@swc-node/register` | `~1.9.1` | `^1.12.1` | Required by `nx@24.1.1` (`^1.11.1`) |
| `@swc/helpers` | `~0.5.11` | `~0.5.24` | Required by `@swc/core@1.16.32` (`>=0.5.17`) |
| `tslib` | `^2.3.0` | `^2.9.1` | Matches `@angular/build` peer `^2.3.0` |
| `angular-cli-ghpages` | `^2.0.3` | `^3.1.2` | Supports `@angular/cli >=18.0.0 <23.0.0` |
| `@types/node` | `24.3.0` | `^24.x` | Keep aligned with Node 24 runtime (bump to `^26` only if moving to Node 26) |

#### 3D Visualization Stack (`angular-three` v5 Stable)

| Package | Current | Target | Peer / Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `angular-three`, `angular-three-soba`, `angular-three-plugin` | `4.0.0-next.115` | `5.1.1` | Stable release; requires `@angular/core >=22.3.2 <23.0.0`, `three >=0.157.0 <0.188.0` |
| `ngxtension` | `^5.1.0` | `^7.3.1` | Peer of `angular-three` (`>=3.0.0`); supports `@angular/core >=19.0.0` |
| `three`, `@types/three` | `^0.178.0` / `^0.178.1` | `~0.187.0` | Strictly `<0.188.0`; do **not** install `0.188.0` |
| `three-stdlib` | `^2.0.0` | `^2.36.1` | Within `soba` peer `^2.0.0` |
| `three-custom-shader-material` | `~6.3.0` | `~6.4.0` | Within `soba` peer `>=5.5.0 <6.5.0` |
| `three-mesh-bvh` | `~0.9.0` | `~0.10.1` | Within `soba` peer `>=0.5.0 <0.11.0` |
| `troika-three-text` | `~0.52.0` | `~0.54.0` | Within `soba` peer `>=0.47.0 <0.55.0` |
| `camera-controls` | `^2.8.0` | `^2.8.0` | **Hold on 2.x**; `soba@5.1.1` requires `^2.8.0` (do **not** install `3.1.2`) |
| `maath` | `~0.10.0` | `~0.10.8` | Within `soba` peer `>=0.10.0 <0.11.0` |
| `meshline` | `^3.1.0` | `^3.3.1` | Within `soba` peer `^3.1.0` |
| `hls.js` | `^1.5.0` | `^1.7.5` | Within `soba` peer `>=1.5.0` |
| `stats-gl` | `^2.0.0` | `^4.2.3` | Within `soba` peer `>=2.0.0` |
| `@pmndrs/vanilla` | `^1.24.1` | `^1.25.0` | Within `soba` peer `^1.24.0` |
| `@monogrid/gainmap-js` | `^3.0.0` | `^3.7.5` | Within `soba` peer `^3.0.0` |

#### Data Grid (`ag-grid`)

| Package | Current | Target | Peer / Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `ag-grid-angular` | `^34.0.2` | `^37.0.0` | Requires `@angular/core >=21.0.0`, `@angular/common >=21.0.0` |
| `ag-grid-community` | *(not declared)* | `^37.0.0` | **Add explicitly** to `package.json` `dependencies` (**H-05**) |

#### Testing, Linting & Formatting

| Package | Current | Target | Peer / Compatibility Notes |
| :--- | :--- | :--- | :--- |
| `jest`, `jest-environment-jsdom` | `30.0.5` | `30.5.2` | Compatible with `@nx/jest@24.1.1` (`^29 \|\| ^30`) |
| `jest-util` | `30.0.5` | `30.5.1` | Align with Jest 30 minor |
| `jest-preset-angular` | `15.0.0` | `17.0.3` | Supports `@angular/core >=20.0.0 <23.0.0`, `jest ^30`, `typescript >=5.8`, `jsdom >=26` |
| `ts-jest` | `29.4.1` | `29.4.15` | Supports `typescript >=4.3 <7` |
| `@playwright/test` | `^1.36.0` | `^1.66.1` | Satisfies `@nx/playwright@24.1.1` (`^1.36.0`) |
| `eslint` | `^9.8.0` | `^10.17.0` | Supported by `nx`, `angular-eslint`, `typescript-eslint` (can stay `^9.x` during step 1, then bump) |
| `@eslint/js` | `^9.8.0` | `^10.0.1` | Matches `eslint ^10.0.0` |
| `angular-eslint` | `^20.0.0` | `^22.9.0` | Matches Angular 22; supports `eslint ^9 \|\| ^10` |
| `typescript-eslint` | `^8.29.0` | `^8.77.0` | Supports `typescript >=4.8.4 <6.1.0` |
| `eslint-config-prettier` | `^10.0.0` | `^10.2.0` | Compatible with ESLint 9 & 10 |
| `eslint-plugin-playwright` | `^1.6.2` | `^2.12.3` | Compatible with ESLint 9 & 10 |
| `prettier` | `^3.6.2` | `^3.10.3` | Formatting update |

### 6.3 Recommended Step-by-Step Migration Procedure

Upgrade major versions sequentially using Nx migrations rather than jumping 2–3 majors in a single edit. Because Phase 0 runs before Phase 1 (**C-01** unit tests are repaired right after migration), `lint` and `build:production` serve as the Phase 0 verification gates:

- [x] **Step 0.1 — Pre-flight**:
  - Confirm Node `>=24.15.0` locally (`v24.19.0`) and in `.github/workflows/deploy.yml`, and update `package.json` `engines.node` to `">=24.15.0"`.
  - Delete the leftover `migrations.json` file from the repository root (**L-02**).
  - Reorder roadmap so Platform & Dependency Migration executes as **Phase 0** ahead of Phase 1.
- [x] **Step 0.2 — Hop Nx `21.4.0 → 22`**:
  - Migrated to `nx@22.7.9`, `@angular/*@21.2.9`, `typescript@5.9.3`, `@swc/core@1.16.32`, `@swc-node/register@1.12.1`, `@swc/helpers@0.5.24`, `angular-eslint@21.4.0`, `typescript-eslint@8.77.0`, `jest-preset-angular@16.0.0`, `zone.js@0.16.4`.
  - Applied Nx/Angular migrations (`jest.config.ts`, `tsconfig.json`, `tsconfig.spec.json`, `nx.json`, `project.json`, `.gitignore`, `.prettierignore`). Verified `lint` (0 errors, 7 warnings) and `build:production` (2.46 MB initial).
  - Note: `@angular/platform-browser-dynamic@21.2.9` emitted a deprecation warning (consider removing unused dependency later).
- [x] **Step 0.3 — Hop Nx `22 → 23`**:
  - Migrated to `nx@23.3.3`, `@angular/*@22.1.8`, `@angular/cli`/`build@22.1.9`, `typescript@6.0.3`, `angular-eslint@22.9.0`, `jest@30.3.0`, `jest-preset-angular@17.0.3`, `ts-jest@29.4.9`.
  - Applied 43 Nx/Angular migrations (including `ChangeDetectionStrategy.Eager`, `withXhr`, TS6 `rootDir` & `ignoreDeprecations`).
  - Deduped stale `@typescript-eslint/*@8.37.0` entries in `yarn.lock` to `8.77.0` (fixed `@angular-eslint/contextual-lifecycle` crash), converted lint target to inferred (`@nx/eslint:convert-to-inferred`), removed deprecated `@nx/angular/tailwind` from `tailwind.config.js`, and temporarily set `@angular-eslint/prefer-on-push-component-change-detection` to `'warn'` in `eslint.config.mjs` (tracked for Phase 3 **M-06**).
  - Verified `lint` (`0 errors, 22 warnings`) and `build:production` (`2.49 MB` initial, 4.9s).
- [x] **Step 0.4 — Hop Nx `23 → 24.1.1` & Angular `22.3.x`**:
  - Migrated to `nx@24.1.1`, `@nx/*@24.1.1`, `@angular/*@22.3.4`, `@angular/material`/`cdk@22.3.5`, `@angular/cli`/`build`/`devkit`/`schematics@22.3.2`, `typescript@~6.0.3`, `rxjs@~7.8.2`, `zone.js@~0.16.4`, `papaparse@^5.7.2`, `tslib@^2.9.1`, `angular-cli-ghpages@^3.1.2`, `eslint@10.9.1`, `@eslint/js@10.0.1`.
  - Converted Jest target to inferred (`@nx/jest/plugin`), removed stale `@nx/eslint:lint` `targetDefaults` in `nx.json`, and added `readyWhen: { signal: true }` to `serve` / `serve-static` (plus `dependsOn: ["build"]` on `serve-static`).
  - Note: Nx 24's auto-checkpoint orchestrator commit was cleanly reset to keep unrelated `AGENTS.md` changes unstaged. Verified `lint` (1.8s) and `build:production` (9.5s).
- [x] **Step 0.5 — Migrate 3D Stack (`angular-three` 4-next → 5.1.1)**:
  - Upgraded `angular-three`, `angular-three-soba`, and `angular-three-plugin` to stable `5.1.1`, `ngxtension` to `^7.3.1`, `three` and `@types/three` to `~0.187.0`, and companion soba peer deps (holding `camera-controls` on `^2.8.0`).
  - Zero peer warnings and zero source changes required; verified `lint` (1.2s) and `build:production` (8.4s).
- [x] **Step 0.6 — Migrate AG Grid (`34 → 37`), Testing & Linting**:
  - Upgraded `ag-grid-angular` to `^37.0.0` and added explicit `ag-grid-community` `^37.0.0` in `dependencies` (**H-05**).
  - Upgraded `jest` / `jest-environment-jsdom` (`30.5.2`), `jest-util` (`30.5.1`), `ts-jest` (`29.4.15`), `@playwright/test` (`^1.66.1`), `eslint` (`^10.17.0`), `eslint-config-prettier` (`^10.2.0`), `eslint-plugin-playwright` (`^2.12.3`), and `prettier` (`^3.10.3`).
  - Verified `lint` (`0 errors, 22 warnings`, 1.3s) and `build:production` (`2.91 MB` initial / `638.55 kB` transfer, 8.7s). Run `test` & `e2e` after fixing **C-01** in Phase 1.

### 6.4 Optional Deferred Upgrades (Keep Separate from Core Migration)

- **Tailwind CSS `^3.0.2` → `4.3.5`**: `@angular/build@22.3.2` still supports Tailwind v3 (`^2.0.0 || ^3.0.0 || ^4.0.0`). Defer Tailwind v4's CSS-first rewrite (`@import "tailwindcss";`, `@tailwindcss/postcss`, replacing `tailwind.config.js` and `preflight: false` handling) to a dedicated PR.
- **Zoneless Angular (`provideZonelessChangeDetection`) — ✅ Completed**:
  - Switched `src/app/app.config.ts` from `provideZoneChangeDetection({ eventCoalescing: true })` to `provideZonelessChangeDetection()`.
  - Removed `"polyfills": ["zone.js"]` from `project.json` and `"zone.js"` from `package.json` (`yarn.lock` updated; `polyfills-*.js` chunk eliminated).
  - Migrated Jest to `setupZonelessTestEnv` in `src/test-setup.ts` and added zoneless runtime assertions in `src/app/app.spec.ts` and `e2e/src/example.spec.ts`.
  - Verified full compatibility with `angular-three@5.1.1` and `ag-grid-angular@37.0.0` (`11/11` Jest suites / `36/36` tests, `3/3` Playwright Chromium E2E tests, `0` TS/lint errors).
- **Vitest Test Runner**: `@angular/build@22.3.2` supports Vitest (`^4.0.8 || ^5.0.0`), though Jest 30 + `jest-preset-angular@17.0.3` remains fully supported if keeping Jest.

---

## 7. Prioritized Remediation Roadmap

### ✅ Phase 0 — Platform & Dependency Migration (First Priority) — Completed

- [x] **0.1** Pre-flight: reorder roadmap, remove root `migrations.json`, set `engines.node` to `>=24.15.0`
- [x] **0.2** Hop Nx `21.4.0 → 22` (`nx@22.7.9`, `@angular/*@21.2.9`, `typescript@5.9.3`) and run Nx migrations
- [x] **0.3** Hop Nx `22 → 23` (`nx@23.3.3`, `@angular/*@22.1.8`, `typescript@6.0.3`) and run Nx migrations
- [x] **0.4** Hop Nx `23 → 24.1.1`, Angular `22.3.4`, Material `22.3.5`, CLI/Build `22.3.2`, TypeScript `~6.0.3`, SWC, `angular-cli-ghpages` `^3.1.2`
- [x] **0.5** Upgrade 3D stack to stable `angular-three` / `soba` / `plugin` `5.1.1`, `three` `~0.187.0`, `ngxtension` `^7.3.1` (hold `camera-controls` `^2.8.0`)
- [x] **0.6** Upgrade AG Grid (`ag-grid-angular` + explicit `ag-grid-community` `^37.0.0`), Jest `30.5.x` / `jest-preset-angular` `17.0.3`, Playwright `^1.66.1`, ESLint `^10.17.0` / `angular-eslint` `^22.9.0`, Prettier

### ✅ Phase 1 — Correctness & Stability (P0) — Completed

- [x] Fix `BlankBigCratersCMix_01` / `BlankBigCratersCMix_02`, `'Big Heart Mix 03'`, and `.jpg` underground map image paths (**C-02**).
- [x] Add the missing closing `</ngt-group>` tag in `PhobosComponent` (**C-04**).
- [x] Fix `src/app/app.spec.ts` and `e2e/src/example.spec.ts` and add core unit tests for `LocaleService`, schemas, and filters (**C-01**).
- [x] Add GitHub Pages SPA fallback (`withHashLocation()` in `app.config.ts`) (**C-03**).
- [x] Add error handling / null guards to `APP_INITIALIZER` and `LocaleService` (**C-05**).
- [x] Display `rare_metals` in the details panel (**M-01**).
- [x] Add `rel="noopener noreferrer"` to FAQ external links (**M-05**).

### ✅ Phase 2 — Performance, Type Safety & CI (P1) — Completed

- [x] Convert routes to `loadComponent` and re-tighten bundle budgets (**H-02**).
- [x] Extract `LandingLocationDataService` with Web Worker CSV parsing, per-version caching, loading/error states, and a sensible default selection (**H-03**, **M-07** step 1).
- [x] Prune unused static assets (`172` files / `15.75 MB` removed — **H-01**); GLB compression and compact CSV/JSON format remain optional future optimizations.
- [x] Add a PR/push CI workflow running `lint`, `test`, and `build` before deploy; scope `permissions` to the deploy job (**H-06**).
- [x] Enable `"strict": true` in `tsconfig.json` and resolve surfaced nullability errors (**H-04**).

### ✅ Phase 3 — Architecture, Atomic UI, UX & 3D Evolution (P2) — Completed

- [x] Execute the **Atomic Design** UI refactoring (**M-07**, Section 5 steps 2–5): `ui/atoms/` → `ui/molecules/` → `ui/organisms/` → `ui/templates/` → lazy-loaded `pages/`.
- [x] Switch 3D animations to `state.delta`, set static transforms once, optimize Mars material/shader (`FrontSide`, `w = 1.0`), and add WebGL2 fallback (**M-02**).
- [x] Connect 3D Mars coordinate markers/camera orientation to selected AG Grid row via `LandingLocationSelectionService` (`mars-coordinates.util.ts` + specs).
- [x] Upgrade the planet dot marker to a tangent-oriented 3D hexagonal surface marker (`MarsHexMarkerComponent`, pulsing outer hex halo, `NgtsHTML` badge) and add a collapsible in-scene Map Name HUD panel (`MarsCanvasComponent` reusing `LocationSummaryCardComponent` in compact mode).
- [x] Add `takeUntilDestroyed()` to subscriptions (**M-03**), enforce `ChangeDetectionStrategy.OnPush` across all UI components (**M-06**), and clear all ESLint warnings (**L-01**).
- [x] Complete custom filter UX/a11y (search box, checkbox labels, consistent Clear/Reset), mobile theme toggle, and `<a>`-wrapped logo (**M-04**, **M-05**).
- [x] Complete multi-language i18n support for all 9 CSV locales, replace `placehold.co`, align `prefix` (`sms`), and rewrite `README.md` (**M-06**, **L-02**).
