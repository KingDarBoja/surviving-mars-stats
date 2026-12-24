import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive } from '@angular/router';

export type NavLinkItem = {
  label: string;
  icon: string;
  ariaLabel: string;
  route?: string;
  href?: string;
  exact?: boolean;
  external?: boolean;
};

@Component({
  standalone: true,
  selector: 'sms-nav-links',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    RouterLink,
    RouterLinkActive,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'menu') {
      @for (link of links(); track link.ariaLabel) {
        @if (link.href) {
          <a
            mat-menu-item
            [href]="link.href"
            [attr.aria-label]="link.ariaLabel"
            [attr.target]="link.external ? '_blank' : null"
            [attr.rel]="link.external ? 'noopener noreferrer' : null"
          >
            <mat-icon>{{ link.icon }}</mat-icon>
            <span>{{ link.label }}</span>
          </a>
        } @else {
          <a
            mat-menu-item
            [routerLink]="link.route ?? ''"
            [attr.aria-label]="link.ariaLabel"
          >
            <mat-icon>{{ link.icon }}</mat-icon>
            <span>{{ link.label }}</span>
          </a>
        }
      }
    } @else {
      @for (link of links(); track link.ariaLabel) {
        @if (link.href) {
          <a
            mat-button
            class="hud-nav-btn"
            [href]="link.href"
            [attr.aria-label]="link.ariaLabel"
            [attr.target]="link.external ? '_blank' : null"
            [attr.rel]="link.external ? 'noopener noreferrer' : null"
          >
            <mat-icon>{{ link.icon }}</mat-icon>
            <span>{{ link.label }}</span>
          </a>
        } @else {
          <a
            mat-button
            class="hud-nav-btn"
            [routerLink]="link.route ?? ''"
            routerLinkActive="hud-nav-btn--active"
            [routerLinkActiveOptions]="{ exact: !!link.exact }"
            [attr.aria-label]="link.ariaLabel"
          >
            <mat-icon>{{ link.icon }}</mat-icon>
            <span>{{ link.label }}</span>
          </a>
        }
      }
    }
  `,
  styles: [
    `
      .hud-nav-btn {
        font-family: var(--sms-font-display);
        font-weight: 700;
        font-size: 0.85rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-text-header);
        border: 1px solid transparent;
        border-radius: 2px;
        height: 40px;

        &:hover {
          border-color: var(--sms-border-strong);
          background-color: var(--sms-accent-cyan-soft);
          color: var(--sms-accent-cyan);
        }
      }

      .hud-nav-btn--active {
        border-color: var(--sms-accent-gold);
        background-color: var(--sms-accent-gold-soft);
        color: var(--sms-accent-gold);
      }
    `,
  ],
})
export class NavLinksComponent {
  readonly links = input.required<readonly NavLinkItem[]>();
  readonly variant = input<'toolbar' | 'menu'>('toolbar');
}
