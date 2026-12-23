import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-external-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a [href]="href()" target="_blank" rel="noopener noreferrer">
      <ng-content />
    </a>
  `,
})
export class ExternalLinkComponent {
  readonly href = input.required<string>();
}
