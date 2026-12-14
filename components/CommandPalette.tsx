import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { searchCommands, getCommandTitle, getCommandCategoryLabel, getCommandDescription, executeRegisteredCommand, readRecentCommandIds } from '@/data/commands';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';
import { normalizePortfolioPath } from '@/lib/byte/contexts';
import { useLanguage } from '@/contexts/LanguageContext';
import { useUIState } from '@/contexts/UIStateContext';
import type { Command } from '@/types/commands';
import styles from '@/styles/CommandPalette.module.css';

const highlightText = (text: string, query: string) => {
  const tokens = query.trim().split(/\s+/).filter((token) => token.length > 1);
  if (!tokens.length) return text;
  const matcher = new RegExp('(' + tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
  return text.split(matcher).map((part, index) => tokens.some((token) => part.toLocaleLowerCase() === token.toLocaleLowerCase())
    ? <mark key={index} className={styles.match}>{part}</mark>
    : part);
};

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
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
  }).slice(0, 60), [query, locale, currentPath, recentIds, t, recruiterModeActive, secondaryEditor]);

  const handleOpen = useCallback((shortcut?: string) => {
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setRecentIds(readRecentCommandIds());
    setOpen(true);
    setQuery('');
    setSelectedIndex(0);
    emitPortfolioEvent({ name: 'commandPaletteOpened', shortcut: shortcut ?? 'Ctrl+K' });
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
    }
    setRecentIds(readRecentCommandIds());
    handleClose();
  }, [handleClose]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) handleClose();
        else handleOpen('Ctrl+K');
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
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

  if (!open) return null;

  return (
    <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) handleClose(); }}>
      <section ref={dialogRef} className={styles.palette} role="dialog" aria-modal="true" aria-label={t('commands.paletteLabel', {}, 'Portfolio command palette')} onKeyDown={handleDialogKeyDown} onMouseDown={(event) => event.stopPropagation()}>
        <div className={styles.inputWrapper}>
          <span className={styles.searchIcon} aria-hidden="true">›</span>
          <input
            ref={inputRef}
            className={styles.input}
            placeholder={t('commands.searchPlaceholder', {}, 'Search commands, projects, evidence, or sections...')}
            aria-label={t('commands.searchLabel', {}, 'Search portfolio commands')}
            aria-controls="command-palette-results"
            aria-expanded={filtered.length > 0}
            role="combobox"
            aria-autocomplete="list"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <kbd className={styles.escKey}>esc</kbd>
        </div>
          <div className={styles.results} id="command-palette-results" role="listbox" aria-label={t('commands.resultsLabel', {}, 'Commands')}>
          {filtered.length === 0 && <div className={styles.empty} role="status">{t('commands.emptyState', { query }, `No commands match “${query}”. Try a project, skill, or phrase such as “change language”.`)}</div>}
          {filtered.map((command, index) => {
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
                  <span className={styles.categoryIcon} aria-hidden="true">{command.category === 'theme' ? '◐' : command.category === 'terminal' ? '>_' : command.category === 'evidence' ? '◇' : '›'}</span>
                  <span className={styles.itemLabel}>{highlightText(title, query)}</span>
                </span>
                <span className={styles.itemMeta}>
                  <span className={styles.categoryLabel}>{getCommandCategoryLabel(command.category, t)}</span>
                  {command.shortcut && <kbd className={styles.commandShortcut}>{command.shortcut}</kbd>}
                  {command.description && <span className={styles.itemDesc}>{highlightText(getCommandDescription(command, t, locale), query)}</span>}
                </span>
              </button>
            );
          })}
        </div>
        <footer className={styles.footer}>
          <span><kbd>↑↓</kbd> {t('commands.footer.navigate', {}, 'navigate')}</span>
          <span><kbd>↵</kbd> {t('commands.footer.run', {}, 'run')}</span>
          <span><kbd>esc</kbd> {t('commands.footer.close', {}, 'close')}</span>
          <span><kbd>Ctrl K</kbd> {t('commands.footer.toggle', {}, 'toggle')}</span>
        </footer>
      </section>
    </div>
  );
};

export default CommandPalette;
