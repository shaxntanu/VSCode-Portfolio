import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const locales = ['en', 'de', 'es', 'fr', 'hi', 'ja', 'ko', 'zh-CN'];
const english = JSON.parse(fs.readFileSync(path.join(root, 'locales/en/commands.json'), 'utf8'));
const expectedKeys = Object.keys(english).sort();
const placeholders = (value) => [...value.matchAll(/\{\{([^{}]+)\}\}/g)].map((match) => match[1]).sort().join(',');
const registry = fs.readFileSync(path.join(root, 'data/commands.ts'), 'utf8');
const localesInSearchIndex = new Set(Array.from(registry.matchAll(/^\s*'?(en|de|es|fr|hi|ja|ko|zh-CN)'?\s*:/gm), (match) => match[1]));
const errors = [];

for (const locale of locales) {
  try {
    const messages = JSON.parse(fs.readFileSync(path.join(root, `locales/${locale}/commands.json`), 'utf8'));
    for (const key of expectedKeys) {
      if (typeof messages[key] !== 'string' || !messages[key].trim()) errors.push(`${locale}: missing ${key}`);
      else if (placeholders(messages[key]) !== placeholders(english[key])) errors.push(`${locale}: placeholder mismatch for ${key}`);
    }
    for (const key of Object.keys(messages)) {
      if (!(key in english)) errors.push(`${locale}: unexpected ${key}`);
    }
  } catch (error) {
    errors.push(`${locale}: ${error instanceof Error ? error.message : 'invalid JSON'}`);
  }
  if (!localesInSearchIndex.has(locale)) errors.push(`${locale}: missing localized search vocabulary`);
}

if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(registry)) {
  errors.push('Command registry contains dynamic code execution.');
}

if (errors.length) {
  console.error(`COMMAND COVERAGE FAILED\n${errors.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`COMMAND COVERAGE REPORT\nLocales checked: ${locales.length}\nTranslation keys per locale: ${expectedKeys.length}\nLocalized search vocabularies: ${locales.length}\nUnsafe dynamic execution patterns: 0`);
}
