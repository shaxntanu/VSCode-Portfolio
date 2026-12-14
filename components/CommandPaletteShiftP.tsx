import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { searchCommands, getCommandTitle, getCommandCategoryLabel, getCommandDescription, executeRegisteredCommand, readRecentCommandIds, setNotificationCallback } from '@/data/commands';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import { normalizePortfolioPath } from '@/lib/byte/contexts';
import { useLanguage } from '@/contexts/LanguageContext';
import { useUIState } from '@/contexts/UIStateContext';
import type { Command, CommandCategory } from '@/types/commands';
import styles from '@/styles/CommandPaletteShiftP.module.css';

const categories: CommandCategory[] = [
  'navigation', 'projects', 'evidence', 'source-control', 'skills', 'education', 'research', 'publications',
  'theme', 'language', 'settings', 'terminal', 'accessibility', 'byte', 'help', 'resume', 'contact', 'workspace', 'portfolio',
];

const highlightText = (text: string, query: string) => {
  const tokens = query.trim().split(/\s+/).filter((token) => token.length > 1);
  if (!tokens.length) return text;
  const source = tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const matcher = new RegExp('(' + source + ')', 'ig');
  const exactMatch = new RegExp('^(?:' + source + ')$', 'i');
  return text.split(matcher).map((part, index) => exactMatch.test(part)
    ? <mark key={index} className={styles.match}>{part}</mark>
    : part);
};

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

