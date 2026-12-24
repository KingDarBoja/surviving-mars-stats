import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  SurvivingMarsMapName,
  SurvivingMarsMapNameI18N,
  type SurvivingMarsMapId,
} from '@sms/shared-data';
import {
  RelaunchedDataService,
  type MapsDataset,
  type RelaunchedMap,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  EmptyStateComponent,
  MapPreviewImageComponent,
  PanelHeaderComponent,
  StatRowComponent,
  StatusBadgeComponent,
  TabStripComponent,
  type FilterChipOption,
  type TabStripItem,
} from '@sms/shared-ui';
import { catchError, of } from 'rxjs';

function classifyMap(id: string): 'surface' | 'underground' | 'asteroid' {
  if (/Underground/i.test(id)) return 'underground';
  if (/Asteroid/i.test(id)) return 'asteroid';
  return 'surface';
}

function asKnownMapId(id: string): SurvivingMarsMapId | null {
  return Object.prototype.hasOwnProperty.call(SurvivingMarsMapName, id)
    ? (id as SurvivingMarsMapId)
    : null;
}

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    CatalogToolbarComponent,
    EmptyStateComponent,
    MapPreviewImageComponent,
    PanelHeaderComponent,
    StatRowComponent,
    StatusBadgeComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-maps-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Map Templates & Presets"
          [badge]="dataset() ? dataset()!.maps.length + ' MAPS' : null"
        />
      </div>

      <sms-tab-strip
        slot="tabs"
        [tabs]="tabs()"
        [activeTab]="activeTab()"
        (tabChange)="activeTab.set($event)"
      />

      <sms-catalog-toolbar
        slot="toolbar"
        [query]="query()"
        placeholder="Search map IDs, topography, or base layer..."
        [resultCount]="activeTab() === 'maps' ? filteredMaps().length : filteredPresets().length"
        [filters]="activeTab() === 'maps' ? typeFilters() : []"
        [selectedFilter]="selectedType()"
        (queryChange)="query.set($event)"
        (filterChange)="selectedType.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Maps" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Maps"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'maps') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (map of filteredMaps(); track map.id) {
              @let previewId = getPreviewId(map.id);
              <article class="sms-hud-panel p-4 flex flex-col gap-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <h3 class="m-0 text-sm font-bold uppercase truncate">
                      {{ getDisplayName(map.id) }}
                    </h3>
                    <span class="text-xs opacity-65">{{ map.id }}</span>
                  </div>
                  <sms-status-badge [label]="getKind(map.id)" tone="cyan" />
                </div>

                @if (previewId) {
                  <div class="flex justify-center">
                    <sms-map-preview-image
                      [mapId]="previewId"
                      [alt]="map.id"
                      [compact]="true"
                    />
                  </div>
                }

                <div class="flex flex-col gap-0.5">
                  <sms-stat-row label="Topography" [value]="map.topography_difficulty" />
                  <sms-stat-row label="Challenge Rating" [value]="map.challenge_rating" [highlight]="true" />
                  <sms-stat-row label="Base Layer" [value]="map.base_layer" />
                  <sms-stat-row label="Dimensions" [value]="map.width + ' × ' + map.height" />
                  <sms-stat-row
                    label="Heightmap (Min/Avg/Max)"
                    [value]="map.height_map_min + ' / ' + map.height_map_avg + ' / ' + map.height_map_max"
                  />
                </div>

                @if (getTypeEntries(map).length > 0) {
                  <div class="flex flex-col gap-1 pt-1">
                    <span class="text-xs uppercase font-bold opacity-70">Prefab Mix</span>
                    <div class="flex flex-wrap gap-1">
                      @for (entry of getTypeEntries(map); track entry.key) {
                        <sms-status-badge [label]="entry.key + ': ' + entry.val + '%'" tone="muted" />
                      }
                    </div>
                  </div>
                }
              </article>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (preset of filteredPresets(); track preset.Id) {
              <article class="sms-hud-panel p-4 flex flex-col gap-1">
                <h3 class="m-0 text-sm font-bold uppercase">{{ preset.Id }}</h3>
                <sms-stat-row label="Blank Map" [value]="preset.BlankMap" />
                <sms-stat-row label="Play Ratio Target" [value]="preset.PlayRatioTarget" unit="%" />
                <sms-stat-row
                  label="Height Range"
                  [value]="(preset.MinMapHeight ?? 0) + ' – ' + (preset.MaxMapHeight ?? 0)"
                />
                <sms-stat-row label="Cold Area Chance" [value]="preset.ColdAreaChance" unit="%" />
              </article>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
})
export class RelaunchedMapsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dataset = signal<MapsDataset | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('maps');
  protected readonly query = signal('');
  protected readonly selectedType = signal('all');

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    { id: 'maps', label: 'Map Templates', count: this.dataset()?.maps.length ?? 0, icon: 'map' },
    { id: 'presets', label: 'Random Presets', count: this.dataset()?.random_map_presets.length ?? 0, icon: 'tune' },
  ]);

  protected readonly typeFilters = computed<readonly FilterChipOption[]>(() => {
    const maps = this.dataset()?.maps ?? [];
    return [
      { value: 'all', label: 'All', count: maps.length },
      { value: 'surface', label: 'Surface', count: maps.filter((m) => classifyMap(m.id) === 'surface').length },
      { value: 'underground', label: 'Underground', count: maps.filter((m) => classifyMap(m.id) === 'underground').length },
      { value: 'asteroid', label: 'Asteroid', count: maps.filter((m) => classifyMap(m.id) === 'asteroid').length },
    ];
  });

  protected readonly filteredMaps = computed(() => {
    const q = this.query().trim().toLowerCase();
    const kind = this.selectedType();
    return (this.dataset()?.maps ?? []).filter((m) => {
      if (kind !== 'all' && classifyMap(m.id) !== kind) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        m.id.toLowerCase().includes(q) ||
        (m.topography_difficulty ?? '').toLowerCase().includes(q) ||
        (m.base_layer ?? '').toLowerCase().includes(q)
      );
    });
  });

  protected readonly filteredPresets = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.dataset()?.random_map_presets ?? []).filter(
      (p) =>
        !q ||
        p.Id.toLowerCase().includes(q) ||
        (p.BlankMap ?? '').toLowerCase().includes(q),
    );
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dataService
      .getMaps()
      .pipe(
        catchError(() => {
          this.error.set('Could not load maps.json.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((d) => {
        if (!d) {
          return;
        }
        this.dataset.set(d);
        this.loading.set(false);
      });
  }

  protected getKind(id: string): string {
    return classifyMap(id);
  }

  protected getPreviewId(id: string): SurvivingMarsMapId | null {
    return asKnownMapId(id);
  }

  protected getDisplayName(id: string): string {
    const known = asKnownMapId(id);
    return known ? SurvivingMarsMapNameI18N[known] : id;
  }

  protected getTypeEntries(map: RelaunchedMap): { key: string; val: number }[] {
    return Object.entries(map.type_info || {}).map(([key, val]) => ({
      key: key.replace('Prefab_', ''),
      val,
    }));
  }
}
