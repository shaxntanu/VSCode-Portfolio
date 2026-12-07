import { useEffect, useRef } from 'react';
import { useUIState } from '@/contexts/UIStateContext';
import { generateTelemetry } from '@/data/telemetry';

const categoryLabels = {
  FLAGSHIP_PROJECTS: 'Flagship projects',
  HARDWARE_MODULES: 'Hardware projects',
  SOFTWARE_SYSTEMS: 'Software projects',
  MISC_LABS: 'Miscellaneous labs',
  COMMUNITY_PROJECT: 'Eleven October projects',
  RAGASTRA_PROJECT: 'Ragastra projects',
  MINI_BUILDS: 'Mini builds',
  CREATIVE_LAB: 'Creative Lab projects',
} as const;

const PortfolioStatsModal = () => {
  const { setStatsModalOpen } = useUIState();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const metrics = generateTelemetry();
  const categories = Object.entries(metrics.projects.byCategory)
    .filter(([, count]) => count > 0) as [keyof typeof categoryLabels, number][];

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setStatsModalOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') ?? []);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [setStatsModalOpen]);

  const rowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    fontSize: '12px',
    lineHeight: 1.7,
  } as const;

  return (
    <div
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) setStatsModalOpen(false); }}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-statistics-title"
        aria-describedby="portfolio-statistics-note"
        tabIndex={-1}
        style={{ backgroundColor: 'var(--explorer-bg)', border: '1px solid var(--explorer-border)', borderRadius: '4px', maxWidth: '560px', width: '100%', maxHeight: '80vh', overflow: 'auto', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-color)', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)' }}
      >
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--explorer-border)' }}>
          <h2 id="portfolio-statistics-title" style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>Portfolio data counts</h2>
          <button ref={closeButtonRef} type="button" onClick={() => setStatsModalOpen(false)} aria-label="Close portfolio statistics" style={{ background: 'none', border: 0, color: 'var(--text-color)', fontSize: '18px', cursor: 'pointer', padding: '4px 8px' }}>
            ✕
          </button>
        </header>

        <div style={{ padding: '20px', display: 'grid', gap: '8px' }}>
          <div style={rowStyle}><span>Total projects</span><strong>{metrics.projects.total}</strong></div>
          {categories.map(([category, count]) => (
            <div key={category} style={rowStyle}><span>{categoryLabels[category]}</span><strong>{count}</strong></div>
          ))}
          <div style={rowStyle}><span>Projects with linked reports</span><strong>{metrics.projects.withReports}</strong></div>
          <div style={rowStyle}><span>Publication records</span><strong>{metrics.publications}</strong></div>
          <div style={rowStyle}><span>Certificate records</span><strong>{metrics.certificates}</strong></div>
          <div style={rowStyle}><span>Skills listed in the matrix</span><strong>{metrics.listedSkills}</strong></div>
          <p id="portfolio-statistics-note" style={{ margin: '8px 0 0', color: 'var(--text-secondary)', fontSize: '11px', lineHeight: 1.6 }}>
            Counts are calculated from portfolio records. They are not live device or visitor telemetry.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PortfolioStatsModal;
