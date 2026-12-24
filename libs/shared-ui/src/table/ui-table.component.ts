import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
} from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { iconSetMaterial, themeMaterial } from 'ag-grid-community';
import type {
  AbstractColDef,
  DataTypeDefinition,
  GridApi,
  GridOptions,
  GridReadyEvent,
  GridState,
  RowSelectedEvent,
  RowSelectionOptions,
} from 'ag-grid-community';

import { registerAgGridModules } from './ui-table.register';

export type { ColDef, ColGroupDef } from 'ag-grid-community';

/** Register AG-Grid modules lazily when the table chunk loads. */
registerAgGridModules();

@Component({
  standalone: true,
  imports: [AgGridAngular],
  selector: 'sms-ui-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sms-hud-panel overflow-hidden">
      <ag-grid-angular
        style="width: 100%; height: 550px"
        [gridOptions]="gridOptions"
        [dataTypeDefinitions]="dataTypeDefinitions"
        [rowSelection]="rowSelection()"
        [initialState]="initialState()"
        [rowData]="rowData()"
        [columnDefs]="colDefs()"
        (gridReady)="gridReadyEvent($event)"
        (rowSelected)="rowSelectedEvent($event)"
      />
    </div>
  `,
})
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class UiTableComponent<TData = any> {
  readonly gridId = input.required<string>();
  readonly rowData = input.required<TData[]>();
  readonly colDefs = input.required<AbstractColDef<TData>[]>();

  readonly gridReady = output<GridReadyEvent>();
  readonly rowSelected = output<TData | undefined>();

  readonly initialState = input<GridState | undefined>();

  readonly rowSelection = input<RowSelectionOptions | 'single' | 'multiple'>({
    mode: 'singleRow',
    enableClickSelection: true,
  });

  private _gridApi!: GridApi;

  protected gridReadyEvent(params: GridReadyEvent) {
    this._gridApi = params.api;
    this.gridReady.emit(params);
  }

  protected rowSelectedEvent({ node, data }: RowSelectedEvent<TData>) {
    if (!this._gridApi) {
      return;
    }

    const selectedNodes = this._gridApi.getSelectedNodes();

    if (node.isSelected()) {
      this.rowSelected.emit(data);
    } else if (selectedNodes.length === 0) {
      this.rowSelected.emit(undefined);
    }
  }

  readonly gridOptions: GridOptions = {
    theme: themeMaterial
      .withPart(iconSetMaterial)
      .withParams(
        {
          iconSize: 18,
          fontSize: 12,
          fontFamily: "'Exo 2', Roboto, sans-serif",
          headerFontFamily: "'Rajdhani', 'Exo 2', sans-serif",
          headerFontWeight: 700,
          rowHeight: 40,
          headerHeight: 42,
          browserColorScheme: 'light',
        },
        'light-mode',
      )
      .withParams(
        {
          iconSize: 18,
          fontSize: 12,
          fontFamily: "'Exo 2', Roboto, sans-serif",
          headerFontFamily: "'Rajdhani', 'Exo 2', sans-serif",
          headerFontWeight: 700,
          rowHeight: 40,
          headerHeight: 42,
          browserColorScheme: 'dark',
        },
        'dark-mode',
      ),
    tooltipShowMode: 'whenTruncated',
    tooltipShowDelay: 500,
    tooltipHideDelay: 5000,
    defaultColDef: {
      headerClass: 'ag-custom-header',
      cellClass: 'ag-custom-cell',
      wrapHeaderText: true,
      autoHeaderHeight: true,
      filterParams: {
        maxNumConditions: 1,
        buttons: ['apply', 'clear', 'reset', 'cancel'],
      },
      flex: 1,
      minWidth: 140,
      context: {
        label: '',
      },
    },
    pagination: true,
    suppressCellFocus: false,
  };

  constructor() {
    effect(() => {
      this.gridOptions.gridId = this.gridId();
    });
  }

  readonly dataTypeDefinitions: Record<string, DataTypeDefinition> = {};
}
