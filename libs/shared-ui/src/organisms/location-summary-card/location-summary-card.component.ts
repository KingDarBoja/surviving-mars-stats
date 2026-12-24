import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import {
  LocaleService,
  type LandingLocationSchemaColumn,
} from '@sms/shared-data';

import {
  MapPreviewImageComponent,
  PanelHeaderComponent,
  StatRowComponent,
} from '../../atoms';
import { StatGroupComponent, type StatGroupItem } from '../../molecules';

@Component({
  standalone: true,
  selector: 'sms-location-summary-card',
  imports: [
    PanelHeaderComponent,
    MapPreviewImageComponent,
    StatRowComponent,
    StatGroupComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="
        compact()
          ? 'h-full min-w-0 overflow-x-hidden px-4 pb-4'
          : 'sms-hud-panel h-full flex flex-col'
      "
    >
      @if (showHeader()) {
        <sms-panel-header
          [title]="'Map Name'"
          [badge]="location()?.coordinates_view ?? null"
        />
      }
      <div
        class="flex flex-col items-center justify-center"
        [class.gap-1]="compact()"
        [class.p-2]="compact()"
        [class.gap-2]="!compact()"
        [class.p-4]="!compact()"
      >
        <div class="landing-map">
          <sms-map-preview-image
            [mapId]="location()?.map_name"
            [alt]="location()?.map_name_view ?? 'Map preview'"
            [compact]="compact()"
          />
        </div>
        <span
          class="map-title font-bold tracking-wider uppercase text-center break-words max-w-full"
          [class.text-xs]="compact()"
          [class.text-sm]="!compact()"
        >
          {{ location()?.map_name_view ?? '---' }}
        </span>
      </div>
      <div
        class="flex flex-col"
        [class.gap-0.5]="compact()"
        [class.px-2.5]="compact()"
        [class.pb-2.5]="compact()"
        [class.text-xs]="compact()"
        [class.min-w-0]="compact()"
        [class.gap-1]="!compact()"
        [class.px-4]="!compact()"
        [class.pb-4]="!compact()"
      >
        <sms-stat-row
          [label]="coordinatesLabel()"
          [value]="location()?.coordinates_view"
          [compact]="compact()"
          [highlight]="true"
        />
        <sms-stat-row
          [label]="topographyLabel()"
          [value]="translatedTopography()"
          [compact]="compact()"
        />
        <sms-stat-row
          [label]="altitudeLabel()"
          [value]="location()?.altitude"
          unit="m."
          [compact]="compact()"
        />
        <sms-stat-row
          [label]="temperatureLabel()"
          [value]="location()?.temperature"
          unit="℃"
          [compact]="compact()"
        />
        <sms-stat-row
          [label]="landingZoneLabel()"
          [value]="translatedNamedLocation()"
          [compact]="compact()"
        />
        <sms-stat-row
          label="Difficulty"
          [value]="location()?.difficulty"
          [compact]="compact()"
        />

        <section
          class="grid grid-cols-2 mt-2 min-w-0"
          [class.gap-2]="compact()"
          [class.gap-4]="!compact()"
        >
          <sms-stat-group
            [title]="resourcesLabel()"
            [items]="resourceItems()"
            ratingTone="resource"
            [compact]="compact()"
          />
          <sms-stat-group
            [title]="disastersLabel()"
            [items]="disasterItems()"
            ratingTone="threat"
            [compact]="compact()"
          />
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }

      .map-title {
        font-family: var(--sms-font-display);
        color: var(--sms-text-primary);
      }
    `,
  ],
})
export class LocationSummaryCardComponent {
  private readonly localeService = inject(LocaleService);

  readonly location = input<LandingLocationSchemaColumn | undefined>();
  readonly compact = input(false);
  readonly showHeader = input(true);

  protected readonly coordinatesLabel = computed(() =>
    this.localeService.translateMisc('Coordinates'),
  );
  protected readonly topographyLabel = computed(() =>
    this.localeService.translateMisc('Topography'),
  );
  protected readonly altitudeLabel = computed(() =>
    this.localeService.translateMisc('Altitude'),
  );
  protected readonly temperatureLabel = computed(() =>
    this.localeService.translateMisc('Temperature'),
  );
  protected readonly landingZoneLabel = computed(() =>
    this.localeService.translateMisc('Location'),
  );
  protected readonly resourcesLabel = computed(() =>
    this.localeService.translateMisc('Resources'),
  );
  protected readonly disastersLabel = computed(() =>
    this.localeService.translateMisc('THREATS'),
  );

  protected readonly translatedTopography = computed(() => {
    const topo = this.location()?.topography;
    return topo ? this.localeService.translateMisc(topo) : null;
  });

  protected readonly translatedNamedLocation = computed(() => {
    const loc = this.location()?.named_location ?? null;
    return loc ? this.localeService.translateLocation(loc) : null;
  });

  protected readonly resourceItems = computed<readonly StatGroupItem[]>(() => {
    const loc = this.location();
    return [
      { label: this.localeService.translateMisc('Metals'), value: loc?.metals },
      {
        label: this.localeService.translateMisc('Rare Metals'),
        value: loc?.rare_metals,
      },
      {
        label: this.localeService.translateMisc('Concrete'),
        value: loc?.concrete,
      },
      { label: this.localeService.translateMisc('Water'), value: loc?.water },
    ];
  });

  protected readonly disasterItems = computed<readonly StatGroupItem[]>(() => {
    const loc = this.location();
    return [
      {
        label: this.localeService.translateMisc('Dust Devils'),
        value: loc?.dust_devils,
      },
      {
        label: this.localeService.translateMisc('Dust Storms'),
        value: loc?.dust_storm,
      },
      {
        label: this.localeService.translateMisc('Meteors'),
        value: loc?.meteors,
      },
      {
        label: this.localeService.translateMisc('Cold Waves'),
        value: loc?.cold_waves,
      },
    ];
  });
}
