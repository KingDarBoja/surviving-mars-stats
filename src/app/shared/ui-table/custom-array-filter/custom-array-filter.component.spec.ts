import type { IDoesFilterPassParams, IFilterParams } from 'ag-grid-community';

import { CustomArrayFilterComponent } from './custom-array-filter.component';

function createFilterParams(options: string[], operation?: 'AND' | 'OR') {
  const filterChangedCallback = jest.fn();
  const params = {
    colDef: {
      field: 'breakthroughs_view',
      filterParams: { options, operation },
    },
    getValue: (node: { data: { breakthroughs_view: string[] } }) =>
      node.data.breakthroughs_view,
    filterChangedCallback,
  } as unknown as IFilterParams;

  return { params, filterChangedCallback };
}

describe('CustomArrayFilterComponent', () => {
  it('should filter options by search query and support case-insensitive AND matching', () => {
    const component = new CustomArrayFilterComponent();
    const { params, filterChangedCallback } = createFilterParams(
      ['Cloning', 'Service Bots', 'Hive Mind'],
      'AND',
    );

    component.agInit(params);
    component.searchQuery.set('bot');
    expect(component.filteredOptions()).toEqual(['Service Bots']);

    component.onCheckboxChange('Cloning', true);
    component.onCheckboxChange('Service Bots', true);
    component.applyFilter();

    expect(filterChangedCallback).toHaveBeenCalledTimes(1);
    expect(
      component.doesFilterPass({
        node: { data: { breakthroughs_view: ['cloning', 'SERVICE BOTS'] } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(true);
    expect(
      component.doesFilterPass({
        node: { data: { breakthroughs_view: ['Cloning', 'Hive Mind'] } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(false);
  });

  it('should support default OR matching and reset/model methods', () => {
    const component = new CustomArrayFilterComponent();
    const { params, filterChangedCallback } = createFilterParams([
      'Cloning',
      'Service Bots',
      'Hive Mind',
    ]);

    component.agInit(params);
    component.setModel({ value: ['Cloning', 'Hive Mind'] });

    expect(component.getModel()).toEqual({ value: ['Cloning', 'Hive Mind'] });
    expect(
      component.doesFilterPass({
        node: { data: { breakthroughs_view: ['hive mind'] } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(true);
    expect(
      component.doesFilterPass({
        node: { data: { breakthroughs_view: ['Service Bots'] } },
      } as unknown as IDoesFilterPassParams),
    ).toBe(false);

    component.resetFilter();
    expect(component.isFilterActive()).toBe(false);
    expect(component.getModel()).toBeNull();
    expect(component.searchQuery()).toBe('');
    expect(filterChangedCallback).toHaveBeenCalledTimes(1);
  });
});
