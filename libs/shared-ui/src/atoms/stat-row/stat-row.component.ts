import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-stat-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="
        compact()
          ? 'stat-row stat-row--compact flex flex-row items-baseline justify-between gap-2 py-0.5 min-w-0'
          : 'stat-row flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 py-1'
      "
    >
      <h5 class="stat-label flex-1 min-w-0 m-0">{{ label() }}</h5>
      <p
        [class]="
          compact()
            ? 'stat-value w-auto max-w-[60%] text-right text-xs break-words m-0 sms-telemetry-value'
            : 'stat-value w-full m-0 sm:text-right text-sm sm:w-36 sms-telemetry-value'
        "
        [class.stat-value--highlight]="highlight()"
      >
        {{ displayValue() }}
      </p>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }

      .stat-row {
        border-bottom: 1px solid
          color-mix(in srgb, var(--sms-border) 42%, transparent);
      }

      .stat-row:last-child {
        border-bottom: none;
      }

      .stat-label {
        font-size: 0.78rem;
        font-weight: 500;
        letter-spacing: 0.04em;
        color: var(--sms-text-secondary);
      }

      .stat-value {
        color: var(--sms-text-primary);
      }

      .stat-row--compact .stat-label {
        font-size: 0.6875rem;
        line-height: 1.25;
      }

      .stat-row--compact .stat-value {
        font-size: 0.72rem;
        line-height: 1.25;
      }

      .stat-value--highlight {
        color: var(--sms-accent-gold);
        font-weight: 700;
      }
    `,
  ],
})
export class StatRowComponent {
  readonly label = input.required<string>();
  readonly value = input<string | number | null | undefined>();
  readonly unit = input<string>('');
  readonly compact = input(false);
  readonly highlight = input(false);

  protected readonly displayValue = computed(() => {
    const val = this.value();
    if (val === null || val === undefined || val === '') {
      return '---';
    }
    const suffix = this.unit();
    return suffix ? `${val} ${suffix}` : String(val);
  });
}
