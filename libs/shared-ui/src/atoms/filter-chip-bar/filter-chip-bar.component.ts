import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type FilterChipOption = {
  value: string;
  label: string;
  count?: number;
};

@Component({
  standalone: true,
  selector: 'sms-filter-chip-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chip-bar flex flex-wrap gap-1.5" role="group" [attr.aria-label]="ariaLabel()">
      @for (option of options(); track option.value) {
        <button
          type="button"
          class="hud-chip"
          [class.hud-chip--active]="option.value === selected()"
          [attr.aria-pressed]="option.value === selected()"
          (click)="selectedChange.emit(option.value)"
        >
          <span>{{ option.label }}</span>
          @if (option.count !== undefined) {
            <span class="chip-count sms-telemetry-value">{{ option.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: [
    `
      .hud-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        cursor: pointer;
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        background-color: var(--sms-bg-surface-elevated);
        color: var(--sms-text-secondary);
        font-family: var(--sms-font-display);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;

        &:hover {
          border-color: var(--sms-accent-cyan);
          color: var(--sms-text-primary);
        }
      }

      .hud-chip--active {
        border-color: var(--sms-accent-gold);
        background-color: var(--sms-accent-gold-soft);
        color: var(--sms-accent-gold);
      }

      .chip-count {
        font-size: 0.7rem;
        opacity: 0.85;
      }
    `,
  ],
})
export class FilterChipBarComponent {
  readonly options = input.required<readonly FilterChipOption[]>();
  readonly selected = input.required<string>();
  readonly ariaLabel = input('Filter options');
  readonly selectedChange = output<string>();
}
