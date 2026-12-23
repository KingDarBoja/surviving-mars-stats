import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SurvivingMarsMapName } from '../../shared/schemas';
import {
  BrandLogoComponent,
  ExternalLinkComponent,
  IconStatComponent,
  MapPreviewImageComponent,
  StatRowComponent,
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
    fixture.componentRef.setInput('iconUrl', 'icons/resources/deposit_decal_water.png');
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
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a');
    expect(anchor).not.toBeNull();
    expect(anchor.querySelector('img')).not.toBeNull();
  });

  it('ExternalLinkComponent enforces target=_blank and rel=noopener noreferrer', () => {
    const fixture = TestBed.createComponent(ExternalLinkComponent);
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.detectChanges();
    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
