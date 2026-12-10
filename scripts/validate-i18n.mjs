import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// English project descriptions live in data/projects.ts; translations use stable slugs.
const locales = ['en', 'ja', 'de', 'fr', 'ko', 'zh-CN', 'hi', 'es'];
const root = join(process.cwd(), 'locales');
const load = (locale, name) => JSON.parse(readFileSync(join(root, locale, `${name}.json`), 'utf8'));
const canonical = { ...load('en', 'common'), ...load('en', 'pages') };
const projectSource = readFileSync(join(process.cwd(), 'data', 'projects.ts'), 'utf8');
// The empty Coming Soon card has no description by design and is not translatable content.
const projectSlugs = [...projectSource.matchAll(/\bslug:\s*'([^']+)'/g)]
  .map((match) => match[1])
  .filter((slug) => slug !== 'flagship-coming-soon');
const placeholders = (value) => [...value.matchAll(/\{\{([^{}]+)\}\}/g)].map((match) => match[1]).sort().join(',');
let errors = 0;

for (const directory of readdirSync(root, { withFileTypes: true })) {
  if (directory.isDirectory() && !locales.includes(directory.name)) {
    console.error(`Unexpected locale: ${directory.name}`);
    errors++;
  }
}

for (const locale of locales) {
  try {
    const common = load(locale, 'common');
    const pages = load(locale, 'pages');
    const messages = { ...common, ...pages };
    const duplicateKeys = Object.keys(common).filter((key) => key in pages);
    const missing = Object.keys(canonical).filter((key) => !(key in messages));
    const invalid = Object.keys(canonical).filter((key) => key in messages &&
      (typeof messages[key] !== 'string' || placeholders(messages[key]) !== placeholders(canonical[key])));
    const projectKeys = locale === 'en' ? [] : projectSlugs.map((slug) => `project.${slug}.description`);
    const missingProjects = projectKeys.filter((key) => typeof messages[key] !== 'string' || !messages[key].trim());
    const allowed = new Set([...Object.keys(canonical), ...projectKeys]);
    const unexpected = Object.keys(messages).filter((key) => !allowed.has(key));
    const problems = [...duplicateKeys.map((key) => `duplicate ${key}`), ...missing.map((key) => `missing ${key}`),
      ...invalid.map((key) => `invalid placeholders or type ${key}`), ...missingProjects.map((key) => `missing ${key}`),
      ...unexpected.map((key) => `unexpected ${key}`)];
    console.log(`${locale}: ${Object.keys(canonical).length - missing.length}/${Object.keys(canonical).length} shared keys; ${projectKeys.length - missingProjects.length}/${projectKeys.length} project descriptions`);
    for (const problem of problems) console.error(`  ${problem}`);
    errors += problems.length;
  } catch (error) {
    console.error(`${locale}: ${error.message}`);
    errors++;
  }
}

if (errors) process.exitCode = 1;
