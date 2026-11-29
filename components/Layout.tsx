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
import PortfolioCompanion from '@/components/PortfolioCompanion';
import BackToTop from '@/components/BackToTop';
import ScrollProgress from '@/components/ScrollProgress';
import { FolderProvider } from '@/contexts/FolderContext';
import { UIStateProvider, useUIState } from '@/contexts/UIStateContext';
import { MainAreaLoadingProvider } from '@/contexts/MainAreaLoadingContext';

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
  const [, setScreenKey] = useState(0);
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
          <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden', height: '100%', position: 'relative' }}>
            <main id="main-editor" className={styles.content}>
              <div
                className={styles.pageViewport}
                data-page-scroll-viewport
              >
                {children}
              </div>
              <div className={`${styles.jpMatrix} jp-matrix`}>
                {Array.from({ length: 700 }).map((_, i) => {
                  const chars = ['ア','イ','ウ','エ','オ','カ','キ','ク','ケ','コ','サ','シ','ス','セ','ソ','タ','チ','ツ','テ','ト','ナ','ニ','ヌ','ネ','ノ','ハ','ヒ','フ','ヘ','ホ','マ','ミ','ム','メ','モ','ヤ','ユ','ヨ','ラ','リ','ル','レ','ロ','ワ','ヲ','ン','ガ','ギ','グ','ゲ','ゴ','ザ','ジ','ズ','ゼ','ゾ','ダ','ヂ','ヅ','デ','ド','バ','ビ','ブ','ベ','ボ','パ','ピ','プ','ペ','ポ'];
                  return <span key={i}>{chars[i % chars.length]}</span>;
                })}
              </div>
            </main>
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
