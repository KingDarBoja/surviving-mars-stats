import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  catchError,
  Observable,
  shareReplay,
  switchMap,
  throwError,
} from 'rxjs';

import type {
  CompactMapCoordinatesDataset,
  RelaunchedCoordinateRow,
} from '../schemas/relaunched.schemas';
import { hydrateCompactCoordinates } from './hydrate-compact-coordinates';
import { RELAUNCHED_COORDINATES_WORKER_FACTORY } from './relaunched-coordinates-worker.factory';

@Injectable({ providedIn: 'root' })
export class RelaunchedCoordinatesService {
  private readonly http = inject(HttpClient);
  private readonly workerFactory = inject(
    RELAUNCHED_COORDINATES_WORKER_FACTORY,
  );
  private _cached$?: Observable<RelaunchedCoordinateRow[]>;

  loadCoordinates(): Observable<RelaunchedCoordinateRow[]> {
    if (this._cached$) {
      return this._cached$;
    }

    this._cached$ = this.http
      .get<CompactMapCoordinatesDataset>(
        'relaunched/data/map_coordinates.compact.json',
      )
      .pipe(
        switchMap((dataset) => this.hydrateAsync(dataset)),
        catchError((err) => {
          this._cached$ = undefined;
          return throwError(() => err);
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    return this._cached$;
  }

  private hydrateAsync(
    dataset: CompactMapCoordinatesDataset,
  ): Observable<RelaunchedCoordinateRow[]> {
    return new Observable<RelaunchedCoordinateRow[]>((subscriber) => {
      const worker = this.workerFactory();
      if (!worker) {
        try {
          subscriber.next(hydrateCompactCoordinates(dataset));
          subscriber.complete();
        } catch (err) {
          subscriber.error(err);
        }
        return;
      }

      worker.onmessage = ({
        data,
      }: MessageEvent<{
        rows: RelaunchedCoordinateRow[];
        error: string | null;
      }>) => {
        if (data.error) {
          subscriber.error(new Error(data.error));
        } else {
          subscriber.next(data.rows);
          subscriber.complete();
        }
        worker.terminate();
      };

      worker.onerror = (event) => {
        subscriber.error(
          new Error(event.message || 'Relaunched coordinates worker failed'),
        );
        worker.terminate();
      };

      worker.postMessage({ dataset });

      return () => {
        worker.terminate();
      };
    });
  }
}
