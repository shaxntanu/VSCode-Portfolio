const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const root = process.cwd();
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, parent, ...args);
};
for (const extension of ['.ts', '.tsx']) require.extensions[extension] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText, filename);
};

const { recruiterReviewPath } = require('../data/recruiterReview.ts');
const { clampSplitPanePercent, shouldUseSplitEditor } = require('../lib/editorState.ts');
const { createEvidenceEditorTarget, createSourceControlEditorTarget, engineeringPortfolioEditorTarget } = require('../lib/editorTargets.ts');
const { ENGINEERING_PORTFOLIO_PDF_URL } = require('../data/portfolioResources.ts');
const { projects } = require('../data/projects.ts');
const { projectCaseStudies } = require('../data/projectCaseStudies.ts');
const { engineeringProjects, filterEngineeringProjects } = require('../data/engineeringWorkbench.ts');
const { navFolders } = require('../data/navigation.ts');
const { allCommands, executeCommand, getTerminalSuggestions, searchCommands } = require('../data/commands.ts');
const { requestCloseSecondaryEditor, requestSecondaryEditor } = require('../lib/navigation.ts');

const english = require('../locales/en/commands.json');
const translate = (key, values = {}, fallback) => {
  let message = english[key] ?? fallback ?? key;
  for (const [name, value] of Object.entries(values)) message = message.replaceAll(`{{${name}}}`, String(value));
  return message;
};
const pageForRoute = (route) => {
  const pathname = route.split(/[?#]/, 1)[0];
  const direct = pathname === '/' ? path.join(root, 'pages/index.tsx') : path.join(root, 'pages', `${pathname.slice(1)}.tsx`);
  if (fs.existsSync(direct)) return direct;
  if (pathname.startsWith('/projects/')) return path.join(root, 'pages/projects/[slug].tsx');
  if (pathname.startsWith('/evidence/')) return path.join(root, 'pages/evidence/[slug].tsx');
  return null;
};

async function main() {
  assert(recruiterReviewPath.length >= 7 && recruiterReviewPath.length <= 9, 'review path stays short');
  assert.equal(recruiterReviewPath[0].path, '/about');
  assert.equal(recruiterReviewPath.at(-1).path, '/contact');
  for (const stop of recruiterReviewPath) assert(pageForRoute(stop.path), `route exists for ${stop.path}`);
  assert.equal(recruiterReviewPath.filter((stop) => stop.id.startsWith('flagship-')).length, 2);
  assert(recruiterReviewPath.every((stop) => !stop.path.toLowerCase().includes('noema')), 'private projects are excluded');

  for (const [input, expected] of [[0, 30], [30, 30], [50, 50], [70, 70], [100, 70], [NaN, 50]]) {
    assert.equal(clampSplitPanePercent(input), expected);
  }
  assert.equal(shouldUseSplitEditor(760), false);
  assert.equal(shouldUseSplitEditor(761), true);
  assert.equal(shouldUseSplitEditor(Number.NaN), false);

  const resumeFiles = navFolders.find((folder) => folder.id === 'resume')?.files ?? [];
  assert(resumeFiles.some((file) => file.name === 'sysdrive_cv.iso' && file.path === '/resume'));
  assert(resumeFiles.some((file) => file.name === 'engineering_portfolio.pdf' && file.path === '/engineering-portfolio' && file.icon.endsWith('pdf_icon.svg')));
  assert(fs.existsSync(path.join(root, 'pages/engineering-portfolio.tsx')));
  assert.equal(ENGINEERING_PORTFOLIO_PDF_URL, 'https://shaxntanu.github.io/VSCode-Portfolio/Shantanu_Engineering_Portfolio_Main.pdf');
  const viewer = fs.readFileSync(path.join(root, 'components/EngineeringPortfolioViewer.tsx'), 'utf8');
  assert.match(viewer, /Loading the published Main Edition PDF/);
  assert.match(viewer, /role="alert"/);
  assert.match(viewer, /Open PDF/);
  assert.match(viewer, /Download PDF/);

  const zephyr = projects.find((project) => project.slug === 'zephyr-station');
  assert(zephyr && projectCaseStudies[zephyr.slug]);
  assert(engineeringProjects.some((project) => project.id === zephyr.slug));
  assert(filterEngineeringProjects('vigil-fuse').some((project) => project.id === 'vigil-fuse'), 'FUSE evidence filter resolves by project ID');
  assert.deepEqual(createEvidenceEditorTarget(zephyr.slug, zephyr.title), {
    kind: 'engineering-evidence', path: '/evidence/zephyr-station', title: 'Zephyr Station engineering evidence', fileName: 'zephyr-station.evidence', projectId: 'zephyr-station',
  });
  assert.equal(createSourceControlEditorTarget(zephyr.slug, zephyr.title).path, '/engineering?project=zephyr-station');
  assert.equal(engineeringPortfolioEditorTarget.path, '/engineering-portfolio');
  assert(allCommands.some((command) => command.id === 'view:close-secondary-editor'));

  global.window = new EventTarget();
  global.CustomEvent = class extends Event {
    constructor(name, options = {}) { super(name); this.detail = options.detail; }
  };
  let focusModeRequests = 0;
  window.addEventListener('toggleZenMode', () => { focusModeRequests += 1; });
  const focusModeCommand = allCommands.find((command) => command.id === 'workspace:focus');
  assert(focusModeCommand, 'focus mode command remains registered');
  focusModeCommand.action();
  assert.equal(focusModeRequests, 1, 'focus mode command dispatches the event Layout listens for');

  let openedTarget = null;
  let closeRequests = 0;
  let primaryNavigations = 0;
  window.addEventListener('portfolio:secondary-editor-request', (event) => { openedTarget = event.detail; });
  window.addEventListener('portfolio:secondary-editor-close', () => { closeRequests += 1; });
  window.addEventListener('portfolio:navigate', () => { primaryNavigations += 1; });
  requestSecondaryEditor(createEvidenceEditorTarget(zephyr.slug, zephyr.title));
  requestCloseSecondaryEditor();
  assert.equal(openedTarget.path, '/evidence/zephyr-station');
  assert.equal(closeRequests, 1);
  assert.equal(primaryNavigations, 0, 'closing the secondary pane does not navigate the primary editor');

  const inactive = searchCommands('recruiter', { locale: 'en', recruiterModeActive: false }).map((command) => command.id);
  const active = searchCommands('recruiter', { locale: 'en', recruiterModeActive: true }).map((command) => command.id);
  assert(inactive.includes('recruiter:start'));
  assert(!inactive.includes('recruiter:next'));
  assert(!active.includes('recruiter:start'));
  assert(active.includes('recruiter:next') && active.includes('recruiter:prev') && active.includes('recruiter:exit'));
  const closedPaneCommands = searchCommands('close secondary editor', { locale: 'en', secondaryEditorOpen: false }).map((command) => command.id);
  const openPaneCommands = searchCommands('close secondary editor', { locale: 'en', secondaryEditorOpen: true }).map((command) => command.id);
  assert(!closedPaneCommands.includes('view:close-secondary-editor'));
  assert(openPaneCommands.includes('view:close-secondary-editor'));

  let recruiterModeActive = false;
  let recruiterStepIndex = 0;
  const context = () => ({
    source: 'terminal', history: [], locale: 'en', path: '/about', t: translate,
    get recruiterModeActive() { return recruiterModeActive; },
    get recruiterStepIndex() { return recruiterStepIndex; },
    startRecruiterMode: () => { recruiterModeActive = true; recruiterStepIndex = 0; },
    setRecruiterStepIndex: (index) => { recruiterStepIndex = index; },
    exitRecruiterMode: () => { recruiterModeActive = false; recruiterStepIndex = 0; },
  });

  const startOutput = await executeCommand('recruiter', context());
  assert(Array.isArray(startOutput) && startOutput[0] === english['commands.recruiter.enabled']);
  assert(recruiterModeActive);
  assert.equal(recruiterStepIndex, 0);
  assert(startOutput.some((line) => line.includes('01  Profile')));
  assert(getTerminalSuggestions('recruiter ', context()).includes('recruiter status'));

  const nextOutput = await executeCommand('next', context());
  assert.equal(recruiterStepIndex, 1);
  assert.equal(nextOutput, translate('commands.recruiter.moved', { current: '02', total: String(recruiterReviewPath.length).padStart(2, '0'), title: recruiterReviewPath[1].title }));
  const statusOutput = await executeCommand('recruiter status', context());
  assert.equal(statusOutput, translate('commands.recruiter.status', { current: '02', total: String(recruiterReviewPath.length).padStart(2, '0'), title: recruiterReviewPath[1].title }));
  const previousOutput = await executeCommand('prev', context());
  assert.equal(recruiterStepIndex, 0);
  assert.equal(previousOutput, english['commands.recruiter.moved'].replace('{{current}}', '01').replace('{{total}}', String(recruiterReviewPath.length).padStart(2, '0')).replace('{{title}}', recruiterReviewPath[0].title));
  assert.equal(await executeCommand('recruiter invalid', context()), english['commands.recruiter.usage']);

  recruiterStepIndex = recruiterReviewPath.length - 1;
  assert.equal(await executeCommand('next', context()), english['commands.recruiter.atLast']);
  assert.equal(recruiterStepIndex, recruiterReviewPath.length - 1);
  const exitOutput = await executeCommand('recruiter exit', context());
  assert.equal(exitOutput, english['commands.recruiter.exited']);
  assert.equal(recruiterModeActive, false);
  assert.equal(await executeCommand('next', context()), english['commands.recruiter.inactive']);

  for (const locale of ['en', 'de', 'es', 'fr', 'hi', 'ja', 'ko', 'zh-CN']) {
    const messages = JSON.parse(fs.readFileSync(path.join(root, 'locales', locale, 'commands.json'), 'utf8'));
    for (const key of Object.keys(english).filter((candidate) => candidate.startsWith('commands.recruiter.'))) {
      assert.equal(typeof messages[key], 'string', `${locale} translation ${key}`);
    }
  }

  console.log(`Recruiter mode, ${recruiterReviewPath.length} routes, split editor, and Engineering Portfolio checks passed.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
