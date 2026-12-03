import { VscLinkExternal } from 'react-icons/vsc';
import { SiMedium } from 'react-icons/si';
import Image from 'next/image';
import { articles, articleGroups } from '@/data/journal';
import styles from '@/styles/ResearchPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

const JournalPage = () => {
  const { t } = useLanguage();
  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>{t('journal.title')}</h1>
      <p className={styles.pageSubtitle}>{t('journal.subtitle')}</p>

      <div className={styles.section}>
        <div className={styles.articleSectionHeader}>
          <h2 className={styles.sectionTitle}>{t('journal.articles')}</h2>
          <a
            href="https://shaxntanu.hashnode.dev"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.hashnodeProfileLink}
          >
            <Image src="/logos/hashnode.svg" alt="" width={18} height={18} />
            <span>{t('journal.hashnodeProfile')}</span>
            <VscLinkExternal aria-hidden="true" />
          </a>
        </div>
        {articleGroups.map((group) => {
          const groupArticles = articles.filter((article) => article.category === group.category);
          if (groupArticles.length === 0) return null;

          return (
            <section key={group.category} className={styles.articleGroup}>
              <h3 className={styles.articleGroupTitle}>{t(`journal.category.${group.category}`, {}, group.title)}</h3>
              <div className={`${styles.grid} ${styles.articleCards}`}>
                {groupArticles.map((article) => (
                  <article key={article.id} className={styles.card}>
                    <div className={styles.cardIcon}>
                      {article.platform === 'hashnode' ? (
                        <Image src="/logos/hashnode.svg" alt="Hashnode" width={40} height={40} />
                      ) : (
                        <SiMedium aria-label="Medium" />
                      )}
                    </div>
                    <div className={styles.cardContent}>
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.cardTitleLink}
                      >
                        <h4 className={styles.cardTitle}>{article.title}</h4>
                      </a>
                      <div className={styles.cardMeta}>
                        <span className={styles.cardId}>{article.id}</span>
                        <span className={styles.cardType}>{t(`journal.articleType.${article.id}`, {}, article.type)}</span>
                      </div>
                      <div className={styles.cardFooter}>
                        {article.date && <span className={styles.cardDate}>{article.date}</span>}
                        <span className={styles.statusBadge}>{t('ui.published')}</span>
                      </div>
                      {article.relatedPullRequest && (
                        <div className={styles.articleLinks}>
                          <a
                            href={article.relatedPullRequest}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.relatedPullRequest}
                          >
                            PR #{article.relatedPullRequest.split('/').pop()}
                            {article.relatedPullRequestStatus && ` (${article.relatedPullRequestStatus})`}
                            <VscLinkExternal aria-hidden="true" />
                          </a>
                          {article.followUpPullRequest && (
                            <a
                              href={article.followUpPullRequest}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.relatedPullRequest}
                            >
                              Merged follow-up PR #{article.followUpPullRequest.split('/').pop()}
                              <VscLinkExternal aria-hidden="true" />
                            </a>
                          )}
                          {article.underReview && (
                            <span className={styles.reviewBadge}>{t('journal.underReview')}</span>
                          )}
                        </div>
                      )}
                    </div>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.cardLink}
                      aria-label={`Read ${article.title} on ${article.platform === 'hashnode' ? 'Hashnode' : 'Medium'}`}
                    >
                      <VscLinkExternal />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'Journal',
      ogDescription: 'Personal writing, technical articles, and open-source contributions by shaxntanu.'
    },
  };
}

export default JournalPage;
