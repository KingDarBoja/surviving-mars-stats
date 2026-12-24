import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/vanilla/vanilla.component').then(
        (m) => m.VanillaLandingLocationComponent,
      ),
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./pages/faq/faq.component').then((m) => m.VanillaFaqPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
