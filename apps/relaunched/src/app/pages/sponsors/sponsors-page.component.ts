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
  resolveSponsorLogoPath,
  splitRelaunchedLines,
  type MilestonesDataset,
  type SponsorsDataset,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  IconFrameComponent,
  PanelHeaderComponent,
  StatPillListComponent,
  StatRowComponent,
  TabStripComponent,
  type TabStripItem,
} from '@sms/shared-ui';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    CatalogToolbarComponent,
    DetailCardComponent,
    EmptyStateComponent,
    IconFrameComponent,
    PanelHeaderComponent,
    StatPillListComponent,
    StatRowComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-sponsors-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Sponsors & Milestones"
          [badge]="sponsors() ? visibleSponsors().length + ' SPONSORS' : null"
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
        placeholder="Search sponsors, milestones, or rivals..."
        (queryChange)="query.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Sponsors & Milestones" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Data"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'sponsors') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (sp of visibleSponsors(); track sp.id) {
              <sms-detail-card
                [title]="sp.display_name || sp.id"
                [subtitle]="sp.difficulty || sp.group"
                [iconUrl]="resolveLogo(sp.default_logo)"
                fallbackIcon="corporate_fare"
                [badges]="sp.challenge_mod !== null ? [{ label: 'Challenge ' + sp.challenge_mod + '%', tone: 'gold' }] : []"
              >
                <sms-stat-pill-list
                  [items]="[
                    { label: 'Funding', value: (sp.funding_millions ?? 0) + 'M', tone: 'gold' },
                    { label: 'Cargo', value: (sp.cargo_kg ?? 0) + ' kg', tone: 'cyan' },
                    { label: 'Rockets', value: sp.initial_rockets ?? 0 },
                    { label: 'Applicants', value: sp.initial_applicants ?? 0 },
                    { label: 'Research', value: sp.research_points ?? 0 }
                  ]"
                />
                <ul class="m-0 pl-4 text-xs flex flex-col gap-0.5">
                  @for (line of getEffects(sp); track line) {
                    <li>{{ line }}</li>
                  }
                </ul>
              </sms-detail-card>
            }
          </div>
        } @else if (activeTab() === 'milestones') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (ms of sortedMilestones(); track ms.id) {
              <div class="sms-hud-panel p-4 flex flex-col gap-1.5">
                <h3 class="m-0 text-sm font-bold uppercase">{{ ms.display_name || ms.id }}</h3>
                <p class="m-0 text-xs opacity-80 flex-1">{{ formatText(ms.description) }}</p>
                <sms-stat-row label="Base Score" [value]="ms.base_score" />
                <sms-stat-row label="Bonus Score" [value]="ms.bonus_score" [highlight]="true" />
                <sms-stat-row label="Bonus Expires (Sol)" [value]="ms.bonus_score_expiration" />
              </div>
            }
          </div>
        } @else if (activeTab() === 'rivals') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (r of sponsors()?.rival_colonies ?? []; track r.display_name || $index) {
              <div class="sms-hud-panel p-4 flex flex-col gap-1.5">
                <h3 class="m-0 text-sm font-bold uppercase">{{ r.display_name || r.id }}</h3>
                <p class="m-0 text-xs opacity-80 whitespace-pre-line">{{ formatText(r.description) }}</p>
              </div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            @for (logo of sponsors()?.logos ?? []; track logo.id) {
              <div class="sms-hud-panel p-3 flex flex-col items-center gap-2 text-center">
                <sms-icon-frame
                  [src]="resolveLogo(logo.id)"
                  [alt]="logo.display_name || logo.id"
                  fallbackIcon="shield"
                  size="lg"
                />
                <span class="text-xs font-bold uppercase">{{ logo.display_name || logo.id }}</span>
              </div>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
})
export class RelaunchedSponsorsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly sponsors = signal<SponsorsDataset | null>(null);
  protected readonly milestones = signal<MilestonesDataset | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('sponsors');
  protected readonly query = signal('');

  private readonly logosById = computed(
    () => new Map((this.sponsors()?.logos ?? []).map((l) => [l.id, l])),
  );

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    { id: 'sponsors', label: 'Sponsors', count: this.visibleSponsors().length, icon: 'corporate_fare' },
    { id: 'milestones', label: 'Milestones', count: this.milestones()?.milestones.length ?? 0, icon: 'military_tech' },
    { id: 'rivals', label: 'Rival Colonies', count: this.sponsors()?.rival_colonies.length ?? 0, icon: 'public' },
    { id: 'logos', label: 'Colony Logos', count: this.sponsors()?.logos.length ?? 0, icon: 'shield' },
  ]);

  protected readonly visibleSponsors = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.sponsors()?.sponsors ?? [])
      .filter((s) => !s.hidden && s.display_name)
      .filter(
        (s) =>
          !q ||
          (s.display_name ?? '').toLowerCase().includes(q) ||
          (s.effect ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => (a.sort_key ?? 9999) - (b.sort_key ?? 9999));
  });

  protected readonly sortedMilestones = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.milestones()?.milestones ?? [])
      .filter(
        (m) =>
          !q ||
          (m.display_name ?? '').toLowerCase().includes(q) ||
          (m.description ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => (a.SortKey ?? 9999) - (b.SortKey ?? 9999));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      sponsors: this.dataService.getSponsors(),
      milestones: this.dataService.getMilestones(),
    })
      .pipe(
        catchError(() => {
          this.error.set('Could not load sponsors or milestones data.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        if (!res) {
          return;
        }
        this.sponsors.set(res.sponsors);
        this.milestones.set(res.milestones);
        this.loading.set(false);
      });
  }

  protected resolveLogo(logoId: string | null): string | null {
    return resolveSponsorLogoPath(logoId, this.logosById());
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text);
  }

  protected getEffects(sp: { effect: string | null; cargo_kg: number | null }): string[] {
    return splitRelaunchedLines(sp.effect, { vars: { cargo: sp.cargo_kg ?? '' } });
  }
}
