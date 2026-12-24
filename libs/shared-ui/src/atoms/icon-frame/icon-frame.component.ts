import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  selector: 'sms-icon-frame',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="icon-frame"
      [class.size-sm]="size() === 'sm'"
      [class.size-md]="size() === 'md'"
      [class.size-lg]="size() === 'lg'"
      [class.shape-hex]="shape() === 'hex'"
      [style.border-color]="accentColor() || null"
    >
      @if (src() && !imgFailed()) {
        <img
          [src]="src()"
          [alt]="alt()"
          loading="lazy"
          (error)="imgFailed.set(true)"
        />
      } @else {
        <mat-icon
          class="fallback-icon"
          [style.color]="accentColor() || null"
          aria-hidden="true"
        >
          {{ fallbackIcon() }}
        </mat-icon>
      }
    </div>
  `,
  styles: [
    `
      .icon-frame {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        padding: 4px;
        border: 1px solid var(--sms-border-strong);
        background-color: color-mix(
          in srgb,
          var(--sms-bg-surface-elevated) 88%,
          transparent
        );
        clip-path: polygon(
          6px 0,
          100% 0,
          100% calc(100% - 6px),
          calc(100% - 6px) 100%,
          0 100%,
          0 6px
        );
      }

      .shape-hex {
        clip-path: polygon(
          25% 4%,
          75% 4%,
          98% 50%,
          75% 96%,
          25% 96%,
          2% 50%
        );
      }

      .size-sm {
        width: 40px;
        height: 40px;
      }

      .size-md {
        width: 56px;
        height: 56px;
      }

      .size-lg {
        width: 72px;
        height: 72px;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .fallback-icon {
        color: var(--sms-accent-cyan);
        font-size: 24px;
        width: 24px;
        height: 24px;
      }

      .size-sm .fallback-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }

      .size-lg .fallback-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }
    `,
  ],
})
export class IconFrameComponent {
  readonly src = input<string | null | undefined>();
  readonly alt = input('');
  readonly fallbackIcon = input('category');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly shape = input<'chamfer' | 'hex'>('chamfer');
  readonly accentColor = input<string | null>(null);

  protected readonly imgFailed = linkedSignal(() => {
    this.src();
    return false;
  });
}
