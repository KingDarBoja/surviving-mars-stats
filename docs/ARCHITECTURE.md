# Architecture — `@surviving-mars-stats/source`

## 1. System Overview

`surviving-mars-stats` is an **Nx 24.1** monorepo containing **3 standalone, 100% client-side Angular 22.3 zoneless SPAs** (`portal`, `vanilla`, `relaunched`) backed by **3 shared libraries** (`shared-data`, `shared-ui`, `mars-scene`).

- **Runtime Model**: Static browser SPAs with zero backend services or databases, using `provideZonelessChangeDetection()` and path-based HTML5 routing with a multi-app GitHub Pages `404.html` SPA fallback.
- **Hosting Target**: GitHub Pages subpaths on `gh-pages`, deployed via **3 separated workflows**:
  - `portal` → `/surviving-mars-stats/` (`.github/workflows/deploy-portal.yml`, `keep_files: true`)
  - `vanilla` → `/surviving-mars-stats/vanilla/` (`.github/workflows/deploy-vanilla.yml`, `destination_dir: vanilla`)
  - `relaunched` → `/surviving-mars-stats/relaunched/` (`.github/workflows/deploy-relaunched.yml`, `destination_dir: relaunched`)
- **UI Architecture**: Brad Frost's **Atomic Design** (`atoms/`, `molecules/`, `organisms/`, `templates/`) styled after the **Surviving Mars** in-game Mission Control HUD (**Dark default**, **Aerospace Light toggle**).

---

## 2. Monorepo Layout

```text
surviving-mars-stats/
├── .github/workflows/
│   ├── ci.yml                       # PR + push checks across all projects
│   ├── deploy-portal.yml            # Root hub deployment (keep_files: true)
│   ├── deploy-vanilla.yml           # Standalone Vanilla deployment (/vanilla/)
│   └── deploy-relaunched.yml        # Standalone Relaunched deployment (/relaunched/)
├── apps/
│   ├── portal/                      # Mission Control Hub (port 4200, baseHref /surviving-mars-stats/)
│   ├── vanilla/                     # Full Vanilla Explorer (port 4201, baseHref /surviving-mars-stats/vanilla/)
│   └── relaunched/                  # Relaunched Standby App (port 4202, baseHref /surviving-mars-stats/relaunched/)
├── libs/
│   ├── shared-data/                 # @sms/shared-data (+ /relaunched secondary entry point & worker)
│   ├── shared-ui/                   # @sms/shared-ui (+ /table secondary entry point, Atomic UI)
│   └── mars-scene/                  # @sms/mars-scene (WebGL2 3D Mars, atmosphere, Phobos, Deimos)
├── tools/scripts/
│   └── sync-relaunched-assets.mjs   # Deterministic sync from SurvivingMarsRelaunchedAssetExtractor
├── e2e/                             # Playwright multi-app E2E suite (ports 4200, 4201, 4202)
├── public/                          # Shared static assets (CSVs, locale dictionaries, maps, icons, textures)
├── docs/
│   ├── ARCHITECTURE.md
│   └── AUDIT.md
├── nx.json / tsconfig.json / tailwind.config.js / jest.config.ts / eslint.config.mjs
```

---

## 3. Surviving Mars Game UI Design System (`libs/shared-ui/src/styles/`)

| File | Responsibility |
| :--- | :--- |
| `_mat-theme-colors.scss` | Material M3 tonal palettes (deep-space steel-blue primary, Surviving Mars amber-gold tertiary) |
| `_tokens.scss` | Semantic `--sms-*` CSS custom properties for Dark (default) & Light modes plus `[data-edition="vanilla"]`, `[data-edition="relaunched"]`, and `[data-edition="portal"]` |
| `_game-hud.scss` | Single `@include mat.theme(...)`, Material overrides, grid/starfield backdrop, chamfered `.sms-hud-panel`, uppercase `.sms-hud-header`, AG Grid v37 overrides |
| `index.scss` | Entry point forwarded into every standalone app's `styles.scss` via `stylePreprocessorOptions.includePaths` |

### Key Edition Palettes (Dark Mission-Control Default)

- **Vanilla (`[data-edition="vanilla"]`)**: Deep space navy (`#09101c` / `rgba(16, 27, 45, 0.92)`), gold selection/anomaly accent (`#f0b443`), ice-cyan telemetry accent (`#4cc9f0`), danger crimson (`#ef6351`).
- **Relaunched (`[data-edition="relaunched"]`)**: Desaturated obsidian-slate (`#0c1016` / `rgba(20, 26, 35, 0.93)`), brushed Martian copper accent (`#d9885b`), muted tactical ice-blue (`#7db4cc`).
- **Light Mode (`html:not(.dark-mode)`)**: High-contrast NASA Flight Manual palette toggled via `ThemeService` (`localStorage` key `preferred-theme`, defaults to `'dark'`).

---

## 4. Atomic Design Hierarchy (`libs/shared-ui/src/`)

| Layer | Components (`sms-*`) | Role |
| :--- | :--- | :--- |
| **Atoms** | `stat-row`, `rating-bar` (4-pip meter), `status-badge`, `panel-header`, `map-preview-image` (reticle frame + SVG fallback), `icon-stat`, `theme-toggle-button`, `brand-logo`, `external-link` | Pure single-purpose `OnPush` primitives |
| **Molecules** | `stat-group`, `breakthrough-item`, `edition-card`, `game-version-select`, `nav-links` (internal `routerLink` + cross-app `href`), `faq-section`, `locale-select` | Composed controls & display cards |
| **Organisms** | `navigation-bar`, `location-summary-card`, `breakthrough-list-card`, `faq-content` | Self-contained feature sections |
| **Templates** | `app-shell-template`, `content-page-template`, `landing-explorer-template` | Slot-based responsive HUD layout skeletons |
| **Table** | `ui-table`, `custom-set-filter`, `custom-array-filter`, `icons-renderer` | AG Grid v37 wrapper and accessible signal-based filters |

---

## 5. Dependency Graph

```mermaid
flowchart TD
    Portal["apps/portal (Hub)"] --> SharedUI["libs/shared-ui (@sms/shared-ui)"]
    Portal --> SharedData["libs/shared-data (@sms/shared-data)"]
    Vanilla["apps/vanilla (Explorer)"] --> MarsScene["libs/mars-scene (@sms/mars-scene)"]
    Vanilla --> SharedUI
    Vanilla --> SharedData
    Relaunched["apps/relaunched (Standby)"] --> SharedUI
    Relaunched --> SharedData
    MarsScene --> SharedUI
    MarsScene --> SharedData
    SharedUI --> SharedData
```
