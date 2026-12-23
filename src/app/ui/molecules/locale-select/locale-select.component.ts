import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

import type { LocaleCode } from '../../../shared/schemas';

export type LocaleOption = {
  code: LocaleCode;
  label: string;
};

@Component({
  standalone: true,
  selector: 'sms-locale-select',
  imports: [MatButtonModule, MatIconModule, MatMenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      matIconButton
      type="button"
      [matMenuTriggerFor]="localeMenu"
      aria-label="Select display language"
    >
      <mat-icon>translate</mat-icon>
    </button>

    <mat-menu #localeMenu="matMenu">
      @for (locale of locales(); track locale.code) {
        <button
          mat-menu-item
          type="button"
          [disabled]="locale.code === activeLocale()"
          (click)="localeChange.emit(locale.code)"
        >
          <span>{{ locale.label }}</span>
        </button>
      }
    </mat-menu>
  `,
})
export class LocaleSelectComponent {
  readonly locales = input.required<readonly LocaleOption[]>();
  readonly activeLocale = input.required<LocaleCode>();
  readonly localeChange = output<LocaleCode>();
}
