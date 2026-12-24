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
  formatRelaunchedText,
  RelaunchedDataService,
  resolveRelaunchedIconPath,
  type BuildingCategory,
  type RelaunchedBuilding,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  IconFrameComponent,
  PanelHeaderComponent,
  SideDrawerPanelComponent,
  StatPillListComponent,
  StatusBadgeComponent,
  type DetailCardBadge,
  type FilterChipOption,
  type StatPillItem,
} from '@sms/shared-ui';
import { catchError, of } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    CatalogToolbarComponent,
    DetailCardComponent,
    EmptyStateComponent,
    IconFrameComponent,
    PanelHeaderComponent,
    SideDrawerPanelComponent,
    StatPillListComponent,
    StatusBadgeComponent,
  ],
  selector: 'sms-relaunched-buildings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Buildings"
          [badge]="buildings().length ? buildings().length + ' STRUCTURES' : null"
        />
      </div>

      <sms-catalog-toolbar
        slot="toolbar"
        [query]="query()"
        placeholder="Search buildings, categories, or upgrades..."
        [resultCount]="filtered().length"
        [filters]="categoryFilters()"
        [selectedFilter]="selectedCategory()"
        (queryChange)="query.set($event)"
        (filterChange)="selectedCategory.set($event)"
      >
        <div slot="extra" class="flex flex-wrap gap-2">
          <button
            type="button"
            class="toggle-chip"
            [class.active]="onlyWonders()"
            (click)="onlyWonders.set(!onlyWonders())"
          >
            Wonders Only
          </button>
          <button
            type="button"
            class="toggle-chip"
            [class.active]="domeFilter() === 'inside'"
            (click)="toggleDome('inside')"
          >
            Inside Dome
          </button>
          <button
            type="button"
            class="toggle-chip"
            [class.active]="domeFilter() === 'outside'"
            (click)="toggleDome('outside')"
          >
            Outside Dome
          </button>
        </div>
      </sms-catalog-toolbar>

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Buildings" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Buildings"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (filtered().length === 0) {
          <sms-empty-state
            title="No Buildings Found"
            message="Adjust your search query or filters."
          />
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (bld of filtered(); track bld.id) {
              <sms-detail-card
                [title]="bld.display_name || bld.id"
                [subtitle]="bld.category || bld.group"
                [iconUrl]="resolveIcon(bld.icon)"
                fallbackIcon="apartment"
                [badges]="getBadges(bld)"
                [interactive]="true"
                [selected]="selectedBuilding()?.id === bld.id"
                (cardSelect)="selectedBuilding.set(bld)"
              >
                <p class="m-0 text-xs line-clamp-3">
                  {{ formatText(bld.description) }}
                </p>
                @if (getCostPills(bld).length > 0) {
                  <sms-stat-pill-list [items]="getCostPills(bld)" />
                }
              </sms-detail-card>
            }
          </div>
        }
      </div>

      <sms-side-drawer-panel
        slot="detail"
        [open]="selectedBuilding() !== null"
        [title]="selectedBuilding()?.display_name || selectedBuilding()?.id || ''"
        [badge]="selectedBuilding()?.category || null"
        (closed)="selectedBuilding.set(null)"
      >
        @if (selectedBuilding(); as bld) {
          <div class="flex items-start gap-3">
            <sms-icon-frame
              [src]="resolveIcon(bld.icon)"
              [alt]="bld.display_name || bld.id"
              fallbackIcon="apartment"
              size="lg"
            />
            <div class="flex flex-wrap gap-1.5">
              @for (badge of getBadges(bld); track badge.label) {
                <sms-status-badge [label]="badge.label" [tone]="badge.tone" />
              }
            </div>
          </div>

          <p class="m-0 text-sm leading-relaxed">
            {{ formatText(bld.description) }}
          </p>

          @if (getCostPills(bld).length > 0) {
            <div class="flex flex-col gap-1">
              <h4 class="section-lbl m-0">Construction Cost</h4>
              <sms-stat-pill-list [items]="getCostPills(bld)" />
            </div>
          }

          @if (bld.maintenance) {
            <div class="flex flex-col gap-1">
              <h4 class="section-lbl m-0">Maintenance</h4>
              <sms-stat-pill-list
                [items]="[{ label: bld.maintenance.resource, value: bld.maintenance.amount, tone: 'danger' }]"
              />
            </div>
          }

          @if (getRecordPills(bld.production, 'cyan').length > 0) {
            <div class="flex flex-col gap-1">
              <h4 class="section-lbl m-0">Production</h4>
              <sms-stat-pill-list [items]="getRecordPills(bld.production, 'cyan')" />
            </div>
          }

          @if (getRecordPills(bld.consumption, 'danger').length > 0) {
            <div class="flex flex-col gap-1">
              <h4 class="section-lbl m-0">Consumption</h4>
              <sms-stat-pill-list [items]="getRecordPills(bld.consumption, 'danger')" />
            </div>
          }

          @if (bld.unlocked_by_tech.length > 0) {
            <div class="flex flex-col gap-1">
              <h4 class="section-lbl m-0">Unlocked By Tech</h4>
              <div class="flex flex-wrap gap-1">
                @for (t of bld.unlocked_by_tech; track t) {
                  <sms-status-badge [label]="t" tone="gold" />
                }
              </div>
            </div>
          }

          @if (bld.upgrades.length > 0) {
            <div class="flex flex-col gap-2">
              <h4 class="section-lbl m-0">Upgrades ({{ bld.upgrades.length }})</h4>
              @for (up of bld.upgrades; track up.id) {
                <div class="sms-hud-panel p-2.5 flex items-start gap-2.5">
                  <sms-icon-frame
                    [src]="resolveIcon(up.icon)"
                    [alt]="up.display_name || up.id"
                    fallbackIcon="upgrade"
                    size="sm"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="text-xs font-bold uppercase">{{ up.display_name || up.id }}</div>
                    <p class="m-0 text-xs opacity-80">{{ formatText(up.description) }}</p>
                  </div>
                </div>
              }
            </div>
          }
        }
      </sms-side-drawer-panel>
    </sms-catalog-page-template>
  `,
  styles: [
    `
      .toggle-chip {
        padding: 3px 10px;
        cursor: pointer;
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        background: transparent;
        color: var(--sms-text-secondary);
        font: 700 0.75rem var(--sms-font-display);
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      .toggle-chip.active {
        border-color: var(--sms-accent-cyan);
        background: var(--sms-accent-cyan-soft);
        color: var(--sms-accent-cyan);
      }

      .section-lbl {
        font: 700 0.75rem var(--sms-font-display);
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-accent-cyan);
      }
    `,
  ],
})
export class RelaunchedBuildingsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly buildings = signal<RelaunchedBuilding[]>([]);
  protected readonly categories = signal<BuildingCategory[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly selectedCategory = signal('all');
  protected readonly onlyWonders = signal(false);
  protected readonly domeFilter = signal<'all' | 'inside' | 'outside'>('all');
  protected readonly selectedBuilding = signal<RelaunchedBuilding | null>(null);

  protected readonly categoryFilters = computed<readonly FilterChipOption[]>(
    () => {
      const counts = new Map<string, number>();
      for (const b of this.buildings()) {
        const key = b.group || b.category || 'Other';
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return [
        { value: 'all', label: 'All', count: this.buildings().length },
        ...[...counts.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([value, count]) => ({ value, label: value, count })),
      ];
    },
  );

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.selectedCategory();
    const wonders = this.onlyWonders();
    const dome = this.domeFilter();

    return this.buildings().filter((b) => {
      if (cat !== 'all' && (b.group || b.category || 'Other') !== cat) {
        return false;
      }
      if (wonders && !b.wonder) {
        return false;
      }
      if (dome === 'inside' && !b.dome_required) {
        return false;
      }
      if (dome === 'outside' && !b.dome_forbidden) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        (b.display_name ?? '').toLowerCase().includes(q) ||
        (b.description ?? '').toLowerCase().includes(q) ||
        (b.category ?? '').toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
      );
    });
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dataService
      .getBuildings()
      .pipe(
        catchError(() => {
          this.error.set('Could not load buildings.json.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        if (!data) {
          return;
        }
        this.categories.set(data.categories);
        this.buildings.set(data.buildings);
        this.loading.set(false);
      });
  }

  protected toggleDome(mode: 'inside' | 'outside'): void {
    this.domeFilter.update((cur) => (cur === mode ? 'all' : mode));
  }

  protected resolveIcon(path: string | null): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text);
  }

  protected getBadges(bld: RelaunchedBuilding): DetailCardBadge[] {
    const out: DetailCardBadge[] = [];
    if (bld.wonder) out.push({ label: 'Wonder', tone: 'gold' });
    if (bld.dome_required) out.push({ label: 'Inside Dome', tone: 'cyan' });
    if (bld.dome_forbidden) out.push({ label: 'Outside', tone: 'muted' });
    if (bld.can_refab) out.push({ label: 'Refab', tone: 'muted' });
    return out;
  }

  protected getCostPills(bld: RelaunchedBuilding): StatPillItem[] {
    return this.getRecordPills(bld.construction_cost, 'gold');
  }

  protected getRecordPills(
    record: Record<string, number> | null | undefined,
    tone: 'gold' | 'cyan' | 'danger' | 'muted',
  ): StatPillItem[] {
    if (!record) {
      return [];
    }
    return Object.entries(record).map(([label, value]) => ({
      label,
      value,
      tone,
    }));
  }
}
