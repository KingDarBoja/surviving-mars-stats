import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { StatRowComponent } from '../../atoms';

export type StatGroupItem = {
  label: string;
  value: string | number | null | undefined;
  unit?: string;
};

@Component({
  standalone: true,
  selector: 'sms-stat-group',
  imports: [StatRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="col-span-2 sm:col-span-1">
      <div class="flex flex-col sm:flex-row py-2">
        <h4 class="flex-1 m-0 text-center underline">{{ title() }}</h4>
      </div>
      @for (item of items(); track item.label) {
        <sms-stat-row
          [label]="item.label"
          [value]="item.value"
          [unit]="item.unit ?? ''"
          [compact]="true"
        />
      }
    </div>
  `,
})
export class StatGroupComponent {
  readonly title = input.required<string>();
  readonly items = input.required<readonly StatGroupItem[]>();
}
