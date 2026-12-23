import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-icon-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="resource-icon">
      @if (value() !== null) {
        <img [alt]="alt()" [src]="iconUrl()" [height]="24" />
        <span class="ml-2 font-medium">{{ value() }}</span>
      }
    </div>
  `,
})
export class IconStatComponent {
  readonly iconUrl = input.required<string>();
  readonly alt = input.required<string>();
  readonly value = input<number | null>(null);
}
