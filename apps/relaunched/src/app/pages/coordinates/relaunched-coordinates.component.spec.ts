import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  LandingLocationSelectionService,
  SurvivingMarsMapName,
  SurvivingMarsMapNameI18N,
} from '@sms/shared-data';
import {
  RelaunchedCoordinatesService,
  RelaunchedDataService,
  type RelaunchedCoordinateRow,
} from '@sms/shared-data/relaunched';
import { UiTableComponent } from '@sms/shared-ui/table';
import { of } from 'rxjs';

import { RelaunchedCoordinatesPageComponent } from './relaunched-coordinates.component';

@Component({
  standalone: true,
  selector: 'sms-ui-table',
  template: '<div data-testid="mock-ui-table"></div>',
})
class MockUiTableComponent {
  readonly gridId = input('');
  readonly rowData = input<unknown[]>([]);
  readonly colDefs = input<unknown[]>([]);
  readonly rowSelected = output<unknown>();
}

const MOCK_COORDS: RelaunchedCoordinateRow[] = [
  {
    id: '10N45W',
    latitude_deg: 10,
    latitude: 'N',
    longitude_deg: 45,
    longitude: 'W',
    altitude_m: 120,
    temperature_c: -30,
    terrain_type_raw: 1,
    locale_name: 'Albor Tholus',
    eligible_blank_maps: ['BlankBig_01', 'BlankBigCrater_01'],
    eligible_maps_count: 2,
    landing_spots: ['SpotA'],
    landing_spots_view: 'Spot A',
    metals: 2,
    concrete: 3,
    water: 4,
    sum_resources: 9,
    dust_devils: 1,
    dust_storms: 2,
    meteors: 1,
    cold_waves: 1,
    sum_disasters: 5,
  },
];

describe('RelaunchedCoordinatesPageComponent', () => {
  let selectionService: LandingLocationSelectionService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelaunchedCoordinatesPageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: RelaunchedCoordinatesService,
          useValue: { loadCoordinates: () => of(MOCK_COORDS) },
        },
        {
          provide: RelaunchedDataService,
          useValue: {
            getMaps: () =>
              of({
                schema_version: '1.0.0',
                maps: [
                  {
                    id: 'BlankBig_01',
                    topography_difficulty: 'Relatively Flat',
                    challenge_rating: 120,
                  },
                  {
                    id: 'BlankBigCrater_01',
                    topography_difficulty: 'Rough',
                    challenge_rating: 210,
                  },
                ],
              }),
            getLandingSpots: () =>
              of({
                schema_version: '1.0.0',
                landing_spots: [{ id: 'SpotA', display_name: 'Spot A' }],
              }),
          },
        },
      ],
    })
      .overrideComponent(RelaunchedCoordinatesPageComponent, {
        remove: { imports: [UiTableComponent] },
        add: { imports: [MockUiTableComponent] },
      })
      .compileComponents();

    selectionService = TestBed.inject(LandingLocationSelectionService);
    selectionService.selectLocation(undefined);
  });

  it('defaults to Map & Coordinates tab and renders read-only Eligible Blank Maps tab without changing map name', () => {
    const fixture = TestBed.createComponent(RelaunchedCoordinatesPageComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const coordsPanel = el.querySelector(
      '[data-testid="coordinates-tab-panel"]',
    ) as HTMLElement;
    expect(coordsPanel).not.toBeNull();
    expect(coordsPanel.hidden).toBe(false);
    expect(
      el.querySelector('[data-testid="eligible-maps-tab-panel"]'),
    ).toBeNull();

    // Select a coordinate from the mocked table
    const tableDebug = fixture.debugElement.query(By.css('sms-ui-table'));
    (tableDebug.componentInstance as MockUiTableComponent).rowSelected.emit(
      MOCK_COORDS[0],
    );
    fixture.detectChanges();

    const initialSelection = selectionService.selectedLocation();
    expect(initialSelection?.map_name).toBe(SurvivingMarsMapName.BlankBig_01);
    expect(initialSelection?.map_name_view).toBe(
      SurvivingMarsMapNameI18N[SurvivingMarsMapName.BlankBig_01],
    );

    // Switch to Eligible Blank Maps tab
    const tabs = Array.from(
      el.querySelectorAll('[role="tab"]'),
    ) as HTMLButtonElement[];
    const eligibleTab = tabs.find((t) =>
      t.textContent?.includes('Eligible Blank Maps'),
    );
    expect(eligibleTab).toBeDefined();
    eligibleTab?.click();
    fixture.detectChanges();

    expect(coordsPanel.hidden).toBe(true);
    const eligiblePanel = el.querySelector(
      '[data-testid="eligible-maps-tab-panel"]',
    ) as HTMLElement;
    expect(eligiblePanel).not.toBeNull();

    const cards = Array.from(
      eligiblePanel.querySelectorAll('article.eligible-map-card'),
    ) as HTMLElement[];
    expect(cards.length).toBe(2);
    expect(eligiblePanel.querySelectorAll('button').length).toBe(0);
    expect(eligiblePanel.textContent).not.toContain('ACTIVE');

    // Clicking the second eligible map card must not alter the selected map name
    cards[1].click();
    fixture.detectChanges();

    expect(selectionService.selectedLocation()?.map_name).toBe(
      SurvivingMarsMapName.BlankBig_01,
    );
    expect(selectionService.selectedLocation()?.map_name_view).toBe(
      SurvivingMarsMapNameI18N[SurvivingMarsMapName.BlankBig_01],
    );
  });
});
