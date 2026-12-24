import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import {
  StatusBadgeComponent,
  type StatusBadgeTone,
} from '../../atoms';

@Component({
  standalone: true,
  selector: 'sms-edition-card',
  imports: [MatButtonModule, MatIconModule, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="edition-card sms-hud-panel flex flex-col h-full p-6 gap-4"
      [class.edition-card--vanilla]="accent() === 'vanilla'"
      [class.edition-card--relaunched]="accent() === 'relaunched'"
    >
      <div class="flex items-start justify-between gap-3">
        <img
          class="edition-logo object-contain"
          [src]="logoUrl()"
          [alt]="title()"
        />
        <sms-status-badge [label]="badgeLabel()" [tone]="badgeTone()" />
      </div>

      <div class="flex flex-col gap-1">
        <h2 class="edition-title m-0">{{ title() }}</h2>
        <p class="edition-subtitle m-0">{{ subtitle() }}</p>
      </div>

      <p class="edition-desc m-0 flex-1">{{ description() }}</p>

      @if (highlights().length > 0) {
        <ul class="edition-highlights m-0 p-0 list-none flex flex-col gap-1.5">
          @for (item of highlights(); track item) {
            <li class="flex items-center gap-2 text-xs">
              <span class="edition-bullet" aria-hidden="true"></span>
              <span>{{ item }}</span>
            </li>
          }
        </ul>
      }

      <div class="pt-2">
        <a
          mat-button
          class="edition-cta w-full"
          [href]="href()"
          [attr.aria-label]="ctaLabel() + ' ' + title()"
        >
          <span>{{ ctaLabel() }}</span>
          <mat-icon iconPositionEnd>arrow_forward</mat-icon>
        </a>
      </div>
    </article>
  `,
  styles: [
    `
      .edition-card {
        position: relative;
        transition: border-color 180ms ease, transform 180ms ease;

        &:hover {
          transform: translateY(-2px);
        }
      }

      .edition-card--vanilla {
        border-top: 3px solid var(--sms-vanilla-accent, var(--sms-accent-gold));

        &:hover {
          border-color: var(--sms-vanilla-accent, var(--sms-accent-gold));
        }

        .edition-bullet {
          background-color: var(--sms-vanilla-accent, var(--sms-accent-gold));
        }

        .edition-cta {
          border-color: var(--sms-vanilla-accent, var(--sms-accent-gold));
          color: var(--sms-vanilla-accent, var(--sms-accent-gold));
          background-color: color-mix(
            in srgb,
            var(--sms-vanilla-accent, var(--sms-accent-gold)) 14%,
            transparent
          );
        }
      }

      .edition-card--relaunched {
        border-top: 3px solid var(--sms-relaunched-accent, #d9885b);

        &:hover {
          border-color: var(--sms-relaunched-accent, #d9885b);
        }

        .edition-bullet {
          background-color: var(--sms-relaunched-accent, #d9885b);
        }

        .edition-cta {
          border-color: var(--sms-relaunched-accent, #d9885b);
          color: var(--sms-relaunched-accent, #d9885b);
          background-color: color-mix(
            in srgb,
            var(--sms-relaunched-accent, #d9885b) 14%,
            transparent
          );
        }
      }

      .edition-logo {
        height: 44px;
        max-width: 180px;
      }

      .edition-title {
        font-family: var(--sms-font-display);
        font-size: 1.5rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-text-primary);
      }

      .edition-subtitle {
        font-family: var(--sms-font-display);
        font-size: 0.85rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--sms-text-secondary);
      }

      .edition-desc {
        color: var(--sms-text-secondary);
        font-size: 0.9rem;
        line-height: 1.55;
      }

      .edition-highlights {
        color: var(--sms-text-primary);
      }

      .edition-bullet {
        width: 6px;
        height: 6px;
        transform: rotate(45deg);
        flex-shrink: 0;
      }

      .edition-cta {
        font-family: var(--sms-font-display);
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        border: 1px solid;
        border-radius: 2px;
        height: 42px;
      }
    `,
  ],
})
export class EditionCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly description = input.required<string>();
  readonly logoUrl = input.required<string>();
  readonly badgeLabel = input.required<string>();
  readonly badgeTone = input<StatusBadgeTone>('gold');
  readonly ctaLabel = input.required<string>();
  readonly href = input.required<string>();
  readonly highlights = input<readonly string[]>([]);
  readonly accent = input<'vanilla' | 'relaunched'>('vanilla');
}
