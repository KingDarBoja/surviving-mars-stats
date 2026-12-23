import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-faq-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h3>{{ title() }}</h3>
      <p>
        <ng-content />
      </p>
    </div>
    @if (showDivider()) {
      <hr class="w-full" />
    }
  `,
})
export class FaqSectionComponent {
  readonly title = input.required<string>();
  readonly showDivider = input(true);
}
