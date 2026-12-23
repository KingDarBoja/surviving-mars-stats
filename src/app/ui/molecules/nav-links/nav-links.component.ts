import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';

export type NavLinkItem = {
  label: string;
  route: string;
  icon: string;
  ariaLabel: string;
};

@Component({
  standalone: true,
  selector: 'sms-nav-links',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'menu') {
      @for (link of links(); track link.route) {
        <a
          mat-menu-item
          [routerLink]="link.route"
          [attr.aria-label]="link.ariaLabel"
        >
          <mat-icon>{{ link.icon }}</mat-icon>
          <span>{{ link.label }}</span>
        </a>
      }
    } @else {
      @for (link of links(); track link.route) {
        <a
          matButton="filled"
          [routerLink]="link.route"
          [attr.aria-label]="link.ariaLabel"
        >
          <mat-icon>{{ link.icon }}</mat-icon>
          <span>{{ link.label }}</span>
        </a>
      }
    }
  `,
})
export class NavLinksComponent {
  readonly links = input.required<readonly NavLinkItem[]>();
  readonly variant = input<'toolbar' | 'menu'>('toolbar');
}
