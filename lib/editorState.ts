export const MIN_SPLIT_PANE_PERCENT = 30;
export const MAX_SPLIT_PANE_PERCENT = 70;
export const SPLIT_EDITOR_BREAKPOINT = 760;

export const clampSplitPanePercent = (value: number): number => {
  if (!Number.isFinite(value)) return 50;
  return Math.min(MAX_SPLIT_PANE_PERCENT, Math.max(MIN_SPLIT_PANE_PERCENT, value));
};

export const shouldUseSplitEditor = (viewportWidth: number): boolean =>
  Number.isFinite(viewportWidth) && viewportWidth > SPLIT_EDITOR_BREAKPOINT;
