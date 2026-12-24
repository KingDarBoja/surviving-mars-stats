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
import type { Theme } from '@sms/shared-data';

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
        class="hud-icon-btn"
        aria-label="toggle button between light and dark theme"
        [title]="label()"
        (click)="toggleTheme.emit()"
      >
        <mat-icon>{{ iconName() }}</mat-icon>
      </button>
    }
  `,
  styles: [
    `
      .hud-icon-btn {
        color: var(--sms-text-header);
        border: 1px solid var(--sms-border);
        border-radius: 2px;

        &:hover {
          border-color: var(--sms-accent-gold);
          color: var(--sms-accent-gold);
        }
      }
    `,
  ],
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
