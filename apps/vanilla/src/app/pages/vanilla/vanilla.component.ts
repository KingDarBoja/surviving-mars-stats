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
  LandingLocationDataService,
  LandingLocationSelectionService,
  LandingLocationTopography,
  LocaleService,
  SurvivingMarsBreakthroughVersions,
  SurvivingMarsMapNameI18N,
  SurvivingMarsNamedLocationMapping,
  type BreakthroughLocaleSchema,
  type LandingLocationSchemaColumn,
  type SurvivingMarsBreakthroughVersionValue,
} from '@sms/shared-data';
import {
  BreakthroughListCardComponent,
  GameVersionSelectComponent,
  LandingExplorerTemplateComponent,
  LocationSummaryCardComponent,
  StatusBadgeComponent,
} from '@sms/shared-ui';
import {
  CustomArrayFilterComponent,
  CustomSetFilterComponent,
  GameIcons,
  ResourceIconRenderer,
  UiTableComponent,
  type ColDef,
  type ColGroupDef,
} from '@sms/shared-ui/table';
import { BehaviorSubject, catchError, of, switchMap, tap } from 'rxjs';

type LandingLocationColDef =
  | ColDef<LandingLocationSchemaColumn>
  | ColGroupDef<LandingLocationSchemaColumn>;

@Component({
  standalone: true,
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    MarsCanvasComponent,
    UiTableComponent,
    GameVersionSelectComponent,
    LocationSummaryCardComponent,
    BreakthroughListCardComponent,
    LandingExplorerTemplateComponent,
    StatusBadgeComponent,
  ],
  selector: 'sms-vanilla-landing-location',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-landing-explorer-template>
      <sms-mars-canvas slot="scene" />

      <sms-location-summary-card
        slot="summary"
        [location]="selectedLocation()"
      />

      <sms-breakthrough-list-card
        slot="breakthroughs"
        [breakthroughs]="selectedLocation()?.breakthroughs"
      />

      <div slot="controls" class="flex flex-col gap-2">
        <div
          class="sms-hud-panel px-3 py-2.5 flex flex-wrap items-center justify-between gap-4"
        >
          <div class="flex flex-wrap items-center gap-4">
            <sms-game-version-select
              [versions]="gameVersions"
              [selected]="selectedVersion()"
              [disabled]="loading()"
              (versionChange)="onVersionChange($event)"
            />

            @if (loadError(); as errorMessage) {
              <div
                class="sms-alert flex items-center gap-3 px-3 py-2 text-sm"
                role="alert"
              >
                <span>{{ errorMessage }}</span>
                <button mat-stroked-button type="button" (click)="retryLoad()">
                  Retry
                </button>
              </div>
            }
          </div>

          <div class="flex items-center gap-2">
            @if (loading()) {
              <sms-status-badge label="SYNCING DATASET" tone="gold" />
            } @else {
              <sms-status-badge [label]="rowCountBadge()" tone="cyan" />
            }
          </div>
        </div>

        @if (loading()) {
          <mat-progress-bar mode="indeterminate" />
        }
      </div>

      <sms-ui-table
        slot="table"
        gridId="landing-location-table"
        [rowData]="rowData()"
        [colDefs]="colDefs"
        (gridReady)="gridReady()"
        (rowSelected)="onLocationSelected($event)"
      />
    </sms-landing-explorer-template>
  `,
})
export class VanillaLandingLocationComponent {
  private readonly dataService = inject(LandingLocationDataService);
  private readonly localeService = inject(LocaleService);
  private readonly selectionService = inject(LandingLocationSelectionService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly gameVersions = Object.values(
    SurvivingMarsBreakthroughVersions,
  );
  protected readonly rowData = signal<LandingLocationSchemaColumn[]>([]);
  protected readonly selectedLocation = this.selectionService.selectedLocation;
  protected readonly selectedVersion =
    signal<SurvivingMarsBreakthroughVersionValue>(
      SurvivingMarsBreakthroughVersions.BASE,
    );
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly rowCountBadge = computed(
    () => `${this.rowData().length.toLocaleString()} SITES INDEXED`,
  );

  private readonly _selectedGameVersion$ =
    new BehaviorSubject<SurvivingMarsBreakthroughVersionValue>(
      SurvivingMarsBreakthroughVersions.BASE,
    );
  private _gridStreamInitialized = false;

  protected readonly colDefs: LandingLocationColDef[] = [
    {
      minWidth: 140,
      field: 'coordinates_view',
      headerName: 'Coordinates',
      sortable: false,
      filter: true,
    },
    {
      minWidth: 120,
      field: 'named_location',
      headerName: 'Named Location',
      filter: { component: CustomSetFilterComponent },
      filterParams: {
        options: Object.keys(SurvivingMarsNamedLocationMapping),
      },
    },
    {
      minWidth: 140,
      field: 'map_name_view',
      headerName: 'Map Name',
      tooltipField: 'map_name_view',
      filter: { component: CustomSetFilterComponent },
      filterParams: {
        options: Object.values(SurvivingMarsMapNameI18N),
      },
    },
    {
      minWidth: 200,
      field: 'breakthroughs_view',
      headerName: 'Breakthroughs',
      filter: { component: CustomArrayFilterComponent },
      filterParams: {
        operation: 'AND',
        options: Object.values(this.localeService.getAllBreakthroughLocales())
          .filter((x): x is BreakthroughLocaleSchema => Boolean(x))
          .map((x) => x.name_loc.en),
      },
      valueFormatter: (params) => (params.value as string[]).join(', '),
    },
    {
      headerName: 'Geography',
      children: [
        {
          field: 'topography',
          headerName: 'Topography',
          filter: { component: CustomSetFilterComponent },
          filterParams: {
            options: Object.values(LandingLocationTopography),
          },
        },
        {
          columnGroupShow: 'open',
          field: 'altitude',
          headerName: 'Altitude',
          filter: 'agNumberColumnFilter',
        },
        {
          columnGroupShow: 'open',
          field: 'temperature',
          headerName: 'Temperature',
          filter: 'agNumberColumnFilter',
        },
        {
          columnGroupShow: 'open',
          field: 'difficulty',
          headerName: 'Difficulty',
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
          headerName: 'Total disasters',
          filter: 'agNumberColumnFilter',
          resizable: false,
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
          field: 'dust_storm',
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
          headerName: 'Total resources',
          filter: 'agNumberColumnFilter',
          resizable: false,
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
        {
          columnGroupShow: 'open',
          field: 'rare_metals',
          headerName: 'Rare Metals',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: { iconName: GameIcons.RES_RARE_METAL },
        },
      ],
    },
  ];

  protected gridReady(): void {
    if (this._gridStreamInitialized) {
      return;
    }
    this._gridStreamInitialized = true;

    this._selectedGameVersion$
      .pipe(
        switchMap((gameVersion) => {
          this.loading.set(true);
          this.loadError.set(null);
          return this.dataService.loadVersion(gameVersion).pipe(
            catchError(() => {
              this.loadError.set(
                'Failed to load landing location data. Please try again.',
              );
              return of([] as LandingLocationSchemaColumn[]);
            }),
          );
        }),
        tap((rows) => {
          this.rowData.set(rows);
          this.loading.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected onLocationSelected(
    data: LandingLocationSchemaColumn | undefined,
  ): void {
    this.selectionService.selectLocation(data);
  }

  protected onVersionChange(value: SurvivingMarsBreakthroughVersionValue): void {
    this.selectedVersion.set(value);
    this._selectedGameVersion$.next(value);
  }

  protected retryLoad(): void {
    this._selectedGameVersion$.next(this.selectedVersion());
  }
}
