import Head from 'next/head';
import { useRouter } from 'next/router';
import { supportedLanguages } from '@/lib/i18n/locales';
import { useLanguage } from '@/contexts/LanguageContext';

interface CustomHeadProps {
  title: string;
  ogImage?: string;
  ogDescription?: string;
}

const CustomHead = ({ title, ogImage, ogDescription }: CustomHeadProps) => {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const defaultImage = 'https://shantanu-vsc-portfolio.vercel.app/Portfolio%20Cover%20Image.png';
  const defaultDesc = 'IoT/Embedded Systems Engineer building the physical internet with ESP32, custom PCB design, and end-to-end IoT integration.';

  const pageKeys: Record<string, string> = {
    '/': 'home',
    '/about': 'about',
    '/projects': 'projects',
    '/projects/[slug]': 'projectDetail',
    '/minibuilds': 'minibuilds',
    '/github': 'github',
    '/experience': 'experience',
    '/certificates': 'certificates',
    '/publications': 'publications',
    '/journal': 'journal',
    '/journal/library': 'library',
    '/contact': 'contact',
    '/resume': 'resume',
    '/techstack': 'techstack',
    '/skillmatrix': 'skillmatrix',
    '/coursework': 'coursework',
    '/workstation.wcfg': 'workstation',
    '/education': 'education',
    '/leetcode': 'leetcode',
    '/keysprint': 'keysprint',
    '/circuits': 'circuits',
    '/creativelab': 'creativelab',
    '/settings': 'settings',
    '/404': 'notFound',
  };
  const pageKey = pageKeys[router.pathname];
  const fallbackTitle = title.replace(/^Shantanu\s*[|·-]\s*/, '');
  const isDynamicProjectPage = router.pathname === '/projects/[slug]' || router.pathname === '/evidence/[slug]';
  const localizedTitle = isDynamicProjectPage || !pageKey
    ? fallbackTitle
    : t(`meta.title.${pageKey}`, {}, fallbackTitle);
  const localizedFallback = locale === 'en'
    ? ogDescription ?? defaultDesc
    : `${t('meta.description.default')} ${localizedTitle}.`;
  const localizedDescription = isDynamicProjectPage || !pageKey
    ? ogDescription ?? localizedFallback
    : t(`meta.description.${pageKey}`, {}, localizedFallback);
  const canonicalPath = router.asPath.split(/[?#]/, 1)[0] || '/';
  const localizedPath = locale === 'en'
    ? canonicalPath
    : `/${locale}${canonicalPath === '/' ? '' : canonicalPath}`;
  const siteUrl = `https://shantanu-vsc-portfolio.vercel.app${localizedPath}`;
  const openGraphLocale: Record<string, string> = {
    en: 'en_US', ja: 'ja_JP', de: 'de_DE', fr: 'fr_FR', ko: 'ko_KR', 'zh-CN': 'zh_CN', hi: 'hi_IN', es: 'es_ES',
  };
  const image = ogImage || defaultImage;
  const structuredData = isDynamicProjectPage ? {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: localizedTitle,
    description: localizedDescription,
    url: siteUrl,
    creator: { '@type': 'Person', name: 'Shantanu Maratha' },
  } : null;
  return (
    <Head>
      <title>{`Shantanu | ${localizedTitle}`}</title>
      <meta
        name="description"
        content={localizedDescription}
      />
      <meta
        name="keywords"
        content="shantanu maratha, iot engineer, embedded systems, esp32, pcb design, product developer, iot integration, hardware engineer, shantanu portfolio, vscode-portfolio"
      />
      <meta property="og:title" content={`Shantanu | ${localizedTitle}`} />
      <meta
        property="og:description"
        content={localizedDescription}
      />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={siteUrl} />
      <meta property="og:locale" content={openGraphLocale[locale] ?? 'en_US'} />
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
      )}
      <link rel="canonical" href={siteUrl} />
      {supportedLanguages.map((language) => {
        const href = language.locale === 'en'
          ? `https://shantanu-vsc-portfolio.vercel.app${canonicalPath}`
          : `https://shantanu-vsc-portfolio.vercel.app/${language.locale}${canonicalPath === '/' ? '' : canonicalPath}`;
        return <link key={language.locale} rel="alternate" hrefLang={language.locale} href={href} />;
      })}
      <link rel="alternate" hrefLang="x-default" href={`https://shantanu-vsc-portfolio.vercel.app${canonicalPath}`} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  );
};

export default CustomHead;

CustomHead.defaultProps = {
  title: 'Shantanu',
};
