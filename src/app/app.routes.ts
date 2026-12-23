import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/welcome/welcome.component').then(
        (m) => m.WelcomeComponent,
      ),
  },
  {
    path: 'vanilla',
    loadComponent: () =>
      import('./pages/vanilla/vanilla.component').then(
        (m) => m.VanillaLandingLocationComponent,
      ),
  },
  {
    path: 'relaunched',
    loadComponent: () =>
      import('./pages/relaunched/relaunched.component').then(
        (m) => m.RelaunchedLandingLocationComponent,
      ),
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./pages/faq/faq.component').then((m) => m.FaqComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
