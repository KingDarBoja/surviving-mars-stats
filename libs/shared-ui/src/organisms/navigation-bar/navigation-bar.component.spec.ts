import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import type { NavLinkItem } from '../../molecules';
import { NavigationBarComponent } from './navigation-bar.component';

const MOCK_LINKS: readonly NavLinkItem[] = [
  { label: 'Explorer', route: '', icon: 'planet', ariaLabel: 'explorer', exact: true },
  { label: 'FAQ', route: 'faq', icon: 'info', ariaLabel: 'FAQ' },
  {
    label: 'Relaunched',
    href: 'https://example.com/relaunched/',
    icon: 'construction',
    ariaLabel: 'relaunched',
  },
];

describe('NavigationBarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavigationBarComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('renders logo badge, internal links, and external href links', () => {
    const fixture = TestBed.createComponent(NavigationBarComponent);
    fixture.componentRef.setInput('logoUrl', 'icons/official/vanilla_logo_base.png');
    fixture.componentRef.setInput('editionBadge', 'VANILLA');
    fixture.componentRef.setInput('navLinks', MOCK_LINKS);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('VANILLA');
    expect(el.textContent).toContain('Explorer');
    expect(el.textContent).toContain('FAQ');

    const externalLink = el.querySelector('a[href="https://example.com/relaunched/"]');
    expect(externalLink).not.toBeNull();
  });

  it('renders dropdown trigger button for links with children', () => {
    const fixture = TestBed.createComponent(NavigationBarComponent);
    fixture.componentRef.setInput(
      'logoUrl',
      'icons/official/relaunched_logo_base.png',
    );
    fixture.componentRef.setInput('editionBadge', 'RELAUNCHED');
    fixture.componentRef.setInput('navLinks', [
      {
        label: 'Database',
        icon: 'menu_book',
        ariaLabel: 'database menu',
        children: [
          {
            label: 'Achievements',
            route: 'achievements',
            icon: 'emoji_events',
            ariaLabel: 'achievements',
          },
        ],
      },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const trigger = el.querySelector('button[aria-label="database menu"]');
    expect(trigger).not.toBeNull();
    expect(trigger?.textContent).toContain('Database');
  });
});
