import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MarsCanvasComponent } from '@sms/mars-scene';
import {
  LandingLocationSelectionService,
  LandingLocationTopography,
  SurvivingMarsMapName,
  SurvivingMarsMapNameI18N,
  type LandingLocationSchemaColumn,
  type NamedLocation,
  type SurvivingMarsMapId,
  type Topography,
} from '@sms/shared-data';
import {
  RelaunchedCoordinatesService,
  RelaunchedDataService,
  type RelaunchedCoordinateRow,
  type RelaunchedLandingSpot,
  type RelaunchedMap,
} from '@sms/shared-data/relaunched';
import {
  EmptyStateComponent,
  LocationSummaryCardComponent,
  MapPreviewImageComponent,
  PanelHeaderComponent,
  StatusBadgeComponent,
  TabStripComponent,
  type TabStripItem,
} from '@sms/shared-ui';
import {
  CustomSetFilterComponent,
  GameIcons,
  ResourceIconRenderer,
  UiTableComponent,
  type ColDef,
  type ColGroupDef,
} from '@sms/shared-ui/table';
import { catchError, forkJoin, of } from 'rxjs';

type CoordColDef =
  | ColDef<RelaunchedCoordinateRow>
  | ColGroupDef<RelaunchedCoordinateRow>;

function isKnownMapId(id: string): id is SurvivingMarsMapId {
  return Object.prototype.hasOwnProperty.call(SurvivingMarsMapName, id);
}

function normalizeTopography(value: string | null | undefined): Topography {
  if (
    value === LandingLocationTopography.FLAT ||
    value === LandingLocationTopography.STEEP ||
    value === LandingLocationTopography.ROUGH ||
    value === LandingLocationTopography.MOUNTAINOUS
  ) {
    return value;
  }
  return LandingLocationTopography.ROUGH;
}

