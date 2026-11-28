export type PortfolioEventName =
  | 'terminalOpened'
  | 'terminalCommandExecuted'
  | 'terminalCommandUnknown'
  | 'terminalAutocompleteAccepted'
  | 'commandPaletteOpened'
  | 'commandExecuted'
  | 'projectOpened'
  | 'skillSelected'
  | 'evidenceInspectorOpened'
  | 'evidenceCategorySelected'
  | 'engineeringHistoryOpened'
  | 'engineeringCommitExpanded'
  | 'themeChanged'
  | 'languageChanged'
  | 'settingsOpened'
  | 'resumeOpened'
  | 'explorerCollapsed'
  | 'keyboardShortcutUsed'
  | 'idlePeriodDetected'
  | 'byteExplainRequested'
  | 'byteTipsRequested'
  | 'byteMuteChanged';

export interface PortfolioEventDetail {
  name: PortfolioEventName;
  [key: string]: unknown;
}

const EVENT_NAME = 'portfolio:interaction';

export const emitPortfolioEvent = (detail: PortfolioEventDetail) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PortfolioEventDetail>(EVENT_NAME, { detail }));
};

export const subscribePortfolioEvents = (handler: (detail: PortfolioEventDetail) => void) => {
  if (typeof window === 'undefined') return () => undefined;
  const listener = (event: Event) => {
    if (event instanceof CustomEvent) handler(event.detail as PortfolioEventDetail);
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
};
