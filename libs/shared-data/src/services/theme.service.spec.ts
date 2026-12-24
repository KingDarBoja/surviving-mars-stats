import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-mode');
    delete document.body.dataset['agThemeMode'];
  });

  it('should default to dark theme when storage is empty', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    expect(service.selectedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
    expect(document.body.dataset['agThemeMode']).toBe('dark-mode');
  });

  it('should toggle between dark and light themes and persist', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    service.toggleTheme();
    expect(service.selectedTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(
      false,
    );
    expect(document.body.dataset['agThemeMode']).toBe('light-mode');
    expect(localStorage.getItem('preferred-theme')).toBe('light');

    service.toggleTheme();
    expect(service.selectedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
    expect(document.body.dataset['agThemeMode']).toBe('dark-mode');
    expect(localStorage.getItem('preferred-theme')).toBe('dark');
  });

  it('should fall back to dark when stored value is invalid', () => {
    localStorage.setItem('preferred-theme', 'solarized');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    expect(service.selectedTheme()).toBe('dark');
  });

  it('should handle localStorage errors gracefully', () => {
    const getItemSpy = jest
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    const setItemSpy = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });

    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    expect(service.selectedTheme()).toBe('dark');
    expect(() => service.toggleTheme()).not.toThrow();
    expect(service.selectedTheme()).toBe('light');

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });
});
