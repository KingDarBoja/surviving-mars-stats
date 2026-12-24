import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/relaunched/relaunched.component').then(
        (m) => m.RelaunchedHomeComponent,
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
