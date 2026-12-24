import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-icon-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="resource-icon">
      @if (value() !== null) {
        <img class="stat-icon" [alt]="alt()" [src]="iconUrl()" [height]="24" />
        <span class="ml-2 sms-telemetry-value">{{ value() }}</span>
      }
    </div>
  `,
  styles: [
    `
      .stat-icon {
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
      }
    `,
  ],
})
export class IconStatComponent {
  readonly iconUrl = input.required<string>();
  readonly alt = input.required<string>();
  readonly value = input<number | null>(null);
}
