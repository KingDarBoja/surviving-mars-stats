import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-external-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="sms-ext-link"
      [href]="href()"
      target="_blank"
      rel="noopener noreferrer"
    >
      <ng-content />
    </a>
  `,
  styles: [
    `
      .sms-ext-link {
        color: var(--sms-accent-cyan);
        text-decoration: none;
        border-bottom: 1px dashed var(--sms-accent-cyan);
        transition: color 150ms ease, border-color 150ms ease;

        &:hover {
          color: var(--sms-accent-gold);
          border-bottom-color: var(--sms-accent-gold);
        }
      }
    `,
  ],
})
export class ExternalLinkComponent {
  readonly href = input.required<string>();
}
