import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';
import { normalizeLocale, type Locale } from '@/lib/i18n/locales';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import { loadMessages, type TranslationMessages } from '@/lib/i18n/loadMessages';
import englishCommonMessages from '@/locales/en/common.json';
import englishPageMessages from '@/locales/en/pages.json';
import englishByteMessages from '@/locales/en/byte.json';
import englishCommandMessages from '@/locales/en/commands.json';

const englishMessages: TranslationMessages = {
  ...englishCommonMessages,
  ...englishPageMessages,
  ...englishByteMessages,
  ...englishCommandMessages,
};

interface LanguageContextValue {
  locale: Locale;
  messages: TranslationMessages;
  t: (key: string, values?: Record<string, string | number>, fallback?: string) => string;
  changeLanguage: (locale: Locale) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  children: ReactNode;
  initialLocale: string;
  initialMessages: TranslationMessages;
}

export const LanguageProvider = ({ children, initialLocale, initialMessages }: LanguageProviderProps) => {
  const router = useRouter();
  const locale = normalizeLocale(router.locale || initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback((key: string, values: Record<string, string | number> = {}, fallback?: string) => {
    let result = initialMessages[key] ?? englishMessages[key as keyof typeof englishMessages] ?? fallback ?? key;
    for (const [name, value] of Object.entries(values)) {
      result = result.replaceAll(`{{${name}}}`, String(value));
    }
    return result;
  }, [initialMessages]);

  const changeLanguage = useCallback(async (nextLocale: Locale) => {
    try {
      document.cookie = `NEXT_LOCALE=${encodeURIComponent(nextLocale)}; max-age=31536000; path=/; samesite=lax`;
    } catch {
      // The locale-prefixed URL remains the source of truth when storage is unavailable.
    }

    await router.push(
      { pathname: router.pathname, query: router.query },
      router.asPath,
      { locale: nextLocale, scroll: false },
    );
    emitPortfolioEvent({ name: 'languageChanged', locale: nextLocale });
  }, [router]);

  useEffect(() => {
    const handleLanguageRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ locale?: string }>).detail;
      if (!detail?.locale) return;
      void changeLanguage(normalizeLocale(detail.locale));
    };
    window.addEventListener('portfolio:language-request', handleLanguageRequest);
    return () => window.removeEventListener('portfolio:language-request', handleLanguageRequest);
  }, [changeLanguage]);

  const value = useMemo(() => ({ locale, messages: initialMessages, t, changeLanguage }), [locale, initialMessages, t, changeLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};

export const getMessagesForLocale = (locale?: string | null) => loadMessages(normalizeLocale(locale));
