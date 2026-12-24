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
  splitRelaunchedLines,
  type RelaunchedCommander,
  type TechNode,
} from '@sms/shared-data/relaunched';
import {
  CatalogPageTemplateComponent,
  CatalogToolbarComponent,
  DetailCardComponent,
  EmptyStateComponent,
  IconFrameComponent,
  PanelHeaderComponent,
  type DetailCardBadge,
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
  ],
  selector: 'sms-relaunched-commanders-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-catalog-page-template>
      <div slot="header" class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Commander Profiles"
          [badge]="filtered().length + ' PROFILES'"
        />
      </div>

      <sms-catalog-toolbar
        slot="toolbar"
        [query]="query()"
        placeholder="Search commander profiles or bonus techs..."
        [resultCount]="filtered().length"
        (queryChange)="query.set($event)"
      />

      <div slot="content">
        @if (loading()) {
          <sms-empty-state title="Loading Commanders" [loading]="true" />
        } @else if (error()) {
          <sms-empty-state
            title="Failed to Load Commanders"
            [message]="error()"
            [error]="true"
            [showRetry]="true"
            (retry)="load()"
          />
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (cmd of filtered(); track cmd.id) {
              <sms-detail-card
                [title]="cmd.display_name || cmd.id"
                [subtitle]="cmd.recommendation || cmd.group"
                fallbackIcon="military_tech"
                [badges]="getBadges(cmd)"
              >
                <ul class="m-0 pl-4 text-xs flex flex-col gap-0.5">
                  @for (line of getLines(cmd.effect); track line) {
                    <li>{{ line }}</li>
                  }
                </ul>
                @if (cmd.bonus_techs.length > 0) {
                  <div class="pt-2 flex flex-col gap-1.5">
                    <span class="text-xs font-bold uppercase opacity-75">Bonus Techs</span>
                    <div class="flex flex-wrap gap-2">
                      @for (tId of cmd.bonus_techs; track tId) {
                        @let tech = techsById().get(tId);
                        <div class="flex items-center gap-1.5">
                          <sms-icon-frame
                            [src]="resolveIcon(tech?.icon)"
                            [alt]="tech?.display_name || tId"
                            fallbackIcon="science"
                            shape="hex"
                            size="sm"
                          />
                          <span class="text-xs">{{ tech?.display_name || tId }}</span>
                        </div>
                      }
                    </div>
                  </div>
                }
              </sms-detail-card>
            }
          </div>
        }
      </div>
    </sms-catalog-page-template>
  `,
})
export class RelaunchedCommandersPageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly commanders = signal<RelaunchedCommander[]>([]);
  protected readonly techsById = signal<ReadonlyMap<string, TechNode>>(
    new Map(),
  );
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.commanders()
      .filter((c) => c.display_name && c.id !== 'None')
      .filter(
        (c) =>
          !q ||
          (c.display_name ?? '').toLowerCase().includes(q) ||
          (c.effect ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => (a.sort_key ?? 9999) - (b.sort_key ?? 9999));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      commanders: this.dataService.getCommanders(),
      techTree: this.dataService.getTechTree(),
    })
      .pipe(
        catchError(() => {
          this.error.set('Could not load commanders.json.');
          this.loading.set(false);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((res) => {
        if (!res) {
          return;
        }
        this.techsById.set(
          new Map(res.techTree.nodes.map((n) => [n.id, n])),
        );
        this.commanders.set(res.commanders.commanders);
        this.loading.set(false);
      });
  }

  protected getLines(text: string | null | undefined): string[] {
    return splitRelaunchedLines(text);
  }

  protected resolveIcon(path: string | null | undefined): string | null {
    return resolveRelaunchedIconPath(path);
  }

  protected getBadges(cmd: RelaunchedCommander): DetailCardBadge[] {
    const out: DetailCardBadge[] = [];
    if (cmd.challenge_mod !== null) {
      out.push({ label: `Challenge ${cmd.challenge_mod}%`, tone: 'gold' });
    }
    if (cmd.bonus_rockets) {
      out.push({ label: `+${cmd.bonus_rockets} Rockets`, tone: 'cyan' });
    }
    return out;
  }
}
