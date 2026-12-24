import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import {
  IconFrameComponent,
  StatusBadgeComponent,
  type StatusBadgeTone,
} from '../../atoms';

export type DetailCardBadge = {
  label: string;
  tone: StatusBadgeTone;
};

@Component({
  standalone: true,
  selector: 'sms-detail-card',
  imports: [IconFrameComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="detail-card sms-hud-panel h-full flex flex-col p-3.5 gap-2.5"
      [class.detail-card--interactive]="interactive()"
      [class.detail-card--selected]="selected()"
      [style.border-top-color]="accentColor() || null"
      [attr.tabindex]="interactive() ? 0 : null"
      [attr.role]="interactive() ? 'button' : null"
      (click)="onClick()"
      (keydown.enter)="onClick()"
      (keydown.space)="onSpace($event)"
    >
      <div class="flex items-start gap-3">
        <sms-icon-frame
          [src]="iconUrl()"
          [alt]="title()"
          [fallbackIcon]="fallbackIcon()"
          [accentColor]="accentColor()"
          [shape]="iconShape()"
        />
        <div class="flex-1 min-w-0 flex flex-col gap-1">
          <h3 class="card-title m-0 text-sm sm:text-base font-bold leading-snug">
            {{ title() }}
          </h3>
          @if (subtitle()) {
            <span class="card-subtitle text-xs uppercase tracking-wider">
              {{ subtitle() }}
            </span>
          }
          @if (badges().length > 0) {
            <div class="flex flex-wrap gap-1 mt-0.5">
              @for (badge of badges(); track badge.label) {
                <sms-status-badge [label]="badge.label" [tone]="badge.tone" />
              }
            </div>
          }
        </div>
      </div>

      <div class="card-body flex-1 flex flex-col gap-2 text-xs sm:text-sm">
        <ng-content />
      </div>
    </article>
  `,
  styles: [
    `
      .detail-card {
        border-top: 2px solid var(--sms-border-strong);
        transition: border-color 150ms ease, background-color 150ms ease;
      }

      .detail-card--interactive {
        cursor: pointer;

        &:hover {
          border-color: var(--sms-accent-cyan);
          background-color: var(--sms-bg-surface-elevated);
        }
      }

      .detail-card--selected {
        border-color: var(--sms-accent-gold);
        box-shadow: 0 0 0 1px var(--sms-accent-gold);
      }

      .card-title {
        color: var(--sms-text-primary);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .card-subtitle {
        font-family: var(--sms-font-display);
        color: var(--sms-text-secondary);
      }

      .card-body {
        color: var(--sms-text-secondary);
      }
    `,
  ],
})
export class DetailCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly iconUrl = input<string | null | undefined>();
  readonly fallbackIcon = input('category');
  readonly iconShape = input<'chamfer' | 'hex'>('chamfer');
  readonly accentColor = input<string | null>(null);
  readonly badges = input<readonly DetailCardBadge[]>([]);
  readonly interactive = input(false);
  readonly selected = input(false);

  readonly cardSelect = output<void>();

  protected onClick(): void {
    if (this.interactive()) {
      this.cardSelect.emit();
    }
  }

  protected onSpace(event: Event): void {
    if (this.interactive()) {
      event.preventDefault();
      this.cardSelect.emit();
    }
  }
}
