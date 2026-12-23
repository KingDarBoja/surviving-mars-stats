import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-mode');
    delete document.body.dataset['agThemeMode'];
  });

  it('should default to light theme when storage is empty', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    expect(service.selectedTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(
      false,
    );
    expect(document.body.dataset['agThemeMode']).toBe('light-mode');
  });

  it('should toggle between light and dark themes and persist', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    service.toggleTheme();
    expect(service.selectedTheme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
    expect(document.body.dataset['agThemeMode']).toBe('dark-mode');
    expect(localStorage.getItem('preferred-theme')).toBe('dark');

    service.toggleTheme();
    expect(service.selectedTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark-mode')).toBe(
      false,
    );
    expect(localStorage.getItem('preferred-theme')).toBe('light');
  });

  it('should fall back to light when stored value is invalid', () => {
    localStorage.setItem('preferred-theme', 'solarized');
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ThemeService);

    expect(service.selectedTheme()).toBe('light');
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

    expect(service.selectedTheme()).toBe('light');
    expect(() => service.toggleTheme()).not.toThrow();
    expect(service.selectedTheme()).toBe('dark');

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });
});
