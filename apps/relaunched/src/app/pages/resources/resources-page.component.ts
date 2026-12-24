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
  type ResourcesDataset,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  PanelHeaderComponent,
  StatRowComponent,
  StatusBadgeComponent,
  TabStripComponent,
  type DetailCardBadge,
  type TabStripItem,
} from '@sms/shared-ui';
import { catchError, of } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    CatalogToolbarComponent,
    DetailCardComponent,
    EmptyStateComponent,
    PanelHeaderComponent,
    StatRowComponent,
    StatusBadgeComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-resources-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Resources & Terraforming"
          [badge]="dataset() ? visibleResources().length + ' RESOURCES' : null"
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
        placeholder="Search resources, presets, or terraforming..."
        (queryChange)="query.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Resources" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Resources"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'resources') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (res of visibleResources(); track res.id) {
              <sms-detail-card
                [title]="res.display_name || res.id"
                [subtitle]="res.group"
                [iconUrl]="resolveIcon(res.ui_icon || res.text_icon)"
                fallbackIcon="inventory_2"
                [badges]="getBadges(res)"
              >
                @if (res.description) {
                  <p class="m-0 text-xs leading-relaxed">{{ formatText(res.description) }}</p>
                }
              </sms-detail-card>
            }
          </div>
        } @else if (activeTab() === 'terraforming') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (tp of dataset()?.terraforming_params ?? []; track tp.id) {
              <sms-detail-card
                [title]="tp.display_name || tp.id"
                [subtitle]="tp.group"
                [iconUrl]="resolveIcon(tp.display_icon ?? null)"
                fallbackIcon="public"
              >
                <p class="m-0 text-xs">{{ formatText(tp.description) }}</p>
                @if (tp.Factors?.length) {
                  <div class="flex flex-wrap gap-1 pt-1">
                    @for (f of tp.Factors!; track f.Id) {
                      <sms-status-badge [label]="f.display_name || f.Id" tone="cyan" />
                    }
                  </div>
                }
              </sms-detail-card>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            @for (preset of filteredPresets(); track preset.Id) {
              <div class="sms-hud-panel p-3 flex flex-col gap-1">
                <h3 class="m-0 text-xs font-bold uppercase truncate">{{ preset.Id }}</h3>
                <sms-stat-row label="Resource" [value]="preset.resource" [highlight]="true" />
                @if (preset.DepositVolume) {
                  <sms-stat-row
                    label="Deposit Volume"
                    [value]="preset.DepositVolume.from + ' – ' + preset.DepositVolume.to"
                  />
                }
                @if (preset.BigClustersCount) {
                  <sms-stat-row
                    label="Big Clusters"
                    [value]="preset.BigClustersCount.from + ' – ' + preset.BigClustersCount.to"
                  />
                }
              </div>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
})
export class RelaunchedResourcesPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dataset = signal<ResourcesDataset | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('resources');
  protected readonly query = signal('');

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    { id: 'resources', label: 'Colony Resources', count: this.visibleResources().length, icon: 'inventory_2' },
    { id: 'terraforming', label: 'Terraforming', count: this.dataset()?.terraforming_params.length ?? 0, icon: 'public' },
    { id: 'presets', label: 'Deposit Presets', count: this.dataset()?.resource_presets.length ?? 0, icon: 'layers' },
  ]);

  protected readonly visibleResources = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.dataset()?.resources ?? [])
      .filter((r) => r.display_name)
      .filter(
        (r) =>
          !q ||
          (r.display_name ?? '').toLowerCase().includes(q) ||
          (r.description ?? '').toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q),
      )
      .sort((a, b) => (a.SortKey ?? 9999) - (b.SortKey ?? 9999));
  });

  protected readonly filteredPresets = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.dataset()?.resource_presets ?? []).filter(
      (p) =>
        !q ||
        p.Id.toLowerCase().includes(q) ||
        p.resource.toLowerCase().includes(q),
    );
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dataService
      .getResources()
      .pipe(
        catchError(() => {
          this.error.set('Could not load resources.json.');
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

  protected resolveIcon(path: string | null | undefined): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text);
  }

  protected getBadges(res: { maintenance_resource?: boolean; surface_deposit?: boolean; in_groups?: string[] }): DetailCardBadge[] {
    const out: DetailCardBadge[] = [];
    if (res.maintenance_resource) out.push({ label: 'Maintenance', tone: 'gold' });
    if (res.surface_deposit) out.push({ label: 'Surface', tone: 'cyan' });
    return out;
  }
}
