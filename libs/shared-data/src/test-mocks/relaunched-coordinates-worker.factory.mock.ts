import { InjectionToken } from '@angular/core';

export function createRelaunchedCoordinatesWorker(): Worker | null {
  return null;
}

export const RELAUNCHED_COORDINATES_WORKER_FACTORY = new InjectionToken<
  () => Worker | null
>('RELAUNCHED_COORDINATES_WORKER_FACTORY', {
  providedIn: 'root',
  factory: () => createRelaunchedCoordinatesWorker,
});
