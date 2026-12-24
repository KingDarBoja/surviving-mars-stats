import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatusBadgeTone = 'gold' | 'cyan' | 'danger' | 'muted';

@Component({
  standalone: true,
  selector: 'sms-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="sms-badge"
      [class.sms-badge--gold]="tone() === 'gold'"
      [class.sms-badge--cyan]="tone() === 'cyan'"
      [class.sms-badge--danger]="tone() === 'danger'"
      [class.sms-badge--muted]="tone() === 'muted'"
    >
      {{ label() }}
    </span>
  `,
  styles: [
    `
      .sms-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        font-family: var(--sms-font-display);
        font-size: 0.7rem;
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        border: 1px solid currentColor;
        white-space: nowrap;
      }

      .sms-badge--gold {
        color: var(--sms-accent-gold);
        background-color: var(--sms-accent-gold-soft);
      }

      .sms-badge--cyan {
        color: var(--sms-accent-cyan);
        background-color: var(--sms-accent-cyan-soft);
      }

      .sms-badge--danger {
        color: var(--sms-accent-danger);
        background-color: var(--sms-accent-danger-soft);
      }

      .sms-badge--muted {
        color: var(--sms-text-secondary);
        background-color: color-mix(in srgb, var(--sms-border) 25%, transparent);
        border-color: var(--sms-border);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<StatusBadgeTone>('gold');
}
