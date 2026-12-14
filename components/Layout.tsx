import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

import Titlebar from '@/components/Titlebar';
import Sidebar from '@/components/Sidebar';
import Bottombar from '@/components/Bottombar';
import Tabsbar from '@/components/Tabsbar';
import Breadcrumbs from '@/components/Breadcrumbs';
import CommandPalette from '@/components/CommandPalette';
import CommandPaletteShiftP from '@/components/CommandPaletteShiftP';
import ProblemsPanel from '@/components/ProblemsPanel/ProblemsPanel';
const PortfolioStatsModal = dynamic(() => import('@/components/PortfolioStatsModal'), { ssr: false });
const Terminal = dynamic(() => import('@/components/Terminal/Terminal'), { ssr: false });
const SecondaryEditor = dynamic(() => import('@/components/SecondaryEditor'), { ssr: false });
import PortfolioCompanion from '@/components/PortfolioCompanion';
import BackToTop from '@/components/BackToTop';
import ScrollProgress from '@/components/ScrollProgress';
import RecruiterModeBar from '@/components/RecruiterModeBar';
import { FolderProvider } from '@/contexts/FolderContext';
import { UIStateProvider, useUIState } from '@/contexts/UIStateContext';
import { MainAreaLoadingProvider } from '@/contexts/MainAreaLoadingContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { shouldUseSplitEditor } from '@/lib/editorState';
import { clampRecruiterStepIndex, moveRecruiterStepIndex, recruiterReviewPath } from '@/data/recruiterReview';
import type { RecruiterModeAction } from '@/lib/navigation';
import type { SecondaryEditorTarget } from '@/types/editor';

import styles from '@/styles/Layout.module.css';

// Dynamically import Explorer with no SSR
const Explorer = dynamic(() => import('@/components/Explorer'), {
  ssr: false,
});

interface LayoutProps {
  children: React.ReactNode;
}

