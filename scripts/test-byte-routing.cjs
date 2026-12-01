const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const typescript = require('typescript');

const root = path.resolve(__dirname, '..');

const loadTypeScript = (relativePath, aliases = {}) => {
  const filename = path.join(root, relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = typescript.transpileModule(source, {
    compilerOptions: {
      module: typescript.ModuleKind.CommonJS,
      target: typescript.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const loaded = { exports: {} };
  const requireAlias = (name) => {
    if (Object.prototype.hasOwnProperty.call(aliases, name)) return aliases[name];
    return require(name);
  };
  new Function('require', 'module', 'exports', compiled)(requireAlias, loaded, loaded.exports);
  return loaded.exports;
};

const lifecycle = loadTypeScript('lib/byte/messageLifecycle.ts');
const localesModule = loadTypeScript('lib/i18n/locales.ts');
const navigation = loadTypeScript('data/navigation.ts');
const projectTitles = new Map([['route-test-project', 'Route Test Project']]);
const contexts = loadTypeScript('lib/byte/contexts.ts', {
  '@/data/navigation': navigation,
  '@/data/engineeringWorkbench': {
    getEngineeringProject: (id) => projectTitles.has(id) ? { title: projectTitles.get(id) } : undefined,
  },
  '@/lib/i18n/locales': localesModule,
  '@/lib/byte/messageLifecycle': lifecycle,
});

const translations = new Map();
const localesDirectory = path.join(root, 'locales');
for (const locale of fs.readdirSync(localesDirectory).filter((entry) => fs.existsSync(path.join(localesDirectory, entry, 'byte.json')))) {
  translations.set(locale, JSON.parse(fs.readFileSync(path.join(localesDirectory, locale, 'byte.json'), 'utf8')));
}

assert.equal(contexts.getMissingByteRouteContexts().length, 0, 'every navigation route must have a dedicated context');
const navigablePaths = contexts.getNavigablePortfolioPaths();
assert.equal(navigablePaths.length, 22, 'navigation coverage count changed; review this regression');
assert.equal(contexts.normalizePortfolioPath('/ja/education?tab=timeline#current'), '/education');
assert.equal(contexts.normalizePortfolioPath('/ZH-cn/projects/route-test-project?view=1'), '/projects/route-test-project');

const japaneseEducation = contexts.getByteRouteContext('/ja/education');
assert.equal(japaneseEducation.messageKey, 'byte.route.education');
const directEducation = contexts.getByteRouteContext('/education');
assert.equal(directEducation.messageKey, 'byte.route.education');
const projectRoute = contexts.getByteRouteContext('/projects/route-test-project');
assert.equal(projectRoute.title, 'Route Test Project');
assert.equal(projectRoute.messageKey, 'byte.route.project');
const evidenceRoute = contexts.getByteRouteContext('/evidence/route-test-project');
assert.equal(evidenceRoute.title, 'Route Test Project');
assert.equal(evidenceRoute.messageKey, 'byte.route.evidence');
assert.equal(contexts.getByteRouteContext('/an-unknown-page').messageKey, 'byte.route');

const interpolate = (source, values = {}) => Object.entries(values).reduce(
  (result, [key, value]) => result.replaceAll(`{{${key}}}`, String(value)),
  source,
);

for (const [locale, messages] of translations) {
  for (const key of ['byte.intro', 'byte.intro.alt']) {
    assert.match(messages[key] ?? '', /\bByte\b/i, `${locale} ${key} must identify Byte`);
  }
  assert.ok(messages['byte.route.prefix'], `${locale} is missing the route-message prefix`);

  for (const routePath of navigablePaths) {
    const route = contexts.getByteRouteContext(routePath);
    const values = route.projectId ? { project: route.title } : { section: route.title };
    const purpose = interpolate(messages[route.messageKey], values);
    const variants = contexts.getByteRouteEntryMessages(route, values, (key, vars) => interpolate(messages[key] ?? '', vars));
    assert.equal(variants.length, 2, `${locale} ${routePath} should provide two deterministic entry variants`);
    assert.ok(variants.every((variant) => variant.includes(purpose)), `${locale} ${routePath} variants must preserve the page purpose`);
  }
  for (const route of [projectRoute, evidenceRoute]) {
    const values = { project: route.title };
    const purpose = interpolate(messages[route.messageKey], values);
    const variants = contexts.getByteRouteEntryMessages(route, values, (key, vars) => interpolate(messages[key] ?? '', vars));
    assert.equal(variants.length, 2);
    assert.ok(variants.every((variant) => variant.includes(purpose)), `${locale} dynamic ${route.messageKey} must preserve project context`);
  }
}

const memory = new Map();
const session = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
};
assert.equal(lifecycle.hasByteIntroBeenShown(session), false);
assert.equal(lifecycle.isByteIntroPending(false, session, true), true);
assert.equal(lifecycle.shouldDeferByteMessageUntilIntro('route-entry', false, session, true), true);
assert.equal(lifecycle.shouldDeferByteMessageUntilIntro('feature-tip', false, session, true), true);
assert.equal(lifecycle.shouldDeferByteMessageUntilIntro('intro', false, session, true), false);
lifecycle.markByteIntroShown(session);
assert.equal(lifecycle.hasByteIntroBeenShown(session), true, 'intro must persist for this browser tab session');
assert.equal(lifecycle.shouldDeferByteMessageUntilIntro('route-entry', true, session, true), false);
assert.equal(lifecycle.hasByteIntroBeenShown({ getItem: () => { throw new Error('storage disabled'); } }), false);
lifecycle.markByteIntroShown({ setItem: () => { throw new Error('storage disabled'); } });

const message = { kind: 'route-entry', contextId: '/education', routeVersion: 3, locale: 'en' };
assert.equal(lifecycle.isByteMessageCurrent(message, { contextId: '/education', routeVersion: 3, locale: 'en' }), true);
assert.equal(lifecycle.isByteMessageCurrent(message, { contextId: '/research', routeVersion: 4, locale: 'en' }), false);
assert.equal(lifecycle.isByteMessageCurrent(message, { contextId: '/education', routeVersion: 3, locale: 'ja' }), false);

const requestScope = {
  routePath: '/projects/route-test-project',
  contextId: 'project',
  eventId: 'explain-requested',
  projectId: 'route-test-project',
  routeVersion: 9,
  locale: 'en',
  requestVersion: 2,
};
assert.equal(lifecycle.isByteModelResponseCurrent(requestScope, { ...requestScope }), true);
for (const key of ['routePath', 'contextId', 'eventId', 'projectId', 'routeVersion', 'locale', 'requestVersion']) {
  assert.equal(lifecycle.isByteModelResponseCurrent(requestScope, { ...requestScope, [key]: `${requestScope[key]}-stale` }), false, `stale ${key} response must be rejected`);
}

const responseMagazine = loadTypeScript('lib/byte/responseMagazine.ts', {
  '@/lib/i18n/locales': localesModule,
  '@/lib/byte/observations': { recordByteRefill: () => undefined },
});
const storageValues = new Map();
global.window = global;
global.sessionStorage = {
  getItem: (key) => storageValues.get(key) ?? null,
  setItem: (key, value) => storageValues.set(key, value),
};
global.document = { hidden: false };
Object.defineProperty(global, 'navigator', { configurable: true, value: { onLine: true } });

let resolveFetch;
let requestBody;
global.fetch = (_url, init) => {
  requestBody = JSON.parse(init.body);
  return new Promise((resolve) => { resolveFetch = resolve; });
};
const controller = new AbortController();
const staleScope = { ...requestScope };
const currentScope = { ...requestScope };
const pendingRefill = responseMagazine.refillByteResponseMagazine(
  { contextId: 'project', eventId: 'explain-requested', locale: 'en', projectId: 'route-test-project', count: 1, routeVersion: 9 },
  controller.signal,
  () => lifecycle.isByteModelResponseCurrent(staleScope, currentScope),
);
assert.equal(typeof resolveFetch, 'function', 'the controlled model response should be pending');
assert.equal(Object.hasOwn(requestBody, 'routeVersion'), false, 'client-only route versions must not change the API request schema');
controller.abort();
resolveFetch({ ok: true, json: async () => ({ responses: ['This response belongs only to the route that requested it and must never be used after navigation.'] }) });
pendingRefill.then(() => {
  assert.equal(responseMagazine.getGeneratedResponseCount('en', 'project', 'explain-requested', 'route-test-project', 9), 0, 'a late aborted response must not enter the session buffer');
  assert.equal(responseMagazine.getGeneratedResponseCount('en', 'project', 'explain-requested', 'another-project', 9), 0, 'project responses must not share a context bucket');
  storageValues.set('byte-response-magazine-v1', JSON.stringify({
    'en:project:explain-requested:route-test-project:9': ['This response is valid for the current project route and was buffered after an explicit request.'],
  }));
  assert.equal(responseMagazine.getGeneratedResponseCount('en', 'project', 'explain-requested', 'route-test-project', 9), 1);
  assert.equal(responseMagazine.getGeneratedResponseCount('en', 'project', 'explain-requested', 'route-test-project', 10), 0, 'responses from an old route generation must not be reused');
  assert.equal(responseMagazine.getGeneratedResponseCount('en', 'project', 'route-opened', 'route-test-project', 9), 0, 'responses from another event must not be reused');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
