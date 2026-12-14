import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIState } from '@/contexts/UIStateContext';
import { executeCommand, getTerminalSuggestions } from '@/data/commands';
import { useLanguage } from '@/contexts/LanguageContext';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import { normalizePortfolioPath } from '@/lib/byte/contexts';
import type { TerminalExecutionContext } from '@/types/commands';
import TerminalOutput from './TerminalOutput';
import TerminalInput from './TerminalInput';
import styles from '@/styles/Terminal.module.css';

export interface TerminalEntry {
  type: 'input' | 'output' | 'error';
  content: string | string[];
  timestamp: Date;
}

interface TerminalProps {
  commandRequest: { id: number; command: string } | null;
}

const isErrorOutput = (result: string | string[]) => {
  const firstLine = Array.isArray(result) ? result[0] ?? '' : result;
  return /^(Command not recognized|Command failed|Project not found|Skill not found|Theme not found|Language not supported|Evidence category|No help topic|Section not found|Usage:)/i.test(firstLine);
};

const Terminal = ({ commandRequest }: TerminalProps) => {
  const {
    terminalOpen, setTerminalOpen, terminalHeight, setTerminalHeight,
    recruiterModeActive, recruiterStepIndex, startRecruiterMode, setRecruiterStepIndex, exitRecruiterMode,
  } = useUIState();
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [input, setInput] = useState('');
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isResizing = useRef(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);
  const lastOpenRef = useRef(false);
  const handledCommandRequestRef = useRef<number | null>(null);

  const context: TerminalExecutionContext = useMemo(() => ({
    source: 'terminal',
    history,
    locale,
    path: normalizePortfolioPath(router.asPath),
    t,
    recruiterModeActive,
    recruiterStepIndex,
    startRecruiterMode,
    setRecruiterStepIndex,
    exitRecruiterMode,
  }), [history, locale, router.asPath, t, recruiterModeActive, recruiterStepIndex, startRecruiterMode, setRecruiterStepIndex, exitRecruiterMode]);
  const suggestions = useMemo(() => suggestionsDismissed || !input.trim() ? [] : getTerminalSuggestions(input, context), [input, context, suggestionsDismissed]);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [entries]);

  useEffect(() => {
    if (terminalOpen) inputRef.current?.focus();
    if (terminalOpen && !lastOpenRef.current) emitPortfolioEvent({ name: 'terminalOpened' });
    lastOpenRef.current = terminalOpen;
  }, [terminalOpen]);

  useEffect(() => {
    if (!terminalOpen || !commandRequest || handledCommandRequestRef.current === commandRequest.id) return;
    handledCommandRequestRef.current = commandRequest.id;
    setInput(commandRequest.command);
    setSuggestionsDismissed(true);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(focusTimer);
  }, [terminalOpen, commandRequest]);

  const clearScreen = () => setEntries([]);

  const handleCommand = async (commandText: string) => {
    const trimmed = commandText.trim();
    if (!trimmed) return;
    setSuggestionsDismissed(true);
    const nextHistory = history[0] === trimmed ? history : [trimmed, ...history];
    setHistory(nextHistory);
    setHistoryIndex(-1);
    setEntries((current) => [...current, { type: 'input', content: trimmed, timestamp: new Date() }]);
    const result = await executeCommand(trimmed, { ...context, history: nextHistory });

    if (result === '___CLEAR___') {
      clearScreen();
      return;
    }
    if (result === '___HISTORY_CLEAR___') {
      setHistory([]);
      setHistoryIndex(-1);
      setEntries((current) => [...current, { type: 'output', content: 'Terminal session history cleared.', timestamp: new Date() }]);
      return;
    }

    if (Array.isArray(result) && result[0]?.startsWith('Command not recognized:')) {
      emitPortfolioEvent({ name: 'terminalCommandUnknown', input: trimmed });
    }
    setEntries((current) => [...current, {
      type: isErrorOutput(result) ? 'error' : 'output',
      content: result,
      timestamp: new Date(),
    }]);
  };

  const handleHistoryNavigate = (direction: 'up' | 'down') => {
    const newIndex = direction === 'up'
      ? Math.min(historyIndex + 1, history.length - 1)
      : Math.max(historyIndex - 1, -1);
    setHistoryIndex(newIndex);
    setInput(newIndex === -1 ? '' : history[newIndex] ?? '');
    setSuggestionsDismissed(true);
  };

  const moveSuggestion = (direction: 'up' | 'down') => {
    if (direction === 'up') setSelectedSuggestionIndex((index) => (index - 1 + suggestions.length) % suggestions.length);
    else setSelectedSuggestionIndex((index) => (index + 1) % suggestions.length);
  };

  const acceptSuggestion = (suggestion: string) => {
    if (!suggestion) return;
    setInput(suggestion);
    setSelectedSuggestionIndex(0);
    setSuggestionsDismissed(true);
    emitPortfolioEvent({ name: 'terminalAutocompleteAccepted', suggestion });
    inputRef.current?.focus();
  };

  const handleResizeStart = (event: React.PointerEvent<HTMLDivElement>) => {
    isResizing.current = true;
    startYRef.current = event.clientY;
    startHeightRef.current = terminalHeight;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const handleResizeMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isResizing.current) return;
    const delta = startYRef.current - event.clientY;
    setTerminalHeight(Math.max(100, Math.min(800, startHeightRef.current + delta)));
  };

  const handleResizeEnd = () => { isResizing.current = false; };

  return (
    <AnimatePresence>
      {terminalOpen && (
        <motion.section
          className={styles.terminal}
          style={{ height: terminalHeight }}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: terminalHeight, opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          aria-labelledby="portfolio-terminal-title"
          role="region"
        >
          <div className={styles.header}>
            <span className={styles.title} id="portfolio-terminal-title">Terminal</span>
            <button type="button" className={styles.closeBtn} onClick={() => setTerminalOpen(false)} aria-label="Close terminal">✕</button>
          </div>

          <div
            className={styles.resizeHandle}
            role="separator"
            aria-label="Resize terminal"
            aria-orientation="horizontal"
            aria-valuemin={100}
            aria-valuemax={800}
            aria-valuenow={terminalHeight}
            aria-valuetext={`${terminalHeight}px`}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'ArrowUp') setTerminalHeight(Math.min(800, terminalHeight + 32));
              else if (event.key === 'ArrowDown') setTerminalHeight(Math.max(100, terminalHeight - 32));
              else if (event.key === 'Home') setTerminalHeight(100);
              else if (event.key === 'End') setTerminalHeight(800);
              else return;
              event.preventDefault();
            }}
            onPointerDown={handleResizeStart}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
          />

          <div className={styles.outputArea} ref={outputRef}>
            <TerminalOutput entries={entries} />
          </div>

          <TerminalInput
            ref={inputRef}
            value={input}
            suggestions={suggestions}
            selectedSuggestionIndex={selectedSuggestionIndex}
            onChange={(value) => { setInput(value); setSelectedSuggestionIndex(0); setSuggestionsDismissed(false); setHistoryIndex(-1); }}
            onSubmit={(value) => { handleCommand(value); setInput(''); setSuggestionsDismissed(false); }}
            onHistoryNavigate={handleHistoryNavigate}
            onSuggestionNavigate={moveSuggestion}
            onAcceptSuggestion={acceptSuggestion}
            onDismissSuggestions={() => setSuggestionsDismissed(true)}
            onClear={clearScreen}
            onCancel={() => { setInput(''); setSuggestionsDismissed(true); }}
          />
        </motion.section>
      )}
    </AnimatePresence>
  );
};

export default Terminal;
