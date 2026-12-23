jest.mock('angular-three/dom', () => ({ NgtCanvas: [] }));
jest.mock('./mars-scene.component', () => ({ MarsScene: class {} }));

import { CUSTOM_ELEMENTS_SCHEMA, Directive } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NgtCanvas } from 'angular-three/dom';

import { LandingLocationSelectionService } from '../../core/services';
import {
  LandingLocationTopography,
  SurvivingMarsMapName,
} from '../../shared/schemas';
import { type LandingLocationSchemaColumn } from '../../shared/services';
import { MarsCanvasComponent } from './mars-canvas.component';
import { MarsScene } from './mars-scene.component';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[canvasContent]',
  standalone: true,
})
class MockCanvasContentDirective {}

function createMockLocation(
  overrides: Partial<LandingLocationSchemaColumn> = {},
): LandingLocationSchemaColumn {
  return {
    coordinates: '10N:045W',
    coordinates_view: '10N45W',
    latitude_deg: 10,
    latitude: 'N',
    longitude_deg: 45,
    longitude: 'W',
    topography: LandingLocationTopography.ROUGH,
    difficulty: 205,
    altitude: 310,
    temperature: -25,
    sum_resources: 11,
    sum_disasters: 8,
    metals: 2,
    rare_metals: 4,
    concrete: 2,
    water: 3,
    dust_devils: 1,
    dust_storm: 3,
    meteors: 2,
    cold_waves: 2,
    map_name: SurvivingMarsMapName.BlankUnderground_01,
    map_name_view: 'Blank Underground 01',
    named_location: 'Albor Tholus',
    breakthroughs: [],
    breakthroughs_view: [],
    ...overrides,
  };
}

describe('MarsCanvasComponent', () => {
  let selectionService: LandingLocationSelectionService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarsCanvasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
      .overrideComponent(MarsCanvasComponent, {
        remove: { imports: [NgtCanvas, MarsScene] },
        add: {
          imports: [MockCanvasContentDirective],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
        },
      })
      .compileComponents();
    selectionService = TestBed.inject(LandingLocationSelectionService);
    selectionService.selectLocation(undefined);
  });

  it('does not render the in-scene info panel when no location is selected', () => {
    const fixture = TestBed.createComponent(MarsCanvasComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.scene-info-panel')).toBeNull();
    expect(el.querySelector('.scene-info-toggle')).toBeNull();
  });

  it('renders the in-scene info panel with Map Name details when a location is selected', () => {
    const fixture = TestBed.createComponent(MarsCanvasComponent);
    selectionService.selectLocation(createMockLocation());
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const panel = el.querySelector('.scene-info-panel');
    expect(panel).not.toBeNull();

    const text = panel?.textContent ?? '';
    expect(text).toContain('Map Name');
    expect(text).toContain('Blank Underground 01');
    expect(text).toContain('10N45W');
    expect(text).toContain('Metals');
    expect(text).toContain('Dust Storms');
  });

  it('toggles panel visibility and automatically re-expands on new selection', () => {
    const fixture = TestBed.createComponent(MarsCanvasComponent);
    selectionService.selectLocation(createMockLocation());
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const closeBtn = el.querySelector(
      '.scene-info-close',
    ) as HTMLButtonElement | null;
    expect(closeBtn).not.toBeNull();
    closeBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('.scene-info-panel')).toBeNull();
    const toggleBtn = el.querySelector(
      '.scene-info-toggle',
    ) as HTMLButtonElement | null;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.textContent).toContain('10N45W');

    toggleBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('.scene-info-panel')).not.toBeNull();

    (el.querySelector('.scene-info-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.scene-info-panel')).toBeNull();

    selectionService.selectLocation(
      createMockLocation({
        coordinates: '22S:110E',
        coordinates_view: '22S110E',
        latitude_deg: 22,
        latitude: 'S',
        longitude_deg: 110,
        longitude: 'E',
      }),
    );
    fixture.detectChanges();

    const reopenedPanel = el.querySelector('.scene-info-panel');
    expect(reopenedPanel).not.toBeNull();
    expect(reopenedPanel?.textContent).toContain('22S110E');
  });
});
