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
