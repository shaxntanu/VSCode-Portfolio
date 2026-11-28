export const supportedLanguages = [
  { locale: 'en', nativeName: 'English', code: 'EN' },
  { locale: 'ja', nativeName: '日本語', code: 'JA' },
  { locale: 'de', nativeName: 'Deutsch', code: 'DE' },
  { locale: 'fr', nativeName: 'Français', code: 'FR' },
  { locale: 'ko', nativeName: '한국어', code: 'KO' },
  { locale: 'zh-CN', nativeName: '简体中文', code: 'ZH' },
  { locale: 'hi', nativeName: 'हिन्दी', code: 'HI' },
  { locale: 'es', nativeName: 'Español', code: 'ES' },
] as const;

export type Locale = (typeof supportedLanguages)[number]['locale'];

export const normalizeLocale = (value?: string | null): Locale =>
  supportedLanguages.find((language) => language.locale.toLowerCase() === value?.toLowerCase())?.locale ?? 'en';

export const getLanguage = (locale: string) =>
  supportedLanguages.find((language) => language.locale === locale) ?? supportedLanguages[0];