@Component({
  standalone: true,
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    MarsCanvasComponent,
    LocationSummaryCardComponent,
    MapPreviewImageComponent,
    PanelHeaderComponent,
    StatusBadgeComponent,
    TabStripComponent,
    EmptyStateComponent,
    UiTableComponent,
  ],
  selector: 'sms-relaunched-coordinates',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-6">
      <div class="w-full">
        <sms-mars-canvas />
      </div>

      <div class="flex flex-col gap-4">
        <sms-tab-strip
          [tabs]="tabs()"
          [activeTab]="activeTab()"
          (tabChange)="onTabChange($event)"
        />

        <div
          role="tabpanel"
          data-testid="coordinates-tab-panel"
          [hidden]="activeTab() !== 'coordinates'"
        >
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div class="xl:col-span-4 min-w-0">
              <sms-location-summary-card [location]="mappedSelection()" />
            </div>

            <div class="xl:col-span-8 min-w-0 flex flex-col gap-3">
              <div class="flex flex-col gap-2">
                <div
                  class="sms-hud-panel px-3 py-2.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div class="flex flex-wrap items-center gap-2">
                    <sms-status-badge
                      label="RELAUNCHED COORDINATES"
                      tone="gold"
                    />
                    <span class="controls-note text-xs">
                      Compact lossless extract from map_coordinates.json +
                      maps.json
                    </span>
                  </div>

                  <div class="flex items-center gap-2">
                    @if (loading()) {
                      <sms-status-badge
                        label="HYDRATING 50,901 SITES"
                        tone="gold"
                      />
                    } @else if (loadError()) {
                      <button
                        mat-stroked-button
                        type="button"
                        (click)="loadAll()"
                      >
                        Retry
                      </button>
                    } @else {
                      <sms-status-badge [label]="rowCountBadge()" tone="cyan" />
                    }
                  </div>
                </div>

                @if (loading()) {
                  <mat-progress-bar mode="indeterminate" />
                }

                @if (loadError(); as err) {
                  <sms-empty-state
                    title="Failed to Load Coordinates"
                    [message]="err"
                    [error]="true"
                    [showRetry]="true"
                    (retry)="loadAll()"
                  />
                }
              </div>

              <sms-ui-table
                gridId="relaunched-coordinates-table"
                [rowData]="rowData()"
                [colDefs]="colDefs"
                (rowSelected)="onCoordinateSelected($event)"
              />
            </div>
          </div>
        </div>

        @if (activeTab() === 'eligible-maps') {
          <div
            role="tabpanel"
            data-testid="eligible-maps-tab-panel"
            class="sms-hud-panel flex flex-col"
          >
            <sms-panel-header
              title="Eligible Blank Maps"
              [badge]="
                eligibleMaps().length ? eligibleMaps().length + ' MAPS' : null
              "
            />

            @if (selectedSpots().length > 0) {
              <div class="spots-bar px-3 py-2 flex flex-wrap items-center gap-2">
                <span
                  class="spots-label text-xs uppercase font-bold tracking-wider"
                >
                  Landing Spots:
                </span>
                @for (spot of selectedSpots(); track spot.id) {
                  <sms-status-badge
                    [label]="spot.display_name || spot.id"
                    tone="gold"
                  />
                }
              </div>
            }

            @if (selectedCoord()) {
              <div
                class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 p-3"
              >
                @for (item of eligibleMaps(); track item.id) {
                  <article class="eligible-map-card">
                    <div class="thumb-wrap">
                      @if (item.hasPreview) {
                        <sms-map-preview-image
                          [mapId]="item.previewId"
                          [alt]="item.displayName"
                          [compact]="true"
                        />
                      } @else {
                        <span class="no-preview text-xs uppercase">
                          No Preview
                        </span>
                      }
                    </div>
                    <div class="flex-1 min-w-0 text-left flex flex-col gap-1">
                      <span class="map-name font-bold text-sm truncate">
                        {{ item.displayName }}
                      </span>
                      <div
                        class="flex flex-wrap items-center gap-2 text-xs map-meta"
                      >
                        <span>{{ item.id }}</span>
                        <span>•</span>
                        <span>{{ item.topography }}</span>
                        @if (item.challengeRating !== null) {
                          <span>•</span>
                          <span>Challenge {{ item.challengeRating }}</span>
                        }
                      </div>
                    </div>
                  </article>
                } @empty {
                  <div class="col-span-full">
                    <sms-empty-state
                      title="No Eligible Blank Maps"
                      message="This coordinate does not reference any blank map templates."
                    />
                  </div>
                }
              </div>
            } @else {
              <div class="p-6">
                <sms-empty-state
                  title="Awaiting Coordinate Lock"
                  message="Select a coordinate row in the Map & Coordinates tab to inspect eligible blank maps and landing spots."
                />
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .spots-bar {
        border-bottom: 1px solid var(--sms-border-subtle);
        background-color: var(--sms-bg-surface-elevated);
      }

      .spots-label {
        font-family: var(--sms-font-display);
        color: var(--sms-accent-gold);
      }

      .eligible-map-card {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        background-color: var(--sms-bg-surface-elevated);
        color: var(--sms-text-primary);
      }

      .thumb-wrap {
        width: 96px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .no-preview {
        color: var(--sms-text-secondary);
      }

      .map-name {
        font-family: var(--sms-font-display);
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }

      .map-meta,
      .controls-note {
        color: var(--sms-text-secondary);
      }
    `,
  ],
})
export class RelaunchedCoordinatesPageComponent {
  private readonly coordinatesService = inject(RelaunchedCoordinatesService);
  private readonly dataService = inject(RelaunchedDataService);
  private readonly selectionService = inject(LandingLocationSelectionService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly rowData = signal<RelaunchedCoordinateRow[]>([]);
  protected readonly mapsById = signal<ReadonlyMap<string, RelaunchedMap>>(
    new Map(),
  );
  protected readonly spotsById = signal<
    ReadonlyMap<string, RelaunchedLandingSpot>
  >(new Map());
  protected readonly selectedCoord = signal<
    RelaunchedCoordinateRow | undefined
  >(undefined);
  protected readonly activeTab = signal<'coordinates' | 'eligible-maps'>(
    'coordinates',
  );
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    { id: 'coordinates', label: 'Map & Coordinates', icon: 'public' },
    {
      id: 'eligible-maps',
      label: 'Eligible Blank Maps',
      icon: 'map',
      count: this.selectedCoord() ? this.eligibleMaps().length : undefined,
    },
  ]);

  protected readonly rowCountBadge = computed(
    () => `${this.rowData().length.toLocaleString()} SITES INDEXED`,
  );

  protected readonly eligibleMaps = computed(() => {
    const coord = this.selectedCoord();
    const mapLookup = this.mapsById();
    if (!coord) {
      return [];
    }
    return coord.eligible_blank_maps.map((id) => {
      const meta = mapLookup.get(id);
      const hasPreview = isKnownMapId(id);
      return {
        id,
        previewId: hasPreview ? id : null,
        hasPreview,
        displayName: hasPreview ? SurvivingMarsMapNameI18N[id] : id,
        topography: meta?.topography_difficulty ?? 'Unknown',
        challengeRating: meta?.challenge_rating ?? null,
      };
    });
  });

  protected readonly selectedSpots = computed(() => {
    const coord = this.selectedCoord();
    const spotLookup = this.spotsById();
    if (!coord) {
      return [];
    }
    return coord.landing_spots.map(
      (id) => spotLookup.get(id) ?? { id, display_name: id },
    );
  });

  protected readonly mappedSelection = computed<
    LandingLocationSchemaColumn | undefined
  >(() => {
    const coord = this.selectedCoord();
    if (!coord) {
      return undefined;
    }
    const defaultMapId = coord.eligible_blank_maps[0] ?? '';
    const mapMeta = this.mapsById().get(defaultMapId);
    const knownId: SurvivingMarsMapId = isKnownMapId(defaultMapId)
      ? defaultMapId
      : SurvivingMarsMapName.BlankBig_01;

    return {
      coordinates: coord.id,
      coordinates_view: coord.id,
      latitude_deg: coord.latitude_deg,
      latitude: coord.latitude,
      longitude_deg: coord.longitude_deg,
      longitude: coord.longitude,
      topography: normalizeTopography(mapMeta?.topography_difficulty),
      difficulty: mapMeta?.challenge_rating ?? 0,
      altitude: coord.altitude_m,
      temperature: coord.temperature_c,
      sum_resources: coord.sum_resources,
      sum_disasters: coord.sum_disasters,
      metals: coord.metals,
      rare_metals: 0,
      concrete: coord.concrete,
      water: coord.water,
      dust_devils: coord.dust_devils,
      dust_storm: coord.dust_storms,
      meteors: coord.meteors,
      cold_waves: coord.cold_waves,
      map_name: knownId,
      map_name_view: isKnownMapId(defaultMapId)
        ? SurvivingMarsMapNameI18N[defaultMapId]
        : defaultMapId || '---',
      named_location: (coord.locale_name || null) as NamedLocation | null,
      breakthroughs: [],
      breakthroughs_view: [],
    };
  });

  protected readonly colDefs: CoordColDef[] = [
    {
      minWidth: 120,
      field: 'id',
      headerName: 'Coordinates',
      filter: true,
    },
    {
      minWidth: 150,
      field: 'locale_name',
      headerName: 'Named Location',
      filter: { component: CustomSetFilterComponent },
    },
    {
      minWidth: 120,
      field: 'eligible_maps_count',
      headerName: 'Eligible Maps',
      filter: 'agNumberColumnFilter',
    },
    {
      minWidth: 140,
      field: 'landing_spots_view',
      headerName: 'Landing Spots',
      filter: true,
    },
    {
      headerName: 'Geography',
      children: [
        {
          field: 'altitude_m',
          headerName: 'Altitude (m)',
          filter: 'agNumberColumnFilter',
        },
        {
          field: 'temperature_c',
          headerName: 'Temp (°C)',
          filter: 'agNumberColumnFilter',
        },
        {
          columnGroupShow: 'open',
          field: 'terrain_type_raw',
          headerName: 'Terrain Code',
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Disasters',
      openByDefault: true,
      children: [
        {
          columnGroupShow: 'closed',
          field: 'sum_disasters',
          headerName: 'Total',
          filter: 'agNumberColumnFilter',
        },
        {
          columnGroupShow: 'open',
          field: 'dust_devils',
          headerName: 'Dust Devils',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.DUST_DEVIL },
        },
        {
          columnGroupShow: 'open',
          field: 'dust_storms',
          headerName: 'Dust Storms',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.DUST_STORM },
        },
        {
          columnGroupShow: 'open',
          field: 'meteors',
          headerName: 'Meteors',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.METEOR_SHOWER },
        },
        {
          columnGroupShow: 'open',
          field: 'cold_waves',
          headerName: 'Cold Waves',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.COLD_WAVE },
        },
      ],
    },
    {
      headerName: 'Resources',
      openByDefault: true,
      children: [
        {
          columnGroupShow: 'closed',
          field: 'sum_resources',
          headerName: 'Total',
          filter: 'agNumberColumnFilter',
        },
        {
          columnGroupShow: 'open',
          field: 'concrete',
          headerName: 'Concrete',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.RES_CONCRETE },
        },
        {
          columnGroupShow: 'open',
          field: 'water',
          headerName: 'Water',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.RES_WATER },
        },
        {
          columnGroupShow: 'open',
          field: 'metals',
          headerName: 'Metals',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.RES_METAL },
        },
      ],
    },
  ];

  constructor() {
    this.loadAll();
  }

  protected loadAll(): void {
    this.loading.set(true);
    this.loadError.set(null);

    forkJoin({
      coords: this.coordinatesService.loadCoordinates(),
      maps: this.dataService.getMaps(),
      spots: this.dataService.getLandingSpots(),
    })
      .pipe(
        catchError(() => {
          this.loadError.set(
            'Unable to load Relaunched coordinate datasets. Please retry.',
          );
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        if (!result) {
          return;
        }
        this.mapsById.set(new Map(result.maps.maps.map((m) => [m.id, m])));
        this.spotsById.set(
          new Map(result.spots.landing_spots.map((s) => [s.id, s])),
        );
        this.rowData.set(result.coords);
        this.loading.set(false);
      });
  }

  protected onCoordinateSelected(
    coord: RelaunchedCoordinateRow | undefined,
  ): void {
    this.selectedCoord.set(coord);
    this.selectionService.selectLocation(this.mappedSelection());
  }

  protected onTabChange(tabId: string): void {
    this.activeTab.set(
      tabId === 'eligible-maps' ? 'eligible-maps' : 'coordinates',
    );
  }
}
