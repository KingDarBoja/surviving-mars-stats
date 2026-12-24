import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/coordinates/relaunched-coordinates.component').then(
        (m) => m.RelaunchedCoordinatesPageComponent,
      ),
  },
  {
    path: 'tech-tree',
    loadComponent: () =>
      import('./pages/tech-tree/tech-tree-page.component').then(
        (m) => m.RelaunchedTechTreePageComponent,
      ),
  },
  {
    path: 'achievements',
    loadComponent: () =>
      import('./pages/achievements/achievements-page.component').then(
        (m) => m.RelaunchedAchievementsPageComponent,
      ),
  },
  {
    path: 'buildings',
    loadComponent: () =>
      import('./pages/buildings/buildings-page.component').then(
        (m) => m.RelaunchedBuildingsPageComponent,
      ),
  },
  {
    path: 'commanders',
    loadComponent: () =>
      import('./pages/commanders/commanders-page.component').then(
        (m) => m.RelaunchedCommandersPageComponent,
      ),
  },
  {
    path: 'factions',
    loadComponent: () =>
      import('./pages/factions/factions-page.component').then(
        (m) => m.RelaunchedFactionsPageComponent,
      ),
  },
  {
    path: 'laws',
    loadComponent: () =>
      import('./pages/laws/laws-page.component').then(
        (m) => m.RelaunchedLawsPageComponent,
      ),
  },
  {
    path: 'maps',
    loadComponent: () =>
      import('./pages/maps/maps-page.component').then(
        (m) => m.RelaunchedMapsPageComponent,
      ),
  },
  {
    path: 'resources',
    loadComponent: () =>
      import('./pages/resources/resources-page.component').then(
        (m) => m.RelaunchedResourcesPageComponent,
      ),
  },
  {
    path: 'specializations',
    loadComponent: () =>
      import('./pages/specializations/specializations-page.component').then(
        (m) => m.RelaunchedSpecializationsPageComponent,
      ),
  },
  {
    path: 'sponsors',
    loadComponent: () =>
      import('./pages/sponsors/sponsors-page.component').then(
        (m) => m.RelaunchedSponsorsPageComponent,
      ),
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./pages/faq/faq.component').then(
        (m) => m.RelaunchedFaqPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
