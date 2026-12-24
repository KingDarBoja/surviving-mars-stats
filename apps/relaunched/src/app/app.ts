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
      logoUrl="icons/official/relaunched_logo_base.png"
      logoAlt="Surviving Mars: Relaunched logo"
      editionBadge="RELAUNCHED"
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
      label: 'Overview',
      route: '',
      icon: 'construction',
      ariaLabel: 'relaunched overview',
      exact: true,
    },
    {
      label: 'FAQ',
      route: 'faq',
      icon: 'info',
      ariaLabel: 'FAQ',
    },
    {
      label: 'Vanilla',
      href: environment.vanilla,
      icon: 'planet',
      ariaLabel: 'vanilla explorer',
    },
    {
      label: 'Hub',
      href: environment.portal,
      icon: 'apps',
      ariaLabel: 'mission hub',
    },
  ];
}
