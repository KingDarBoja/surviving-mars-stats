import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RatingBarComponent, StatRowComponent } from '../../atoms';

export type StatGroupItem = {
  label: string;
  value: string | number | null | undefined;
  unit?: string;
};

@Component({
  standalone: true,
  selector: 'sms-stat-group',
  imports: [StatRowComponent, RatingBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="stat-group col-span-2 sm:col-span-1 min-w-0"
      [class.stat-group--compact]="compact()"
    >
      <div class="stat-group-header py-1.5 mb-1">
        <h4 class="m-0 text-center uppercase tracking-widest text-xs font-bold">
          {{ title() }}
        </h4>
      </div>
      @if (ratingTone(); as tone) {
        <div class="flex flex-col gap-1">
          @for (item of items(); track item.label) {
            <div
              class="rating-row flex items-center justify-between min-w-0 py-0.5"
              [class.gap-1]="compact()"
              [class.gap-2]="!compact()"
            >
              <span
                class="rating-row-label min-w-0 truncate"
                [attr.title]="item.label"
              >
                {{ item.label }}
              </span>
              <sms-rating-bar
                [value]="item.value"
                [tone]="tone"
                [label]="item.label"
                [compact]="compact()"
              />
            </div>
          }
        </div>
      } @else {
        @for (item of items(); track item.label) {
          <sms-stat-row
            [label]="item.label"
            [value]="item.value"
            [unit]="item.unit ?? ''"
            [compact]="true"
          />
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }

      .stat-group-header {
        font-family: var(--sms-font-display);
        color: var(--sms-accent-gold);
        border-bottom: 1px solid var(--sms-border);
      }

      .stat-group--compact .stat-group-header {
        padding-block: 2px;
        margin-bottom: 2px;
      }

      .stat-group--compact .stat-group-header h4 {
        font-size: 0.65rem;
        letter-spacing: 0.08em;
      }

      .rating-row {
        border-bottom: 1px solid
          color-mix(in srgb, var(--sms-border) 35%, transparent);
      }

      .rating-row:last-child {
        border-bottom: none;
      }

      .rating-row-label {
        font-size: 0.78rem;
        font-weight: 500;
        color: var(--sms-text-secondary);
      }

      .stat-group--compact .rating-row-label {
        font-size: 0.6875rem;
        line-height: 1.25;
      }
    `,
  ],
})
export class StatGroupComponent {
  readonly title = input.required<string>();
  readonly items = input.required<readonly StatGroupItem[]>();
  readonly ratingTone = input<'resource' | 'threat' | null>(null);
  readonly compact = input(false);
}
