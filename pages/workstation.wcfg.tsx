import styles from '@/styles/Workstation.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

const WorkstationPage = () => {
  const { t } = useLanguage();
  return (
  <main className={styles.page}>
    <p className={styles.previewTag}>{t('workstation.tag')}</p>
    <header className={styles.hero}>
      <div>
        <p className={styles.eyebrow}>{t('workstation.hostType')} + {t('workstation.vmType')}</p>
        <h1>{t('workstation.hostRole')}<br />{t('workstation.guestRole')}</h1>
        <p className={styles.intro}>
          {t('workstation.intro')}
        </p>
      </div>
      <a className={styles.repoLink} href="https://github.com/shaxntanu/garuda-shaxntanu" target="_blank" rel="noopener noreferrer">
        <span>{t('workstation.explore')}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </header>

    <section className={styles.section} aria-labelledby="systems-title">
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>{t('workstation.systemsHeading')}</p>
        <h2 id="systems-title">{t('workstation.systemsTitle')}</h2>
      </div>
      <div className={styles.systemFlow}>
        <article className={styles.system}>
          <p className={styles.systemType}>{t('workstation.hostType')}</p>
          <h3>Windows 11</h3>
          <p>HP Victus 15-fa2xxx · {t('workstation.hostDescription')}</p>
        </article>
        <div className={styles.flowArrow} aria-hidden="true">{t('workstation.runVirtualBox')}</div>
        <article className={`${styles.system} ${styles.guest}`}>
          <p className={styles.systemType}>{t('workstation.vmType')}</p>
          <h3>Garuda Linux</h3>
          <p>{t('workstation.vmDescription')}</p>
        </article>
      </div>
    </section>

    <section className={styles.section} aria-labelledby="hardware-title">
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>{t('workstation.hardwareHeading')}</p>
        <h2 id="hardware-title">{t('workstation.hardwareTitle')}</h2>
      </div>
      <dl className={styles.specList}>
        <div className={styles.specRow}>
          <dt>{t('workstation.processor')}</dt><dd>Intel Core i7-13620H <span>{t('workstation.processorInfo')}</span></dd>
        </div>
        <div className={styles.specRow}>
          <dt>{t('workstation.memory')}</dt><dd>24 GB <span>{t('workstation.memoryInfo')}</span></dd>
        </div>
        <div className={styles.specRow}>
          <dt>{t('workstation.graphics')}</dt><dd>RTX 5050 Laptop GPU + Intel UHD <span>{t('workstation.graphicsInfo')}</span></dd>
        </div>
        <div className={styles.specRow}>
          <dt>{t('workstation.internalStorage')}</dt><dd>1 TB NVMe SSD <span>{t('workstation.internalStorageInfo')}</span></dd>
        </div>
        <div className={styles.specRow}>
          <dt>{t('workstation.virtualBox')}</dt><dd>Version 7.2.20 <span>{t('workstation.virtualBoxInfo')}</span></dd>
        </div>
      </dl>
    </section>

    <section className={styles.section} aria-labelledby="storage-title">
      <div className={styles.sectionHeading}>
        <p className={styles.eyebrow}>{t('workstation.driveHeading')}</p>
        <h2 id="storage-title">{t('workstation.driveTitle')}</h2>
        <p className={styles.sectionIntro}>
          {t('workstation.driveIntro')}
        </p>
      </div>
      <div
        className={styles.partitionBar}
        role="img"
        aria-label={t('workstation.driveAria')}
      >
        <div className={styles.garudaPartition} />
        <div className={styles.ollamaPartition} />
      </div>
      <dl className={styles.partitionLegend}>
        <div><dt><span className={styles.legendMark} />{t('workstation.garudaPartition')}</dt><dd>709.6 GiB</dd></div>
        <div><dt><span className={styles.legendMarkMuted} />{t('workstation.ollamaPartition')}</dt><dd>220.6 GiB</dd></div>
      </dl>
      <p className={styles.vdiNote}>{t('workstation.vdiNote')}</p>
    </section>

    <footer className={styles.footer}>
      <p>{t('workstation.ejectNote')}</p>
      <a href="https://github.com/shaxntanu/garuda-shaxntanu" target="_blank" rel="noopener noreferrer">{t('workstation.setupLink')}</a>
    </footer>
  </main>
  );
};

export async function getStaticProps() {
  return {
    props: {
      title: 'Workstation',
      ogDescription: 'Shantanu’s Windows 11 workstation, Garuda Linux virtual machine, and hardware setup.',
    },
  };
}

export default WorkstationPage;
