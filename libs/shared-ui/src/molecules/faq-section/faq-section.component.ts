import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-faq-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="faq-block p-4">
      <h3 class="faq-title m-0 mb-2">{{ title() }}</h3>
      <p class="faq-body m-0">
        <ng-content />
      </p>
    </article>
    @if (showDivider()) {
      <hr class="faq-divider w-full m-0" />
    }
  `,
  styles: [
    `
      .faq-block {
        border-left: 3px solid var(--sms-accent-cyan);
        background-color: color-mix(
          in srgb,
          var(--sms-bg-surface-elevated) 55%,
          transparent
        );
      }

      .faq-title {
        font-family: var(--sms-font-display);
        font-size: 1.15rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-accent-gold);
      }

      .faq-body {
        color: var(--sms-text-primary);
        line-height: 1.6;
      }

      .faq-divider {
        border: 0;
        border-top: 1px solid color-mix(in srgb, var(--sms-border) 60%, transparent);
      }
    `,
  ],
})
export class FaqSectionComponent {
  readonly title = input.required<string>();
  readonly showDivider = input(true);
}
