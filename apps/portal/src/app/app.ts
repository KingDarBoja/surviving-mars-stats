import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppShellTemplateComponent, type NavLinkItem } from '@sms/shared-ui';

import { environment } from '../environments/environment';

@Component({
  imports: [RouterModule, AppShellTemplateComponent],
  standalone: true,
  selector: 'sms-root',
  styleUrl: './app.scss',
  template: `
    <sms-app-shell-template
      logoUrl="icons/official/vanilla_logo_base.png"
      logoAlt="Surviving Mars Mission Hub logo"
      editionBadge="HUB"
      [navLinks]="navLinks"
      [showLocaleSelect]="false"
    >
      <router-outlet />
    </sms-app-shell-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly navLinks: readonly NavLinkItem[] = [
    {
      label: 'Hub',
      route: '',
      icon: 'apps',
      ariaLabel: 'mission hub',
      exact: true,
    },
    {
      label: 'Vanilla',
      href: environment.vanilla,
      icon: 'planet',
      ariaLabel: 'vanilla explorer',
    },
    {
      label: 'Relaunched',
      href: environment.relaunched,
      icon: 'construction',
      ariaLabel: 'relaunched explorer',
    },
    {
      label: 'FAQ',
      route: 'faq',
      icon: 'info',
      ariaLabel: 'FAQ',
    },
  ];
}
