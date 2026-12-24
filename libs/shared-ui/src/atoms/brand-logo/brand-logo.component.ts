import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  standalone: true,
  selector: 'sms-brand-logo',
  imports: [RouterLink, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (href(); as externalHref) {
      <a
        [href]="externalHref"
        aria-label="Home"
        class="inline-flex items-center gap-3 no-underline"
      >
        <img
          id="nav-logo"
          class="object-contain"
          [src]="logoUrl()"
          [alt]="alt()"
        />
        @if (badge(); as badgeText) {
          <sms-status-badge [label]="badgeText" tone="gold" />
        }
      </a>
    } @else {
      <a
        [routerLink]="routerLinkTarget() ?? './'"
        aria-label="Home"
        class="inline-flex items-center gap-3 no-underline"
      >
        <img
          id="nav-logo"
          class="object-contain"
          [src]="logoUrl()"
          [alt]="alt()"
        />
        @if (badge(); as badgeText) {
          <sms-status-badge [label]="badgeText" tone="gold" />
        }
      </a>
    }
  `,
  styles: [
    `
      #nav-logo {
        height: 44px;
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly logoUrl = input.required<string>();
  readonly alt = input('Surviving Mars logo');
  readonly badge = input<string | null>(null);
  readonly routerLinkTarget = input<string | null>('./');
  readonly href = input<string | null>(null);
}
