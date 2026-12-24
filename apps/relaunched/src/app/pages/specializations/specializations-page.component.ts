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
  type ColonistsDataset,
  type RelaunchedBuilding,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  DetailCardComponent,
  EmptyStateComponent,
  IconFrameComponent,
  PanelHeaderComponent,
  StatRowComponent,
  StatusBadgeComponent,
  TabStripComponent,
  type TabStripItem,
} from '@sms/shared-ui';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CatalogPageTemplateComponent,
    DetailCardComponent,
    EmptyStateComponent,
    IconFrameComponent,
    PanelHeaderComponent,
    StatRowComponent,
    StatusBadgeComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-specializations-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Colonist Specializations"
          [badge]="sortedSpecs().length ? sortedSpecs().length + ' ROLES' : null"
        />
      </div>

      <sms-tab-strip
        slot="tabs"
        [tabs]="tabs()"
        [activeTab]="activeTab()"
        (tabChange)="activeTab.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Colonist Data" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load colonists.json"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'specializations') {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (spec of sortedSpecs(); track spec.id) {
              <sms-detail-card
                [title]="spec.display_name || spec.id"
                [subtitle]="spec.display_name_plural || spec.id"
                [iconUrl]="resolveIcon(spec.icon)"
                fallbackIcon="badge"
                [badges]="[{ label: spec.source_dlc, tone: 'muted' }]"
              >
                @if (spec.description) {
                  <p class="m-0 text-xs">{{ spec.description }}</p>
                }
                @if (spec.trait_description) {
                  <p class="m-0 text-xs italic opacity-80">{{ spec.trait_description }}</p>
                }

                <div class="flex flex-col gap-1 pt-1">
                  <span class="text-xs font-bold uppercase opacity-75">Interests</span>
                  <div class="flex flex-wrap gap-1">
                    @for (intId of spec.default_interests; track intId) {
                      <sms-status-badge
                        [label]="getInterestName(intId)"
                        [tone]="intId === spec.add_interest ? 'cyan' : 'muted'"
                      />
                    }
                    @if (spec.remove_interest) {
                      <sms-status-badge
                        [label]="'− ' + getInterestName(spec.remove_interest)"
                        tone="danger"
                      />
                    }
                  </div>
                </div>

                @if (spec.workplaces.length > 0) {
                  <div class="flex flex-col gap-1.5 pt-2">
                    <span class="text-xs font-bold uppercase opacity-75">
                      Workplaces ({{ spec.workplaces.length }})
                    </span>
                    <div class="flex flex-wrap gap-2">
                      @for (wpId of spec.workplaces; track wpId) {
                        @let bld = buildingsById().get(wpId);
                        <div class="workplace-pill flex items-center gap-1.5 px-2 py-1">
                          <sms-icon-frame
                            [src]="resolveIcon(bld?.icon)"
                            [alt]="bld?.display_name || wpId"
                            fallbackIcon="apartment"
                            size="sm"
                          />
                          <span class="text-xs">{{ bld?.display_name || wpId }}</span>
                        </div>
                      }
                    </div>
                  </div>
                }
              </sms-detail-card>
            }
          </div>
        } @else if (activeTab() === 'ages') {
          <div class="flex flex-col gap-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              @for (ag of dataset()?.age_groups ?? []; track ag.id) {
                <article class="sms-hud-panel p-4 flex flex-col gap-1">
                  <h3 class="m-0 text-sm font-bold uppercase">{{ ag.display_name || ag.id }}</h3>
                  <p class="m-0 text-xs opacity-80">{{ ag.trait_description || ag.description }}</p>
                  <sms-stat-row label="Min Age (Sols)" [value]="ag.min_age_sols" />
                  <sms-stat-row label="Next Stage" [value]="ag.next_age_group" />
                  <sms-stat-row label="Applicant Weight" [value]="ag.applicant_weight" />
                </article>
              }
            </div>
            <div class="sms-hud-panel p-4 flex flex-col gap-2">
              <h3 class="m-0 text-sm font-bold uppercase">All Colonist Interests</h3>
              <div class="flex flex-wrap gap-1.5">
                @for (interest of dataset()?.interests ?? []; track interest.id) {
                  <sms-status-badge
                    [label]="interest.display_name || interest.id"
                    [tone]="interest.is_base_interest ? 'cyan' : 'gold'"
                  />
                }
              </div>
            </div>
          </div>
        } @else {
          <div class="flex flex-col gap-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              @for (wt of dataset()?.work_types ?? []; track wt.id) {
                <article class="sms-hud-panel p-3 flex flex-col gap-1">
                  <h3 class="m-0 text-sm font-bold uppercase">{{ wt.explanation || wt.id }}</h3>
                  @if (wt.comfort !== undefined) { <sms-stat-row label="Comfort" [value]="wt.comfort" /> }
                  @if (wt.health !== undefined) { <sms-stat-row label="Health" [value]="wt.health" /> }
                  @if (wt.morale !== undefined) { <sms-stat-row label="Morale" [value]="wt.morale" /> }
                  @if (wt.sanity !== undefined) { <sms-stat-row label="Sanity" [value]="wt.sanity" /> }
                </article>
              }
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="sms-hud-panel p-4 flex flex-col gap-1">
                <h3 class="m-0 mb-1 text-sm font-bold uppercase">Rest Stat Impacts</h3>
                @for (imp of dataset()?.stats_impacts?.rest ?? []; track imp.id) {
                  <sms-stat-row [label]="imp.explanation || imp.id" [value]="formatImpact(imp)" />
                }
              </div>
              <div class="sms-hud-panel p-4 flex flex-col gap-1">
                <h3 class="m-0 mb-1 text-sm font-bold uppercase">Work-End Stat Impacts</h3>
                @for (imp of dataset()?.stats_impacts?.work_end ?? []; track imp.id) {
                  <sms-stat-row [label]="imp.explanation || imp.id" [value]="formatImpact(imp)" />
                }
              </div>
            </div>

            <div class="sms-hud-panel p-4 flex flex-col gap-2">
              <h3 class="m-0 text-sm font-bold uppercase">Death Reasons ({{ dataset()?.death_reasons?.length ?? 0 }})</h3>
              <div class="flex flex-wrap gap-1.5">
                @for (dr of dataset()?.death_reasons ?? []; track dr.id) {
                  <sms-status-badge [label]="dr.display_name || dr.id" tone="danger" />
                }
              </div>
            </div>
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
  styles: [
    `
      .workplace-pill {
        border: 1px solid var(--sms-border);
        background: var(--sms-bg-surface-elevated);
        border-radius: 2px;
      }
    `,
  ],
})
export class RelaunchedSpecializationsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dataset = signal<ColonistsDataset | null>(null);
  protected readonly buildingsById = signal<
    ReadonlyMap<string, RelaunchedBuilding>
  >(new Map());
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('specializations');

  private readonly interestsById = computed(
    () =>
      new Map(
        (this.dataset()?.interests ?? []).map((i) => [
          i.id,
          i.display_name || i.id,
        ]),
      ),
  );

  protected readonly sortedSpecs = computed(() =>
    [...(this.dataset()?.specializations ?? [])].sort(
      (a, b) => (a.sort_key ?? 9999) - (b.sort_key ?? 9999),
    ),
  );

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    {
      id: 'specializations',
      label: 'Specializations',
      count: this.sortedSpecs().length,
      icon: 'badge',
    },
    {
      id: 'ages',
      label: 'Age Groups & Interests',
      count: (this.dataset()?.age_groups.length ?? 0) + (this.dataset()?.interests.length ?? 0),
      icon: 'diversity_3',
    },
    {
      id: 'impacts',
      label: 'Work Types & Impacts',
      count: this.dataset()?.work_types.length ?? 0,
      icon: 'engineering',
    },
  ]);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      colonists: this.dataService.getColonists(),
      buildings: this.dataService.getBuildings(),
    })
      .pipe(
        catchError(() => {
          this.error.set('Could not load colonists.json or buildings.json.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        if (!res) {
          return;
        }
        this.buildingsById.set(
          new Map(res.buildings.buildings.map((b) => [b.id, b])),
        );
        this.dataset.set(res.colonists);
        this.loading.set(false);
      });
  }

  protected getInterestName(id: string): string {
    return this.interestsById().get(id) ?? id.replace(/^interest/, '');
  }

  protected resolveIcon(path: string | null | undefined): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatImpact(imp: {
    comfort?: number;
    health?: number;
    morale?: number;
    sanity?: number;
  }): string {
    const parts: string[] = [];
    if (imp.comfort !== undefined) parts.push(`Comfort ${imp.comfort > 0 ? '+' : ''}${imp.comfort}`);
    if (imp.health !== undefined) parts.push(`Health ${imp.health > 0 ? '+' : ''}${imp.health}`);
    if (imp.morale !== undefined) parts.push(`Morale ${imp.morale > 0 ? '+' : ''}${imp.morale}`);
    if (imp.sanity !== undefined) parts.push(`Sanity ${imp.sanity > 0 ? '+' : ''}${imp.sanity}`);
    return parts.join(', ') || 'Dynamic';
  }
}
