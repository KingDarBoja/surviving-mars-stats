import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BreakthroughMapping,
  type BreakthroughId,
  type BreakthroughLocaleSchema,
  type BreakthroughName,
  type BreakthroughSourceLocaleSchema,
} from '../schemas';
import { catchError, forkJoin, map, of, tap } from 'rxjs';
import Papa from 'papaparse';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly httpClient = inject(HttpClient);

  readonly localeLoadError = signal(false);

  private readonly _localeBreakName$ = this.httpClient
    .get('./data/locale/bt_names.csv', {
      responseType: 'text',
    })
    .pipe(
      map((csvData) => this.parseCSV<BreakthroughSourceLocaleSchema>(csvData)),
    );

  private readonly _localeBreakDesc$ = this.httpClient
    .get('./data/locale/bt_desc.csv', { responseType: 'text' })
    .pipe(
      map((csvData) => this.parseCSV<BreakthroughSourceLocaleSchema>(csvData)),
    );

  private _breakthroughLocales: Partial<
    Record<BreakthroughId, BreakthroughLocaleSchema>
  > = {};

  initializeLocaleData() {
    this.localeLoadError.set(false);
    return forkJoin([this._localeBreakName$, this._localeBreakDesc$]).pipe(
      tap(([localeNames, localeDesc]) => {
        this.mapBreakthroughLocale({ names: localeNames, desc: localeDesc });
      }),
      map(() => undefined),
      catchError((err) => {
        console.error('Failed to load locale data:', err);
        this.localeLoadError.set(true);
        return of(undefined);
      }),
    );
  }

  getAllBreakthroughLocales(): Partial<
    Record<BreakthroughId, BreakthroughLocaleSchema>
  > {
    return this._breakthroughLocales;
  }

  getBreakthroughLocale(
    name: BreakthroughName | string,
  ): BreakthroughLocaleSchema {
    const cleanName = (name ?? '').trim();
    const brId = BreakthroughMapping[cleanName as BreakthroughName];
    const entry = brId ? this._breakthroughLocales[brId] : undefined;

    if (entry) {
      return entry;
    }

    return {
      id: brId ?? cleanName,
      name_loc: {
        en: cleanName,
        br: cleanName,
        fr: cleanName,
      },
      desc_loc: {
        en: '',
        br: '',
        fr: '',
      },
    };
  }

  /**
   * Inspired by the following code:
   *
   * https://github.com/Ocelloid/surviving-maps-3d/blob/5f25cb365e5d6ba7b9482038580c11762890e197/src/app/_components/admin/Breakthroughs.tsx#L42
   */
  private removeStyling(str?: string): string {
    if (!str) {
      return '';
    }
    return str
      .replaceAll('()', '')
      .replaceAll('<color flavor>', '')
      .replaceAll('<color em>', '')
      .replaceAll('</color>', '')
      .replaceAll('<right>', '')
      .replaceAll('</right>', '')
      .replaceAll('<left>', '')
      .replaceAll('</left>', '')
      .replaceAll('<hide>', '')
      .replaceAll('</hide>', '')
      .replaceAll(' (6<image UI/Icons/res_colonist.tga 1300> )', '')
      .replaceAll('<image UI/Icons/res_water_2.tga 1300>', '')
      .replaceAll('<image UI/Icons/res_temperature.tga 1300>', '');
  }

  private mapBreakthroughLocale(config: {
    names: BreakthroughSourceLocaleSchema[];
    desc: BreakthroughSourceLocaleSchema[];
  }) {
    const namesById = new Map<string, BreakthroughSourceLocaleSchema>();
    for (const row of config.names) {
      if (row?.break_id) {
        namesById.set(row.break_id, row);
      }
    }

    const descById = new Map<string, BreakthroughSourceLocaleSchema>();
    for (const row of config.desc) {
      if (row?.break_id) {
        descById.set(row.break_id, row);
      }
    }

    this._breakthroughLocales = Object.values(BreakthroughMapping).reduce(
      (dict, brId) => {
        const localeName = namesById.get(brId);
        const localeDesc = descById.get(brId);
        dict[brId] = {
          id: brId,
          name_loc: {
            en: localeName?.name_en ?? brId,
            br: localeName?.name_br ?? localeName?.name_en ?? brId,
            fr: localeName?.name_fr ?? localeName?.name_en ?? brId,
          },
          desc_loc: {
            en: this.removeStyling(localeDesc?.name_en),
            br: this.removeStyling(localeDesc?.name_br),
            fr: this.removeStyling(localeDesc?.name_fr),
          },
        };
        return dict;
      },
      {} as Record<BreakthroughId, BreakthroughLocaleSchema>,
    );
  }

  private readonly parseCSV = <T>(csvData: string): T[] => {
    const csv = Papa.parse<T>(csvData, {
      skipEmptyLines: true,
      header: true,
      dynamicTyping: true,
    });
    return csv.data;
  };
}
