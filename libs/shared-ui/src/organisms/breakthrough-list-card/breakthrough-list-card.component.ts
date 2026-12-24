import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  BreakthroughIcon,
  LocaleService,
  type BreakthroughLocaleSchema,
} from '@sms/shared-data';

import { PanelHeaderComponent } from '../../atoms';
import { BreakthroughItemComponent } from '../../molecules';

@Component({
  standalone: true,
  selector: 'sms-breakthrough-list-card',
  imports: [PanelHeaderComponent, BreakthroughItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sms-hud-panel h-full flex flex-col">
      <sms-panel-header
        title="Breakthroughs"
        [badge]="items().length ? items().length + ' TECHS' : null"
      />

      <div class="bt-subbar px-3 py-1.5 text-xs flex items-center gap-2">
        <span class="bt-dot" aria-hidden="true"></span>
        <span>First 4 highlighted entries are Planetary Anomaly breakthroughs.</span>
      </div>

      <div class="bt-list flex flex-col py-0">
        @if (items().length > 0) {
          @for (bt of items(); track bt.id; let idx = $index) {
            <sms-breakthrough-item
              [iconUrl]="bt.iconUrl"
              [name]="bt.name"
              [description]="bt.description"
              [highlight]="idx < 4"
            />
          }
        } @else {
          <div class="bt-empty flex flex-col items-center justify-center p-8 text-center">
            <span class="bt-empty-title">No Coordinates Locked</span>
            <p class="m-0 mt-1 text-xs">
              Select a row from the telemetry table below to inspect site breakthroughs.
            </p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .bt-subbar {
        color: var(--sms-text-secondary);
        background-color: color-mix(
          in srgb,
          var(--sms-bg-surface-elevated) 75%,
          transparent
        );
        border-bottom: 1px solid var(--sms-border);
      }

      .bt-dot {
        width: 8px;
        height: 8px;
        transform: rotate(45deg);
        background-color: var(--sms-accent-gold);
        flex-shrink: 0;
      }

      .bt-list {
        height: 440px;
        overflow-y: auto;
      }

      .bt-empty {
        height: 100%;
        color: var(--sms-text-secondary);
      }

      .bt-empty-title {
        font-family: var(--sms-font-display);
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--sms-accent-cyan);
      }
    `,
  ],
})
export class BreakthroughListCardComponent {
  private readonly localeService = inject(LocaleService);

  readonly breakthroughs = input<
    readonly BreakthroughLocaleSchema[] | undefined
  >();

  protected readonly items = computed(() => {
    const list = this.breakthroughs();
    if (!list) {
      return [];
    }
    const iconMap = BreakthroughIcon as Record<string, string>;
    return list.map((bt) => ({
      id: bt.id,
      iconUrl: `icons/research/${iconMap[bt.id] ?? bt.id}.png`,
      name: this.localeService.getBreakthroughName(bt),
      description: this.localeService.getBreakthroughDesc(bt),
    }));
  });
}
