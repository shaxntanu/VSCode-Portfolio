import { useState, useEffect } from 'react';
import { VscChevronDown } from 'react-icons/vsc';
import ThemeInfo from '@/components/ThemeInfo';
import ThemeSwitch from '@/components/ThemeSwitch';

import styles from '@/styles/SettingsPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';
import { defaultBytePreferences, readBytePreferences, saveBytePreferences, type BytePreferences } from '@/lib/byte/preferences';

const SettingsPage = () => {
  const { t } = useLanguage();
  const [liteMode, setLiteMode] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);
  const [bytePreferences, setBytePreferences] = useState<BytePreferences>(defaultBytePreferences);

  useEffect(() => {
    const savedLiteMode = localStorage.getItem('liteMode') === 'true';
    setLiteMode(savedLiteMode);

    const savedTheme = localStorage.getItem('theme') || 'ayu-dark';
    const lightThemes = ['light', 'light-plus', 'github-light', 'vscode-light'];
    setIsLightMode(lightThemes.includes(savedTheme));
    setBytePreferences(readBytePreferences());
  }, []);

  const updateBytePreference = (key: keyof BytePreferences, value: BytePreferences[keyof BytePreferences]) => {
    const updated = { ...bytePreferences, [key]: value } as BytePreferences;
    setBytePreferences(updated);
    saveBytePreferences(updated);
  };

  const toggleLiteMode = () => {
    const newLiteMode = !liteMode;
    setLiteMode(newLiteMode);
    localStorage.setItem('liteMode', String(newLiteMode));

    if (newLiteMode) {
      document.documentElement.setAttribute('data-lite-mode', 'true');
    } else {
      document.documentElement.removeAttribute('data-lite-mode');
    }

    // Reload to apply changes
    window.location.reload();
  };

  return (
    <div className={styles.layout}>
      <div className={styles.performanceSection}>
        <h2 className={styles.sectionTitle}>{t('settings.performance')}</h2>
        <div className={styles.performanceCard}>
          <div className={styles.performanceInfo}>
            <h3>{t('settings.lightMode')}</h3>
            <p>{t('settings.liteDescription')}</p>
          </div>
          <button
            onClick={toggleLiteMode}
            className={`${styles.toggleButton} ${liteMode ? styles.active : ''}`}
          >
            {t(liteMode ? 'settings.enabled' : 'settings.disabled')}
          </button>
        </div>
      </div>

      <section className={styles.byteSection} aria-labelledby="byte-preferences-heading">
        <h2 className={styles.sectionTitle} id="byte-preferences-heading">{t('byte.settings.heading')}</h2>
        <p className={styles.byteDescription}>{t('byte.settings.description')}</p>
        <div className={styles.bytePreferences}>
          {([
            ['enabled', 'byte.settings.enabled'],
            ['muted', 'byte.settings.muted'],
            ['contextualMessages', 'byte.settings.contextual'],
            ['proactiveTips', 'byte.settings.proactive'],
            ['idleDialogue', 'byte.settings.idle'],
            ['reducedAnimation', 'byte.settings.reducedMotion'],
          ] as const).map(([key, labelKey]) => (
            <label className={styles.bytePreference} key={key}>
              <span>{t(labelKey)}</span>
              <span className={styles.byteCheckbox}>
                <input
                  type="checkbox"
                  checked={bytePreferences[key]}
                  onChange={(event) => updateBytePreference(key, event.target.checked)}
                  aria-label={t(labelKey)}
                />
                <span className={styles.byteCheckmark} aria-hidden="true" />
              </span>
            </label>
          ))}
          <label className={styles.bytePreference}>
            <span>{t('byte.settings.frequency')}</span>
            <span className={styles.byteSelectWrap}>
              <select
                value={bytePreferences.tipFrequency}
                onChange={(event) => updateBytePreference('tipFrequency', event.target.value as BytePreferences['tipFrequency'])}
                aria-label={t('byte.settings.frequency')}
              >
                <option value="low">{t('byte.settings.frequency.low')}</option>
                <option value="normal">{t('byte.settings.frequency.normal')}</option>
                <option value="high">{t('byte.settings.frequency.high')}</option>
              </select>
              <VscChevronDown aria-hidden="true" />
            </span>
          </label>
        </div>
        <button
          type="button"
          className={styles.resetTipsButton}
          onClick={() => updateBytePreference('discoveredTips', [])}
          disabled={bytePreferences.discoveredTips.length === 0}
        >
          {t('byte.settings.resetDiscovered', {}, 'Reset discovered feature tips')}
        </button>
      </section>

      <div className={styles.themesSection}>
        <h2 className={styles.sectionTitle}>{t('settings.themes')}</h2>
        <div className={styles.themeToggleContainer}>
          <div className={styles.themeToggleInfo}>
            <h3>{t('settings.darkLight')}</h3>
            <p>{t('settings.toggleTheme')}</p>
          </div>
          <ThemeSwitch />
        </div>
        <div className={styles.container}>
          <ThemeInfo
            name="GitHub Dark"
            icon="/themes/github-dark.png"
            publisher="GitHub"
            theme="github-dark"
          />
          <ThemeInfo
            name="Dracula"
            icon="/themes/dracula.png"
            publisher="Dracula Theme"
            theme="dracula"
          />
          <ThemeInfo
            name="Ayu Dark"
            icon="/themes/ayu.png"
            publisher="teabyii"
            theme="ayu-dark"
          />
          <ThemeInfo
            name="Ayu Mirage"
            icon="/themes/ayu.png"
            publisher="teabyii"
            theme="ayu-mirage"
          />
          <ThemeInfo
            name="Nord"
            icon="/themes/nord.png"
            publisher="arcticicestudio"
            theme="nord"
          />
          <ThemeInfo
            name="Night Owl"
            icon="/themes/night-owl.png"
            publisher="sarah.drasner"
            theme="night-owl"
          />
        </div>
        {isLightMode && (
          <p className={styles.lightModeNotice}>
            {t('settings.themesDarkOnly')}
          </p>
        )}
        {isLightMode && (
          <p className={styles.themeCredit}>
            {t('settings.lightModeCredit')}{' '}
            <a 
              href="https://github.com/atom/one-light-ui" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.creditLink}
            >
              atom/one-light-ui
            </a>
          </p>
        )}
      </div>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { title: 'Settings' },
  };
}

export default SettingsPage;
