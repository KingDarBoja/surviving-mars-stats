import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import {
  LandingLocationTopography,
  SurvivingMarsMapName,
} from '../../../shared/schemas';
import { type LandingLocationSchemaColumn } from '../../../shared/services';
import { LocationSummaryCardComponent } from './location-summary-card.component';

const MOCK_LOCATION: LandingLocationSchemaColumn = {
  coordinates: '05S:137E',
  coordinates_view: '5S137E',
  latitude_deg: 5,
  latitude: 'S',
  longitude_deg: 137,
  longitude: 'E',
  topography: LandingLocationTopography.FLAT,
  difficulty: 140,
  altitude: -1820,
  temperature: -42,
  sum_resources: 12,
  sum_disasters: 7,
  metals: 3,
  rare_metals: 2,
  concrete: 4,
  water: 3,
  dust_devils: 2,
  dust_storm: 1,
  meteors: 2,
  cold_waves: 2,
  map_name: SurvivingMarsMapName.BlankUnderground_01,
  map_name_view: 'Blank Underground 01',
  named_location: 'Albor Tholus',
  breakthroughs: [],
  breakthroughs_view: [],
};

describe('LocationSummaryCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationSummaryCardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders all Map Name fields in default mode with header', () => {
    const fixture = TestBed.createComponent(LocationSummaryCardComponent);
    fixture.componentRef.setInput('location', MOCK_LOCATION);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';

    expect(el.querySelector('sms-panel-header')).not.toBeNull();
    expect(text).toContain('Map Name');
    expect(text).toContain('Blank Underground 01');
    expect(text).toContain('5S137E');
    expect(text).toContain('Relatively Flat');
    expect(text).toContain('-1820 m.');
    expect(text).toContain('-42 ℃');
    expect(text).toContain('Albor Tholus');
    expect(text).toContain('140');
    expect(text).toContain('Metals');
    expect(text).toContain('Rare Metals');
    expect(text).toContain('Concrete');
    expect(text).toContain('Water');
    expect(text).toContain('Dust Devils');
    expect(text).toContain('Dust Storms');
    expect(text).toContain('Meteors');
    expect(text).toContain('Cold Waves');
  });

  it('renders all Map Name fields in compact mode without header when showHeader is false', () => {
    const fixture = TestBed.createComponent(LocationSummaryCardComponent);
    fixture.componentRef.setInput('location', MOCK_LOCATION);
    fixture.componentRef.setInput('compact', true);
    fixture.componentRef.setInput('showHeader', false);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';

    expect(el.querySelector('sms-panel-header')).toBeNull();
    expect(text).toContain('Blank Underground 01');
    expect(text).toContain('5S137E');
    expect(text).toContain('Relatively Flat');
    expect(text).toContain('-1820 m.');
    expect(text).toContain('-42 ℃');
    expect(text).toContain('Albor Tholus');
    expect(text).toContain('140');
    expect(text).toContain('Metals');
    expect(text).toContain('Rare Metals');
    expect(text).toContain('Concrete');
    expect(text).toContain('Water');
    expect(text).toContain('Dust Devils');
    expect(text).toContain('Dust Storms');
    expect(text).toContain('Meteors');
    expect(text).toContain('Cold Waves');

    const img = el.querySelector('img');
    expect(img?.classList.contains('max-h-[88px]')).toBe(true);
  });
});
