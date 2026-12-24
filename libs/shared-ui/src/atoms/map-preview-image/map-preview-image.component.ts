import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  getSurvivingMarsMapImagePath,
  type SurvivingMarsMapId,
} from '@sms/shared-data';

@Component({
  standalone: true,
  selector: 'sms-map-preview-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reticle-frame">
      <span class="reticle reticle--tl" aria-hidden="true"></span>
      <span class="reticle reticle--tr" aria-hidden="true"></span>
      <span class="reticle reticle--bl" aria-hidden="true"></span>
      <span class="reticle reticle--br" aria-hidden="true"></span>

      @if (imageSrc(); as src) {
        <img
          class="sms-image"
          [class.max-h-[88px]]="compact()"
          [class.w-auto]="compact()"
          [alt]="alt()"
          [src]="src"
        />
      } @else {
        <div
          class="sms-image flex flex-col items-center justify-center text-xs"
          style="color: var(--sms-text-secondary)"
          [class]="compact() ? 'w-[160px] h-[88px]' : 'w-[240px] h-[160px]'"
          role="img"
          aria-label="No map selected"
        >
          <svg
            [attr.width]="compact() ? 32 : 48"
            [attr.height]="compact() ? 32 : 48"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
            style="color: var(--sms-accent-cyan)"
          >
            <circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="1.5" />
            <ellipse cx="24" cy="24" rx="18" ry="7" stroke="currentColor" stroke-width="1.2" />
            <line x1="24" y1="6" x2="24" y2="42" stroke="currentColor" stroke-width="1.2" />
            <circle cx="24" cy="24" r="3" fill="currentColor" opacity="0.6" />
          </svg>
          <span
            class="uppercase tracking-widest sms-font-display font-semibold"
            [class]="compact() ? 'mt-1' : 'mt-2'"
          >
            Select a location
          </span>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .reticle-frame {
        position: relative;
        display: inline-block;
        padding: 4px;
      }

      .reticle {
        position: absolute;
        width: 10px;
        height: 10px;
        border-color: var(--sms-accent-gold);
        pointer-events: none;
      }

      .reticle--tl {
        top: 0;
        left: 0;
        border-top: 2px solid;
        border-left: 2px solid;
      }

      .reticle--tr {
        top: 0;
        right: 0;
        border-top: 2px solid;
        border-right: 2px solid;
      }

      .reticle--bl {
        bottom: 0;
        left: 0;
        border-bottom: 2px solid;
        border-left: 2px solid;
      }

      .reticle--br {
        bottom: 0;
        right: 0;
        border-bottom: 2px solid;
        border-right: 2px solid;
      }
    `,
  ],
})
export class MapPreviewImageComponent {
  readonly mapId = input<SurvivingMarsMapId | null | undefined>();
  readonly alt = input('Map preview');
  readonly compact = input(false);

  protected readonly imageSrc = computed(() => {
    const id = this.mapId();
    return id ? getSurvivingMarsMapImagePath(id) : null;
  });
}
