import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

import type { Theme } from '../../../core/services';

@Component({
  standalone: true,
  selector: 'sms-theme-toggle-button',
  imports: [MatButtonModule, MatIconModule, MatMenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'menu') {
      <button
        mat-menu-item
        type="button"
        aria-label="toggle button between light and dark theme"
        (click)="toggleTheme.emit()"
      >
        <mat-icon>{{ iconName() }}</mat-icon>
        <span>{{ label() }}</span>
      </button>
    } @else {
      <button
        matIconButton
        type="button"
        aria-label="toggle button between light and dark theme"
        (click)="toggleTheme.emit()"
      >
        <mat-icon>{{ iconName() }}</mat-icon>
      </button>
    }
  `,
})
export class ThemeToggleButtonComponent {
  readonly theme = input.required<Theme>();
  readonly variant = input<'icon' | 'menu'>('icon');
  readonly toggleTheme = output<void>();

  protected readonly iconName = computed(() =>
    this.theme() === 'light' ? 'dark_mode' : 'light_mode',
  );
  protected readonly label = computed(() =>
    this.theme() === 'light' ? 'Dark mode' : 'Light mode',
  );
}
