import { TestBed } from '@angular/core/testing';
import type { IFilterParams } from 'ag-grid-community';

import { CustomArrayFilterComponent } from './custom-array-filter.component';

describe('CustomArrayFilterComponent', () => {
  it('supports AND filtering across array values', () => {
    const fixture = TestBed.createComponent(CustomArrayFilterComponent);
    const component = fixture.componentInstance;
    const filterChangedCallback = jest.fn();

    const params = {
      colDef: {
        filterParams: {
          operation: 'AND',
          options: ['Cloning', 'Service Bots', 'Extractor AI'],
        },
      },
      getValue: (node: { data: { bts: string[] } }) => node.data.bts,
      filterChangedCallback,
    } as unknown as IFilterParams;

    component.agInit(params);
    component.onCheckboxChange('Cloning', true);
    component.onCheckboxChange('Service Bots', true);
    component.applyFilter();

    expect(filterChangedCallback).toHaveBeenCalledTimes(1);
    expect(component.getModel()).toEqual({
      value: ['Cloning', 'Service Bots'],
    });
    expect(
      component.doesFilterPass({
        node: { data: { bts: ['Cloning', 'Service Bots', 'Dry Farming'] } },
      } as never),
    ).toBe(true);
    expect(
      component.doesFilterPass({
        node: { data: { bts: ['Cloning'] } },
      } as never),
    ).toBe(false);

    component.resetFilter();
    expect(component.isFilterActive()).toBe(false);
    expect(component.getModel()).toBeNull();
  });
});
