import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import {
  LocaleService,
  SUPPORTED_LOCALES,
  ThemeService,
  type LocaleCode,
} from '@sms/shared-data';

import { BrandLogoComponent, ThemeToggleButtonComponent } from '../../atoms';
import {
  LocaleSelectComponent,
  NavLinksComponent,
  type NavLinkItem,
} from '../../molecules';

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
    <mat-toolbar class="sms-hud-toolbar">
      <div class="container mx-auto">
        <div class="px-4 flex items-center justify-between gap-2">
          <sms-brand-logo
            [logoUrl]="logoUrl()"
            [alt]="logoAlt()"
            [badge]="editionBadge()"
          />
          <span class="flex flex-1"></span>

          <nav
            aria-label="Primary navigation"
            class="hidden sm:flex items-center justify-between gap-1.5"
          >
            <sms-nav-links [links]="navLinks()" variant="toolbar" />
            @if (showLocaleSelect()) {
              <sms-locale-select
                [locales]="supportedLocales"
                [activeLocale]="activeLocale()"
                (localeChange)="onLocaleChange($event)"
              />
            }
            <sms-theme-toggle-button
              [theme]="selectedTheme()"
              variant="icon"
              (toggleTheme)="toggleTheme()"
            />
          </nav>

          <div class="sm:hidden flex items-center gap-1">
            @if (showLocaleSelect()) {
              <sms-locale-select
                [locales]="supportedLocales"
                [activeLocale]="activeLocale()"
                (localeChange)="onLocaleChange($event)"
              />
            }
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
      <sms-nav-links [links]="navLinks()" variant="menu" />
      <sms-theme-toggle-button
        [theme]="selectedTheme()"
        variant="menu"
        (toggleTheme)="toggleTheme()"
      />
    </mat-menu>
  `,
  styles: [
    `
      .sms-hud-toolbar {
        height: 68px;
        padding: 0;
        position: sticky;
        top: 0;
        z-index: 40;
        backdrop-filter: blur(10px);
      }
    `,
  ],
})
export class NavigationBarComponent {
  private readonly themeService = inject(ThemeService);
  private readonly localeService = inject(LocaleService);

  readonly logoUrl = input.required<string>();
  readonly logoAlt = input('Surviving Mars logo');
  readonly editionBadge = input<string | null>(null);
  readonly navLinks = input.required<readonly NavLinkItem[]>();
  readonly showLocaleSelect = input(true);

  protected readonly supportedLocales = SUPPORTED_LOCALES;
  protected readonly selectedTheme = this.themeService.selectedTheme;
  protected readonly activeLocale = this.localeService.activeLocale;

  protected toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  protected onLocaleChange(code: LocaleCode): void {
    this.localeService.setLocale(code);
  }
}
