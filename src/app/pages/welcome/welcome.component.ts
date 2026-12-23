import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ContentPageTemplateComponent } from '../../ui/templates';

@Component({
  standalone: true,
  imports: [ContentPageTemplateComponent],
  selector: 'sms-welcome',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'welcome.component.html',
})
export class WelcomeComponent {}
