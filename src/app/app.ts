import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AppShellTemplateComponent } from './ui/templates';

@Component({
  imports: [RouterModule, AppShellTemplateComponent],
  standalone: true,
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'app-root',
  styleUrl: './app.scss',
  template: `
    <sms-app-shell-template>
      <router-outlet />
    </sms-app-shell-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected title = 'surviving-mars-stats';
}
