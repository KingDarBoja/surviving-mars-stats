import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'sms-brand-logo',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a routerLink="./" aria-label="Home" class="inline-flex items-center">
      <img
        id="nav-logo"
        class="object-contain"
        [src]="logoUrl()"
        [alt]="alt()"
      />
    </a>
  `,
  styles: [
    `
      #nav-logo {
        height: 48px;
      }
    `,
  ],
})
export class BrandLogoComponent {
  readonly logoUrl = input.required<string>();
  readonly alt = input('Surviving Mars logo');
}
