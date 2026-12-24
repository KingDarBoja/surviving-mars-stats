import { TestBed } from '@angular/core/testing';
import type { IFilterParams } from 'ag-grid-community';

import { CustomSetFilterComponent } from './custom-set-filter.component';

describe('CustomSetFilterComponent', () => {
  it('initializes sorted unique options and filters matching rows', () => {
    const fixture = TestBed.createComponent(CustomSetFilterComponent);
    const component = fixture.componentInstance;
    const filterChangedCallback = jest.fn();

    const params = {
      colDef: {
        filterParams: {
          options: ['Rough', 'Flat', 'Steep', 'Flat'],
        },
      },
      getValue: (node: { data: { topo: string } }) => node.data.topo,
      filterChangedCallback,
    } as unknown as IFilterParams;

    component.agInit(params);
    expect(component.sortedUniqueValues).toEqual(['Flat', 'Rough', 'Steep']);
    expect(component.isFilterActive()).toBe(false);

    component.onCheckboxChange('Rough', true);
    expect(filterChangedCallback).toHaveBeenCalledTimes(1);
    expect(component.isFilterActive()).toBe(true);
    expect(component.getModel()).toEqual(['Rough']);
    expect(
      component.doesFilterPass({
        node: { data: { topo: 'Rough' } },
      } as never),
    ).toBe(true);
    expect(
      component.doesFilterPass({
        node: { data: { topo: 'Flat' } },
      } as never),
    ).toBe(false);

    component.resetFilter();
    expect(component.isFilterActive()).toBe(false);
    expect(component.getModel()).toBeNull();
  });
});
