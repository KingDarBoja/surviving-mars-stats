import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import type { CompactMapCoordinatesDataset } from '../schemas/relaunched.schemas';
import { hydrateCompactCoordinates } from './hydrate-compact-coordinates';
import { RELAUNCHED_COORDINATES_WORKER_FACTORY } from './relaunched-coordinates-worker.factory';
import { RelaunchedCoordinatesService } from './relaunched-coordinates.service';

const MOCK_COMPACT: CompactMapCoordinatesDataset = {
  schema_version: '1.0.0',
  step_degrees: 1,
  total_coordinates: 1,
  blank_maps: ['BlankBig_01', 'BlankBigCrater_01'],
  locales: ['Gale Crater'],
  coordinates: [
    [
      '5N137E',
      -5,
      137,
      -1820,
      -42,
      0,
      30,
      3,
      120,
      2,
      70,
      4,
      190,
      1,
      20,
      2,
      60,
      1,
      25,
      3,
      140,
      ['GaleAlpha'],
      [0, 1],
    ],
  ],
};

describe('RelaunchedCoordinatesService', () => {
  it('hydrates compact tuples losslessly into coordinate rows', () => {
    const rows = hydrateCompactCoordinates(MOCK_COMPACT);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: '5N137E',
      latitude_deg: 5,
      latitude: 'N',
      longitude_deg: 137,
      longitude: 'E',
      locale_name: 'Gale Crater',
      metals: 3,
      metals_raw: 120,
      concrete: 2,
      water: 4,
      sum_resources: 9,
      sum_disasters: 7,
      eligible_blank_maps: ['BlankBig_01', 'BlankBigCrater_01'],
      eligible_maps_count: 2,
      landing_spots_view: 'GaleAlpha',
    });
  });

  it('loads and caches compact coordinates over HttpClient', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: RELAUNCHED_COORDINATES_WORKER_FACTORY, useValue: () => null },
      ],
    });
    const service = TestBed.inject(RelaunchedCoordinatesService);
    const httpMock = TestBed.inject(HttpTestingController);

    const p1 = firstValueFrom(service.loadCoordinates());
    httpMock
      .expectOne('relaunched/data/map_coordinates.compact.json')
      .flush(MOCK_COMPACT);

    const rows = await p1;
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe('5N137E');

    const cached = await firstValueFrom(service.loadCoordinates());
    expect(cached).toEqual(rows);
    httpMock.verify();
  });
});
