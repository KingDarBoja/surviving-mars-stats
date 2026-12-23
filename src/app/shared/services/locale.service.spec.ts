import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { LocaleService } from './locale.service';

const HEADER =
  'break_id,name_en,name_br,name_fr,name_ge,name_po,name_ru,name_sc,name_sp,name_tr';
const GENERIC_HEADER =
  'name_en,name_br,name_fr,name_ge,name_po,name_ru,name_sc,name_sp,name_tr';

describe('LocaleService', () => {
  let service: LocaleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LocaleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load all 4 locale CSVs, strip markup tags, and switch locales', async () => {
    const initPromise = firstValueFrom(service.initializeLocaleData());

    httpMock
      .expectOne('./data/locale/bt_names.csv')
      .flush(
        `${HEADER}\nCloning,Cloning,Clonagem,Clonage,Klonen,Klonowanie,Клонирование,克隆,Clonación,Klonlama\n`,
      );
    httpMock
      .expectOne('./data/locale/bt_desc.csv')
      .flush(
        `${HEADER}\nCloning,<color flavor>Grow colonists()</color>,<color em>Crescer</color>,Grandir,Wachsen,Rosnąć,Рост,增长,Crecer,Büyü\n`,
      );
    httpMock
      .expectOne('./data/locale/locations.csv')
      .flush(
        `${GENERIC_HEADER}\nGale Crater,Gale Crater,Cratère Gale,Sturmkrater,Krater Gale,Кратер Гейл,盖尔陨坑,Cráter Gale,Gale Krateri\n`,
      );
    httpMock
      .expectOne('./data/locale/misc.csv')
      .flush(
        `${GENERIC_HEADER}\nMetals,Metais,Métaux,Metalle,Metale,Металлы,金属,Metales,Metal\n`,
      );

    await initPromise;

    expect(service.localeLoadError()).toBe(false);
    const cloning = service.getBreakthroughLocale('  Cloning  ');
    expect(cloning.id).toBe('Cloning');
    expect(cloning.name_loc.en).toBe('Cloning');
    expect(cloning.name_loc.sp).toBe('Clonación');
    expect(cloning.desc_loc.en).toBe('Grow colonists');

    service.setLocale('fr');
    expect(service.activeLocale()).toBe('fr');
    expect(localStorage.getItem('preferred-locale')).toBe('fr');
    expect(service.getBreakthroughName(cloning)).toBe('Clonage');
    expect(service.getBreakthroughDesc(cloning)).toBe('Grandir');
    expect(service.translateLocation('Gale Crater')).toBe('Cratère Gale');
    expect(service.translateMisc('Metals')).toBe('Métaux');
  });

  it('should return a safe fallback for unknown breakthroughs and keys', () => {
    const fallback = service.getBreakthroughLocale('Unknown Tech');
    expect(fallback.id).toBe('Unknown Tech');
    expect(fallback.name_loc.en).toBe('Unknown Tech');
    expect(fallback.name_loc.ru).toBe('Unknown Tech');
    expect(fallback.desc_loc.en).toBe('');
    expect(service.translateLocation('Nowhere')).toBe('Nowhere');
    expect(service.translateMisc('Missing')).toBe('Missing');
  });

  it('should resolve gracefully and set localeLoadError on HTTP failure', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const initPromise = firstValueFrom(service.initializeLocaleData());

    const namesReq = httpMock.expectOne('./data/locale/bt_names.csv');
    const descReq = httpMock.expectOne('./data/locale/bt_desc.csv');
    const locReq = httpMock.expectOne('./data/locale/locations.csv');
    const miscReq = httpMock.expectOne('./data/locale/misc.csv');

    namesReq.error(new ProgressEvent('error'), { status: 500 });
    expect(descReq.cancelled).toBe(true);
    expect(locReq.cancelled).toBe(true);
    expect(miscReq.cancelled).toBe(true);

    await expect(initPromise).resolves.toBeUndefined();
    expect(service.localeLoadError()).toBe(true);
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
