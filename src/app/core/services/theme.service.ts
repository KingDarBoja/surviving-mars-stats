import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

const THEME_STORAGE_KEY = 'preferred-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly selectedTheme = signal<Theme>('light');

  constructor() {
    this.setTheme(this.readStoredTheme());
  }

  toggleTheme(): void {
    this.setTheme(this.selectedTheme() === 'light' ? 'dark' : 'light');
  }

  setTheme(theme: Theme): void {
    this.selectedTheme.set(theme);

    if (theme === 'dark') {
      this.document.documentElement.classList.add('dark-mode');
      this.document.body.dataset['agThemeMode'] = 'dark-mode';
    } else {
      this.document.documentElement.classList.remove('dark-mode');
      this.document.body.dataset['agThemeMode'] = 'light-mode';
    }

    this.writeStoredTheme(theme);
  }

  private readStoredTheme(): Theme {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      return stored === 'dark' || stored === 'light' ? stored : 'light';
    } catch {
      return 'light';
    }
  }

  private writeStoredTheme(theme: Theme): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failures (e.g. private browsing / quota limits).
    }
  }
}
