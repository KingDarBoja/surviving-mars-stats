import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

import type { SurvivingMarsBreakthroughVersionValue } from '../../../shared/schemas';

@Component({
  standalone: true,
  selector: 'sms-game-version-select',
  imports: [MatFormFieldModule, MatSelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field>
      <mat-label>Select game version</mat-label>
      <mat-select
        [value]="selected()"
        [disabled]="disabled()"
        (selectionChange)="onChange($event)"
      >
        @for (gameVersion of versions(); track gameVersion.id) {
          <mat-option [value]="gameVersion">{{ gameVersion.label }}</mat-option>
        }
      </mat-select>
    </mat-form-field>
  `,
})
export class GameVersionSelectComponent {
  readonly versions =
    input.required<readonly SurvivingMarsBreakthroughVersionValue[]>();
  readonly selected = input.required<SurvivingMarsBreakthroughVersionValue>();
  readonly disabled = input(false);
  readonly versionChange = output<SurvivingMarsBreakthroughVersionValue>();

  protected onChange({
    value,
  }: MatSelectChange<SurvivingMarsBreakthroughVersionValue>): void {
    this.versionChange.emit(value);
  }
}
