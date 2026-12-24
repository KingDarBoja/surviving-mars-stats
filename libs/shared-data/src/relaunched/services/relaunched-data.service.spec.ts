import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { RelaunchedDataService } from './relaunched-data.service';

describe('RelaunchedDataService', () => {
  let service: RelaunchedDataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RelaunchedDataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('caches colonist requests across subscribers', async () => {
    const p1 = firstValueFrom(service.getColonists());
    const p2 = firstValueFrom(service.getColonists());

    const req = httpMock.expectOne('relaunched/data/colonists.json');
    req.flush({
      schema_version: '1.0.0',
      specializations: [],
      age_groups: [],
      interests: [],
      work_types: [],
      stats_impacts: { rest: [], work_end: [] },
      death_reasons: [],
    });

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toEqual(r2);

    await firstValueFrom(service.getColonists());
    httpMock.expectNone('relaunched/data/colonists.json');
  });

  it('evicts cache on error so retries succeed', async () => {
    const failPromise = firstValueFrom(service.getAchievements());
    httpMock
      .expectOne('relaunched/data/achievements.json')
      .error(new ProgressEvent('error'), { status: 500 });
    await expect(failPromise).rejects.toBeTruthy();

    const retryPromise = firstValueFrom(service.getAchievements());
    httpMock
      .expectOne('relaunched/data/achievements.json')
      .flush({ schema_version: '1.0.0', achievements: [] });

    const data = await retryPromise;
    expect(data.achievements).toEqual([]);
  });
});
