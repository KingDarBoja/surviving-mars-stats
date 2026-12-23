import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-panel-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h3 class="m-0 p-2 text-center sms-header">{{ title() }}</h3>`,
})
export class PanelHeaderComponent {
  readonly title = input.required<string>();
}
