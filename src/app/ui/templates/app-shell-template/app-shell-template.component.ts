import { ChangeDetectionStrategy, Component } from '@angular/core';

import { NavigationBarComponent } from '../../organisms';

@Component({
  standalone: true,
  selector: 'sms-app-shell-template',
  imports: [NavigationBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-navigation-bar />

    <div class="container mx-auto py-4">
      <div class="p-4 mx-4 sms-border">
        <ng-content />
      </div>
    </div>
  `,
})
export class AppShellTemplateComponent {}
