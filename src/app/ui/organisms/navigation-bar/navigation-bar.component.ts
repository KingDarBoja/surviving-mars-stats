import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { ThemeService } from '../../../core/services';
import { SUPPORTED_LOCALES, type LocaleCode } from '../../../shared/schemas';
import { LocaleService } from '../../../shared/services';
import { BrandLogoComponent, ThemeToggleButtonComponent } from '../../atoms';
import {
  LocaleSelectComponent,
  NavLinksComponent,
  type NavLinkItem,
} from '../../molecules';

enum LogoUrl {
  VANILLA = 'icons/official/vanilla_logo_base.png',
  RELAUNCHED = 'icons/official/relaunched_logo_base.png',
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Vanilla', route: 'vanilla', icon: 'planet', ariaLabel: 'vanilla' },
  {
    label: 'Relaunched',
    route: 'relaunched',
    icon: 'construction',
    ariaLabel: 'relaunched',
  },
  { label: 'FAQ', route: 'faq', icon: 'info', ariaLabel: 'FAQ' },
];

@Component({
  standalone: true,
  selector: 'sms-navigation-bar',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatToolbarModule,
    BrandLogoComponent,
    NavLinksComponent,
    LocaleSelectComponent,
    ThemeToggleButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-toolbar>
      <div class="container mx-auto">
        <div class="p-4 mx-4 flex items-center justify-between">
          <sms-brand-logo [logoUrl]="logoUrl()" />
          <span class="flex flex-1"></span>

          <div class="hidden sm:flex items-center justify-between gap-1">
            <sms-nav-links [links]="navLinks" variant="toolbar" />
            <sms-locale-select
              [locales]="supportedLocales"
              [activeLocale]="activeLocale()"
              (localeChange)="onLocaleChange($event)"
            />
            <sms-theme-toggle-button
              [theme]="selectedTheme()"
              variant="icon"
              (toggleTheme)="toggleTheme()"
            />
          </div>

          <div class="sm:hidden flex items-center">
            <sms-locale-select
              [locales]="supportedLocales"
              [activeLocale]="activeLocale()"
              (localeChange)="onLocaleChange($event)"
            />
            <button
              matIconButton
              type="button"
              aria-label="Open navigation menu"
              [matMenuTriggerFor]="menu"
            >
              <mat-icon>menu</mat-icon>
            </button>
          </div>
        </div>
      </div>
    </mat-toolbar>

    <mat-menu #menu="matMenu">
      <sms-nav-links [links]="navLinks" variant="menu" />
      <sms-theme-toggle-button
        [theme]="selectedTheme()"
        variant="menu"
        (toggleTheme)="toggleTheme()"
      />
    </mat-menu>
  `,
})
export class NavigationBarComponent {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly themeService = inject(ThemeService);
  private readonly localeService = inject(LocaleService);

  protected readonly navLinks = NAV_LINKS;
  protected readonly supportedLocales = SUPPORTED_LOCALES;
  protected readonly selectedTheme = this.themeService.selectedTheme;
  protected readonly activeLocale = this.localeService.activeLocale;
  protected readonly logoUrl = signal<string>(LogoUrl.VANILLA);

  constructor() {
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        this.logoUrl.set(
          path.startsWith('/relaunched')
            ? LogoUrl.RELAUNCHED
            : LogoUrl.VANILLA,
        );
      });
  }

  protected toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  protected onLocaleChange(code: LocaleCode): void {
    this.localeService.setLocale(code);
  }
}
