import styles from '@/styles/CertificatesPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';
import { certificateData } from '@/data/certificates';

const CertificatesPage = () => {
  const { t } = useLanguage();

  return (
    <div className={styles.container}>
      <h1 className={styles.pageTitle}>{t('certificates.title')}</h1>
      <p className={styles.pageSubtitle}>
        {t('certificates.subtitle')}
      </p>
      <div className={styles.yamlContent}>
        <div className={styles.yamlLine}>
          <span className={styles.comment}># {t('certificates.comment')}</span>
        </div>
        <div className={styles.yamlLine}>
          <span className={styles.comment}># {t('certificates.lastUpdated')}</span>
        </div>
        <div className={styles.yamlLine}></div>
        
        {certificateData.map((category, catIndex) => (
          <div key={catIndex} className={styles.categoryBlock}>
            <div className={styles.yamlLine}>
                  <span className={styles.key}>{t(`certificates.category.${category.categoryKey}`)}:</span>
            </div>
            {category.certificates.map((cert, certIndex) => (
              <div key={certIndex} className={styles.certBlock}>
                <div className={styles.yamlLine}>
                  <span className={styles.indent}>  </span>
                  <span className={styles.listItem}>- </span>
                  <span className={styles.key}>provider:</span>
                  <span className={styles.string}> &quot;{cert.provider}&quot;</span>
                </div>
                <div className={styles.yamlLine}>
                  <span className={styles.indent}>    </span>
                  <span className={styles.key}>courses:</span>
                </div>
                {cert.courses.map((course, courseIndex) => (
                  <div key={courseIndex}>
                    <div className={styles.yamlLine}>
                      <span className={styles.indent}>      </span>
                      <span className={styles.listItem}>- </span>
                      {course.url ? (
                        <a href={course.url} className={styles.link} target="_blank" rel="noopener noreferrer">
                          {course.name}
                        </a>
                      ) : (
                        <span className={styles.string}>&quot;{course.name}&quot;</span>
                      )}
                    </div>
                    <div className={styles.yamlLine}>
                      <span className={styles.indent}>        </span>
                      <span className={styles.tags}>
                        {course.tags.map((tag, tagIndex) => (
                          <span key={tagIndex} className={styles.tag}>{tag} </span>
                        ))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            <div className={styles.yamlLine}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { title: 'Certificates' },
  };
}

export default CertificatesPage;
