import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type StatPillItem = {
  label: string;
  value: string | number;
  tone?: 'gold' | 'cyan' | 'danger' | 'muted';
};

@Component({
  standalone: true,
  selector: 'sms-stat-pill-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap gap-1.5">
      @for (item of items(); track item.label) {
        <span
          class="stat-pill"
          [class.tone-gold]="item.tone === 'gold'"
          [class.tone-cyan]="item.tone === 'cyan'"
          [class.tone-danger]="item.tone === 'danger'"
        >
          <span class="pill-label">{{ item.label }}</span>
          <span class="pill-value sms-telemetry-value">{{ item.value }}</span>
        </span>
      }
    </div>
  `,
  styles: [
    `
      .stat-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 7px;
        font-size: 0.72rem;
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        background-color: var(--sms-bg-surface-elevated);
        color: var(--sms-text-primary);
      }

      .pill-label {
        color: var(--sms-text-secondary);
        font-family: var(--sms-font-display);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .pill-value {
        font-weight: 700;
      }

      .tone-gold {
        border-color: var(--sms-accent-gold);
        color: var(--sms-accent-gold);
      }

      .tone-cyan {
        border-color: var(--sms-accent-cyan);
        color: var(--sms-accent-cyan);
      }

      .tone-danger {
        border-color: var(--sms-accent-danger);
        color: var(--sms-accent-danger);
      }
    `,
  ],
})
export class StatPillListComponent {
  readonly items = input.required<readonly StatPillItem[]>();
}
