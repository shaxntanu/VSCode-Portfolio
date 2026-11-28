import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createContext, runInContext } from 'node:vm';
import ts from 'typescript';

// Evaluate only this checkout's declarative data modules. Imports must be erased
// by TypeScript; an unexpected runtime import fails instead of loading code.
const root = process.cwd();
function readData(filename) {
  const source = readFileSync(join(root, 'data', filename), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const context = createContext({ exports, require: () => { throw new Error(`Unexpected runtime import in ${filename}`); } });
  runInContext(output, context, { filename, timeout: 1000 });
  return JSON.parse(JSON.stringify(exports));
}

const { projects } = readData('projects.ts');
const { courseworkData } = readData('coursework.ts');
const { circuits } = readData('circuits.ts');
const { mediumArticles } = readData('journal.ts');
const { books } = readData('books.ts');
const { educationCommits } = readData('education.ts');
const { projectCaseStudies } = readData('projectCaseStudies.ts');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const item = (category, id, title, source, content) => ({
  category, id, title, source: `https://github.com/shaxntanu/VSCode-Portfolio/blob/${revision}/${source}`,
  verification: 'Portfolio source inspected; external evidence review pending.', content,
});
const inventory = [
  ...projects.map((p) => item('project', p.slug, p.title, 'data/projects.ts', {
    ...p, caseStudy: projectCaseStudies[p.slug] ?? null,
  })),
  ...courseworkData.map((p) => item('coursework', p.slug, p.title, 'data/coursework.ts', p)),
  ...circuits.map(({ code, codeVariants, ...circuit }) => item('circuit', circuit.slug, circuit.title, 'data/circuits.ts', {
    ...circuit, hasSourceCode: Boolean(code || codeVariants),
  })),
  ...mediumArticles.map((a) => item('article', a.id, a.title, 'data/journal.ts', a)),
  ...educationCommits.map((e) => item('education', e.id, e.message, 'data/education.ts', e)),
  ...books.map(({ id, title, author, genres, blurb }) => item('reading', id, title, 'data/books.ts', { author, genres, blurb })),
];
const destination = join(root, 'Engineering-Portfolio', 'sources');
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, 'evidence-inventory.json'), JSON.stringify({
  revision, inventoryScope: 'Structured public portfolio data only; page-specific experience, certificates, publications and external sources still require review.',
  items: inventory,
}, null, 2) + '\n');
writeFileSync(join(destination, 'coverage-matrix.md'),
  '# Engineering portfolio coverage matrix\n\nDocument locations remain pending until the LaTeX chapters are written and checked.\n\n' +
  '| Category | Item | Source | Document location |\n| --- | --- | --- | --- |\n' +
  inventory.map((entry) => `| ${entry.category} | ${entry.title.replaceAll('|', '/')} | [source](${entry.source}) | Pending |`).join('\n') + '\n');
console.log(`Inventoried ${inventory.length} items at revision ${revision}. External verification remains pending.`);
