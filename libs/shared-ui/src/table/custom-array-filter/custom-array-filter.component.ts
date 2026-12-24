import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { IFilterAngularComp } from 'ag-grid-angular';
import { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

export type ArrayFilterModel = {
  value: string[];
};

@Component({
  selector: 'sms-custom-array-filter',
  imports: [MatButtonModule, MatCheckboxModule, MatListModule, ScrollingModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col overflow-hidden">
      <div class="p-2">
        <input
          type="search"
          class="filter-search-input"
          placeholder="Search..."
          aria-label="Filter options"
          [value]="searchQuery()"
          (input)="onSearchInput($event)"
        />
      </div>
      <mat-list class="custom-array-filter-container" cdkScrollable>
        @for (option of filteredOptions(); track option) {
          <mat-list-item
            [class.selected-option]="selectedOptions().includes(option)"
          >
            <mat-checkbox
              [value]="option"
              [checked]="selectedOptions().includes(option)"
              (change)="onCheckboxChange(option, $event.checked)"
            >
              {{ option }}
            </mat-checkbox>
          </mat-list-item>
        }
      </mat-list>
      <div class="flex flex-row gap-4 m-2 justify-between">
        <button mat-stroked-button type="button" (click)="resetFilter()">
          Reset
        </button>
        <button mat-flat-button type="button" (click)="applyFilter()">
          Apply
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .custom-array-filter-container {
        max-height: 240px;
        overflow-y: auto;
      }

      .filter-search-input {
        width: 100%;
        padding: 6px 10px;
        font-size: 0.85rem;
        font-family: var(--sms-font-body);
        color: var(--sms-text-primary);
        background-color: var(--sms-bg-surface-elevated);
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        outline: none;

        &:focus {
          border-color: var(--sms-accent-gold);
        }
      }
    `,
  ],
})
export class CustomArrayFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams;

  readonly predefinedOptions = signal<string[]>([]);
  readonly selectedOptions = signal<string[]>([]);
  readonly searchQuery = signal('');

  readonly filteredOptions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const options = this.predefinedOptions();
    return query
      ? options.filter((option) => option.toLowerCase().includes(query))
      : options;
  });

  agInit(params: IFilterParams): void {
    this.params = params;
    const options = params.colDef?.filterParams?.options as
      | string[]
      | undefined;

    if (options) {
      this.predefinedOptions.set(options);
    } else {
      this.inferPredefinedOptions(params);
    }
  }

  isFilterActive(): boolean {
    return this.selectedOptions().length > 0;
  }

  doesFilterPass(params: IDoesFilterPassParams): boolean {
    const selected = this.selectedOptions();
    if (selected.length === 0) {
      return true;
    }

    const cellValue = this.params.getValue(params.node, this.params.colDef);
    if (!Array.isArray(cellValue)) {
      return false;
    }

    const operation = this.params.colDef?.filterParams?.operation as
      | 'AND'
      | 'OR'
      | undefined;

    if (operation === 'AND') {
      return selected.every((selectedTag) =>
        cellValue.some(
          (item) => String(item).toLowerCase() === selectedTag.toLowerCase(),
        ),
      );
    }

    return selected.some((selectedTag) =>
      cellValue.some(
        (item) => String(item).toLowerCase() === selectedTag.toLowerCase(),
      ),
    );
  }

  getModel(): ArrayFilterModel | null {
    return this.isFilterActive() ? { value: this.selectedOptions() } : null;
  }

  setModel(model: ArrayFilterModel | null): void {
    if (model && Array.isArray(model.value)) {
      this.selectedOptions.set([...model.value]);
    } else {
      this.selectedOptions.set([]);
    }
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.searchQuery.set(target?.value ?? '');
  }

  onCheckboxChange(option: string, checked: boolean): void {
    const current = this.selectedOptions();
    if (checked) {
      if (!current.includes(option)) {
        this.selectedOptions.set([...current, option]);
      }
    } else {
      this.selectedOptions.set(current.filter((item) => item !== option));
    }
  }

  applyFilter(): void {
    this.params.filterChangedCallback();
  }

  resetFilter(): void {
    this.selectedOptions.set([]);
    this.searchQuery.set('');
    this.params.filterChangedCallback();
  }

  private inferPredefinedOptions(params: IFilterParams): void {
    const allTags = new Set<string>();
    params.api.forEachNode((node) => {
      const cellValue = node.data
        ? params.getValue(node, params.colDef)
        : undefined;
      if (Array.isArray(cellValue)) {
        cellValue.forEach((tag) => allTags.add(String(tag).toLowerCase()));
      }
    });
    this.predefinedOptions.set(Array.from(allTags).sort());
  }
}
