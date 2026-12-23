import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import {
  getSurvivingMarsMapImagePath,
  type SurvivingMarsMapId,
} from '../../../shared/schemas';

@Component({
  standalone: true,
  selector: 'sms-map-preview-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (imageSrc(); as src) {
      <img class="sms-image" [alt]="alt()" [src]="src" />
    } @else {
      <div
        class="sms-image flex flex-col items-center justify-center w-[240px] h-[160px] text-xs opacity-70"
        role="img"
        aria-label="No map selected"
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="2" />
          <ellipse cx="24" cy="24" rx="18" ry="7" stroke="currentColor" stroke-width="1.5" />
          <line x1="24" y1="6" x2="24" y2="42" stroke="currentColor" stroke-width="1.5" />
        </svg>
        <span class="mt-2">Select a location</span>
      </div>
    }
  `,
})
export class MapPreviewImageComponent {
  readonly mapId = input<SurvivingMarsMapId | null | undefined>();
  readonly alt = input('Map preview');

  protected readonly imageSrc = computed(() => {
    const id = this.mapId();
    return id ? getSurvivingMarsMapImagePath(id) : null;
  });
}
