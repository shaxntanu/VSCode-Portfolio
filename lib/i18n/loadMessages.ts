import type { Locale } from '@/lib/i18n/locales';

export type TranslationMessages = Record<string, string>;

const loadLocaleMessages = async (locale: Locale) => {
  switch (locale) {
    case 'ja': return Promise.all([import('@/locales/ja/common.json'), import('@/locales/ja/pages.json')]);
    case 'de': return Promise.all([import('@/locales/de/common.json'), import('@/locales/de/pages.json')]);
    case 'fr': return Promise.all([import('@/locales/fr/common.json'), import('@/locales/fr/pages.json')]);
    case 'ko': return Promise.all([import('@/locales/ko/common.json'), import('@/locales/ko/pages.json')]);
    case 'zh-CN': return Promise.all([import('@/locales/zh-CN/common.json'), import('@/locales/zh-CN/pages.json')]);
    case 'hi': return Promise.all([import('@/locales/hi/common.json'), import('@/locales/hi/pages.json')]);
    case 'es': return Promise.all([import('@/locales/es/common.json'), import('@/locales/es/pages.json')]);
    default: return Promise.all([import('@/locales/en/common.json'), import('@/locales/en/pages.json')]);
  }
};

export const loadMessages = async (locale: Locale): Promise<TranslationMessages> => {
  const [common, pages] = await loadLocaleMessages(locale);
  return { ...common.default, ...pages.default };
};
