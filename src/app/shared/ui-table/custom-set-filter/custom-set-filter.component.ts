import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { IFilterAngularComp } from 'ag-grid-angular';
import { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

export type SetFilterModel = string[];

@Component({
  selector: 'sms-custom-set-filter',
  imports: [MatButtonModule, MatCheckboxModule, MatListModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col overflow-hidden">
      <div class="p-2">
        <input
          type="search"
          class="w-full px-2 py-1 text-sm sms-border rounded"
          placeholder="Search..."
          aria-label="Filter options"
          [value]="searchQuery()"
          (input)="onSearchInput($event)"
        />
      </div>
      <mat-list class="custom-set-filter-container">
        @for (value of filteredValues(); track value) {
          <mat-list-item [class.selected-option]="selectedValues().has(value)">
            <mat-checkbox
              [checked]="selectedValues().has(value)"
              (change)="onCheckboxChange(value, $event.checked)"
            >
              {{ value }}
            </mat-checkbox>
          </mat-list-item>
        }
      </mat-list>
      <div class="flex flex-row justify-end m-2">
        <button mat-flat-button type="button" (click)="resetFilter()">
          Clear
        </button>
      </div>
    </div>
  `,
  styleUrl: './custom-set-filter.component.scss',
})
export class CustomSetFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams;
  private readonly uniqueValues = signal<Set<string>>(new Set());
  private readonly _sortedUniqueValues = signal<string[]>([]);

  readonly searchQuery = signal('');
  readonly selectedValues = signal<Set<string>>(new Set());

  readonly filteredValues = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const values = this._sortedUniqueValues();
    return query
      ? values.filter((value) => value.toLowerCase().includes(query))
      : values;
  });

  get sortedUniqueValues(): string[] {
    return this._sortedUniqueValues();
  }

  agInit(params: IFilterParams): void {
    this.params = params;
    const options = params.colDef?.filterParams?.options as
      | string[]
      | undefined;

    if (options) {
      const unique = new Set(options);
      this.uniqueValues.set(unique);
      this._sortedUniqueValues.set(
        Array.from(unique).sort((a, b) => a.localeCompare(b)),
      );
      this.selectedValues.set(new Set());
    } else {
      this.extractUniqueValues(params);
    }
  }

  isFilterActive(): boolean {
    const selectedSize = this.selectedValues().size;
    return selectedSize > 0 && selectedSize !== this.uniqueValues().size;
  }

  doesFilterPass(params: IDoesFilterPassParams): boolean {
    const cellValue = this.params.getValue(params.node, this.params.colDef);
    return this.selectedValues().has(String(cellValue));
  }

  getModel(): SetFilterModel | null {
    const selected = this.selectedValues();
    return selected.size > 0 ? Array.from(selected) : null;
  }

  setModel(model: SetFilterModel | null): void {
    this.selectedValues.set(Array.isArray(model) ? new Set(model) : new Set());
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchQuery.set(target?.value ?? '');
  }

  onCheckboxChange(value: string, isChecked: boolean): void {
    const next = new Set(this.selectedValues());
    if (isChecked) {
      next.add(value);
    } else {
      next.delete(value);
    }
    this.selectedValues.set(next);
    this.params.filterChangedCallback();
  }

  resetFilter(): void {
    this.selectedValues.set(new Set());
    this.searchQuery.set('');
    this.params.filterChangedCallback();
  }

  private extractUniqueValues(params: IFilterParams): void {
    const unique = new Set<string>();
    params.api.forEachNode((node) => {
      const value = node.data
        ? params.getValue(node, params.colDef)
        : undefined;
      if (value !== undefined && value !== null) {
        unique.add(String(value));
      }
    });

    this.uniqueValues.set(unique);
    this._sortedUniqueValues.set(
      Array.from(unique).sort((a, b) => a.localeCompare(b)),
    );
    this.selectedValues.set(new Set());
  }
}
