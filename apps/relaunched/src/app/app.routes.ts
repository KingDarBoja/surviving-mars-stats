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
