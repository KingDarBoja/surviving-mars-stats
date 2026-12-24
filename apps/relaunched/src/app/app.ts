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
      label: 'Coordinates',
      route: '',
      icon: 'public',
      ariaLabel: 'map coordinates',
      exact: true,
    },
    {
      label: 'Tech Tree',
      route: 'tech-tree',
      icon: 'science',
      ariaLabel: 'tech tree',
    },
    {
      label: 'Database',
      icon: 'menu_book',
      ariaLabel: 'database menu',
      children: [
        {
          label: 'Achievements',
          route: 'achievements',
          icon: 'emoji_events',
          ariaLabel: 'achievements',
        },
        {
          label: 'Buildings',
          route: 'buildings',
          icon: 'apartment',
          ariaLabel: 'buildings',
        },
        {
          label: 'Commanders',
          route: 'commanders',
          icon: 'military_tech',
          ariaLabel: 'commanders',
        },
        {
          label: 'Factions',
          route: 'factions',
          icon: 'groups',
          ariaLabel: 'factions',
        },
        {
          label: 'Laws & Policies',
          route: 'laws',
          icon: 'gavel',
          ariaLabel: 'laws and policies',
        },
        {
          label: 'Maps',
          route: 'maps',
          icon: 'map',
          ariaLabel: 'maps',
        },
        {
          label: 'Resources',
          route: 'resources',
          icon: 'inventory_2',
          ariaLabel: 'resources',
        },
        {
          label: 'Specializations',
          route: 'specializations',
          icon: 'badge',
          ariaLabel: 'specializations',
        },
        {
          label: 'Sponsors & Milestones',
          route: 'sponsors',
          icon: 'corporate_fare',
          ariaLabel: 'sponsors and milestones',
        },
      ],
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
