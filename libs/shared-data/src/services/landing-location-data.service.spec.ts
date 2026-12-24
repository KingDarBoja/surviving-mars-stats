import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { SurvivingMarsBreakthroughVersions } from '../schemas';
import { CSV_WORKER_FACTORY } from './csv-worker.factory';
import { LandingLocationDataService } from './landing-location-data.service';
import { LocaleService } from './locale.service';

const SAMPLE_CSV = [
  'Coordinates,Latitude °,Latitude,Longitude °,Longitude,Topography,Difficulty Challenge,Altitude,Temperature,Metals,Rare Metals,Concrete,Water,Dust Devils,Dust Storms,Meteors,Cold Waves,Map Name,Named Location,Breakthrough 1,Breakthrough 2',
  '0S0E,0,S,0,E,Relatively Flat,140,-929,-1,2,3,4,1,2,1,4,1,BlankBigCratersCMix_01, Gale Crater ,Cloning,Service Bots',
].join('\n');

describe('LandingLocationDataService', () => {
  let service: LandingLocationDataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CSV_WORKER_FACTORY, useValue: () => null },
      ],
    });
    const localeService = TestBed.inject(LocaleService);
    service = TestBed.inject(LandingLocationDataService);
    httpMock = TestBed.inject(HttpTestingController);

    jest
      .spyOn(localeService, 'getBreakthroughLocale')
      .mockImplementation((name) => {
        const clean = String(name).trim();
        const uniform = {
          en: clean,
          br: clean,
          fr: clean,
          ge: clean,
          po: clean,
          ru: clean,
          sc: clean,
          sp: clean,
          tr: clean,
        };
        const empty = {
          en: '',
          br: '',
          fr: '',
          ge: '',
          po: '',
          ru: '',
          sc: '',
          sp: '',
          tr: '',
        };
        return {
          id: clean,
          name_loc: uniform,
          desc_loc: empty,
        };
      });
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should parse CSV rows and compute formatted coordinates and totals', async () => {
    const loadPromise = firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );

    const req = httpMock.expectOne(
      SurvivingMarsBreakthroughVersions.BASE.path,
    );
    req.flush(SAMPLE_CSV);

    const rows = await loadPromise;
    expect(rows).toHaveLength(1);
    expect(rows[0].coordinates).toBe('00S:000E');
    expect(rows[0].coordinates_view).toBe('0S0E');
    expect(rows[0].map_name_view).toBe('Big Crater Mix 01');
    expect(rows[0].named_location).toBe('Gale Crater');
    expect(rows[0].sum_resources).toBe(10);
    expect(rows[0].sum_disasters).toBe(8);
    expect(rows[0].breakthroughs_view).toEqual(['Cloning', 'Service Bots']);
  });

  it('should cache parsed results per version', async () => {
    const firstPromise = firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );
    const secondPromise = firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );

    const req = httpMock.expectOne(
      SurvivingMarsBreakthroughVersions.BASE.path,
    );
    req.flush(SAMPLE_CSV);

    const [first, second] = await Promise.all([firstPromise, secondPromise]);
    expect(first).toEqual(second);

    const third = await firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );
    expect(third).toHaveLength(1);
    httpMock.expectNone(SurvivingMarsBreakthroughVersions.BASE.path);
  });

  it('should evict cache on HTTP error so retries succeed', async () => {
    const failedPromise = firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );
    const failReq = httpMock.expectOne(
      SurvivingMarsBreakthroughVersions.BASE.path,
    );
    failReq.error(new ProgressEvent('error'), { status: 500 });

    await expect(failedPromise).rejects.toBeTruthy();

    const retryPromise = firstValueFrom(
      service.loadVersion(SurvivingMarsBreakthroughVersions.BASE),
    );
    const retryReq = httpMock.expectOne(
      SurvivingMarsBreakthroughVersions.BASE.path,
    );
    retryReq.flush(SAMPLE_CSV);

    const rows = await retryPromise;
    expect(rows).toHaveLength(1);
  });
});
