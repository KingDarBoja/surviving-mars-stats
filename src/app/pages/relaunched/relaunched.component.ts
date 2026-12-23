import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ContentPageTemplateComponent } from '../../ui/templates';

@Component({
  standalone: true,
  imports: [ContentPageTemplateComponent],
  selector: 'sms-relaunched-landing-location',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sms-content-page-template>
      <h2>TBD</h2>
    </sms-content-page-template>
  `,
})
export class RelaunchedLandingLocationComponent {}
