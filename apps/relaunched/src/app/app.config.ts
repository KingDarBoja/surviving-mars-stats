import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { MatIconRegistry } from '@angular/material/icon';
import { provideRouter, withHashLocation } from '@angular/router';
import { LocaleService } from '@sms/shared-data';
import { provideNgtRenderer } from 'angular-three/dom';

import { appRoutes } from './app.routes';

function initializerLocaleFn() {
  const localeService = inject(LocaleService);
  return localeService.initializeLocaleData();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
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