const LayoutContent = ({ children }: LayoutProps) => {
  const router = useRouter();
  const { t } = useLanguage();
  const [, setScreenKey] = useState(0);
  const editorWorkspaceRef = useRef<HTMLDivElement>(null);
  const splitResizingRef = useRef(false);
  const [terminalLoaded, setTerminalLoaded] = useState(false);
  const [terminalCommandRequest, setTerminalCommandRequest] = useState<{ id: number; command: string } | null>(null);
  const terminalRequestId = useRef(0);
  const { 
    zenMode, 
    sidebarVisible, 
    setZenMode,
    setSidebarVisible,
    setStatsModalOpen,
    terminalOpen,
    setTerminalOpen,
    statsModalOpen,
    secondaryEditor,
    setSecondaryEditor,
    splitPanePercent,
    setSplitPanePercent,
    recruiterModeActive,
    recruiterStepIndex,
    startRecruiterMode,
    setRecruiterStepIndex,
    exitRecruiterMode,
  } = useUIState();

  // Force re-render when screen/DPI changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let currentDPR = window.devicePixelRatio;

    const checkScreenChange = () => {
      if (window.devicePixelRatio !== currentDPR) {
        currentDPR = window.devicePixelRatio;
        setScreenKey((k) => k + 1);
      }
    };

    const mediaQuery = window.matchMedia(
      `(resolution: ${window.devicePixelRatio}dppx)`
    );

    const handleMediaChange = () => {
      checkScreenChange();
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('resize', checkScreenChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('resize', checkScreenChange);
    };
  }, []);

  const scrollRouteKey = `${router.locale ?? ''}:${router.asPath.split('#')[0]}`;

  useEffect(() => {
    const resetPageScroll = () => {
      const main = document.getElementById('main-editor');
      if (!main) return;

      main.scrollTop = 0;
      main.querySelectorAll<HTMLElement>('[data-page-scroll-viewport], *').forEach((element) => {
        if (element.scrollTop !== 0) element.scrollTop = 0;
      });
    };

    resetPageScroll();
    const frame = window.requestAnimationFrame(resetPageScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [scrollRouteKey]);

  // Listen for command palette events
  useEffect(() => {
    const handleToggleZenMode = () => setZenMode(!zenMode);

    window.addEventListener('toggleZenMode', handleToggleZenMode);

    return () => {
      window.removeEventListener('toggleZenMode', handleToggleZenMode);
    };
  }, [zenMode, setZenMode]);

  useEffect(() => {
    const handleToggleSidebar = () => setSidebarVisible(!sidebarVisible);
    const handleShowStats = () => setStatsModalOpen(true);

    window.addEventListener('toggleSidebar', handleToggleSidebar);
    window.addEventListener('showPortfolioStats', handleShowStats);

    return () => {
      window.removeEventListener('toggleSidebar', handleToggleSidebar);
      window.removeEventListener('showPortfolioStats', handleShowStats);
    };
  }, [sidebarVisible, setSidebarVisible, setStatsModalOpen]);

  useEffect(() => {
    const handleNavigate = (event: Event) => {
      const detail = (event as CustomEvent<{ path?: string }>).detail;
      if (!detail?.path || !detail.path.startsWith('/')) return;
      void router.push(detail.path);
    };
    window.addEventListener('portfolio:navigate', handleNavigate);
    return () => {
      window.removeEventListener('portfolio:navigate', handleNavigate);
    };
  }, [router]);

  useEffect(() => {
    const handleTerminalShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === '`') {
        event.preventDefault();
        const opening = !terminalOpen;
        setTerminalOpen(opening);
        if (opening) setTerminalLoaded(true);
        window.dispatchEvent(new CustomEvent('portfolio:interaction', { detail: { name: 'keyboardShortcutUsed', shortcut: 'Ctrl+`' } }));
      }
    };
    window.addEventListener('keydown', handleTerminalShortcut);
    return () => window.removeEventListener('keydown', handleTerminalShortcut);
  }, [terminalOpen, setTerminalOpen]);

  useEffect(() => {
    const handleTerminalRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean; command?: string }>).detail;
      if (detail?.open === false) {
        setTerminalOpen(false);
        return;
      }

      setTerminalOpen(true);
      setTerminalLoaded(true);
      if (detail?.command) {
        terminalRequestId.current += 1;
        setTerminalCommandRequest({ id: terminalRequestId.current, command: detail.command });
      }
    };

    window.addEventListener('portfolio:terminal-request', handleTerminalRequest);
    return () => window.removeEventListener('portfolio:terminal-request', handleTerminalRequest);
  }, [setTerminalOpen]);

  useEffect(() => {
    const handleOpenSecondary = (event: Event) => {
      const target = (event as CustomEvent<SecondaryEditorTarget>).detail;
      if (!target || !target.path?.startsWith('/') || !target.title || !target.fileName) return;
      if (!['project-case-study', 'engineering-evidence', 'source-control', 'engineering-portfolio'].includes(target.kind)) return;
      if (!shouldUseSplitEditor(window.innerWidth)) {
        void router.push(target.path, undefined, { scroll: false });
        return;
      }
      setSecondaryEditor(target);
    };
    const handleCloseSecondary = () => setSecondaryEditor(null);
    window.addEventListener('portfolio:secondary-editor-request', handleOpenSecondary);
    window.addEventListener('portfolio:secondary-editor-close', handleCloseSecondary);
    return () => {
      window.removeEventListener('portfolio:secondary-editor-request', handleOpenSecondary);
      window.removeEventListener('portfolio:secondary-editor-close', handleCloseSecondary);
    };
  }, [router, setSecondaryEditor]);

  useEffect(() => {
    const handleRecruiterAction = (event: Event) => {
      const action = (event as CustomEvent<{ action?: RecruiterModeAction }>).detail?.action;
      if (action === 'start') startRecruiterMode();
      else if (action === 'exit') exitRecruiterMode();
      else if (action === 'next') setRecruiterStepIndex(moveRecruiterStepIndex(recruiterStepIndex, 1));
      else if (action === 'prev') setRecruiterStepIndex(moveRecruiterStepIndex(recruiterStepIndex, -1));
    };
    window.addEventListener('portfolio:recruiter-mode-action', handleRecruiterAction);
    return () => window.removeEventListener('portfolio:recruiter-mode-action', handleRecruiterAction);
  }, [recruiterStepIndex, startRecruiterMode, setRecruiterStepIndex, exitRecruiterMode]);

  const activeRecruiterStop = recruiterReviewPath[clampRecruiterStepIndex(recruiterStepIndex)];
  useEffect(() => {
    if (!recruiterModeActive || !activeRecruiterStop) return;
    void router.push(activeRecruiterStop.path, undefined, { scroll: false });
    if (activeRecruiterStop.secondaryEditor && shouldUseSplitEditor(window.innerWidth)) {
      setSecondaryEditor(activeRecruiterStop.secondaryEditor);
    } else {
      setSecondaryEditor(null);
    }
  }, [activeRecruiterStop, recruiterModeActive, router, setSecondaryEditor]);

  useEffect(() => {
    if (!secondaryEditor) return;
    const handleResponsiveChange = () => {
      if (shouldUseSplitEditor(window.innerWidth)) return;
      const targetPath = secondaryEditor.path;
      setSecondaryEditor(null);
      if (router.asPath !== targetPath) void router.push(targetPath, undefined, { scroll: false });
    };
    window.addEventListener('resize', handleResponsiveChange);
    handleResponsiveChange();
    return () => window.removeEventListener('resize', handleResponsiveChange);
  }, [router, secondaryEditor, setSecondaryEditor]);

  const handleSplitPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    splitResizingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const handleSplitPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!splitResizingRef.current || !editorWorkspaceRef.current) return;
    const bounds = editorWorkspaceRef.current.getBoundingClientRect();
    if (bounds.width <= 0) return;
    const primaryPercent = ((event.clientX - bounds.left) / bounds.width) * 100;
    setSplitPanePercent(100 - primaryPercent);
  };

  const handleSplitPointerEnd = () => { splitResizingRef.current = false; };

  return (
    <>
      <ScrollProgress />
      {!zenMode && <Titlebar />}
      <div className={`${styles.main} ${zenMode ? styles.zenMode : ''}`} id="window-container">
        {sidebarVisible && !zenMode && <Sidebar />}
        {sidebarVisible && !zenMode && <Explorer />}
        <div style={{ flex: 1, minWidth: 0, position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          <Tabsbar />
          <Breadcrumbs />
          <RecruiterModeBar />
          <div className={styles.editorArea}>
            <div
              ref={editorWorkspaceRef}
              className={styles.editorWorkspace}
              style={{ gridTemplateColumns: secondaryEditor
                ? `minmax(0, ${100 - splitPanePercent}fr) 6px minmax(0, ${splitPanePercent}fr)`
                : 'minmax(0, 1fr)' }}
            >
              <main id="main-editor" className={styles.content}>
                <div className={styles.pageViewport} data-page-scroll-viewport>
                  {children}
                </div>
              </main>
              {secondaryEditor && (
                <div
                  className={styles.splitDivider}
                  role="separator"
                  aria-label={t('commands.recruiter.resizeSplitLabel', {}, 'Resize editor split')}
                  aria-orientation="vertical"
                  aria-valuemin={30}
                  aria-valuemax={70}
                  aria-valuenow={splitPanePercent}
                  aria-valuetext={`Secondary editor ${splitPanePercent} percent; primary editor ${100 - splitPanePercent} percent`}
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft') setSplitPanePercent(splitPanePercent + 2);
                    else if (event.key === 'ArrowRight') setSplitPanePercent(splitPanePercent - 2);
                    else if (event.key === 'Home') setSplitPanePercent(30);
                    else if (event.key === 'End') setSplitPanePercent(70);
                    else return;
                    event.preventDefault();
                  }}
                  onPointerDown={handleSplitPointerDown}
                  onPointerMove={handleSplitPointerMove}
                  onPointerUp={handleSplitPointerEnd}
                  onPointerCancel={handleSplitPointerEnd}
                />
              )}
              {secondaryEditor && (
                <SecondaryEditor
                  key={`${secondaryEditor.kind}:${secondaryEditor.path}`}
                  target={secondaryEditor}
                  onClose={() => setSecondaryEditor(null)}
                />
              )}
              <div className={`${styles.jpMatrix} jp-matrix`} aria-hidden="true">
                {Array.from({ length: 700 }).map((_, i) => {
                  const chars = ['ア','イ','ウ','エ','オ','カ','キ','ク','ケ','コ','サ','シ','ス','セ','ソ','タ','チ','ツ','テ','ト','ナ','ニ','ヌ','ネ','ノ','ハ','ヒ','フ','ヘ','ホ','マ','ミ','ム','メ','モ','ヤ','ユ','ヨ','ラ','リ','ル','レ','ロ','ワ','ヲ','ン','ガ','ギ','グ','ゲ','ゴ','ザ','ジ','ズ','ゼ','ゾ','ダ','ヂ','ヅ','デ','ド','バ','ビ','ブ','ベ','ボ','パ','ピ','プ','ペ','ポ'];
                  return <span key={i}>{chars[i % chars.length]}</span>;
                })}
              </div>
            </div>
            <BackToTop />
          </div>
          {!zenMode && terminalLoaded && <Terminal commandRequest={terminalCommandRequest} />}
          {!zenMode && <ProblemsPanel />}
          {statsModalOpen && <PortfolioStatsModal />}
        </div>
      </div>
      <Bottombar />
      {!zenMode && <CommandPalette />}
      {!zenMode && <CommandPaletteShiftP />}
      <PortfolioCompanion />
      <div id="dock-icon" className={styles.dockIcon} style={{ display: 'none' }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect width="40" height="40" rx="8" fill="url(#gradient)" />
          <path d="M10 15 L20 10 L30 15 L30 30 L10 30 Z" fill="white" opacity="0.3" />
          <defs>
            <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40">
              <stop offset="0%" stopColor="#007ACC" />
              <stop offset="100%" stopColor="#0098FF" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </>
  );
};

const Layout = ({ children }: LayoutProps) => {
  return (
    <FolderProvider>
      <UIStateProvider>
        <MainAreaLoadingProvider>
          <LayoutContent>{children}</LayoutContent>
        </MainAreaLoadingProvider>
      </UIStateProvider>
    </FolderProvider>
  );
};

export default Layout;
