const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

// Load the real TS registry and adapters without adding a second test framework.
const root = process.cwd();
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, parent, ...args);
};
for (const extension of ['.ts', '.tsx']) require.extensions[extension] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText, filename);
};
const storage = new Map();
global.sessionStorage = global.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
global.window = new EventTarget();
global.CustomEvent = class extends Event { constructor(name, options) { super(name); this.detail = options.detail; } };
const OriginalDate = Date;
let clock = OriginalDate.now();
global.Date = class extends OriginalDate {
  constructor(...args) { super(...(args.length ? args : [clock])); }
  static now() { return clock; }
};
const json = (data) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
const billingRecord = { ChargeCategory: 'Usage', ServiceName: 'Active CPU', ConsumedQuantity: 0.2, ConsumedUnit: 'hours', Tags: { privateProject: 'DO_NOT_EXPOSE' }, SubAccountId: 'DO_NOT_EXPOSE', BilledCost: 9 };

const english = { ...require('../locales/en/commands.json'), ...require('../locales/en/byte.json') };
const translate = (messages) => (key, values = {}, fallback) => {
  let text = messages[key] ?? fallback ?? key;
  for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{{${name}}}`, String(value));
  return text;
};

(async () => {
  const { resourceHealth } = require('../lib/health/types.ts');
  for (const [value, expected] of [[null, 'unavailable'], [NaN, 'unavailable'], [-1, 'unavailable'], [59.9, 'healthy'], [60, 'watch'], [80, 'high'], [95, 'high'], [95.1, 'near-limit']]) assert.equal(resourceHealth(value), expected);
  const { createUsageReader, publicSystemHealth, parseUsageRecords } = require('../lib/health/server.ts');
  const safe = publicSystemHealth({ VERCEL_ENV: 'production', VERCEL_GIT_COMMIT_SHA: 'abcdef123456789', VERCEL_API_TOKEN: 'DO_NOT_EXPOSE', PRIVATE_URL: 'DO_NOT_EXPOSE' });
  assert.equal(safe.commit, 'abcdef1');
  assert.equal(safe.byte.inference, 'unobserved');
  assert(!JSON.stringify(safe).includes('DO_NOT_EXPOSE'));
  assert.equal(publicSystemHealth({ VERCEL_GIT_COMMIT_SHA: 'bad-value' }).commit, null);
  assert.throws(() => parseUsageRecords('{broken'));
  assert.deepEqual(parseUsageRecords(JSON.stringify({ ...billingRecord, ConsumedQuantity: -1 })), []);
  assert.deepEqual(parseUsageRecords(JSON.stringify({ ...billingRecord, ServiceName: 'PRIVATE_SERVICE' })), []);
  const resources = parseUsageRecords([billingRecord, billingRecord].map(JSON.stringify).join('\n'));
  assert.equal(resources[0].consumed, 0.4);
  assert.equal(resources[0].limit, null);
  assert(!JSON.stringify(resources).includes('DO_NOT_EXPOSE'));
  let calls = 0;
  const missingToken = createUsageReader({}, async () => { calls++; throw Error('must not fetch'); }, () => clock);
  assert.equal((await missingToken()).reason, 'not-configured');
  assert.equal(calls, 0);
  const environment = { VERCEL_USAGE_ENABLED: 'true', VERCEL_API_TOKEN: 'DO_NOT_EXPOSE', VERCEL_TEAM_ID: 'DO_NOT_EXPOSE', VERCEL_USAGE_CACHE_SECONDS: '600' };
  let unavailable = false;
  const reader = createUsageReader(environment, async (url, options) => {
    calls++;
    assert.equal(url.origin, 'https://api.vercel.com');
    assert.equal(options.redirect, 'error');
    return unavailable ? new Response('DO_NOT_EXPOSE', { status: 403 }) : new Response(JSON.stringify(billingRecord));
  }, () => clock);
  const results = await Promise.all([reader(), reader()]);
  assert.equal(calls, 1, 'concurrent visitors share the same upstream request');
  assert.equal(results[0].state, 'available');
  assert(!JSON.stringify(results).includes('DO_NOT_EXPOSE'));
  assert.equal((await reader()).cached, true);
  clock += 601000;
  unavailable = true;
  const stale = await reader();
  assert.equal(stale.stale, true);
  assert(stale.ageSeconds >= 600);
  assert.equal(stale.state, 'available', 'retain verified stale consumption on upstream failure');
  await reader();
  assert.equal(calls, 2, 'failure is cached and does not cause a retry storm');
  for (const response of [new Response('{malformed'), new Response(''), new Response('private error', { status: 403 })]) {
    const failed = createUsageReader(environment, async () => response, () => clock);
    assert.equal((await failed()).state, 'unavailable');
  }
  const { recordFeatureDiscovery, isByteTipRelevant, nextByteDialogueKind } = require('../lib/byte/discovery.ts');
  assert(isByteTipRelevant('byte.tip.terminal'));
  assert.equal(recordFeatureDiscovery({ name: 'terminalOpened' }), false);
  assert.equal(recordFeatureDiscovery({ name: 'terminalOpened' }), true);
  assert(!isByteTipRelevant('byte.tip.terminal'));
  for (const [event, tip] of [['commandPaletteOpened', 'byte.tip.palette'], ['languageChanged', 'byte.tip.language'], ['settingsOpened', 'byte.tip.settings'], ['evidenceInspectorOpened', 'byte.tip.evidence'], ['engineeringHistoryOpened', 'byte.tip.engineering']]) {
    recordFeatureDiscovery({ name: event });
    assert(!isByteTipRelevant(tip));
  }
  const distribution = Array.from({ length: 100 }, nextByteDialogueKind);
  assert.equal(distribution.filter((kind) => kind === 'context').length, 70);
  assert.equal(distribution.filter((kind) => kind === 'feature').length, 20);
  assert.equal(distribution.filter((kind) => kind === 'help').length, 10);
  const { recordByteRefill, getByteObservation } = require('../lib/byte/observations.ts');
  recordByteRefill(clock - 42, 'unavailable');
  assert.equal(getByteObservation().roundTripMs, 42);
  assert.equal(getByteObservation().failures, 1);
  let remoteFailure = false;
  const requested = [];
  global.fetch = async (url, options) => {
    requested.push([url, options]);
    assert.notEqual(options?.method, 'POST', 'diagnostics must never invoke generation');
    if (remoteFailure) throw Error('unavailable');
    if (url === '/api/health') return json(publicSystemHealth({}));
    if (url === '/api/byte?health=1') return json({ scope: 'warm-process', checkedAtUnixMs: clock, runtime: 'uninitialized', state: 'unobserved', attempts: 0, failures: 0, lastSuccessfulInferenceUnixMs: null, lastGenerationMs: null });
    if (url === '/api/health?usage=1') return json(await missingToken());
    throw Error('unexpected endpoint: ' + url);
  };
  const { executeCommand, getTerminalSuggestions, allCommands } = require('../data/commands.ts');
  const context = { source: 'terminal', history: [], locale: 'en', path: '/education', t: translate(english) };
  assert.equal(new Set(allCommands.map((command) => command.id)).size, allCommands.length);
  for (const command of ['status', 'status --simple', 'health', 'byte status', 'byte doctor', 'system doctor', 'vercel usage']) {
    const output = await executeCommand(command, context);
    assert(Array.isArray(output), command);
    assert(!output.join('\n').includes('health.'), 'all diagnostics strings resolve');
    assert(!output.join('\n').includes('Command not recognized'), command);
  }
  assert.equal(requested.length, 3, 'commands share cached health and usage snapshots');
  for (const [prefix, suggestions] of [['sta', ['status']], ['byte', ['byte status', 'byte doctor']], ['system', ['system doctor']], ['vercel', ['vercel usage']], ['status ', ['status --simple']]]) {
    const actual = getTerminalSuggestions(prefix, context);
    for (const suggestion of suggestions) assert(actual.includes(suggestion), `${prefix}: ${suggestion}`);
  }
  for (const topic of ['status', 'byte', 'system', 'vercel']) assert((await executeCommand('help ' + topic, context)).length > 0);
  const hindi = { ...require('../locales/hi/commands.json'), ...require('../locales/hi/byte.json') };
  const hindiOutput = await executeCommand('byte doctor', { ...context, locale: 'hi', t: translate(hindi) });
  assert(hindiOutput.includes(hindi['health.byteDoctor']));
  const { getBundledByteResponses } = require('../lib/byte/responseMagazine.ts');
  const bundle = getBundledByteResponses('evidence', 'en', 'byte.route.evidence', { project: 'Zephyr Station', section: 'Evidence' }, context.t);
  assert(bundle[0].text.includes('Zephyr Station'));
  assert(!bundle.some((entry) => /\{[^}]+\}/.test(entry.text)));
  const { isSystemHealth, isByteHealth, isVercelUsage } = require('../lib/health/client.ts');
  assert(!isSystemHealth({ status: 'healthy' }));
  assert(!isByteHealth({ runtime: 'loaded' }));
  assert(!isVercelUsage({ state: 'available', resources: [] }));
  clock += 61000;
  remoteFailure = true;
  const offline = await executeCommand('status --simple', context);
  assert(offline.includes(english['health.simpleUnknown']));
  assert(offline.includes(english['health.simpleBank']));
  const before = requested.length;
  await executeCommand('byte doctor', context);
  assert.equal(requested.length, before, 'unavailable health is cached without retries');
  assert(requested.every(([url]) => ['/api/health', '/api/byte?health=1', '/api/health?usage=1'].includes(url)));
  console.log('System health, registry, caching, security, discovery, and failure checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => { global.Date = OriginalDate; });
