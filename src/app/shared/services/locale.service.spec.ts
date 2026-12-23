import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { LocaleService } from './locale.service';

describe('LocaleService', () => {
  let service: LocaleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LocaleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load locale CSVs, strip markup tags, and resolve trimmed names', async () => {
    const initPromise = firstValueFrom(service.initializeLocaleData());

    const namesReq = httpMock.expectOne('./data/locale/bt_names.csv');
    const descReq = httpMock.expectOne('./data/locale/bt_desc.csv');

    namesReq.flush(
      'break_id,name_en,name_br,name_fr\nCloning,Cloning,Clonagem,Clonage\n',
    );
    descReq.flush(
      'break_id,name_en,name_br,name_fr\nCloning,<color flavor>Grow colonists()</color>,<color em>Crescer</color>,Grandir\n',
    );

    await initPromise;

    expect(service.localeLoadError()).toBe(false);
    const cloning = service.getBreakthroughLocale('  Cloning  ');
    expect(cloning.id).toBe('Cloning');
    expect(cloning.name_loc).toEqual({
      en: 'Cloning',
      br: 'Clonagem',
      fr: 'Clonage',
    });
    expect(cloning.desc_loc).toEqual({
      en: 'Grow colonists',
      br: 'Crescer',
      fr: 'Grandir',
    });
  });

  it('should return a safe fallback for unknown breakthroughs', () => {
    const fallback = service.getBreakthroughLocale('Unknown Tech');
    expect(fallback).toEqual({
      id: 'Unknown Tech',
      name_loc: {
        en: 'Unknown Tech',
        br: 'Unknown Tech',
        fr: 'Unknown Tech',
      },
      desc_loc: {
        en: '',
        br: '',
        fr: '',
      },
    });
  });

  it('should resolve gracefully and set localeLoadError on HTTP failure', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    const initPromise = firstValueFrom(service.initializeLocaleData());

    const namesReq = httpMock.expectOne('./data/locale/bt_names.csv');
    const descReq = httpMock.expectOne('./data/locale/bt_desc.csv');

    namesReq.error(new ProgressEvent('error'), { status: 500 });
    expect(descReq.cancelled).toBe(true);

    await expect(initPromise).resolves.toBeUndefined();
    expect(service.localeLoadError()).toBe(true);
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
