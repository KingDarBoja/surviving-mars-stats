import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';

import {
  BreakthroughIcon,
  type BreakthroughLocaleSchema,
} from '../../../shared/schemas';
import { LocaleService } from '../../../shared/services';
import { PanelHeaderComponent } from '../../atoms';
import { BreakthroughItemComponent } from '../../molecules';

@Component({
  standalone: true,
  selector: 'sms-breakthrough-list-card',
  imports: [PanelHeaderComponent, BreakthroughItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sms-border h-full">
      <sms-panel-header title="Breakthroughs" />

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
          <p class="text-center p-4">No location selected.</p>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .bt-list {
        height: 440px;
        overflow-y: auto;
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
