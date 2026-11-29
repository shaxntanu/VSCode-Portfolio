const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const compiled = ts.transpileModule(fs.readFileSync('lib/byte/responseMagazine.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

function client({ fail = false, storageFailure = false, responses = ['Engineering history connects reviewed project changes with their supporting evidence.'] } = {}) {
  const store = new Map();
  let now = 1000000;
  let calls = 0;
  const context = {
    exports: {},
    require: (name) => name.includes('observations') ? { recordByteRefill: () => undefined } : { normalizeLocale: (value) => value },
    window: {}, document: { hidden: false }, navigator: { onLine: true },
    sessionStorage: {
      getItem: (key) => { if (storageFailure) throw Error('blocked'); return store.get(key) ?? null; },
      setItem: (key, value) => { store.set(key, value); },
    },
    Date: { now: () => now }, AbortController, setTimeout, clearTimeout,
    fetch: async () => { calls += 1; return { ok: !fail, json: async () => ({ responses }) }; },
  };
  vm.runInNewContext(compiled, context);
  return {
    refill: () => context.exports.refillByteResponseMagazine({ contextId: 'education', eventId: 'route-opened', locale: 'en', count: 3 }),
    advance: (minutes) => { now += minutes * 60000; },
    consume: () => context.exports.consumeGeneratedByteResponse('en', 'education'),
    calls: () => calls,
  };
}

(async () => {
  const normal = client();
  await Promise.all([normal.refill(), normal.refill()]);
  assert.equal(normal.calls(), 1, 'concurrent events share the request budget');
  for (let count = 0; count < 4; count += 1) {
    normal.consume();
    normal.advance(5);
    await normal.refill();
  }
  assert.equal(normal.calls(), 3, 'session limit survives successful refill attempts');
  const failed = client({ fail: true });
  await failed.refill();
  failed.advance(5);
  await failed.refill();
  assert.equal(failed.calls(), 1, 'unavailable inference backs off');
  failed.advance(10);
  await failed.refill();
  assert.equal(failed.calls(), 2);
  const empty = client({ responses: [] });
  await empty.refill();
  empty.advance(5);
  await empty.refill();
  assert.equal(empty.calls(), 1, 'empty output retains the failure backoff');
  empty.advance(10);
  await empty.refill();
  assert.equal(empty.calls(), 2);
  const blocked = client({ storageFailure: true });
  await blocked.refill();
  assert.equal(blocked.calls(), 0, 'storage failure retains local replies without requesting inference');
  console.log('Byte request budget checks passed.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
