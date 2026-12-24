import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { RelaunchedSpecializationsPageComponent } from './specializations-page.component';

describe('RelaunchedSpecializationsPageComponent', () => {
  it('joins workplace building names and resolves interests', () => {
    TestBed.configureTestingModule({
      imports: [RelaunchedSpecializationsPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(
      RelaunchedSpecializationsPageComponent,
    );
    fixture.detectChanges();

    httpMock.expectOne('relaunched/data/colonists.json').flush({
      schema_version: '1.0.0',
      specializations: [
        {
          id: 'scientist',
          display_name: 'Scientist',
          display_name_plural: 'Scientists',
          display_name_capital: 'SCIENTIST',
          description: 'Discovers mysteries.',
          trait_description: 'Works in research.',
          icon: 'UI/IconsRemaster/Colonists/Femalescientist.tga',
          sort_key: 2000,
          add_interest: 'interestGaming',
          remove_interest: 'interestShopping',
          default_interests: ['interestGaming'],
          workplaces: ['ResearchLab'],
          source_dlc: 'base',
        },
      ],
      age_groups: [],
      interests: [
        { id: 'interestGaming', display_name: 'Gaming', is_base_interest: false },
        { id: 'interestShopping', display_name: 'Shopping', is_base_interest: true },
      ],
      work_types: [],
      stats_impacts: { rest: [], work_end: [] },
      death_reasons: [],
    });

    httpMock.expectOne('relaunched/data/buildings.json').flush({
      schema_version: '1.0.0',
      categories: [],
      subcategories: [],
      buildings: [
        {
          id: 'ResearchLab',
          display_name: 'Research Lab',
          display_name_pl: 'Research Labs',
          description: null,
          category: 'Research',
          subcategory: null,
          group: 'Research',
          icon: null,
          wonder: false,
          build_once: false,
          dome_forbidden: false,
          dome_required: true,
          can_refab: true,
          construction_cost: {},
          maintenance: null,
          production: {},
          consumption: {},
          custom_labels: [],
          unlocked_by_tech: [],
          upgrades: [],
          source_dlc: 'base',
        },
      ],
    });
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Scientist');
    expect(text).toContain('Gaming');
    expect(text).toContain('Shopping');
    expect(text).toContain('Research Lab');
    httpMock.verify();
  });
});
