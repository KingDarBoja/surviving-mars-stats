import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import {
  FilterChipBarComponent,
  SearchInputComponent,
  StatusBadgeComponent,
  type FilterChipOption,
} from '../../atoms';

@Component({
  standalone: true,
  selector: 'sms-catalog-toolbar',
  imports: [SearchInputComponent, FilterChipBarComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sms-hud-panel p-3 flex flex-col gap-3">
      <div class="flex flex-wrap items-center gap-3">
        <div class="flex-1 min-w-[220px]">
          <sms-search-input
            [query]="query()"
            [placeholder]="placeholder()"
            [ariaLabel]="placeholder()"
            [resultCount]="resultCount()"
            (queryChange)="queryChange.emit($event)"
          />
        </div>
        @if (badgeLabel(); as label) {
          <sms-status-badge [label]="label" tone="cyan" />
        }
        <ng-content select="[slot=actions]" />
      </div>
      @if (filters().length > 0) {
        <sms-filter-chip-bar
          [options]="filters()"
          [selected]="selectedFilter()"
          (selectedChange)="filterChange.emit($event)"
        />
      }
      <ng-content select="[slot=extra]" />
    </div>
  `,
})
export class CatalogToolbarComponent {
  readonly query = input('');
  readonly placeholder = input('Search catalog...');
  readonly resultCount = input<number | null>(null);
  readonly badgeLabel = input<string | null>(null);
  readonly filters = input<readonly FilterChipOption[]>([]);
  readonly selectedFilter = input('all');

  readonly queryChange = output<string>();
  readonly filterChange = output<string>();
}
