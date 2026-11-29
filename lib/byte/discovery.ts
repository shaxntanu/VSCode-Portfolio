import type { PortfolioEventDetail } from '@/lib/portfolioEvents';

export type DiscoveredFeature = 'terminalSeen' | 'terminalAutocompleteUsed' | 'commandPaletteUsed' | 'languageChanged' | 'themeChanged' | 'evidenceOpened' | 'sourceControlOpened' | 'settingsOpened';
const storageKey = 'byte-feature-discovery-v1';
const eventFeatures: Partial<Record<PortfolioEventDetail['name'], DiscoveredFeature>> = {
  terminalOpened: 'terminalSeen', terminalAutocompleteAccepted: 'terminalAutocompleteUsed',
  commandPaletteOpened: 'commandPaletteUsed', languageChanged: 'languageChanged', themeChanged: 'themeChanged',
  evidenceInspectorOpened: 'evidenceOpened', engineeringHistoryOpened: 'sourceControlOpened', settingsOpened: 'settingsOpened',
};
const tipFeatures: Record<string, DiscoveredFeature> = {
  'byte.tip.terminal': 'terminalSeen', 'byte.tip.commands': 'commandPaletteUsed', 'byte.tip.palette': 'commandPaletteUsed',
  'byte.tip.language': 'languageChanged', 'byte.tip.theme': 'themeChanged', 'byte.tip.evidence': 'evidenceOpened',
  'byte.tip.engineering': 'sourceControlOpened', 'byte.tip.settings': 'settingsOpened',
};
const discovered = new Set<string>();
const read = () => {
  if (typeof window !== 'undefined') {
    try {
      const values: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(values)) for (const value of values) if (Object.values(eventFeatures).includes(value)) discovered.add(value);
    } catch { /* Session memory is sufficient if storage is blocked. */ }
  }
  return discovered;
};
export const recordFeatureDiscovery = (event: PortfolioEventDetail): boolean => {
  const feature = eventFeatures[event.name];
  if (!feature) return false;
  const seen = read().has(feature);
  discovered.add(feature);
  try { sessionStorage.setItem(storageKey, JSON.stringify([...discovered])); } catch { /* No analytics or personal data. */ }
  return seen;
};
export const isByteTipRelevant = (key: string) => !tipFeatures[key] || !read().has(tipFeatures[key]);

// Seven contextual turns, two feature turns, one help turn. No analytics required.
const dialogueCycle = ['context', 'context', 'feature', 'context', 'context', 'help', 'context', 'feature', 'context', 'context'] as const;
let turn = 0;
export const nextByteDialogueKind = () => dialogueCycle[turn++ % dialogueCycle.length];
