import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { clampRecruiterStepIndex } from '@/data/recruiterReview';
import { clampSplitPanePercent } from '@/lib/editorState';
import type { SecondaryEditorTarget } from '@/types/editor';

export interface UIStateContextType {
  // Zen Mode
  zenMode: boolean;
  setZenMode: (enabled: boolean) => void;

  // Terminal
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  terminalHeight: number;
  setTerminalHeight: (height: number) => void;

  // Problems Panel
  problemsOpen: boolean;
  setProblemsOpen: (open: boolean) => void;

  // Source Control Panel
  sourceControlOpen: boolean;
  setSourceControlOpen: (open: boolean) => void;

  // Extensions Panel
  extensionsOpen: boolean;
  setExtensionsOpen: (open: boolean) => void;

  // Portfolio Stats Modal
  statsModalOpen: boolean;
  setStatsModalOpen: (open: boolean) => void;

  // UI Visibility
  sidebarVisible: boolean;
  setSidebarVisible: (visible: boolean) => void;

  bottombarVisible: boolean;
  setBottombarVisible: (visible: boolean) => void;

  // Split editor
  secondaryEditor: SecondaryEditorTarget | null;
  setSecondaryEditor: (target: SecondaryEditorTarget | null) => void;
  splitPanePercent: number;
  setSplitPanePercent: (percent: number) => void;

  // Recruiter review mode
  recruiterModeActive: boolean;
  recruiterStepIndex: number;
  startRecruiterMode: () => void;
  setRecruiterStepIndex: (index: number) => void;
  exitRecruiterMode: () => void;
}

const UIStateContext = createContext<UIStateContextType | undefined>(undefined);

export const UIStateProvider = ({ children }: { children: ReactNode }) => {
  const [zenMode, setZenMode] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalHeight, setTerminalHeight] = useState(300);
  const [problemsOpen, setProblemsOpen] = useState(false);
  const [sourceControlOpen, setSourceControlOpen] = useState(false);
  const [extensionsOpen, setExtensionsOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [bottombarVisible, setBottombarVisible] = useState(true);
  const [secondaryEditor, setSecondaryEditor] = useState<SecondaryEditorTarget | null>(null);
  const [splitPanePercent, setSplitPanePercentState] = useState(50);
  const [splitPaneLoaded, setSplitPaneLoaded] = useState(false);
  const [recruiterModeActive, setRecruiterModeActive] = useState(false);
  const [recruiterStepIndex, setRecruiterStepIndexState] = useState(0);
  const [recruiterStateLoaded, setRecruiterStateLoaded] = useState(false);

  const setSplitPanePercent = useCallback((percent: number) => setSplitPanePercentState(clampSplitPanePercent(percent)), []);
  const setRecruiterStepIndex = useCallback((index: number) => setRecruiterStepIndexState(clampRecruiterStepIndex(index)), []);
  const startRecruiterMode = useCallback(() => {
    setRecruiterStepIndexState(0);
    setRecruiterModeActive(true);
  }, []);
  const exitRecruiterMode = useCallback(() => {
    setRecruiterModeActive(false);
    setRecruiterStepIndexState(0);
    setSecondaryEditor(null);
  }, []);

  useEffect(() => {
    try {
      const savedWidth = window.sessionStorage.getItem('portfolio-split-pane-percent');
      if (savedWidth !== null) setSplitPanePercentState(clampSplitPanePercent(Number(savedWidth)));
    } catch {
      // Split width persistence is optional when browser storage is unavailable.
    } finally {
      setSplitPaneLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!splitPaneLoaded) return;
    try {
      window.sessionStorage.setItem('portfolio-split-pane-percent', String(splitPanePercent));
    } catch {
      // Keep the current layout usable if browser storage is unavailable.
    }
  }, [splitPaneLoaded, splitPanePercent]);

  useEffect(() => {
    try {
      const savedState = window.sessionStorage.getItem('portfolio-recruiter-mode');
      if (savedState) {
        const parsed: unknown = JSON.parse(savedState);
        if (parsed && typeof parsed === 'object') {
          const state = parsed as { active?: unknown; stepIndex?: unknown };
          if (state.active === true) {
            setRecruiterModeActive(true);
            setRecruiterStepIndexState(clampRecruiterStepIndex(Number(state.stepIndex)));
          }
        }
      }
    } catch {
      // An invalid or unavailable session entry should not block the workspace.
    } finally {
      setRecruiterStateLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!recruiterStateLoaded) return;
    try {
      if (recruiterModeActive) {
        window.sessionStorage.setItem('portfolio-recruiter-mode', JSON.stringify({
          active: true,
          stepIndex: recruiterStepIndex,
        }));
      } else {
        window.sessionStorage.removeItem('portfolio-recruiter-mode');
      }
    } catch {
      // Recruiter Mode remains functional without session storage.
    }
  }, [recruiterModeActive, recruiterStateLoaded, recruiterStepIndex]);


  // When zen mode is enabled, hide all UI chrome
  const handleZenMode = (enabled: boolean) => {
    setZenMode(enabled);
    if (enabled) {
      setSidebarVisible(false);
      setBottombarVisible(false);
      setTerminalOpen(false);
      setProblemsOpen(false);
      setSourceControlOpen(false);
      setExtensionsOpen(false);
      
      // Scroll to bottom to show the exit zen button after a short delay
      setTimeout(() => {
        const pageViewport = document.querySelector<HTMLElement>('[data-page-scroll-viewport]');
        const scrollArea = pageViewport ?? document.getElementById('main-editor');
        if (scrollArea) {
          scrollArea.scrollTo({
            top: scrollArea.scrollHeight,
            behavior: 'smooth'
          });
        }
      }, 100);
    } else {
      // Restore UI when exiting zen mode
      setSidebarVisible(true);
      setBottombarVisible(true);
    }
  };

  return (
    <UIStateContext.Provider
      value={{
        zenMode,
        setZenMode: handleZenMode,
        terminalOpen,
        setTerminalOpen,
        terminalHeight,
        setTerminalHeight,
        problemsOpen,
        setProblemsOpen,
        sourceControlOpen,
        setSourceControlOpen,
        extensionsOpen,
        setExtensionsOpen,
        statsModalOpen,
        setStatsModalOpen,
        sidebarVisible,
        setSidebarVisible,
        bottombarVisible,
        setBottombarVisible,
        secondaryEditor,
        setSecondaryEditor,
        splitPanePercent,
        setSplitPanePercent,
        recruiterModeActive,
        recruiterStepIndex,
        startRecruiterMode,
        setRecruiterStepIndex,
        exitRecruiterMode,
      }}
    >
      {children}
    </UIStateContext.Provider>
  );
};

export const useUIState = () => {
  const context = useContext(UIStateContext);
  if (!context) {
    throw new Error('useUIState must be used within UIStateProvider');
  }
  return context;
};
