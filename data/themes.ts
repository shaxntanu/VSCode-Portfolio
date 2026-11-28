export const supportedThemes = [
  { id: 'github-dark', name: 'GitHub Dark', mode: 'dark', keywords: ['github', 'dark', 'default'] },
  { id: 'ayu-dark', name: 'Ayu Dark', mode: 'dark', keywords: ['ayu', 'dark'] },
  { id: 'ayu-mirage', name: 'Ayu Mirage', mode: 'dark', keywords: ['ayu', 'mirage', 'dark'] },
  { id: 'dracula', name: 'Dracula', mode: 'dark', keywords: ['purple', 'dark'] },
  { id: 'nord', name: 'Nord', mode: 'dark', keywords: ['blue', 'dark', 'arctic'] },
  { id: 'night-owl', name: 'Night Owl', mode: 'dark', keywords: ['owl', 'dark'] },
  { id: 'light', name: 'Light', mode: 'light', keywords: ['light', 'bright'] },
] as const;

export type SupportedTheme = (typeof supportedThemes)[number]['id'];

export const requestThemeChange = (theme: string) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('portfolio:theme-request', { detail: { theme } }));
};
