import { InjectionToken } from '@angular/core';

export function createCsvParserWorker(): Worker | null {
  return null;
}

export const CSV_WORKER_FACTORY = new InjectionToken<() => Worker | null>(
  'CSV_WORKER_FACTORY',
  {
    providedIn: 'root',
    factory: () => createCsvParserWorker,
  },
);
