import type { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

import { CustomSetFilterComponent } from './custom-set-filter.component';

function createFilterParams(options: string[]) {
  const filterChangedCallback = jest.fn();
  const params = {
    colDef: {
      field: 'topography',
      filterParams: { options },
    },
    getValue: (node: { data: Record<string, string> }) => node.data['topography'],
    filterChangedCallback,
  } as unknown as IFilterParams;

  return { params, filterChangedCallback };
}

describe('CustomSetFilterComponent', () => {
  it('should sort predefined options and filter them by search query', () => {
    const component = new CustomSetFilterComponent();
    const { params } = createFilterParams(['Steep', 'Mountainous', 'Rough']);

    component.agInit(params);

    expect(component.sortedUniqueValues).toEqual([
      'Mountainous',
      'Rough',
      'Steep',
    ]);
    expect(component.isFilterActive()).toBe(false);

    component.searchQuery.set('moun');
    expect(component.filteredValues()).toEqual(['Mountainous']);
  });

  it('should toggle values, filter rows, clear, and notify AG Grid', () => {
    const component = new CustomSetFilterComponent();
    const { params, filterChangedCallback } = createFilterParams([
      'Steep',
      'Rough',
    ]);

    component.agInit(params);
    component.onCheckboxChange('Steep', true);

    expect(component.isFilterActive()).toBe(true);
    expect(filterChangedCallback).toHaveBeenCalledTimes(1);
    expect(
      component.doesFilterPass({
        node: { data: { topography: 'Steep' } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(true);
    expect(
      component.doesFilterPass({
        node: { data: { topography: 'Rough' } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(false);

    expect(component.getModel()).toEqual(['Steep']);
    component.setModel(['Rough']);
    expect(component.getModel()).toEqual(['Rough']);
    component.resetFilter();
    expect(component.getModel()).toBeNull();
    expect(component.searchQuery()).toBe('');
    expect(filterChangedCallback).toHaveBeenCalledTimes(2);
  });
});
