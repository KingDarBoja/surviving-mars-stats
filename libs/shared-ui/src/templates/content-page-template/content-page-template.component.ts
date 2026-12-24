import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-content-page-template',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col space-y-5 max-w-5xl mx-auto">
      <ng-content />
    </section>
  `,
})
export class ContentPageTemplateComponent {}
