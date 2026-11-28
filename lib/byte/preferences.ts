export type ByteTipFrequency = 'low' | 'normal' | 'high';

export interface BytePreferences {
  enabled: boolean;
  muted: boolean;
  contextualMessages: boolean;
  proactiveTips: boolean;
  idleDialogue: boolean;
  tipFrequency: ByteTipFrequency;
  reducedAnimation: boolean;
  discoveredTips: string[];
}

export const defaultBytePreferences: BytePreferences = {
  enabled: true,
  muted: false,
  contextualMessages: true,
  proactiveTips: true,
  idleDialogue: true,
  tipFrequency: 'normal',
  reducedAnimation: false,
  discoveredTips: [],
};

export const readBytePreferences = (): BytePreferences => {
  if (typeof window === 'undefined') return defaultBytePreferences;

  try {
    const stored = localStorage.getItem('bytePreferences');
    if (!stored) return defaultBytePreferences;
    const parsed = JSON.parse(stored) as Partial<BytePreferences>;
    const frequency = parsed.tipFrequency;
    return {
      ...defaultBytePreferences,
      ...parsed,
      tipFrequency: frequency === 'low' || frequency === 'high' ? frequency : 'normal',
      discoveredTips: Array.isArray(parsed.discoveredTips)
        ? parsed.discoveredTips.filter((entry): entry is string => typeof entry === 'string')
        : [],
    };
  } catch {
    return defaultBytePreferences;
  }
};

export const markByteTipDiscovered = (tip: string) => {
  if (typeof window === 'undefined') return;
  const preferences = readBytePreferences();
  if (preferences.discoveredTips.includes(tip)) return;
  saveBytePreferences({ ...preferences, discoveredTips: [...preferences.discoveredTips, tip] });
};

export const saveBytePreferences = (preferences: BytePreferences) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('bytePreferences', JSON.stringify(preferences));
    window.dispatchEvent(new Event('bytePreferencesChanged'));
  } catch {
    // The current session still receives the updated in-memory preferences.
  }
};
