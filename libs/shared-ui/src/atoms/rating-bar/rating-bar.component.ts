import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-rating-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rating-bar"
      [class.rating-bar--compact]="compact()"
      role="meter"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-valuemin]="0"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuenow]="numericValue() ?? 0"
    >
      <div class="rating-pips" aria-hidden="true">
        @for (pip of pips(); track pip) {
          <span
            class="rating-pip"
            [class.rating-pip--filled]="numericValue() !== null && pip <= numericValue()!"
            [class.rating-pip--resource]="tone() === 'resource'"
            [class.rating-pip--threat]="tone() === 'threat'"
          ></span>
        }
      </div>
      <span class="rating-value sms-telemetry-value">{{ displayValue() }}</span>
    </div>
  `,
  styles: [
    `
      .rating-bar {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        gap: 6px;
      }

      .rating-bar--compact {
        gap: 4px;
      }

      .rating-bar--compact .rating-pips {
        gap: 2px;
      }

      .rating-bar--compact .rating-pip {
        width: 6px;
        height: 8px;
      }

      .rating-bar--compact .rating-value {
        font-size: 0.6875rem;
      }

      .rating-pips {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }

      .rating-pip {
        width: 8px;
        height: 10px;
        transform: skewX(-16deg);
        background-color: color-mix(in srgb, var(--sms-border) 55%, transparent);
        border: 1px solid var(--sms-border);
        transition: background-color 150ms ease, border-color 150ms ease;
      }

      .rating-pip--filled.rating-pip--resource {
        background-color: var(--sms-accent-cyan);
        border-color: var(--sms-accent-cyan);
        box-shadow: 0 0 6px var(--sms-accent-cyan-soft);
      }

      .rating-pip--filled.rating-pip--threat {
        background-color: var(--sms-accent-danger);
        border-color: var(--sms-accent-danger);
        box-shadow: 0 0 6px var(--sms-accent-danger-soft);
      }

      .rating-value {
        min-width: 1ch;
        text-align: right;
        font-size: 0.75rem;
        color: var(--sms-text-primary);
      }
    `,
  ],
})
export class RatingBarComponent {
  readonly value = input<number | string | null | undefined>();
  readonly max = input(4);
  readonly tone = input<'resource' | 'threat'>('resource');
  readonly label = input('');
  readonly compact = input(false);

  protected readonly pips = computed(() =>
    Array.from({ length: this.max() }, (_, i) => i + 1),
  );

  protected readonly numericValue = computed<number | null>(() => {
    const val = this.value();
    if (val === null || val === undefined || val === '') {
      return null;
    }
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : null;
  });

  protected readonly displayValue = computed(() => {
    const num = this.numericValue();
    return num === null ? '---' : String(num);
  });

  protected readonly ariaLabel = computed(() => {
    const lbl = this.label() || this.tone();
    const num = this.numericValue();
    return num === null
      ? `${lbl}: unavailable`
      : `${lbl}: ${num} out of ${this.max()}`;
  });
}
