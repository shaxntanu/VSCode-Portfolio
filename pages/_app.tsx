import { useEffect, useState } from 'react';
import App from 'next/app';
import type { AppContext, AppInitialProps, AppProps } from 'next/app';
import { Analytics } from '@vercel/analytics/next';

import Layout from '@/components/Layout';
import Head from '@/components/Head';
import ClickSpark from '@/components/ClickSpark';
import { ProjectCardTextureFilters } from '@/components/ProjectCardTexture';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { loadMessages } from '@/lib/i18n/loadMessages';
import { normalizeLocale } from '@/lib/i18n/locales';
import type { TranslationMessages } from '@/lib/i18n/loadMessages';

import '@/styles/globals.css';
import '@/styles/themes.css';

interface AppPageProps {
  __i18n?: {
    locale: string;
    messages: TranslationMessages;
  };
  title?: string;
  ogDescription?: string;
}

function MyApp({ Component, pageProps }: AppProps<AppPageProps>) {
  const [liteMode, setLiteMode] = useState(true);
  const locale = pageProps.__i18n?.locale ?? 'en';
  const messages = pageProps.__i18n?.messages ?? {};

  useEffect(() => {
    // Set default theme to Ayu Dark
    const theme = localStorage.getItem('theme') || 'ayu-dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (!localStorage.getItem('theme')) {
      localStorage.setItem('theme', 'ayu-dark');
    }

    const updateLiteMode = () => {
      const savedLiteMode = localStorage.getItem('liteMode');
      const isLiteMode = savedLiteMode === null ? true : savedLiteMode === 'true';

      setLiteMode(isLiteMode);
      if (isLiteMode) {
        document.documentElement.setAttribute('data-lite-mode', 'true');
      } else {
        document.documentElement.removeAttribute('data-lite-mode');
      }
      if (savedLiteMode === null) localStorage.setItem('liteMode', 'true');
    };

    updateLiteMode();
    window.addEventListener('liteModeChanged', updateLiteMode);
    return () => window.removeEventListener('liteModeChanged', updateLiteMode);
  }, []);

  const content = (
    <LanguageProvider initialLocale={locale} initialMessages={messages}>
      <Layout>
        <ProjectCardTextureFilters />
        <Head
          title={`Shantanu | ${pageProps.title ?? 'Home'}`}
          ogDescription={pageProps.ogDescription}
        />
        <Component {...pageProps} />
      </Layout>
    </LanguageProvider>
  );

  return (
    <>
      <ClickSpark
        enabled={!liteMode}
        sparkColor='#fff'
        sparkSize={10}
        sparkRadius={15}
        sparkCount={8}
        duration={400}
      >
        {content}
      </ClickSpark>
      <Analytics />
    </>
  );
}

MyApp.getInitialProps = async (appContext: AppContext): Promise<AppInitialProps<AppPageProps>> => {
  const appProps = await App.getInitialProps(appContext);
  const locale = normalizeLocale(appContext.ctx.locale ?? appContext.router.locale);
  const messages = await loadMessages(locale);

  return {
    ...appProps,
    pageProps: {
      ...appProps.pageProps,
      __i18n: { locale, messages },
    },
  };
};

export default MyApp;
