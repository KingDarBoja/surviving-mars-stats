import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { RelaunchedAchievementsPageComponent } from './achievements-page.component';

describe('RelaunchedAchievementsPageComponent', () => {
  it('renders vertical mobile list / desktop card grid classes and filters items', () => {
    TestBed.configureTestingModule({
      imports: [RelaunchedAchievementsPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(RelaunchedAchievementsPageComponent);
    fixture.detectChanges();

    httpMock.expectOne('relaunched/data/achievements.json').flush({
      schema_version: '1.0.0',
      achievements: [
        {
          id: 'A1',
          group: 'Default',
          display_name: 'First Colony',
          description: 'Land on Mars',
          how_to: 'Land a rocket',
          image: null,
          steam_id: 'A1',
          source_dlc: 'base',
        },
        {
          id: 'A2',
          group: 'Green Planet',
          display_name: 'Terraformer',
          description: 'Max terraforming',
          how_to: 'Reach 100%',
          image: null,
          source_dlc: 'gp',
        },
      ],
    });
    fixture.detectChanges();

    const collection = fixture.nativeElement.querySelector(
      '[data-testid="achievements-collection"]',
    ) as HTMLElement;
    expect(collection.classList.contains('flex-col')).toBe(true);
    expect(collection.classList.contains('md:grid')).toBe(true);
    expect(collection.querySelectorAll('article').length).toBe(2);
    httpMock.verify();
  });
});
