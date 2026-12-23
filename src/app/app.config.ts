import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { MatIconRegistry } from '@angular/material/icon';
import { provideNgtRenderer } from 'angular-three/dom';

import { appRoutes } from './app.routes';
import { LocaleService } from './shared/services';

/** Pre-load locale data on APP INIT. */
function initializerLocaleFn() {
  const localeService = inject(LocaleService);
  return localeService.initializeLocaleData();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes, withHashLocation()),
    provideHttpClient(withXhr()),
    provideNgtRenderer(),
    provideAppInitializer(() => {
      const iconRegistry = inject(MatIconRegistry);
      const defaultFontSetClasses = iconRegistry.getDefaultFontSetClass();
      const outlinedFontSetClasses = defaultFontSetClasses
        .filter((fontSetClass) => fontSetClass !== 'material-icons')
        .concat(['material-symbols-outlined']);
      iconRegistry.setDefaultFontSetClass(...outlinedFontSetClasses);

      return initializerLocaleFn();
    }),
  ],
};
