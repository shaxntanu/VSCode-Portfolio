import type { GetServerSideProps } from 'next';
import { engineeringProjects } from '@/data/engineeringWorkbench';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { getNavigablePortfolioPaths } from '@/lib/byte/contexts';
import { supportedLanguages } from '@/lib/i18n/locales';

const SITE_URL = 'https://shantanu-vsc-portfolio.vercel.app';

const Sitemap = () => null;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const routes = [
    ...getNavigablePortfolioPaths(),
    ...Object.keys(projectCaseStudies).map((slug) => `/projects/${slug}`),
    ...engineeringProjects.map(({ id }) => `/evidence/${id}`),
  ];
  const urls = new Set<string>();

  for (const route of routes) {
    for (const language of supportedLanguages) {
      const localizedPath = language.locale === 'en'
        ? route
        : `/${language.locale}${route === '/' ? '' : route}`;
      urls.add(`${SITE_URL}${localizedPath}`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from(urls, (url) => `  <url><loc>${url.replaceAll('&', '&amp;')}</loc></url>`).join('\n')}\n</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
  res.write(xml);
  res.end();

  return { props: {} };
};

export default Sitemap;
