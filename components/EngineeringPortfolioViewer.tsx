import { useEffect, useState } from 'react';
import { VscCloudDownload, VscFilePdf, VscLinkExternal } from 'react-icons/vsc';
import { ENGINEERING_PORTFOLIO_PDF_FILENAME, ENGINEERING_PORTFOLIO_PDF_URL } from '@/data/portfolioResources';
import styles from '@/styles/EngineeringPortfolioViewer.module.css';

type PreviewState = 'loading' | 'ready' | 'error';

interface EngineeringPortfolioViewerProps {
  isSecondary?: boolean;
}

const EngineeringPortfolioViewer = ({ isSecondary = false }: EngineeringPortfolioViewerProps) => {
  const [previewState, setPreviewState] = useState<PreviewState>('loading');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');

  useEffect(() => {
    if (previewState !== 'loading') return;
    const timeout = window.setTimeout(() => setPreviewState('error'), 20000);
    return () => window.clearTimeout(timeout);
  }, [previewState]);

  const downloadPdf = async () => {
    setIsDownloading(true);
    setDownloadMessage('');
    try {
      const response = await fetch(ENGINEERING_PORTFOLIO_PDF_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`PDF download returned ${response.status}`);
      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = ENGINEERING_PORTFOLIO_PDF_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch {
      setDownloadMessage('Direct download was unavailable. The PDF was opened in a new tab.');
      window.open(ENGINEERING_PORTFOLIO_PDF_URL, '_blank', 'noopener,noreferrer');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section className={`${styles.viewer} ${isSecondary ? styles.secondaryViewer : ''}`} aria-label="Engineering Portfolio PDF">
      <header className={styles.header}>
        <div className={styles.fileLabel}>
          <VscFilePdf aria-hidden="true" />
          <span>engineering_portfolio.pdf</span>
        </div>
        <nav className={styles.actions} aria-label="PDF actions">
          <a href={ENGINEERING_PORTFOLIO_PDF_URL} target="_blank" rel="noopener noreferrer">
            <VscLinkExternal aria-hidden="true" />
            Open PDF
          </a>
          <button type="button" onClick={() => void downloadPdf()} disabled={isDownloading}>
            <VscCloudDownload aria-hidden="true" />
            {isDownloading ? 'Preparing download…' : 'Download PDF'}
          </button>
        </nav>
      </header>

      <div className={styles.preview} aria-busy={previewState === 'loading'}>
        {previewState === 'loading' && <div className={styles.status} role="status">Loading the published Main Edition PDF…</div>}
        {previewState === 'error' && (
          <div className={styles.error} role="alert">
            <strong>The embedded PDF preview could not be confirmed.</strong>
            <span>Open the PDF in a new tab or download it above.</span>
          </div>
        )}
        <iframe
          className={`${styles.frame} ${previewState === 'error' ? styles.failedFrame : ''}`}
          src={ENGINEERING_PORTFOLIO_PDF_URL}
          title="Shantanu Engineering Portfolio Main Edition PDF"
          onLoad={() => setPreviewState('ready')}
          onError={() => setPreviewState('error')}
        />
      </div>
      {downloadMessage && <p className={styles.downloadMessage} role="status">{downloadMessage}</p>}
    </section>
  );
};

export default EngineeringPortfolioViewer;
