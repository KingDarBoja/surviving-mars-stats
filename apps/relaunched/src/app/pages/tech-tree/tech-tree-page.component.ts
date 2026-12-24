import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  RelaunchedDataService,
  type RelaunchedBuilding,
  type TechTreeDataset,
} from '@sms/shared-data/relaunched';
import { EmptyStateComponent, PanelHeaderComponent } from '@sms/shared-ui';
import { catchError, forkJoin, of } from 'rxjs';

import { TechTreeGraphComponent } from '../../components/tech-tree-graph/tech-tree-graph.component';

@Component({
  standalone: true,
  imports: [PanelHeaderComponent, EmptyStateComponent, TechTreeGraphComponent],
  selector: 'sms-relaunched-tech-tree-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-3">
      <div class="sms-hud-panel overflow-hidden">
        <sms-panel-header
          title="Research Constellation"
          [badge]="dataset() ? dataset()!.nodes.length + ' TECHS' : null"
        />
      </div>

      @if (loading()) {
        <sms-empty-state
          title="Loading Tech Tree"
          message="Decoding hexagonal constellation coordinates and research icons..."
          [loading]="true"
        />
      } @else if (error()) {
        <sms-empty-state
          title="Failed to Load Tech Tree"
          [message]="error()"
          [error]="true"
          [showRetry]="true"
          (retry)="load()"
        />
      } @else if (dataset(); as tt) {
        <sms-tech-tree-graph
          [nodes]="tt.nodes"
          [breakthroughs]="tt.breakthroughs"
          [groups]="tt.groups"
          [buildingsById]="buildingsById()"
        />
      }
    </section>
  `,
})
export class RelaunchedTechTreePageComponent {
  private readonly dataService = inject(RelaunchedDataService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dataset = signal<TechTreeDataset | null>(null);
  protected readonly buildingsById = signal<
    ReadonlyMap<string, RelaunchedBuilding>
  >(new Map());
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      techTree: this.dataService.getTechTree(),
      buildings: this.dataService.getBuildings(),
    })
      .pipe(
        catchError(() => {
          this.error.set('Could not load tech_tree.json. Please retry.');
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
        this.dataset.set(res.techTree);
        this.loading.set(false);
      });
  }
}
