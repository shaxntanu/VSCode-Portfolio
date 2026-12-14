import type { SecondaryEditorTarget } from '@/types/editor';

export const requestPortfolioNavigation = (path: string) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:navigate', { detail: { path } }));
};

export const requestSecondaryEditor = (target: SecondaryEditorTarget) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:secondary-editor-request', { detail: target }));
};

export const requestCloseSecondaryEditor = () => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('portfolio:secondary-editor-close'));
};

export type RecruiterModeAction = 'start' | 'next' | 'prev' | 'exit';

export const requestRecruiterModeAction = (action: RecruiterModeAction) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:recruiter-mode-action', { detail: { action } }));
};

export const requestPortfolioLanguage = (locale: string) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:language-request', { detail: { locale } }));
};

export const requestTerminalOpen = (command?: string) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:terminal-request', { detail: { open: true, command } }));
};

export const requestCommandPaletteOpen = () => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('portfolio:command-palette-request'));
};
