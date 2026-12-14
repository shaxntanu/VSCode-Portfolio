import { VscArrowLeft, VscArrowRight, VscClose } from 'react-icons/vsc';
import { recruiterReviewPath, getRecruiterStepTitle } from '@/data/recruiterReview';
import { useUIState } from '@/contexts/UIStateContext';
import { useLanguage } from '@/contexts/LanguageContext';
import styles from '@/styles/RecruiterModeBar.module.css';

const RecruiterModeBar = () => {
  const { recruiterModeActive, recruiterStepIndex, setRecruiterStepIndex, exitRecruiterMode } = useUIState();
  const { t } = useLanguage();
  if (!recruiterModeActive) return null;

  const current = recruiterStepIndex + 1;
  const total = recruiterReviewPath.length;

  return (
    <div className={styles.bar} role="region" aria-label={t('commands.recruiter.reviewMode', {}, 'Recruiter review mode')}>
      <span className={styles.mode}>{t('commands.recruiter.reviewMode', {}, 'REVIEW MODE')}</span>
      <span className={styles.position} aria-live="polite">
        {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
        <span className={styles.currentTitle}>{getRecruiterStepTitle(recruiterStepIndex, t)}</span>
      </span>
      <div className={styles.controls}>
        <button
          type="button"
          onClick={() => setRecruiterStepIndex(recruiterStepIndex - 1)}
          disabled={recruiterStepIndex === 0}
          aria-label={t('commands.recruiter.previousButton', {}, 'Previous review section')}
        >
          <VscArrowLeft aria-hidden="true" />
          <span>{t('commands.recruiter.previousButtonShort', {}, 'Previous')}</span>
        </button>
        <button
          type="button"
          onClick={() => setRecruiterStepIndex(recruiterStepIndex + 1)}
          disabled={recruiterStepIndex >= total - 1}
          aria-label={t('commands.recruiter.nextButton', {}, 'Next review section')}
        >
          <span>{t('commands.recruiter.nextButtonShort', {}, 'Next')}</span>
          <VscArrowRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.exit}
          onClick={exitRecruiterMode}
          aria-label={t('commands.recruiter.exitButton', {}, 'Exit Recruiter Mode')}
        >
          <VscClose aria-hidden="true" />
          <span>{t('commands.recruiter.exitButtonShort', {}, 'Exit review')}</span>
        </button>
      </div>
    </div>
  );
};

export default RecruiterModeBar;
