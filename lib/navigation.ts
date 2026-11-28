export const requestPortfolioNavigation = (path: string) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:navigate', { detail: { path } }));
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
