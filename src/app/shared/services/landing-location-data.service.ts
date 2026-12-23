import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  catchError,
  map,
  Observable,
  shareReplay,
  switchMap,
  throwError,
} from 'rxjs';
import Papa from 'papaparse';

import {
  SurvivingMarsMapNameI18N,
  type BreakthroughLocaleSchema,
  type BreakthroughName,
  type LandingLocationSchema,
  type NamedLocation,
  type SurvivingMarsBreakthroughVersionId,
  type SurvivingMarsBreakthroughVersionValue,
  type SurvivingMarsMapId,
  type Topography,
} from '../schemas';
import { CSV_WORKER_FACTORY } from './csv-worker.factory';
import { LocaleService } from './locale.service';

export type LandingLocationSchemaColumn = {
  /** Padded coordinates identifier (e.g. 00S:000E). */
  coordinates: string;
  /** Formatted as in-game (e.g. 0S0E). */
  coordinates_view: string;
  latitude_deg: number;
  latitude: 'N' | 'S';
  longitude_deg: number;
  longitude: 'W' | 'E';
  topography: Topography;
  difficulty: number;
  altitude: number;
  /** In degrees Celsius. */
  temperature: number;
  /* Summaries displayed when column groups are closed. */
  sum_resources: number;
  sum_disasters: number;
  metals: number;
  rare_metals: number;
  concrete: number;
  water: number;
  dust_devils: number;
  dust_storm: number;
  meteors: number;
  cold_waves: number;
  map_name: SurvivingMarsMapId;
  map_name_view: string;
  named_location: NamedLocation | null;
  breakthroughs: BreakthroughLocaleSchema[];
  breakthroughs_view: string[];
};

const BREAKTHROUGH_KEYS = [
  'Breakthrough 1',
  'Breakthrough 2',
  'Breakthrough 3',
  'Breakthrough 4',
  'Breakthrough 5',
  'Breakthrough 6',
  'Breakthrough 7',
  'Breakthrough 8',
  'Breakthrough 9',
  'Breakthrough 10',
  'Breakthrough 11',
  'Breakthrough 12',
  'Breakthrough 13',
  'Breakthrough 14',
  'Breakthrough 15',
  'Breakthrough 16',
  'Breakthrough 17',
  'Breakthrough 18',
  'Breakthrough 19',
  'Breakthrough 20',
] as const;

@Injectable({ providedIn: 'root' })
export class LandingLocationDataService {
  private readonly http = inject(HttpClient);
  private readonly localeService = inject(LocaleService);
  private readonly workerFactory = inject(CSV_WORKER_FACTORY);

  private readonly _cache = new Map<
    SurvivingMarsBreakthroughVersionId,
    Observable<LandingLocationSchemaColumn[]>
  >();

  loadVersion(
    version: SurvivingMarsBreakthroughVersionValue,
  ): Observable<LandingLocationSchemaColumn[]> {
    const cached = this._cache.get(version.id);
    if (cached) {
      return cached;
    }

    const request$ = this.http
      .get(version.path, { responseType: 'text' })
      .pipe(
        switchMap((csvText) =>
          this.parseCsvAsync<LandingLocationSchema>(csvText),
        ),
        map((rows) => this.formatRows(rows)),
        catchError((err) => {
          this._cache.delete(version.id);
          return throwError(() => err);
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    this._cache.set(version.id, request$);
    return request$;
  }

  private parseCsvAsync<T>(csvText: string): Observable<T[]> {
    return new Observable<T[]>((subscriber) => {
      const worker = this.workerFactory();

      if (!worker) {
        try {
          const parsed = Papa.parse<T>(csvText, {
            skipEmptyLines: true,
            header: true,
            dynamicTyping: true,
          });
          subscriber.next(parsed.data);
          subscriber.complete();
        } catch (err) {
          subscriber.error(err);
        }
        return;
      }

      worker.onmessage = ({
        data,
      }: MessageEvent<{ rows: T[]; error: string | null }>) => {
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
          new Error(event.message || 'CSV parser worker failed'),
        );
        worker.terminate();
      };

      worker.postMessage({ csvText });

      return () => {
        worker.terminate();
      };
    });
  }

  private formatRows(
    jsonRows: LandingLocationSchema[],
  ): LandingLocationSchemaColumn[] {
    return jsonRows.map<LandingLocationSchemaColumn>((jr) => {
      const formattedLat = jr['Latitude °'].toString().padStart(2, '0');
      const formattedLong = jr['Longitude °'].toString().padStart(3, '0');
      const btNames: BreakthroughName[] = [];

      for (const key of BREAKTHROUGH_KEYS) {
        const br = jr[key];
        if (br) {
          btNames.push(br);
        }
      }

      const btLocales = btNames.map((btName) =>
        this.localeService.getBreakthroughLocale(btName),
      );

      return {
        coordinates: `${formattedLat}${jr.Latitude}:${formattedLong}${jr.Longitude}`,
        coordinates_view: `${jr['Latitude °']}${jr.Latitude}${jr['Longitude °']}${jr.Longitude}`,
        latitude_deg: jr['Latitude °'],
        latitude: jr.Latitude,
        longitude_deg: jr['Longitude °'],
        longitude: jr.Longitude,
        topography: jr.Topography,
        difficulty: jr['Difficulty Challenge'],
        altitude: jr.Altitude,
        temperature: jr.Temperature,
        metals: jr.Metals,
        rare_metals: jr['Rare Metals'],
        concrete: jr.Concrete,
        water: jr.Water,
        dust_devils: jr['Dust Devils'],
        dust_storm: jr['Dust Storms'],
        meteors: jr.Meteors,
        cold_waves: jr['Cold Waves'],
        map_name: jr['Map Name'],
        map_name_view: SurvivingMarsMapNameI18N[jr['Map Name']],
        named_location: jr['Named Location']
          ? (jr['Named Location'].trim() as NamedLocation)
          : null,
        breakthroughs: btLocales,
        breakthroughs_view: btLocales.map((x) => x.name_loc.en),
        sum_disasters:
          jr['Dust Storms'] + jr['Dust Devils'] + jr.Meteors + jr['Cold Waves'],
        sum_resources: jr.Metals + jr.Concrete + jr.Water + jr['Rare Metals'],
      };
    });
  }
}
