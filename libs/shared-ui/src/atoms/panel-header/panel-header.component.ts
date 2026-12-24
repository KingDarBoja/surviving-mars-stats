import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  standalone: true,
  selector: 'sms-panel-header',
  imports: [StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sms-hud-header flex items-center justify-between gap-2 px-3 py-2">
      <h3 class="m-0 text-sm font-bold tracking-widest uppercase">
        {{ title() }}
      </h3>
      @if (badge(); as badgeText) {
        <sms-status-badge [label]="badgeText" tone="gold" />
      }
    </div>
  `,
})
export class PanelHeaderComponent {
  readonly title = input.required<string>();
  readonly badge = input<string | null>(null);
}
