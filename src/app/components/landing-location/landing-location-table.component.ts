import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { BehaviorSubject, catchError, of, switchMap, tap } from 'rxjs';

import {
  UiTableComponent,
  ColDef,
  ColGroupDef,
} from '../../shared/ui-table/ui-table.component';
import { GameIcons, ResourceIconRenderer } from './icons-renderer.component';
import {
  CustomArrayFilterComponent,
  CustomSetFilterComponent,
} from '../../shared/ui-table';
import {
  BreakthroughIcon,
  getSurvivingMarsMapImagePath,
  LandingLocationTopography,
  SurvivingMarsBreakthroughVersions,
  SurvivingMarsMapNameI18N,
  SurvivingMarsNamedLocationMapping,
  type BreakthroughLocaleSchema,
  type SurvivingMarsBreakthroughVersionValue,
} from '../../shared/schemas';
import {
  LandingLocationDataService,
  LocaleService,
  type LandingLocationSchemaColumn,
} from '../../shared/services';

type LandingLocationColDef =
  | ColDef<LandingLocationSchemaColumn>
  | ColGroupDef<LandingLocationSchemaColumn>;

@Component({
  standalone: true,
  selector: 'sms-landing-location-table',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    UiTableComponent,
  ],
  template: `
    <section class="grid gap-4 grid-cols-5 pb-8">
      @let selLoc = selectedLocation();

      <div class="col-span-5 md:col-span-2 sms-border">
        <h3 class="m-0 p-2 text-center sms-header">Map Name</h3>
        <div class="flex flex-col gap-1 items-center justify-center p-4">
          <div class="landing-map">
            @if (selLoc) {
              <img
                class="sms-image"
                [alt]="selLoc.map_name_view"
                [src]="getMapImagePath(selLoc.map_name)"
              />
            } @else {
              <img
                class="sms-image"
                [alt]="'placeholder map'"
                [src]="'https://placehold.co/240x160'"
              />
            }
          </div>
          <span class="text-sm font-bold">{{
            selLoc ? selLoc.map_name_view : '---'
          }}</span>
        </div>
        <div class="flex flex-col gap-1 px-4">
          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Coordinates</h5>
            <p class="w-full sm:w-28 m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.coordinates_view : '---' }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Topography</h5>
            <p class="w-full sm:w-28 m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.topography : '---' }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Altitude</h5>
            <p class="w-full sm:w-28 m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.altitude : '---' }} m.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Temperature</h5>
            <p class="w-full sm:w-28 m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.temperature : '---' }} ℃
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Landing Zone</h5>
            <p class="w-full sm:w-28 m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.named_location : '---' }}
            </p>
          </div>

          <div class="flex flex-col sm:flex-row sm:justify-between">
            <h5 class="flex-1 m-0">Difficulty</h5>
            <p class="m-0 sm:text-right text-sm">
              {{ selLoc ? selLoc.difficulty : '---' }}
            </p>
          </div>

          <section class="grid grid-cols-2 gap-4">
            <div class="col-span-2 sm:col-span-1">
              <div class="flex flex-col sm:flex-row py-2">
                <h4 class="flex-1 m-0 text-center underline">Resources</h4>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="flex-1 m-0">Metals</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.metals : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="flex-1 m-0">Rare Metals</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.rare_metals : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="flex-1 m-0">Concrete</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.concrete : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="w-28 m-0">Water</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.water : '---' }}
                </p>
              </div>
            </div>

            <div class="col-span-2 sm:col-span-1">
              <div class="flex flex-col sm:flex-row py-2">
                <h4 class="flex-1 m-0 text-center underline">Disasters</h4>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="flex-1 m-0">Dust Devils</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.dust_devils : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="flex-1 m-0">Dust Storm</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.dust_storm : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="w-28 m-0">Meteors</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.meteors : '---' }}
                </p>
              </div>

              <div class="flex flex-col sm:flex-row sm:justify-between">
                <h5 class="w-28 m-0">Cold Waves</h5>
                <p class="w-full sm:w-4 m-0 sm:text-right text-sm font-medium">
                  {{ selLoc ? selLoc.cold_waves : '---' }}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div class="col-span-5 md:col-span-3 sms-border">
        <h3 class="m-0 p-2 text-center sms-header">Breakthroughs</h3>

        <div class="bt-list flex flex-col py-0">
          @if (selLoc) {
            @for (btl of selLoc.breakthroughs; track btl.id; let idx = $index) {
              <div class="flex p-4 gap-4 sms-border-top">
                <img
                  class="bt-icon"
                  [alt]="btl.name_loc.en"
                  [src]="'icons/research/' + getBreakthroughIcon(btl.id) + '.png'"
                />
                <div class="flex flex-col gap-1">
                  <h4
                    class="m-0"
                    [class]="{
                      'sms-bt-pa': idx < 4,
                    }"
                  >
                    {{ btl.name_loc.en }}
                  </h4>
                  <p class="m-0 text-justify text-sm text">
                    {{ btl.desc_loc.en }}
                  </p>
                </div>
              </div>
            }
          } @else {
            <p class="text-center">No location selected.</p>
          }
        </div>
      </div>
    </section>

    <div class="flex flex-wrap items-center gap-4 mb-2">
      <mat-form-field>
        <mat-label>Select game version</mat-label>
        <mat-select
          [value]="selectedVersion()"
          [disabled]="loading()"
          (selectionChange)="selectedGV($event)"
        >
          @for (gameVersion of gameVersions; track gameVersion.id) {
            <mat-option [value]="gameVersion">{{
              gameVersion.label
            }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      @if (loadError(); as errorMessage) {
        <div
          class="flex items-center gap-3 px-3 py-2 sms-border text-sm"
          role="alert"
        >
          <span>{{ errorMessage }}</span>
          <button mat-stroked-button type="button" (click)="retryLoad()">
            Retry
          </button>
        </div>
      }
    </div>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate" class="mb-2" />
    }

    <sms-ui-table
      gridId="landing-location-table"
      [rowData]="rowData()"
      [colDefs]="colDefs"
      (gridReady)="gridReady()"
      (rowSelected)="locationSelected($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [
    `
      .bt-list {
        height: 440px;
        overflow-y: auto;
      }

      .bt-icon {
        width: 64px;
        object-fit: contain;
      }
    `,
  ],
})
export class LandingLocationTableComponent {
  private readonly dataService = inject(LandingLocationDataService);
  private readonly localeService = inject(LocaleService);
  private readonly destroyRef = inject(DestroyRef);

  readonly breakthroughIcon = BreakthroughIcon;
  readonly gameVersions = Object.values(SurvivingMarsBreakthroughVersions);
  protected readonly getMapImagePath = getSurvivingMarsMapImagePath;

  readonly rowData = signal<LandingLocationSchemaColumn[]>([]);
  readonly selectedLocation = signal<LandingLocationSchemaColumn | undefined>(
    undefined,
  );
  readonly selectedVersion = signal<SurvivingMarsBreakthroughVersionValue>(
    SurvivingMarsBreakthroughVersions.BASE,
  );
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  private readonly _selectedGameVersion$ =
    new BehaviorSubject<SurvivingMarsBreakthroughVersionValue>(
      SurvivingMarsBreakthroughVersions.BASE,
    );
  private _gridStreamInitialized = false;

  readonly colDefs: LandingLocationColDef[] = [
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
          context: {
            iconName: GameIcons.DUST_DEVIL,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'dust_storm',
          headerName: 'Dust Storms',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.DUST_STORM,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'meteors',
          headerName: 'Meteors',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.METEOR_SHOWER,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'cold_waves',
          headerName: 'Cold Waves',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.COLD_WAVE,
          },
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
          context: {
            iconName: GameIcons.RES_CONCRETE,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'water',
          headerName: 'Water',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.RES_WATER,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'metals',
          headerName: 'Metals',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.RES_METAL,
          },
        },
        {
          columnGroupShow: 'open',
          field: 'rare_metals',
          headerName: 'Rare Metals',
          filter: 'agNumberColumnFilter',
          cellRenderer: ResourceIconRenderer,
          context: {
            iconName: GameIcons.RES_RARE_METAL,
          },
        },
      ],
    },
  ];

  gridReady() {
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

  locationSelected(data: LandingLocationSchemaColumn | undefined) {
    this.selectedLocation.set(data);
  }

  selectedGV({
    value,
  }: MatSelectChange<SurvivingMarsBreakthroughVersionValue>) {
    this.selectedVersion.set(value);
    this._selectedGameVersion$.next(value);
  }

  protected getBreakthroughIcon(id: string): string {
    return (this.breakthroughIcon as Record<string, string>)[id] ?? id;
  }

  retryLoad() {
    this._selectedGameVersion$.next(this.selectedVersion());
  }
}
