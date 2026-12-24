import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { StatusBadgeComponent } from '../../atoms';

@Component({
  standalone: true,
  selector: 'sms-breakthrough-item',
  imports: [StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bt-row flex p-3.5 gap-4 sms-border-top"
      [class.bt-row--anomaly]="highlight()"
    >
      <div class="bt-icon-frame shrink-0 flex items-center justify-center">
        <img class="bt-icon" [alt]="name()" [src]="iconUrl()" />
      </div>
      <div class="flex flex-col gap-1 min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <h4 class="bt-title m-0" [class.sms-bt-pa]="highlight()">
            {{ name() }}
          </h4>
          @if (highlight()) {
            <sms-status-badge label="Planetary Anomaly" tone="gold" />
          }
        </div>
        <p class="bt-desc m-0 text-justify text-sm">{{ description() }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      .bt-row {
        transition: background-color 150ms ease;

        &:hover {
          background-color: var(--sms-accent-cyan-soft);
        }
      }

      .bt-row--anomaly {
        border-left: 3px solid var(--sms-accent-gold);
        background-color: color-mix(
          in srgb,
          var(--sms-accent-gold-soft) 35%,
          transparent
        );
      }

      .bt-icon-frame {
        width: 60px;
        height: 60px;
        border: 1px solid var(--sms-border);
        background-color: color-mix(
          in srgb,
          var(--sms-bg-surface-elevated) 80%,
          transparent
        );
        clip-path: polygon(
          6px 0,
          100% 0,
          100% calc(100% - 6px),
          calc(100% - 6px) 100%,
          0 100%,
          0 6px
        );
      }

      .bt-icon {
        width: 48px;
        height: 48px;
        object-fit: contain;
      }

      .bt-title {
        font-family: var(--sms-font-display);
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--sms-text-primary);
      }

      .bt-desc {
        color: var(--sms-text-secondary);
        line-height: 1.45;
      }
    `,
  ],
})
export class BreakthroughItemComponent {
  readonly iconUrl = input.required<string>();
  readonly name = input.required<string>();
  readonly description = input.required<string>();
  readonly highlight = input(false);
}
