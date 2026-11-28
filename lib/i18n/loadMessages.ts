import type { Locale } from '@/lib/i18n/locales';

export type TranslationMessages = Record<string, string>;

const loadLocaleMessages = async (locale: Locale) => {
  switch (locale) {
    case 'ja': return Promise.all([import('@/locales/ja/common.json'), import('@/locales/ja/pages.json'), import('@/locales/ja/byte.json'), import('@/locales/ja/commands.json')]);
    case 'de': return Promise.all([import('@/locales/de/common.json'), import('@/locales/de/pages.json'), import('@/locales/de/byte.json'), import('@/locales/de/commands.json')]);
    case 'fr': return Promise.all([import('@/locales/fr/common.json'), import('@/locales/fr/pages.json'), import('@/locales/fr/byte.json'), import('@/locales/fr/commands.json')]);
    case 'ko': return Promise.all([import('@/locales/ko/common.json'), import('@/locales/ko/pages.json'), import('@/locales/ko/byte.json'), import('@/locales/ko/commands.json')]);
    case 'zh-CN': return Promise.all([import('@/locales/zh-CN/common.json'), import('@/locales/zh-CN/pages.json'), import('@/locales/zh-CN/byte.json'), import('@/locales/zh-CN/commands.json')]);
    case 'hi': return Promise.all([import('@/locales/hi/common.json'), import('@/locales/hi/pages.json'), import('@/locales/hi/byte.json'), import('@/locales/hi/commands.json')]);
    case 'es': return Promise.all([import('@/locales/es/common.json'), import('@/locales/es/pages.json'), import('@/locales/es/byte.json'), import('@/locales/es/commands.json')]);
    default: return Promise.all([import('@/locales/en/common.json'), import('@/locales/en/pages.json'), import('@/locales/en/byte.json'), import('@/locales/en/commands.json')]);
  }
};

export const loadMessages = async (locale: Locale): Promise<TranslationMessages> => {
  const [common, pages, byte, commands] = await loadLocaleMessages(locale);
  return { ...common.default, ...pages.default, ...byte.default, ...commands.default };
};
