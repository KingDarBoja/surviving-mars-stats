# Implementation Plan — Surviving Mars: Relaunched Multi-Page App

> **Status:** **Completed** on `feat/game-ui-standalone-apps` — all 12 lazy routes, asset sync pipeline, compacted coordinates worker, interactive hexagonal Tech Tree, and 9 encyclopedia catalog pages (including `/specializations`) are implemented and verified.
> **Branch:** `feat/game-ui-standalone-apps`
> **Source Data:** `D:\Surviving_Mars_Modding\SurvivingMarsRelaunchedAssetExtractor\output\`
> **Target App:** `apps/relaunched` + shared libraries `libs/shared-data`, `libs/shared-ui`, `libs/mars-scene`
> **Architecture:** Brad Frost's Atomic Design (`atoms → molecules → organisms → templates → pages`) using the Surviving Mars: Relaunched obsidian/copper HUD design system

---

## Confirmed Decisions

1. **Map Coordinates Compaction:** Keep the **losslessly compacted** `map_coordinates.compact.json` (`48.74 MB` → **`5.78 MB`**) using a `blank_maps` string dictionary (`32` entries) and compact tuple rows preserving all fields.
2. **Selective Icon Sync:** Copy only the **967** actively referenced UI icons + **30** sponsor logo PNGs (`~28.5 MB` total, 0 missing). Explicitly **exclude** `UI/Encyclopedia/` (`580.8 MB`) and `UI/Messages/` (`97.4 MB`).
3. **Branch & Navigation:** Implement directly on **`feat/game-ui-standalone-apps`** with top navigation layout:
   `Coordinates | Tech Tree | Database ▾ | FAQ | Vanilla | Hub`
   (where `Database ▾` groups all encyclopedia/catalog pages cleanly on desktop and mobile).
4. **Plan Document:** Saved here at `docs/RELAUNCHED_PLAN.md` prior to implementation.

---

## Pending Extractor Additions (Pre-Implementation Gate)

- **`colonists.json` (`36.1 KB`) — Added & Audited:** Now incorporated below as the **`/specializations`** page (`8` specializations, `5` age groups, `13` interests, `7` work types, `stats_impacts`, `19` death reasons).
- **Missing Portrait Icons Note:** The 7 portrait paths referenced by `colonists.json` (`UI/IconsRemaster/Colonists/*.tga`: `Malenone`, `Femalescientist`, `Femaleengineer`, `Femalesecurity`, `Malegeologist`, `Femalemedic`, `Malebotanist`) are not yet present in `output/icons/UI/IconsRemaster/Colonists/`. The sync script will automatically copy them if exported as `.png`; otherwise `sms-icon-frame` renders crisp Material Symbol / SVG fallback badges.
- **Additional Exports:** If any further JSON datasets are added to `output/`, re-run the extractor schema/icon audit before executing Step 1.

---

## 1. Exported Data & Icon Audit (Current Snapshot)

| Page / Route | Source JSON File(s) | Verified Records | Referenced Icons |
| :--- | :--- | :--- | :--- |
| **Default (`''`) — Map Coordinates** | `map_coordinates.json` (`48.74 MB` raw → **`5.78 MB` compacted**), `maps.json`, `landing_spots.json` | `50,901` coordinates, `32` unique eligible blank maps, `40` landing spots | Reuses `public/images/maps/` (45 previews), `public/textures/` (3D Mars globe), disaster/resource decals |
| **`/achievements` — Achievements** | `achievements.json` (`29.7 KB`) | `71` achievements across DLC/platform groups | `UI/Achievements/` (`70` PNGs, `0.50 MB`) |
| **`/buildings` — Buildings** | `buildings.json` (`554.0 KB`) | `342` buildings, `17` categories, `65` subcategories | `UI/IconsRemaster/Buildings/` (`315` PNGs, `8.99 MB`) + `Upgrades/` (`37` PNGs, `0.15 MB`) |
| **`/factions` — Factions** | `factions.json` (`284.0 KB`) | `30` factions (colors, approves/disapproves, flavor quotes), `10` polarizations | `UI/IconsRemaster/FactionsLogos/` (`30` PNGs, `0.37 MB`) |
| **`/laws` — Laws & Policies** | `laws_and_policies.json` (`655.8 KB`) | `8` policy categories, `97` policies, `225` laws, `12` assembly choices, `7` independence stages, `6` flight policies | `UI/IconsRemaster/Laws/` (`86` PNGs, `0.77 MB`) |
| **`/sponsors` — Sponsors & Milestones** | `sponsors.json` (`116.8 KB`), `milestones.json` (`23.6 KB`) | `18` sponsors, `54` sponsor goals, `30` logos, `17` rival colonies, `27` milestones | `UI/Icons/Logos/` (`30` PNGs mapped from `.tga`, `2.03 MB`) |
| **`/tech-tree` — Tech Tree** | `tech_tree.json` (`594.2 KB`) | `358` nodes (`355` with exact in-game `map_pos {x, y}`), `69` breakthroughs, `17` fields, `50` groups | `UI/Icons/Research/` (`361` PNGs, `15.64 MB`) |
| **`/resources` — Resources** | `resources.json` (`82.9 KB`) | `47` resources, `64` deposit presets, `4` terraforming parameters | `UI/Icons/`, `UI/IconsRemaster/`, `UI/HUDRemaster/` (`0.09 MB`) |
| **`/commanders` — Commanders** | `commanders.json` (`19.1 KB`) | `21` profiles (19 playable + Random/None, bonus rockets & techs) | Links to `UI/Icons/Research/` for bonus techs |
| **`/maps` — Maps** | `maps.json` (`211.6 KB`) | `144` blank/prefab maps (Surface, Underground, Asteroid) + `34` random map presets | `public/images/maps/` (45 previews) + procedural terrain breakdown for asteroid/other maps |
| **`/specializations` — Specializations** | `colonists.json` (`36.1 KB`) | `8` specializations (`none`, `scientist`, `engineer`, `security`, `geologist`, `medic`, `botanist`, `Tourist`), `5` age groups, `13` interests, `7` work types, `stats_impacts` (`rest`, `work_end`), `19` death reasons | `7` `UI/IconsRemaster/Colonists/*.tga` refs pending export (fallback badge via `sms-icon-frame`) + joined workplace building icons from `buildings.json` |

**Asset Exclusion Policy:** `UI/Encyclopedia/` (`580.8 MB`) and `UI/Messages/` (`97.4 MB`) are explicitly excluded.

---

## 2. Step-by-Step Implementation Plan

### Step 1 — Asset & Data Sync Script (`tools/scripts/sync-relaunched-assets.mjs`)
1. Create a deterministic Node script that copies the required lightweight JSON files (including `colonists.json`) and referenced PNG icons (plus sponsor logos normalized from `.tga` → `.png`, and `UI/IconsRemaster/Colonists/*.png` if exported) from `D:\Surviving_Mars_Modding\SurvivingMarsRelaunchedAssetExtractor\output\` into `public/relaunched/data/` and `public/relaunched/icons/`.
2. Losslessly compact `map_coordinates.json` (`48.74 MB` → **`5.78 MB`**) into `public/relaunched/data/map_coordinates.compact.json` using a `blank_maps` string dictionary (`32` entries) and compact coordinate tuple rows preserving all fields (ratings, raw values, altitude, temperature, locale, terrain, landing spots, eligible maps).
3. Update `apps/relaunched/project.json` to bundle `public/relaunched/**/*`, `public/textures/**/*`, `public/images/maps/**/*`, `public/icons/disasters/**/*`, and `public/icons/resources/**/*`, and enable `.glsl` / `.glb` loaders (`libs/mars-scene/src/types.d.ts`) so `apps/relaunched` renders the 3D Mars globe.
4. Update `.github/workflows/deploy-relaunched.yml` trigger paths to watch `public/relaunched/**`, `libs/mars-scene/**`, `public/textures/**`, and `public/images/maps/**`.

### Step 2 — Relaunched Typed Schemas, Text Formatter & Data Services (`libs/shared-data`)
Add a dedicated secondary entry point `@sms/shared-data/relaunched` (keeps `portal` and `vanilla` bundles completely untouched):
1. **Strict TypeScript schemas (`schemas/`):** Interfaces for all datasets (`Achievement`, `Building`, `Faction`, `Law`/`Policy`/`PolicyCategory`, `Sponsor`/`Milestone`, `TechTreeDataset`/`TechNode`/`TechGroup`, `GameResource`/`TerraformingParam`, `Commander`, `GameMap`/`RandomMapPreset`, `ColonistsDataset`/`ColonistSpecialization`/`ColonistAgeGroup`/`ColonistInterest`/`WorkType`/`StatImpact`/`DeathReason`, `RelaunchedCoordinateRow`, `LandingSpot`).
2. **Markup & icon utility (`relaunched-text.util.ts`):**
   - Resolves Surviving Mars inline template tags (`<name('BuildingTemplate','ResearchLab','display_name_pl')>`, `<cargo>`, `<param1>`, `<color ...>`).
   - Normalizes icon paths (`UI/Icons/Logos/logo_01.tga` → `relaunched/icons/UI/Icons/Logos/logo_01.png`).
3. **Cached HTTP service (`RelaunchedDataService`):** Per-dataset `shareReplay({ bufferSize: 1, refCount: false })` loaders (including `getColonists()`) with cache eviction on error so retries succeed.
4. **Coordinate Web Worker (`RelaunchedCoordinatesService` + `relaunched-coordinates.worker.ts`):** Hydrates `50,901` rows from `map_coordinates.compact.json` off the main thread and enriches them with `maps.json` metadata (`topography_difficulty`, `challenge_rating`, disaster settings) and `landing_spots.json`.

### Step 3 — Reusable Atomic Design Components (`libs/shared-ui`)
Extend `libs/shared-ui` with pure `OnPush`, signal-based primitives shared across all Relaunched pages:
- **Atoms:**
  - `sms-search-input`: HUD search input with clear button & result count.
  - `sms-filter-chip-bar`: Selectable category/DLC/group filter chips with copper/gold active styling.
  - `sms-icon-frame`: Chamfered/hexagonal icon frame with inline SVG fallback on missing image.
  - `sms-tab-strip`: HUD tab switcher (Sponsors & Milestones, Laws & Policies, Factions, Resources, Maps).
  - `sms-empty-state`: Reusable loading/empty/retry error state block.
- **Molecules:**
  - `sms-catalog-toolbar`: Composes `sms-search-input`, `sms-filter-chip-bar`, sort selector, and count `sms-status-badge`.
  - `sms-detail-card`: Standardized chamfered HUD entity card (icon, title, subtitle, badges, description, key-value metrics, action footer).
  - `sms-stat-pill-list`: Compact icon + tabular number pills for construction/maintenance costs and production/consumption metrics.
- **Organisms:**
  - `sms-side-drawer-panel`: Slide-in/inline detail inspector panel for Tech Nodes, Buildings, Laws, and Maps.
  - `sms-navigation-bar` (upgrade): Add grouped dropdown menu support (`children?: NavLinkItem[]`) so `apps/relaunched` cleanly exposes all catalog routes on desktop and mobile.
- **Templates:**
  - `sms-catalog-page-template`: Slot-based catalog skeleton (`header`, `tabs`, `toolbar`, `content`, `detail`).

### Step 4 — Default Page (`''`): Relaunched Map Coordinates Explorer
Mirrors the Vanilla explorer using `map_coordinates.compact.json` + `maps.json` + `landing_spots.json`:
1. Reuses `<sms-landing-explorer-template>`, `<sms-mars-canvas>` (`@sms/mars-scene`), and `<sms-ui-table>` (`@sms/shared-ui/table`).
2. **Left summary panel:** Selected coordinate map preview, Coordinates, Altitude, Temperature, Named Locale, Terrain Type, 4-segment `sms-rating-bar` meters (Metals, Concrete, Water; Dust Devils, Dust Storms, Meteors, Cold Waves), and any named `landing_spots`.
3. **Right panel — Eligible Blank Maps:** Joins each coordinate's `eligible_blank_maps` against `maps.json` to list topography difficulty, challenge rating, and clickable preview thumbnails (clicking swaps the active map preview).
4. **Bottom AG Grid table (`50,901` rows):** Custom set filters (Locale, Eligible Blank Maps, Named Landing Spots) and numeric filters (Altitude, Temperature, Resources, Threats) + `50,901 SITES INDEXED` badge.

### Step 5 — Interactive In-Game Hexagonal Tech Tree (`/tech-tree`)
Faithfully recreates the in-game constellation graph (`sms-tech-tree-graph` organism + `RelaunchedTechTreePageComponent`):
1. **Cosmic Nebula Pan/Zoom Stage:** Deep cosmic nebula/starfield viewport with smooth mouse-wheel zoom, click-drag pan, zoom controls (`+`, `−`, `Fit`), and keyboard-accessible node selection.
2. **Exact In-Game Hex Graph Layout:**
   - Plots all `355` positioned tech nodes using their exact exported `map_pos: { x, y }` coordinates (`x ∈ [1034, 15834]`, `y ∈ [384, 6272]`).
   - Draws crisp steel-blue SVG connection edges from `prerequisites` / `unlocks_nodes`, illuminating upstream prerequisites & downstream unlocks when hovering or selecting a node.
   - Renders each node as a **clipped hexagon** containing its `UI/Icons/Research/*.png` icon; keystone/initiative nodes (`LandOnMars`, `ProjectMohole`, `PowerOfTheSun`, `PowerOfTheWind`, `Feeding_The_Future`, `MartianIndependence`, `HumanAlteration`, `MartianbornPride`, `MachineUtopia`, `RecursiveSelfOptimization`) render larger with double hex rings and bold uppercase titles.
   - Displays cluster titles (`Habitation I–III`, `Society I–IV`, `Sustainability I–III`, `Industry I–V`, `Logistics I–IV`, `Space I–III`, `Hi-Tech I–V`, `Megaprojects I–II`, `Underground I`, `Terraforming I–III`) at each group's node centroid.
3. **In-Game HUD Controls:**
   - **Top-left HUD bar:** `WISHLISTED TECHS` counter with atom icon + zoom controls.
   - **Bottom HUD bar:** `RESET VIEW`, `UNDO` (reverts last wishlist edit), `CLEAR WISHLIST (N)` (toggling nodes adds numbered `1, 2, 3…` wishlist badges directly onto hex nodes), `SPECIAL (69)` (opens a slide-over displaying the 69 Breakthroughs, Mysteries, and Storybit Events), and `SEARCH` (filters & pans/zooms smoothly to matched tech nodes).
4. **Node Detail Inspector (`sms-side-drawer-panel`):** Shows full description, flavor quote, parameters, clickable prerequisite/unlock links (panning straight to linked hexes), unlocked buildings/upgrades, and wishlist toggle.

### Step 6 — Catalog / Encyclopedia Pages (All Lazy-Loaded)
1. **`/achievements` — Achievements:**
   - **Responsive layout:** Vertical compact list on mobile (`< md`) switching to a multi-column card grid on larger screens (`md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`).
   - Filter by DLC/group, platform availability badges (`Steam`, `Xbox`, `PS5`, `Epic`), and live search.
2. **`/buildings` — Buildings:**
   - Filter by 17 categories, 65 subcategories, DLC, and tags (`Wonder`, `Inside Dome`, `Outside Dome`, `Refab`).
   - Cards show icon, costs (`sms-stat-pill-list`), maintenance, production/consumption, unlock tech, and an inspector drawer for building upgrades.
3. **`/factions` — Factions:**
   - Tabbed view (**Political Factions** & **Polarizations**).
   - Cards use each faction's exported hex color accent, emblem (`UI/IconsRemaster/FactionsLogos/`), formatted **Approves / Disapproves** lists, and flavor quotes.
4. **`/laws` — Laws & Policies:**
   - Tabbed view (**Policies & Laws** grouped by 8 policy categories, **Assembly Choices**, **Independence Progress**, **Flight Policies**).
   - Detail drawer displays law parameters and **Faction Likes/Dislikes** reactions with explanations.
5. **`/sponsors` — Sponsors & Milestones:**
   - Tabbed view (**Mission Sponsors**, **Milestones**, **Rival Colonies**, **Colony Logos**).
   - Sponsors display logo PNGs, difficulty badge, starting funding/cargo/rockets/applicants/research, formatted effects, and linked sponsor goals; Milestones display base/bonus scores and expiration Sols.
6. **`/resources` — Resources:**
   - Tabbed view (**Colony Resources**, **Terraforming Parameters**, **Deposit Presets**).
   - Groups 47 resources by type with icons & tags; shows the 4 terraforming parameters with boosts/factors and 64 deposit distribution presets.
7. **`/commanders` — Commanders:**
   - Responsive card grid showing each Commander Profile's challenge modifier, bonus rockets, linked bonus tech icons from `tech_tree.json`, and formatted effects.
8. **`/maps` — Maps** *(separate from Map Coordinates)*:
   - Tabbed view (**Map Templates** — 144 Surface, Underground, and Asteroid maps — and **Random Map Presets** — 34 generator presets).
   - Shows preview image (when available in `public/images/maps/`) or terrain-type distribution bars (`type_info`), topography difficulty, challenge rating, heightmap/altitude/lat/lon bounds, base layer, and disaster `map_settings`.
9. **`/specializations` — Specializations** (`colonists.json`):
   - **Primary tab — Specializations:** Responsive card grid of all `8` specializations sorted by `sort_key` showing portrait (or fallback badge in `sms-icon-frame` if `UI/IconsRemaster/Colonists/*.png` is not yet exported), `display_name`, `description`, `trait_description`, resolved **Default Interests** (`interests[]` lookup, highlighting `add_interest` in cyan/accent and `remove_interest` in danger/muted), and **Workplaces** (joining `workplaces[]` building IDs against `buildings.json` to display building icons and localized names).
   - **Secondary reference tabs (`sms-tab-strip`):** **Age Groups & Interests** (`5` age groups with `min_age_sols`, `next_age_group`, `applicant_weight` + `13` interests) and **Work Types & Stat Impacts** (`7` work types, `stats_impacts.rest` / `work_end` modifiers, and `19` death reasons) so all exported `colonists.json` data is browsable.

### Step 7 — Navigation, Portal Update & Verification
1. Wire `apps/relaunched/src/app/app.routes.ts` with all **12 lazy routes** (`''`, `tech-tree`, `achievements`, `buildings`, `factions`, `laws`, `sponsors`, `resources`, `commanders`, `maps`, `specializations`, `faq`).
2. Configure `apps/relaunched` top navigation: **Coordinates**, **Tech Tree**, **Database ▾** (dropdown containing all 9 catalog pages including **Specializations**), **FAQ**, **Vanilla**, **Hub** (plus quick links inside the mobile menu).
3. Update `apps/portal` Relaunched edition card from `STANDBY` to `LIVE // FULL DATABASE`.
4. Add Jest unit tests (data loaders incl. `getColonists()`, text formatter, coordinate compaction hydration, new UI atoms/molecules, Tech Tree graph & wishlist/undo, Achievements responsive layout, Specializations workplace/interest joins).
5. Update `apps/relaunched` production budgets (`1.6mb` warn / `2mb` error to match `vanilla` with 3D Mars), verify `lint`, `test`, and `build:production` across all 3 apps, and expand Playwright E2E coverage across the new Relaunched views (including `/specializations`).
6. Update `README.md` & `docs/ARCHITECTURE.md` and generate a commit message per `AGENTS.md`.
