import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import type { LocaleCode } from '@sms/shared-data';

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
      mat-button
      type="button"
      class="locale-trigger"
      [matMenuTriggerFor]="localeMenu"
      aria-label="Select display language"
    >
      <mat-icon>translate</mat-icon>
      <span class="locale-code">{{ activeLocale() }}</span>
    </button>

    <mat-menu #localeMenu="matMenu">
      @for (locale of locales(); track locale.code) {
        <button
          mat-menu-item
          type="button"
          [disabled]="locale.code === activeLocale()"
          (click)="localeChange.emit(locale.code)"
        >
          <span class="flex items-center justify-between gap-3">
            <span>{{ locale.label }}</span>
            <span class="text-xs uppercase opacity-70">{{ locale.code }}</span>
          </span>
        </button>
      }
    </mat-menu>
  `,
  styles: [
    `
      .locale-trigger {
        color: var(--sms-text-header);
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        min-width: auto;
        padding: 0 10px;
        height: 40px;

        &:hover {
          border-color: var(--sms-accent-cyan);
          color: var(--sms-accent-cyan);
        }
      }

      .locale-code {
        font-family: var(--sms-font-display);
        font-weight: 700;
        font-size: 0.78rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-left: 4px;
      }
    `,
  ],
})
export class LocaleSelectComponent {
  readonly locales = input.required<readonly LocaleOption[]>();
  readonly activeLocale = input.required<LocaleCode>();
  readonly localeChange = output<LocaleCode>();
}
