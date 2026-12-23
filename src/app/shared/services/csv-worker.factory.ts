import { InjectionToken } from '@angular/core';

export function createCsvParserWorker(): Worker | null {
  return typeof Worker !== 'undefined'
    ? new Worker(new URL('./csv-parser.worker', import.meta.url), {
        type: 'module',
      })
    : null;
}

export const CSV_WORKER_FACTORY = new InjectionToken<() => Worker | null>(
  'CSV_WORKER_FACTORY',
  {
    providedIn: 'root',
    factory: () => createCsvParserWorker,
  },
);
