import { InjectionToken } from '@angular/core';

export function createRelaunchedCoordinatesWorker(): Worker | null {
  return typeof Worker !== 'undefined'
    ? new Worker(
        new URL('./relaunched-coordinates.worker', import.meta.url),
        { type: 'module' },
      )
    : null;
}

export const RELAUNCHED_COORDINATES_WORKER_FACTORY = new InjectionToken<
  () => Worker | null
>('RELAUNCHED_COORDINATES_WORKER_FACTORY', {
  providedIn: 'root',
  factory: () => createRelaunchedCoordinatesWorker,
});
