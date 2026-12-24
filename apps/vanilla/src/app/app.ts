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
      logoAlt="Surviving Mars Vanilla logo"
      editionBadge="VANILLA"
      [navLinks]="navLinks"
    >
      <router-outlet />
    </sms-app-shell-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly navLinks: readonly NavLinkItem[] = [
    {
      label: 'Explorer',
      route: '',
      icon: 'planet',
      ariaLabel: 'vanilla explorer',
      exact: true,
    },
    {
      label: 'FAQ',
      route: 'faq',
      icon: 'info',
      ariaLabel: 'FAQ',
    },
    {
      label: 'Relaunched',
      href: environment.relaunched,
      icon: 'construction',
      ariaLabel: 'relaunched',
    },
    {
      label: 'Hub',
      href: environment.portal,
      icon: 'apps',
      ariaLabel: 'mission hub',
    },
  ];
}
