export type LocaleCode =
  | 'en'
  | 'br'
  | 'fr'
  | 'ge'
  | 'po'
  | 'ru'
  | 'sc'
  | 'sp'
  | 'tr';

export type LocaleSchema = Record<LocaleCode, string>;

export const SUPPORTED_LOCALES: readonly { code: LocaleCode; label: string }[] =
  [
    { code: 'en', label: 'English' },
    { code: 'br', label: 'Português (BR)' },
    { code: 'fr', label: 'Français' },
    { code: 'ge', label: 'Deutsch' },
    { code: 'po', label: 'Polski' },
    { code: 'ru', label: 'Русский' },
    { code: 'sc', label: '简体中文' },
    { code: 'sp', label: 'Español' },
    { code: 'tr', label: 'Türkçe' },
  ];
