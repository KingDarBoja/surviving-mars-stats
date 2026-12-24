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
  RelaunchedDataService,
  resolveRelaunchedIconPath,
  type RelaunchedAchievement,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  EmptyStateComponent,
  IconFrameComponent,
  PanelHeaderComponent,
  StatusBadgeComponent,
  type FilterChipOption,
} from '@sms/shared-ui';
import { catchError, of } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    CatalogToolbarComponent,
    EmptyStateComponent,
    IconFrameComponent,
    PanelHeaderComponent,
    StatusBadgeComponent,
  ],
  selector: 'sms-relaunched-achievements-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Achievements"
          [badge]="items().length ? items().length + ' TOTAL' : null"
        />
      </div>

      <sms-catalog-toolbar
        slot="toolbar"
        [query]="query()"
        placeholder="Search achievements..."
        [resultCount]="filtered().length"
        [filters]="groupFilters()"
        [selectedFilter]="selectedGroup()"
        (queryChange)="query.set($event)"
        (filterChange)="selectedGroup.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Achievements" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Achievements"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (filtered().length === 0) {
          <sms-empty-state
            title="No Achievements Found"
            message="Try clearing your search or selecting another group."
          />
        } @else {
          <!-- Vertical list on mobile (< md), responsive card grid on larger screens -->
          <div
            class="achievements-collection flex flex-col gap-2 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-4"
            data-testid="achievements-collection"
          >
            @for (ach of filtered(); track ach.id) {
              <article
                class="ach-item sms-hud-panel p-3 flex flex-row md:flex-col items-start md:items-stretch gap-3"
              >
                <sms-icon-frame
                  [src]="resolveIcon(ach.image)"
                  [alt]="ach.display_name || ach.id"
                  fallbackIcon="emoji_events"
                  size="md"
                />
                <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-1">
                    <h3 class="m-0 text-sm font-bold uppercase tracking-wide ach-title">
                      {{ ach.display_name || ach.id }}
                    </h3>
                  </div>
                  <p class="m-0 text-xs leading-relaxed ach-desc">
                    {{ ach.how_to || ach.description || '—' }}
                  </p>
                  <div class="flex flex-wrap gap-1 mt-auto pt-1">
                    @if (ach.group) {
                      <sms-status-badge [label]="ach.group" tone="cyan" />
                    }
                    @if (ach.steam_id) {
                      <sms-status-badge label="Steam" tone="muted" />
                    }
                    @if (ach.xbox_id) {
                      <sms-status-badge label="Xbox" tone="muted" />
                    }
                    @if (ach.ps5_id) {
                      <sms-status-badge label="PS5" tone="muted" />
                    }
                    @if (ach.epic) {
                      <sms-status-badge label="Epic" tone="muted" />
                    }
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
  styles: [
    `
      .ach-title {
        color: var(--sms-text-primary);
      }

      .ach-desc {
        color: var(--sms-text-secondary);
      }
    `,
  ],
})
export class RelaunchedAchievementsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly items = signal<RelaunchedAchievement[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly selectedGroup = signal('all');

  protected readonly groupFilters = computed<readonly FilterChipOption[]>(() => {
    const counts = new Map<string, number>();
    for (const item of this.items()) {
      const g = item.group || 'Default';
      counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    return [
      { value: 'all', label: 'All', count: this.items().length },
      ...[...counts.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([value, count]) => ({ value, label: value, count })),
    ];
  });

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const g = this.selectedGroup();
    return this.items().filter((a) => {
      if (g !== 'all' && (a.group || 'Default') !== g) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        (a.display_name ?? '').toLowerCase().includes(q) ||
        (a.description ?? '').toLowerCase().includes(q) ||
        (a.how_to ?? '').toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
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
      .getAchievements()
      .pipe(
        catchError(() => {
          this.error.set('Could not load achievements.json.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        if (!data) {
          return;
        }
        this.items.set(data.achievements);
        this.loading.set(false);
      });
  }

  protected resolveIcon(path: string | null): string | null {
    return resolveRelaunchedIconPath(path);
  }
}
