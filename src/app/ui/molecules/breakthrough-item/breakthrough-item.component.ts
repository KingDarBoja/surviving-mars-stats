import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-breakthrough-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex p-4 gap-4 sms-border-top">
      <img class="bt-icon" [alt]="name()" [src]="iconUrl()" />
      <div class="flex flex-col gap-1">
        <h4 class="m-0" [class.sms-bt-pa]="highlight()">
          {{ name() }}
        </h4>
        <p class="m-0 text-justify text-sm">{{ description() }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      .bt-icon {
        width: 64px;
        object-fit: contain;
      }
    `,
  ],
})
export class BreakthroughItemComponent {
  readonly iconUrl = input.required<string>();
  readonly name = input.required<string>();
  readonly description = input.required<string>();
  readonly highlight = input(false);
}
