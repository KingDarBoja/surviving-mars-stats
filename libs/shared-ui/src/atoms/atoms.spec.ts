import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SurvivingMarsMapName } from '@sms/shared-data';

import {
  BrandLogoComponent,
  ExternalLinkComponent,
  FilterChipBarComponent,
  IconFrameComponent,
  IconStatComponent,
  MapPreviewImageComponent,
  RatingBarComponent,
  SearchInputComponent,
  StatRowComponent,
  StatusBadgeComponent,
  TabStripComponent,
} from './index';

describe('UI Atoms', () => {
  it('StatRowComponent formats fallback, plain value, and unit', () => {
    const fixture = TestBed.createComponent(StatRowComponent);
    fixture.componentRef.setInput('label', 'Altitude');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('---');

    fixture.componentRef.setInput('value', -929);
    fixture.componentRef.setInput('unit', 'm.');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('-929 m.');

    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('.stat-row');
    const value = fixture.nativeElement.querySelector('.stat-value');
    expect(row?.classList.contains('stat-row--compact')).toBe(true);
    expect(value?.classList.contains('sm:w-12')).toBe(false);
  });

  it('RatingBarComponent renders 4 segmented pips and numeric value', () => {
    const fixture = TestBed.createComponent(RatingBarComponent);
    fixture.componentRef.setInput('label', 'Metals');
    fixture.componentRef.setInput('tone', 'resource');
    fixture.componentRef.setInput('value', 3);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.rating-pip').length).toBe(4);
    expect(el.querySelectorAll('.rating-pip--filled').length).toBe(3);
    expect(el.textContent?.trim()).toBe('3');

    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
    expect(
      el.querySelector('.rating-bar')?.classList.contains('rating-bar--compact'),
    ).toBe(true);

    fixture.componentRef.setInput('value', null);
    fixture.detectChanges();
    expect(el.querySelectorAll('.rating-pip--filled').length).toBe(0);
    expect(el.textContent?.trim()).toBe('---');
  });

  it('StatusBadgeComponent renders uppercase label with tone class', () => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('label', 'VANILLA');
    fixture.componentRef.setInput('tone', 'gold');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.sms-badge');
    expect(badge?.textContent?.trim()).toBe('VANILLA');
    expect(badge?.classList.contains('sms-badge--gold')).toBe(true);
  });

  it('MapPreviewImageComponent renders inline SVG fallback when unselected', () => {
    const fixture = TestBed.createComponent(MapPreviewImageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('svg')).not.toBeNull();
    expect(el.querySelector('img')).toBeNull();

    fixture.componentRef.setInput(
      'mapId',
      SurvivingMarsMapName.BlankUnderground_01,
    );
    fixture.detectChanges();
    const img = el.querySelector('img');
    expect(img?.getAttribute('src')).toBe(
      'images/maps/BlankUnderground_01.jpg',
    );
  });

  it('IconStatComponent renders numeric zero values', () => {
    const fixture = TestBed.createComponent(IconStatComponent);
    fixture.componentRef.setInput(
      'iconUrl',
      'icons/resources/deposit_decal_water.png',
    );
    fixture.componentRef.setInput('alt', 'Water');
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('img')).not.toBeNull();
    expect(el.textContent?.trim()).toBe('0');
  });

  it('BrandLogoComponent wraps logo img inside an anchor link', async () => {
    await TestBed.configureTestingModule({
      imports: [BrandLogoComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(BrandLogoComponent);
    fixture.componentRef.setInput(
      'logoUrl',
      'icons/official/vanilla_logo_base.png',
    );
    fixture.componentRef.setInput('badge', 'VANILLA');
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a');
    expect(anchor).not.toBeNull();
    expect(anchor.querySelector('img')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('VANILLA');
  });

  it('ExternalLinkComponent enforces target=_blank and rel=noopener noreferrer', () => {
    const fixture = TestBed.createComponent(ExternalLinkComponent);
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('SearchInputComponent emits query changes and shows result count', () => {
    const fixture = TestBed.createComponent(SearchInputComponent);
    const emitted: string[] = [];
    fixture.componentInstance.queryChange.subscribe((val) => emitted.push(val));
    fixture.componentRef.setInput('query', 'solar');
    fixture.componentRef.setInput('resultCount', 12);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('12');
    (el.querySelector('.search-clear') as HTMLButtonElement).click();
    expect(emitted).toEqual(['']);
  });

  it('FilterChipBarComponent toggles active selection', () => {
    const fixture = TestBed.createComponent(FilterChipBarComponent);
    const emitted: string[] = [];
    fixture.componentInstance.selectedChange.subscribe((val) =>
      emitted.push(val),
    );
    fixture.componentRef.setInput('options', [
      { value: 'all', label: 'All', count: 10 },
      { value: 'power', label: 'Power', count: 4 },
    ]);
    fixture.componentRef.setInput('selected', 'all');
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    buttons[1].click();
    expect(emitted).toEqual(['power']);
  });

  it('IconFrameComponent falls back to Material icon when image errors', () => {
    const fixture = TestBed.createComponent(IconFrameComponent);
    fixture.componentRef.setInput('src', 'missing.png');
    fixture.componentRef.setInput('fallbackIcon', 'science');
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('science');
  });

  it('TabStripComponent emits tab changes', () => {
    const fixture = TestBed.createComponent(TabStripComponent);
    const emitted: string[] = [];
    fixture.componentInstance.tabChange.subscribe((id) => emitted.push(id));
    fixture.componentRef.setInput('tabs', [
      { id: 'a', label: 'Tab A', count: 3 },
      { id: 'b', label: 'Tab B', count: 5 },
    ]);
    fixture.componentRef.setInput('activeTab', 'a');
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    tabs[1].click();
    expect(emitted).toEqual(['b']);
  });
});
