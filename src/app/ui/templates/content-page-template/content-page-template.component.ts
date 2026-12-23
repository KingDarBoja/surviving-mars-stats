import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-content-page-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col space-y-4">
      <ng-content />
    </section>
  `,
})
export class ContentPageTemplateComponent {}
