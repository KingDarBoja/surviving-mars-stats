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
    <div class="stat-group col-span-2 sm:col-span-1">
      <div class="stat-group-header py-1.5 mb-1">
        <h4 class="m-0 text-center uppercase tracking-widest text-xs font-bold">
          {{ title() }}
        </h4>
      </div>
      @if (ratingTone(); as tone) {
        <div class="flex flex-col gap-1">
          @for (item of items(); track item.label) {
            <div class="rating-row flex items-center justify-between gap-2 py-0.5">
              <span class="rating-row-label">{{ item.label }}</span>
              <sms-rating-bar
                [value]="item.value"
                [tone]="tone"
                [label]="item.label"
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
      .stat-group-header {
        font-family: var(--sms-font-display);
        color: var(--sms-accent-gold);
        border-bottom: 1px solid var(--sms-border);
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
    `,
  ],
})
export class StatGroupComponent {
  readonly title = input.required<string>();
  readonly items = input.required<readonly StatGroupItem[]>();
  readonly ratingTone = input<'resource' | 'threat' | null>(null);
}
