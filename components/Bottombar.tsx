import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { statusBarItems } from '@/data/statusbar';
import { getStatusBarMetrics } from '@/data/telemetry';
import { useUIState } from '@/contexts/UIStateContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSelector from '@/components/LanguageSelector';
import { getByteObservation } from '@/lib/byte/observations';
import { requestTerminalOpen } from '@/lib/navigation';
import { MdZoomOutMap } from 'react-icons/md';
import styles from '@/styles/Bottombar.module.css';

const Bottombar = () => {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [currentTheme, setCurrentTheme] = useState('Ayu Dark');
  const [liteMode, setLiteMode] = useState(true);
  const [isLightMode, setIsLightMode] = useState(false);
  const [showBuildInfo, setShowBuildInfo] = useState(false);
  const [byteState, setByteState] = useState<'unobserved' | 'ready' | 'fallback'>('unobserved');
  const { zenMode, setZenMode } = useUIState();
  
  // Telemetry rotation state
  const [telemetryMetrics] = useState(() => getStatusBarMetrics());
  const [currentMetricIndex, setCurrentMetricIndex] = useState(0);

  useEffect(() => {
    const update = () => {
      const { result } = getByteObservation();
      setByteState(result === 'success' ? 'ready' : result === 'unobserved' ? 'unobserved' : 'fallback');
    };
    update();
    window.addEventListener('byte:health-changed', update);
    return () => window.removeEventListener('byte:health-changed', update);
  }, []);

  const healthIndicator = <button type="button" className={`${styles.section} ${styles.modeButton}`} onClick={() => requestTerminalOpen('status')} title={t('health.open')} aria-label={t('health.open')}>
    <span aria-hidden="true">{byteState === 'ready' ? '●' : '○'}&nbsp;</span>
    <span>{byteState === 'fallback' ? t('health.indicatorFallback') : 'Byte'}</span>
  </button>;

  useEffect(() => {
    const updateThemeAndMode = () => {
      const savedLiteMode = localStorage.getItem('liteMode');
      const isLiteMode = savedLiteMode === null ? true : savedLiteMode === 'true';
      setLiteMode(isLiteMode);

      const theme = localStorage.getItem('theme') || 'ayu-dark';
      const themeNames: { [key: string]: string } = {
        'github-dark': 'GitHub Dark',
        'dracula': 'Dracula',
        'ayu-dark': 'Ayu Dark',
        'ayu-mirage': 'Ayu Mirage',
        'nord': 'Nord',
        'night-owl': 'Night Owl',
        'dark-plus': 'Dark+',
        'tokyo-night': 'Tokyo Night',
        'catppuccin': 'Catppuccin',
        'light': 'Light+',
      };
      setCurrentTheme(themeNames[theme] || 'Ayu Dark');
      
      // Check if in light mode
      setIsLightMode(theme === 'light');
    };

    updateThemeAndMode();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme' || e.key === 'liteMode') {
        updateThemeAndMode();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('themeChanged', updateThemeAndMode);
    window.addEventListener('liteModeChanged', updateThemeAndMode);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('themeChanged', updateThemeAndMode);
      window.removeEventListener('liteModeChanged', updateThemeAndMode);
    };
  }, []);

  const deployedAt = new Date(process.env.NEXT_PUBLIC_BUILD_TIMESTAMP ?? '2026-06-01T00:00:00Z');
  const buildDate = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(deployedAt);
  const deploymentDate = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(deployedAt);
  const deploymentTime = `${new Intl.DateTimeFormat(locale, {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
  }).format(deployedAt)} IST`;

  // Rotate telemetry metrics every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMetricIndex((prev) => (prev + 1) % telemetryMetrics.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [telemetryMetrics.length]);

  const leftItems = statusBarItems.filter(item => item.side === 'left').sort((a, b) => a.priority - b.priority);
  const rightItems = statusBarItems.filter(item => item.side === 'right').sort((a, b) => a.priority - b.priority);

  const statusTextKeys: Record<string, string> = {
    'git-branch': 'status.branch',
    'build-status': 'status.buildSuccess',
    framework: 'status.framework',
    language: 'status.language',
    encoding: 'status.fileEncoding',
    indentation: 'status.indentation',
    status: 'status.online',
    shortcuts: 'status.keyboardShortcuts',
  };

  const tooltipKeys: Record<string, string> = {
    'git-branch': 'status.branch',
    'build-status': 'status.buildSuccess',
    framework: 'status.framework',
    language: 'status.language',
    encoding: 'status.fileEncoding',
    indentation: 'status.indentation',
    status: 'status.online',
    shortcuts: 'status.keyboardShortcuts',
  };

  const renderItem = (item: typeof statusBarItems[0]) => {
    const content = (
      <>
        {item.icon && <item.icon className={styles.icon} />}
        <span>{statusTextKeys[item.id] ? t(statusTextKeys[item.id], {}, item.text) : item.text}</span>
      </>
    );

    const className = `${styles.section} ${styles[`priority${item.priority}`]}`;

    if (item.id === 'last-updated') {
      return (
        <div 
          key={item.id} 
          className={className} 
          title={t('status.lastUpdatedLabel', {}, item.tooltip)}
          aria-label={t('status.lastUpdated', { date: buildDate })}
          onClick={() => setShowBuildInfo(true)}
          style={{ cursor: 'pointer' }}
        >
          <span>{t('status.lastUpdated', { date: buildDate })}</span>
        </div>
      );
    }

    if (item.link) {
      return (
        <a
          key={item.id}
          href={item.link}
          target="_blank"
          rel="noreferrer noopener"
          className={className}
          title={tooltipKeys[item.id] ? t(tooltipKeys[item.id], {}, item.tooltip) : item.tooltip}
        >
          {content}
        </a>
      );
    }

    return (
      <div key={item.id} className={className} title={tooltipKeys[item.id] ? t(tooltipKeys[item.id], {}, item.tooltip) : item.tooltip}>
        {content}
      </div>
    );
  };

  // When in zen mode, show only the exit button
  if (zenMode) {
    return (
      <footer className={styles.bottomBar}>
        <div className={styles.container}>
          {leftItems.map(renderItem)}
          {healthIndicator}
        </div>
        <div className={styles.container}>
          <button
            className={`${styles.section} ${styles.modeButton}`}
            onClick={() => setZenMode(!zenMode)}
            title={t('status.zenExit')}
          >
            <MdZoomOutMap className={styles.icon} />
            <span>{t('status.zen')}</span>
          </button>
          <LanguageSelector variant="status" />
          {rightItems.map(renderItem)}
        </div>
      </footer>
    );
  }

  return (
    <>
      <footer className={styles.bottomBar}>
        <div className={styles.container}>
          {leftItems.map(renderItem)}
          {healthIndicator}
          {/* Telemetry metrics with smooth rotation */}
          <div 
            className={`${styles.section} ${styles.telemetry}`}
            title={t('status.telemetry')}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={currentMetricIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', width: '100%', textAlign: 'center' }}
              >
                {telemetryMetrics[currentMetricIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        <div className={styles.container}>
          <button
            className={`${styles.section} ${styles.modeButton} ${zenMode ? styles.active : ''}`}
            onClick={() => setZenMode(!zenMode)}
            title={t(zenMode ? 'status.zenExit' : 'status.zenEnter')}
          >
            <MdZoomOutMap className={styles.icon} />
            <span>{t('status.zen')}</span>
          </button>
          <div
            className={`${styles.section} ${styles.priority11}`}
            onClick={() => router.push('/settings')}
            title="Click to open Settings"
            style={{ cursor: 'pointer' }}
          >
            <span>[{currentTheme}]</span>
          </div>
          <div
            className={`${styles.section} ${styles.priority12}`}
            onClick={() => router.push('/settings')}
            title="Click to open Settings"
            style={{ cursor: 'pointer' }}
          >
            <span>[{t(isLightMode ? 'status.light' : 'status.dark')}]</span>
          </div>
          <div
            className={`${styles.section} ${styles.priority13}`}
            onClick={() => router.push('/settings')}
            title="Click to open Settings"
            style={{ cursor: 'pointer' }}
          >
            <span>[{t(liteMode ? 'shell.liteShort' : 'shell.fullShort')}]</span>
          </div>
          <LanguageSelector variant="status" />
          {rightItems.map(renderItem)}
        </div>
      </footer>

      {/* Build Info Modal */}
      <AnimatePresence>
        {showBuildInfo && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={styles.modalBackdrop}
              onClick={() => setShowBuildInfo(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2 }}
              className={styles.buildInfoModal}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3>{t('status.buildInfo')}</h3>
                <button
                  className={styles.modalClose}
                  onClick={() => setShowBuildInfo(false)}
                    aria-label={t('common.close')}
                >
                  ×
                </button>
              </div>
              <div className={styles.modalContent}>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.lastUpdatedLabel')}</span>
                  <span className={styles.buildValue}>{buildDate}</span>
                </div>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.deploymentDate')}</span>
                  <span className={styles.buildValue}>
                    {deploymentDate}
                  </span>
                </div>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.deploymentTime')}</span>
                  <span className={styles.buildValue}>
                    {deploymentTime}
                  </span>
                </div>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.version')}</span>
                  <span className={styles.buildValue}>v2.0</span>
                </div>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.frameworkLabel')}</span>
                  <span className={styles.buildValue}>Next.js 15</span>
                </div>
                <div className={styles.buildInfoRow}>
                  <span className={styles.buildLabel}>{t('status.statusLabel')}</span>
                  <span className={styles.buildValue}>✓ {t('status.buildSuccess')}</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Bottombar;
