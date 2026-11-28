import styles from '@/styles/AboutPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

const AboutPage = () => {
  const { t } = useLanguage();
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>{t('about.title')}</h1>
        <div className={styles.subtitle}>{t('about.version')}</div>

        <div className={styles.aboutContent}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.snapshot')}</h2>
            <p className={styles.paragraph}>
              {t('about.snapshot1')}
            </p>
            <p className={styles.paragraph}>
              {t('about.snapshot2')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.topSkills')}</h2>
            <p className={styles.paragraph}>
              <span className={styles.highlight}>{t('about.skill.pcb')}</span> ·{' '}
              <span className={styles.highlight}>{t('about.skill.soldering')}</span> ·{' '}
              <span className={styles.highlight}>{t('about.skill.electrical')}</span>
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.languages')}</h2>
            <p className={styles.paragraph}>
              {t('about.languageProficiency')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.origin')}</h2>
            <p className={styles.paragraph}>
              {t('about.origin1')}
            </p>
            <p className={styles.paragraph}>
              {t('about.origin2')}
            </p>
            <p className={styles.paragraph}>
              {t('about.origin3')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.why')}</h2>
            <p className={styles.paragraph}>
              {t('about.why1')}
            </p>
            <p className={styles.paragraph}>
              {t('about.why2a')}{' '}
              <a 
                href="https://crocus-zenobia-863.notion.site/Smart-Blind-Stick-Report-2a01ebfe2064802580bcd52932677de4" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.link}
              >
                Smart Blind Stick
              </a>{' '}
              {' '}{t('about.why2b')}{' '}
              <a 
                href="https://github.com/shaxntanu/Zephyr-Station" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.link}
              >
                Zephyr Station
              </a>{t('about.why2c')}
            </p>
            <p className={styles.paragraph}>
              {t('about.why3')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.startup')}</h2>
            <p className={styles.paragraph}>
              {t('about.startup1a')}{' '}
              <a 
                href="https://github.com/Ragastra" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.link}
              >
                Ragastra
              </a>{' '}
              {t('about.startup1b')}
            </p>
            <p className={styles.paragraph}>
              {t('about.startup2')}
            </p>
            <p className={styles.paragraph}>
              {t('about.startup3a')}{' '}
              <a 
                href="https://grosity.in" 
                target="_blank" 
                rel="noopener noreferrer"
                className={styles.link}
              >
                Grosity
              </a>{t('about.startup3b')}
            </p>
            <p className={styles.paragraph}>
              {t('about.startup4')}
            </p>
            <p className={styles.paragraph}>
              {t('about.startup5')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.offline')}</h2>
            <p className={styles.paragraph}>
              {t('about.offline1')}
            </p>
            <p className={styles.paragraph}>
              {t('about.offline2')}
            </p>
            <p className={styles.paragraph}>
              {t('about.offline3')}
            </p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t('about.dream')}</h2>
            <p className={styles.paragraph}>
              {t('about.dream1a')} <span className={styles.highlight}>Neural-Feedback Prosthetic System</span>{t('about.dream1b')}
            </p>
            <p className={styles.paragraph}>
              {t('about.dream2')}
            </p>
            <p className={styles.paragraph}>
              {t('about.dream3')}
            </p>
            <p className={styles.paragraph}>
              {t('about.dream4')}
            </p>
          </section>

          <section className={styles.section}>
            <div className={styles.mapContainer}>
              <iframe 
                src="/map.html" 
                className={styles.mapFrame}
                title={t('about.worldMap')}
                scrolling="no"
                loading="lazy"
              />
            </div>
            <p className={styles.proudText}>{t('about.proud')}</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'About',
      ogDescription: 'Shantanu Maratha - IoT & Embedded Systems Engineer. Origin story, startup experience at Ragastra and Grosity, and the dream build.'
    },
  };
}

export default AboutPage;
