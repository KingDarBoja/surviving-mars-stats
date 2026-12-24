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
  splitRelaunchedLines,
  type FactionPolarization,
  type RelaunchedBuilding,
  type RelaunchedFaction,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  PanelHeaderComponent,
  StatRowComponent,
  TabStripComponent,
  type DetailCardBadge,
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
    PanelHeaderComponent,
    StatRowComponent,
    TabStripComponent,
  ],
  selector: 'sms-relaunched-factions-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Factions & Polarizations"
          [badge]="factions().length ? factions().length + ' FACTIONS' : null"
        />
      </div>

      <sms-tab-strip
        slot="tabs"
        [tabs]="tabs()"
        [activeTab]="activeTab()"
        (tabChange)="activeTab.set($event)"
      />

      @if (activeTab() === 'factions') {
        <sms-catalog-toolbar
          slot="toolbar"
          [query]="query()"
          placeholder="Search factions, approvals, or flavor text..."
          [resultCount]="filteredFactions().length"
          (queryChange)="query.set($event)"
        />
      }

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Factions" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Factions"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else if (activeTab() === 'factions') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (fac of filteredFactions(); track fac.id) {
              <sms-detail-card
                [title]="fac.display_name || fac.id"
                [subtitle]="fac.group"
                [iconUrl]="resolveIcon(fac.icon)"
                fallbackIcon="groups"
                [accentColor]="fac.color?.hex || null"
                [badges]="getBadges(fac)"
              >
                @if (getLines(fac.approves).length > 0) {
                  <div>
                    <div class="text-xs font-bold uppercase approve-lbl mb-1">Approves</div>
                    <ul class="m-0 pl-4 text-xs flex flex-col gap-0.5">
                      @for (line of getLines(fac.approves); track line) {
                        <li>{{ line }}</li>
                      }
                    </ul>
                  </div>
                }
                @if (getLines(fac.disapproves).length > 0) {
                  <div>
                    <div class="text-xs font-bold uppercase disapprove-lbl mb-1">Disapproves</div>
                    <ul class="m-0 pl-4 text-xs flex flex-col gap-0.5">
                      @for (line of getLines(fac.disapproves); track line) {
                        <li>{{ line }}</li>
                      }
                    </ul>
                  </div>
                }
                @if (fac.flavor_text) {
                  <blockquote class="m-0 mt-auto pt-2 text-xs italic opacity-75">
                    {{ formatText(fac.flavor_text) }}
                  </blockquote>
                }
              </sms-detail-card>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (pol of polarizations(); track pol.id) {
              <div class="sms-hud-panel p-4 flex flex-col gap-1">
                <h3 class="m-0 text-sm font-bold uppercase tracking-wider">
                  {{ pol.id }}
                </h3>
                <sms-stat-row label="Group" [value]="pol.group" />
                <sms-stat-row
                  label="Min / Max Threshold"
                  [value]="(pol.MinAffectThreshold ?? 0) + ' / ' + (pol.MaxAffectThreshold ?? 0)"
                />
                @if (pol.StarChances?.length) {
                  <sms-stat-row
                    label="Star Chances (%)"
                    [value]="pol.StarChances!.join(' / ')"
                  />
                }
              </div>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
  styles: [
    `
      .approve-lbl {
        color: var(--sms-accent-cyan);
      }

      .disapprove-lbl {
        color: var(--sms-accent-danger);
      }
    `,
  ],
})
export class RelaunchedFactionsPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly factions = signal<RelaunchedFaction[]>([]);
  protected readonly polarizations = signal<FactionPolarization[]>([]);
  protected readonly buildingsById = signal<
    ReadonlyMap<string, RelaunchedBuilding>
  >(new Map());
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal('factions');
  protected readonly query = signal('');

  protected readonly tabs = computed<readonly TabStripItem[]>(() => [
    {
      id: 'factions',
      label: 'Political Factions',
      count: this.factions().length,
      icon: 'groups',
    },
    {
      id: 'polarizations',
      label: 'Polarizations',
      count: this.polarizations().length,
      icon: 'balance',
    },
  ]);

  protected readonly filteredFactions = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.factions().filter((f) => {
      if (!q) {
        return true;
      }
      return (
        (f.display_name ?? '').toLowerCase().includes(q) ||
        (f.approves ?? '').toLowerCase().includes(q) ||
        (f.disapproves ?? '').toLowerCase().includes(q) ||
        (f.group ?? '').toLowerCase().includes(q)
      );
    });
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      factions: this.dataService.getFactions(),
      buildings: this.dataService.getBuildings(),
    })
      .pipe(
        catchError(() => {
          this.error.set('Could not load factions.json.');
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
        this.factions.set(res.factions.factions);
        this.polarizations.set(res.factions.polarizations);
        this.loading.set(false);
      });
  }

  protected resolveIcon(path: string | null): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected formatText(text: string | null | undefined): string {
    return formatRelaunchedText(text, { buildingsById: this.buildingsById() });
  }

  protected getLines(text: string | null | undefined): string[] {
    return splitRelaunchedLines(text, { buildingsById: this.buildingsById() });
  }

  protected getBadges(fac: RelaunchedFaction): DetailCardBadge[] {
    const out: DetailCardBadge[] = [];
    if (fac.is_martian) out.push({ label: 'Martian', tone: 'gold' });
    if (fac.is_sponsor) out.push({ label: 'Sponsor', tone: 'cyan' });
    return out;
  }
}
