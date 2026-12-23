import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BreakthroughMapping,
  SUPPORTED_LOCALES,
  type BreakthroughId,
  type BreakthroughLocaleSchema,
  type BreakthroughName,
  type BreakthroughSourceLocaleSchema,
  type LocaleCode,
  type LocaleSchema,
} from '../schemas';
import { catchError, forkJoin, map, of, tap } from 'rxjs';
import Papa from 'papaparse';

type GenericSourceLocaleRow = Omit<BreakthroughSourceLocaleSchema, 'break_id'>;

const LOCALE_STORAGE_KEY = 'preferred-locale';

const LOCALE_CODES: readonly LocaleCode[] = SUPPORTED_LOCALES.map(
  (item) => item.code,
);

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly httpClient = inject(HttpClient);

  readonly localeLoadError = signal(false);
  readonly activeLocale = signal<LocaleCode>(this.readStoredLocale());

  private readonly _localeBreakName$ = this.httpClient
    .get('./data/locale/bt_names.csv', { responseType: 'text' })
    .pipe(
      map((csvData) => this.parseCSV<BreakthroughSourceLocaleSchema>(csvData)),
    );

  private readonly _localeBreakDesc$ = this.httpClient
    .get('./data/locale/bt_desc.csv', { responseType: 'text' })
    .pipe(
      map((csvData) => this.parseCSV<BreakthroughSourceLocaleSchema>(csvData)),
    );

  private readonly _localeLocations$ = this.httpClient
    .get('./data/locale/locations.csv', { responseType: 'text' })
    .pipe(map((csvData) => this.parseCSV<GenericSourceLocaleRow>(csvData)));

  private readonly _localeMisc$ = this.httpClient
    .get('./data/locale/misc.csv', { responseType: 'text' })
    .pipe(map((csvData) => this.parseCSV<GenericSourceLocaleRow>(csvData)));

  private _breakthroughLocales: Partial<
    Record<BreakthroughId, BreakthroughLocaleSchema>
  > = {};
  private _locationLocales = new Map<string, LocaleSchema>();
  private _miscLocales = new Map<string, LocaleSchema>();

  setLocale(code: LocaleCode): void {
    this.activeLocale.set(code);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, code);
    } catch {
      // Ignore storage write failures.
    }
  }

  initializeLocaleData() {
    this.localeLoadError.set(false);
    return forkJoin([
      this._localeBreakName$,
      this._localeBreakDesc$,
      this._localeLocations$,
      this._localeMisc$,
    ]).pipe(
      tap(([localeNames, localeDesc, locations, misc]) => {
        this.mapBreakthroughLocale({ names: localeNames, desc: localeDesc });
        this._locationLocales = this.mapKeyedLocaleRows(locations);
        this._miscLocales = this.mapKeyedLocaleRows(misc);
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
      name_loc: this.createUniformLocale(cleanName),
      desc_loc: this.createUniformLocale(''),
    };
  }

  getBreakthroughName(bt: BreakthroughLocaleSchema): string {
    const locale = this.activeLocale();
    return bt.name_loc[locale] || bt.name_loc.en;
  }

  getBreakthroughDesc(bt: BreakthroughLocaleSchema): string {
    const locale = this.activeLocale();
    return bt.desc_loc[locale] || bt.desc_loc.en;
  }

  translateLocation(name: string | null): string {
    if (!name) {
      return '';
    }
    const clean = name.trim();
    const row = this._locationLocales.get(clean);
    const locale = this.activeLocale();
    return row ? row[locale] || row.en : clean;
  }

  translateMisc(key: string): string {
    const row = this._miscLocales.get(key);
    const locale = this.activeLocale();
    return row ? row[locale] || row.en : key;
  }

  /**
   * Strips Surviving Mars UI markup tags from localized breakthrough descriptions.
   */
  private removeStyling(str?: string): string {
    if (!str) {
      return '';
    }
    return str
      .replace(/\(\)/g, '')
      .replace(/<\/?(?:color|right|left|hide|image)[^>]*>/g, '')
      .replace(/\s*\(6\s*\)/g, '')
      .trim();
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
          name_loc: this.buildLocaleRecord(localeName, brId, false),
          desc_loc: this.buildLocaleRecord(localeDesc, '', true),
        };
        return dict;
      },
      {} as Record<BreakthroughId, BreakthroughLocaleSchema>,
    );
  }

  private mapKeyedLocaleRows(
    rows: GenericSourceLocaleRow[],
  ): Map<string, LocaleSchema> {
    const result = new Map<string, LocaleSchema>();
    for (const row of rows) {
      if (!row?.name_en) {
        continue;
      }
      const key = String(row.name_en).trim();
      if (!result.has(key)) {
        result.set(key, this.buildLocaleRecord(row, key, false));
      }
    }
    return result;
  }

  private buildLocaleRecord(
    row: GenericSourceLocaleRow | undefined,
    fallback: string,
    stripMarkup: boolean,
  ): LocaleSchema {
    const rawEn = row?.name_en ?? fallback;
    const defaultVal = stripMarkup ? this.removeStyling(rawEn) : rawEn;
    const record = {} as LocaleSchema;

    for (const code of LOCALE_CODES) {
      const value = row?.[`name_${code}`];
      const cleaned =
        value !== undefined && value !== null && String(value).length > 0
          ? stripMarkup
            ? this.removeStyling(String(value))
            : String(value)
          : defaultVal;
      record[code] = cleaned;
    }

    return record;
  }

  private createUniformLocale(value: string): LocaleSchema {
    const record = {} as LocaleSchema;
    for (const code of LOCALE_CODES) {
      record[code] = value;
    }
    return record;
  }

  private readStoredLocale(): LocaleCode {
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && LOCALE_CODES.includes(stored as LocaleCode)) {
        return stored as LocaleCode;
      }
    } catch {
      // Ignore storage read failures.
    }
    return 'en';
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
