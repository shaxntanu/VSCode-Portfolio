import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const navigationSource = fs.readFileSync(path.join(root, 'data/navigation.ts'), 'utf8');
const contextSource = fs.readFileSync(path.join(root, 'lib/byte/contexts.ts'), 'utf8');
const navigationPaths = Array.from(navigationSource.matchAll(/path:\s*'([^']+)'/g), (match) => match[1]);
const titleBlock = contextSource.match(/export const byteRouteTitles:[^{]+\{([\s\S]*?)\n\};/);
const contextPaths = new Set(Array.from(titleBlock?.[1]?.matchAll(/'([^']+)'\s*:/g) ?? [], (match) => match[1]));
const missingRoutes = [...new Set(navigationPaths)].filter((route) => !contextPaths.has(route));
const messageBlock = contextSource.match(/export const byteRouteMessageKeys:[^{]+\{([\s\S]*?)\n\};/);
const messagePaths = new Set(Array.from(messageBlock?.[1]?.matchAll(/'([^']+)'\s*:/g) ?? [], (match) => match[1]));
const missingMessages = [...new Set(navigationPaths)].filter((route) => !messagePaths.has(route));
const fallbackOnlyRoutes = [...new Set(navigationPaths)].filter((route) => !contextPaths.has(route) || !messagePaths.has(route));
const dynamicBlock = contextSource.match(/export const byteDynamicRoutePatterns\s*=\s*([\s\S]*?)\s+as const;/);
const dynamicRoutes = Array.from(dynamicBlock?.[1]?.matchAll(/'([^']+)'/g) ?? [], (match) => match[1]);

const english = JSON.parse(fs.readFileSync(path.join(root, 'locales/en/byte.json'), 'utf8'));
const expectedKeys = Object.keys(english).sort();
const bytePlaceholders = (value) => [...value.matchAll(/\{([^{}]+)\}/g)].map((match) => match[1]).sort().join(',');
const localeNames = ['de', 'es', 'fr', 'hi', 'ja', 'ko', 'zh-CN'];
const missingTranslations = [];
const requiredTips = [
  'byte.tip.terminal', 'byte.tip.palette', 'byte.tip.language', 'byte.tip.theme',
  'byte.tip.settings', 'byte.tip.engineering', 'byte.tip.evidence', 'byte.tip.skills', 'byte.tip.keyboard',
];
const missingFallbacks = ['byte.magazine.detail', 'byte.magazine.source'].filter((key) => !english[key]);
const requiredIntroKeys = ['byte.intro', 'byte.intro.alt', 'byte.route.prefix'];
const routeMessageKeys = Array.from(messageBlock?.[1]?.matchAll(/'[^']+'\s*:\s*'([^']+)'/g) ?? [], (match) => match[1]);
for (const key of [...requiredTips, ...requiredIntroKeys, ...routeMessageKeys, 'byte.route.project', 'byte.route.evidence']) {
  if (typeof english[key] !== 'string' || english[key].trim() === '') missingFallbacks.push(key);
}

for (const key of ['byte.intro', 'byte.intro.alt']) {
  if (typeof english[key] === 'string' && !/\bByte\b/i.test(english[key])) missingFallbacks.push(`${key} must identify Byte`);
}

for (const locale of localeNames) {
  const messages = JSON.parse(fs.readFileSync(path.join(root, `locales/${locale}/byte.json`), 'utf8'));
  for (const key of expectedKeys) {
    if (typeof messages[key] !== 'string' || messages[key].trim() === '' || bytePlaceholders(messages[key]) !== bytePlaceholders(english[key])) {
      missingTranslations.push(`${locale}: ${key}`);
    }
  }
  for (const key of ['byte.intro', 'byte.intro.alt']) {
    if (typeof messages[key] === 'string' && !/\bByte\b/i.test(messages[key])) missingTranslations.push(`${locale}: ${key} does not identify Byte`);
  }
}

if (missingRoutes.length || missingMessages.length || !dynamicRoutes.includes('/projects/[slug]') || !dynamicRoutes.includes('/evidence/[slug]') || missingTranslations.length || missingFallbacks.length) {
  if (missingRoutes.length) console.error(`Routes missing Byte contexts: ${missingRoutes.join(', ')}`);
  if (missingMessages.length) console.error(`Routes missing dedicated Byte dialogue: ${missingMessages.join(', ')}`);
  if (!dynamicRoutes.includes('/projects/[slug]')) console.error('Dynamic project routes lack Byte coverage.');
  if (!dynamicRoutes.includes('/evidence/[slug]')) console.error('Dynamic evidence routes lack Byte coverage.');
  if (missingTranslations.length) console.error(`Missing Byte translations: ${missingTranslations.join(', ')}`);
  if (missingFallbacks.length) console.error(`Missing bundled dialogue or feature tips: ${[...new Set(missingFallbacks)].join(', ')}`);
  process.exitCode = 1;
} else {
  console.log(`BYTE COVERAGE REPORT\nStatic navigable routes: ${new Set(navigationPaths).size}\nDynamic route patterns: ${dynamicRoutes.join(', ')}\nLocales checked: ${localeNames.length + 1}\nTranslation keys per locale: ${expectedKeys.length}\nIntro variants per locale: 2\nMissing route contexts: 0\nFallback-only navigable routes: ${fallbackOnlyRoutes.length}\nMissing translation keys or placeholders: 0`);
}
