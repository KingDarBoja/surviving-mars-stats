import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ContentPageTemplateComponent,
  FaqContentComponent,
} from '@sms/shared-ui';

@Component({
  standalone: true,
  imports: [ContentPageTemplateComponent, FaqContentComponent],
  selector: 'sms-relaunched-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-content-page-template>
      <sms-faq-content />
    </sms-content-page-template>
  `,
})
export class RelaunchedFaqPageComponent {}