const CommandPaletteShiftP = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const { locale, t } = useLanguage();
  const { recruiterModeActive, secondaryEditor } = useUIState();
  const currentPath = normalizePortfolioPath(router.asPath);
  const filtered = useMemo(() => searchCommands(query, {
    locale, currentPath, recentIds, t, recruiterModeActive, secondaryEditorOpen: Boolean(secondaryEditor),
  }).slice(0, 80), [query, locale, currentPath, recentIds, t, recruiterModeActive, secondaryEditor]);

  useEffect(() => {
    setNotificationCallback((message, type) => {
      const id = Math.random().toString(36).slice(2, 11);
      setNotifications((current) => [...current, { id, message, type: type as Notification['type'] }]);
      window.setTimeout(() => setNotifications((current) => current.filter((notification) => notification.id !== id)), 3000);
    });
    return () => setNotificationCallback(() => undefined);
  }, []);

  const handleOpen = useCallback((shortcut?: string) => {
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRecentIds(readRecentCommandIds());
    setOpen(true);
    setQuery('');
    setSelectedIndex(0);
    emitPortfolioEvent({ name: 'commandPaletteOpened', shortcut: shortcut ?? 'Ctrl+Shift+P' });
    if (shortcut) emitPortfolioEvent({ name: 'keyboardShortcutUsed', shortcut });
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setQuery('');
    window.setTimeout(() => previouslyFocusedRef.current?.focus(), 0);
  }, []);

  const handleSelect = useCallback(async (command: Command) => {
    try {
      await executeRegisteredCommand(command.id, 'palette');
    } catch (error) {
      console.error('Command execution error:', error);
      setNotificationCallback((message, type) => setNotifications((current) => [...current, {
        id: Date.now().toString(), message, type: type as Notification['type'],
      }]));
    }
    setRecentIds(readRecentCommandIds());
    handleClose();
  }, [handleClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'p') {
        event.preventDefault();
        if (open) handleClose();
        else handleOpen('Ctrl+Shift+P');
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        handleClose();
      }
    };
    const handlePaletteRequest = () => { if (!open) handleOpen(); };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('portfolio:command-palette-request', handlePaletteRequest);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('portfolio:command-palette-request', handlePaletteRequest);
    };
  }, [open, handleOpen, handleClose]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => setSelectedIndex(0), [query]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((index) => Math.min(index + 1, filtered.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && filtered[selectedIndex]) {
      event.preventDefault();
      void handleSelect(filtered[selectedIndex]);
    }
  };

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return;
    const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []);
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

  useEffect(() => {
    if (!open) return;
    const selected = dialogRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    selected?.scrollIntoView?.({ block: 'nearest' });
  }, [open, selectedIndex]);

  const visibleNotifications = notifications.map((notification) => (
    <div key={notification.id} className={`${styles.notification} ${styles[notification.type]}`} role="status">
      <span className={styles.icon} aria-hidden="true">{notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : notification.type === 'warning' ? '⚠' : 'ℹ'}</span>
      <span className={styles.message}>{notification.message}</span>
    </div>
  ));

  if (!open) return <div className={styles.notificationContainer}>{visibleNotifications}</div>;

  return (
    <>
      <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) handleClose(); }}>
        <section ref={dialogRef} className={styles.palette} role="dialog" aria-modal="true" aria-label={t('commands.paletteLabel', {}, 'Portfolio command palette')} onKeyDown={handleDialogKeyDown} onMouseDown={(event) => event.stopPropagation()}>
          <div className={styles.inputWrapper}>
            <span className={styles.searchIcon} aria-hidden="true">›</span>
            <input
              ref={inputRef}
              className={styles.input}
              placeholder={t('commands.searchPlaceholder', {}, 'Search commands, projects, evidence, or sections...')}
              aria-label={t('commands.searchLabel', {}, 'Search portfolio commands')}
              aria-controls="command-shift-p-results"
              aria-expanded={filtered.length > 0}
              role="combobox"
              aria-autocomplete="list"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
            />
            <kbd className={styles.escKey}>esc</kbd>
          </div>
          <div className={styles.results} id="command-shift-p-results" role="listbox" aria-label={t('commands.resultsLabel', {}, 'Commands')}>
            {filtered.length === 0 && <div className={styles.empty} role="status">{t('commands.emptyState', { query }, `No commands match “${query}”. Try a project, skill, or phrase such as “change language”.`)}</div>}
            {filtered.length > 0 && categories.map((category) => {
              const group = filtered.filter((command) => command.category === category);
              if (!group.length) return null;
              return (
                <section key={category} className={styles.categoryGroup} aria-label={category}>
                  <h2 className={styles.categoryHeader}>{getCommandCategoryLabel(category, t)}</h2>
                  {group.map((command) => {
                    const index = filtered.indexOf(command);
                    const title = getCommandTitle(command, t);
                    return (
                      <button
                        type="button"
                        role="option"
                        aria-selected={index === selectedIndex}
                        key={command.id}
                        className={`${styles.item} ${index === selectedIndex ? styles.selected : ''}`}
                        onClick={() => void handleSelect(command)}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        <span className={styles.itemLeft}>
                          <span className={styles.itemIcon} aria-hidden="true">{command.category === 'theme' ? '◐' : command.category === 'terminal' ? '>_' : command.category === 'evidence' ? '◇' : '›'}</span>
                          <span className={styles.itemContent}>
                            <span className={styles.itemTitle}>{highlightText(title, query)}</span>
                            {command.description && <span className={styles.itemDesc}>{highlightText(getCommandDescription(command, t, locale), query)}</span>}
                          </span>
                        </span>
                        {command.shortcut && <kbd className={styles.commandShortcut}>{command.shortcut}</kbd>}
                      </button>
                    );
                  })}
                </section>
              );
            })}
          </div>
          <footer className={styles.footer}>
            <span><kbd>↑↓</kbd> {t('commands.footer.navigate', {}, 'navigate')}</span>
            <span><kbd>↵</kbd> {t('commands.footer.run', {}, 'run')}</span>
            <span><kbd>esc</kbd> {t('commands.footer.close', {}, 'close')}</span>
            <span><kbd>Ctrl Shift P</kbd> {t('commands.footer.toggle', {}, 'toggle')}</span>
          </footer>
        </section>
      </div>
      <div className={styles.notificationContainer}>{visibleNotifications}</div>
    </>
  );
};

export default CommandPaletteShiftP;
