import { VscLinkExternal } from 'react-icons/vsc';
import { SiNotion, SiMedium } from 'react-icons/si';
import Image from 'next/image';
import styles from '@/styles/ResearchPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';
import { papers } from '@/data/publications';
import { articles } from '@/data/journal';



const PublicationsPage = () => {
  const { t } = useLanguage();
  const publicationItems = [
    ...papers.map((paper) => ({ ...paper, link: paper.link })),
    ...articles
      .filter((article) => article.category === 'TECHNICAL_BLOG')
      .map((article) => ({
        id: article.id,
        title: article.title,
        type: article.type,
        date: article.date ?? '',
        status: article.status,
        link: article.url,
        icon: article.platform,
      })),
  ];
  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>{t('publications.title')}</h1>
      <p className={styles.pageSubtitle}>
        {t('publications.subtitle')}
      </p>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('publications.reports')}</h2>
        <div className={styles.grid}>
          {publicationItems.map((paper) => (
            <a
              key={paper.id}
              href={paper.link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.card}
            >
              <div className={styles.cardIcon}>
                {paper.icon === 'word' ? (
                  <Image 
                    src="/logos/word_icon.svg" 
                    alt="Word Document" 
                    width={28} 
                    height={28} 
                  />
                ) : paper.icon === 'hashnode' ? (
                  <Image
                    src="/logos/hashnode.svg"
                    alt="Hashnode"
                    width={40}
                    height={40}
                  />
                ) : paper.icon === 'medium' ? (
                  <SiMedium />
                ) : (
                  <SiNotion />
                )}
              </div>
              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{paper.title}</h3>
                <div className={styles.cardMeta}>
                  <span className={styles.cardId}>{paper.id}</span>
                  <span className={styles.cardType}>
                    {paper.icon === 'hashnode'
                      ? t('publications.technicalBlog')
                      : t(`publications.type.${paper.id}`, {}, paper.type)}
                  </span>
                </div>
                <div className={styles.cardFooter}>
                  <span className={styles.cardDate}>{paper.date}</span>
                  <span className={styles.statusBadge}>{t('publications.published')}</span>
                </div>
              </div>
              <div className={styles.cardLink}>
                <VscLinkExternal />
              </div>
            </a>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>{t('publications.research')}</h2>
        <div className={styles.comingSoon}>
          <p>{t('publications.comingSoon')}</p>
        </div>
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'Publications',
      ogDescription: 'Technical reports, research papers, and engineering articles covering Zephyr Station, Jolt Locator, The Ruin Machine, and more.'
    },
  };
}

export default PublicationsPage;
