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
  type LawsAndPoliciesDataset,
  type RelaunchedLaw,
  type RelaunchedPolicy,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  PanelHeaderComponent,
  SideDrawerPanelComponent,
  StatusBadgeComponent,
  TabStripComponent,
  type FilterChipOption,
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
    SideDrawerPanelComponent,
    StatusBadgeComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-laws-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Laws & Policies"
          [badge]="dataset() ? activeLaws().length + ' LAWS' : null"
        />
      </div>

      <sms-tab-strip
        slot="tabs"
        [tabs]="tabs()"
        [activeTab]="activeTab()"
        (tabChange)="activeTab.set($event)"
      />

      @if (activeTab() === 'laws') {
        <sms-catalog-toolbar
          slot="toolbar"
          [query]="query()"
          placeholder="Search policies or laws..."
          [resultCount]="filteredPolicies().length"
          [filters]="categoryFilters()"
          [selectedFilter]="selectedCategory()"
          (queryChange)="query.set($event)"
          (filterChange)="selectedCategory.set($event)"
        />
      }

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Laws & Policies" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Laws & Policies"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'laws') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (policy of filteredPolicies(); track policy.id) {
              <sms-detail-card
                [title]="policy.display_name || policy.id"
                [subtitle]="policy.PolicyCategory || policy.group"
                [iconUrl]="resolveIcon(policy.icon)"
                fallbackIcon="gavel"
              >
                <div class="flex flex-col gap-1.5">
                  @for (law of getLawsForPolicy(policy.id); track law.id) {
                    <button
                      type="button"
                      class="law-btn"
                      (click)="selectedLaw.set(law)"
                    >
                      <span class="font-bold text-xs">{{ law.display_name || law.id }}</span>
                      @if (law.FactionLikes?.length) {
                        <sms-status-badge
                          [label]="law.FactionLikes!.length + ' reactions'"
                          tone="cyan"
                        />
                      }
                    </button>
                  }
                </div>
              </sms-detail-card>
            }
          </div>
        } @else if (activeTab() === 'assembly') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (choice of dataset()?.assembly_choices ?? []; track choice.display_name || $index) {
              <div class="sms-hud-panel p-4 flex flex-col gap-2">
                <h3 class="m-0 text-sm font-bold uppercase">{{ choice.display_name || choice.id }}</h3>
                @if (choice.description) {
                  <p class="m-0 text-xs opacity-80">{{ formatText(choice.description) }}</p>
                }
                @if (choice.first_picks?.length) {
                  <div class="flex flex-wrap gap-1">
                    @for (pick of choice.first_picks!; track pick) {
                      <sms-status-badge [label]="pick" tone="gold" />
                    }
                  </div>
                }
              </div>
            }
          </div>
        } @else if (activeTab() === 'independence') {
          <div class="flex flex-col gap-3">
            @for (stage of dataset()?.independence_progress ?? []; track stage.id || $index) {
              <div class="sms-hud-panel p-4 flex flex-col gap-1">
                <h3 class="m-0 text-sm font-bold uppercase">{{ stage.display_name || stage.id || 'Stage ' + ($index + 1) }}</h3>
                @if (stage.description) {
                  <p class="m-0 text-xs opacity-80">{{ formatText(stage.description) }}</p>
                }
              </div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (fp of dataset()?.flight_policies ?? []; track fp.id || $index) {
              <div class="sms-hud-panel p-4 flex flex-col gap-1.5">
                <h3 class="m-0 text-sm font-bold uppercase">{{ fp.display_name || fp.id || 'Policy ' + ($index + 1) }}</h3>
                @if (fp.description) {
                  <p class="m-0 text-xs opacity-80">{{ formatText(fp.description) }}</p>
                }
                <div class="flex flex-wrap gap-1">
                  @if (fp.AllowAutoMode) { <sms-status-badge label="Auto Mode" tone="cyan" /> }
                  @if (fp.AllowDepartNow) { <sms-status-badge label="Depart Now" tone="gold" /> }
                  @if (fp.AllowEditPayload) { <sms-status-badge label="Edit Payload" tone="muted" /> }
                </div>
              </div>
            }
          </div>
        }
      </div>

      <sms-side-drawer-panel
        slot="detail"
        [open]="selectedLaw() !== null"
        [title]="selectedLaw()?.display_name || selectedLaw()?.id || ''"
        [badge]="selectedLaw()?.policy || null"
        (closed)="selectedLaw.set(null)"
      >
        @if (selectedLaw(); as law) {
          <p class="m-0 text-sm leading-relaxed">{{ formatText(law.description) }}</p>
          @if (law.FactionLikes?.length) {
            <h4 class="m-0 text-xs font-bold uppercase tracking-widest">Faction Reactions</h4>
            <div class="flex flex-col gap-2">
              @for (like of law.FactionLikes!; track like.Faction + like.Value) {
                <div class="sms-hud-panel p-2.5 flex flex-col gap-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-xs uppercase">{{ like.Faction }}</span>
                    <sms-status-badge
                      [label]="(like.Value > 0 ? '+' : '') + like.Value"
                      [tone]="like.Value >= 0 ? 'cyan' : 'danger'"
                    />
                  </div>
                  @if (like.Explanation) {
                    <p class="m-0 text-xs opacity-80">{{ formatText(like.Explanation) }}</p>
                  }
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
      .law-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        padding: 6px 8px;
        cursor: pointer;
        border: 1px solid var(--sms-border);
        background: var(--sms-bg-surface-elevated);
        color: var(--sms-text-primary);
        text-align: left;

        &:hover {
          border-color: var(--sms-accent-gold);
        }
      }
    `,
  ],
})
export class RelaunchedLawsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dataset = signal<LawsAndPoliciesDataset | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('laws');
  protected readonly query = signal('');
  protected readonly selectedCategory = signal('all');
  protected readonly selectedLaw = signal<RelaunchedLaw | null>(null);

  protected readonly activeLaws = computed(() =>
    (this.dataset()?.laws ?? []).filter((l) => !l.Obsolete && l.display_name),
  );

  protected readonly tabs = computed<readonly TabStripItem[]>(() => {
    const d = this.dataset();
    return [
      { id: 'laws', label: 'Policies & Laws', count: this.activeLaws().length, icon: 'gavel' },
      { id: 'assembly', label: 'Assembly Choices', count: d?.assembly_choices.length ?? 0, icon: 'how_to_vote' },
      { id: 'independence', label: 'Independence', count: d?.independence_progress.length ?? 0, icon: 'flag' },
      { id: 'flight', label: 'Flight Policies', count: d?.flight_policies.length ?? 0, icon: 'rocket_launch' },
    ];
  });

  protected readonly categoryFilters = computed<readonly FilterChipOption[]>(() => {
    const cats = this.dataset()?.policy_categories ?? [];
    return [
      { value: 'all', label: 'All' },
      ...cats.map((c) => ({ value: c.id, label: c.display_name || c.id })),
    ];
  });

  protected readonly filteredPolicies = computed<RelaunchedPolicy[]>(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.selectedCategory();
    return (this.dataset()?.policies ?? [])
      .filter((p) => p.id !== 'NoPolicy')
      .filter((p) => {
        if (cat !== 'all' && p.PolicyCategory !== cat) {
          return false;
        }
        if (!q) {
          return true;
        }
        const matchPolicy =
          (p.display_name ?? '').toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q);
        const matchLaw = this.getLawsForPolicy(p.id).some(
          (l) =>
            (l.display_name ?? '').toLowerCase().includes(q) ||
            (l.description ?? '').toLowerCase().includes(q),
        );
        return matchPolicy || matchLaw;
      });
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dataService
      .getLawsAndPolicies()
      .pipe(
        catchError(() => {
          this.error.set('Could not load laws_and_policies.json.');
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

  protected getLawsForPolicy(policyId: string): RelaunchedLaw[] {
    return this.activeLaws().filter((l) => l.policy === policyId);
  }

  protected resolveIcon(path: string | null): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text);
  }
}
