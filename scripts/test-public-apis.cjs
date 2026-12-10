const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const typescript = require('typescript');

const root = path.resolve(__dirname, '..');
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  return resolveFilename.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, parent, ...args);
};
require.extensions['.ts'] = (module, filename) => {
  const compiled = typescript.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: typescript.ModuleKind.CommonJS,
      target: typescript.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(compiled, filename);
};

const { books } = require('../data/books.ts');
const librarySearch = require('../pages/api/library-search.ts').default;
const monkeytype = require('../pages/api/monkeytype.ts').default;

const makeResponse = () => ({
  statusCode: 200,
  headers: {},
  body: undefined,
  setHeader(name, value) { this.headers[name] = value; return this; },
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

const invoke = async (handler, method, body) => {
  const response = makeResponse();
  await handler({ method, body }, response);
  return response;
};

(async () => {
  const originalFetch = global.fetch;
  const originalOpenAiKey = process.env.OPENAI_API_KEY;
  const originalOpenAiEnabled = process.env.OPENAI_LIBRARY_SEARCH_ENABLED;
  const originalMonkeytypeKey = process.env.MONKEYTYPE_API_KEY;

  try {
    let upstreamCalls = 0;
    global.fetch = async () => { upstreamCalls += 1; throw new Error('unexpected upstream request'); };
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_LIBRARY_SEARCH_ENABLED;

    const methodRejected = await invoke(librarySearch, 'GET', {});
    assert.equal(methodRejected.statusCode, 405);
    assert.equal(methodRejected.headers.Allow, 'POST');
    assert.equal((await invoke(librarySearch, 'POST', { query: 'x' })).statusCode, 400);
    assert.equal((await invoke(librarySearch, 'POST', { query: 'a'.repeat(501) })).statusCode, 400);

    const localBook = books[0];
    let localResult = await invoke(librarySearch, 'POST', { query: ` ${localBook.title.toUpperCase()} ` });
    assert.equal(localResult.statusCode, 200);
    assert(localResult.body.ids.includes(localBook.id), 'local search returns catalogue matches without an API key');

    process.env.OPENAI_API_KEY = 'test-key';
    localResult = await invoke(librarySearch, 'POST', { query: localBook.title });
    assert(localResult.body.ids.includes(localBook.id));
    assert.equal(upstreamCalls, 0, 'an API key alone must not enable paid search');

    process.env.OPENAI_LIBRARY_SEARCH_ENABLED = 'true';
    global.fetch = async (url, options) => {
      upstreamCalls += 1;
      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      assert.equal(options.redirect, 'error');
      assert(options.signal instanceof AbortSignal);
      return new Response(JSON.stringify({
        choices: [{ message: { content: JSON.stringify({ ids: [localBook.id, 'unknown-book', 12] }) } }],
      }), { headers: { 'Content-Type': 'application/json' } });
    };
    const semanticResult = await invoke(librarySearch, 'POST', { query: 'books about magic' });
    assert.deepEqual(semanticResult.body.ids, [localBook.id], 'only real string IDs are returned');
    assert.equal(upstreamCalls, 1);

    global.fetch = async () => new Response('unavailable', { status: 503 });
    const fallbackResult = await invoke(librarySearch, 'POST', { query: localBook.title });
    assert(fallbackResult.body.ids.includes(localBook.id), 'upstream failure falls back to local matches');

    let leetCodeCalls = 0;
    global.fetch = async (_input, options) => {
      leetCodeCalls += 1;
      assert(options.signal instanceof AbortSignal, 'LeetCode requests have a bounded timeout signal');
      throw new Error('simulated upstream outage');
    };
    const leetCodeClient = require('../utils/leetcode/client.ts');
    const failedLeetCodeReads = await Promise.all([
      leetCodeClient.fetchLeetCodeUser(),
      leetCodeClient.fetchLeetCodeUser(),
    ]);
    assert.deepEqual(failedLeetCodeReads, [null, null]);
    assert.equal(leetCodeCalls, 2, 'concurrent reads share the failed initialization and profile request');

    delete process.env.MONKEYTYPE_API_KEY;
    const monkeyCalls = [];
    global.fetch = async (url, options) => {
      monkeyCalls.push({ url, options });
      return new Response(JSON.stringify({ data: { name: 'Shantanu', uid: 'public-user' } }), {
        headers: { 'Content-Type': 'application/json' },
      });
    };
    const monkeyMethodRejected = await invoke(monkeytype, 'POST');
    assert.equal(monkeyMethodRejected.statusCode, 405);
    assert.equal(monkeyMethodRejected.headers.Allow, 'GET');
    assert.equal(monkeyCalls.length, 0, 'unsupported methods do not call Monkeytype');

    const publicProfile = await invoke(monkeytype, 'GET');
    assert.equal(publicProfile.statusCode, 200);
    assert.equal(publicProfile.body.profile.name, 'Shantanu');
    assert.equal(monkeyCalls.length, 1, 'public profile still works without an API key');
    assert(monkeyCalls[0].options.signal instanceof AbortSignal);

    process.env.MONKEYTYPE_API_KEY = 'test-key';
    global.fetch = async (url, options) => {
      assert(url.startsWith('https://api.monkeytype.com/'));
      assert.equal(options.redirect, 'error');
      assert(options.signal instanceof AbortSignal);
      if (url.includes('/personalBests')) throw new Error('one upstream endpoint unavailable');
      if (url.endsWith('/users/stats')) {
        return new Response(JSON.stringify({ data: { completedTests: 12 } }), { headers: { 'Content-Type': 'application/json' } });
      }
      if (url.endsWith('/profile')) {
        return new Response(JSON.stringify({ data: { name: 'Shantanu' } }), { headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({}), { status: 503 });
    };
    const partialData = await invoke(monkeytype, 'GET');
    assert.equal(partialData.statusCode, 200, 'one authenticated endpoint failure does not discard usable data');
    assert.equal(partialData.body.typingStats.completedTests, 12);
    assert.equal(partialData.body.profile.name, 'Shantanu');

    global.fetch = async () => { throw new Error('offline'); };
    const unavailable = await invoke(monkeytype, 'GET');
    assert.equal(unavailable.statusCode, 502);
    console.log('Public API method, input, cost opt-in, fallback, timeout, and partial-response checks passed.');
  } finally {
    global.fetch = originalFetch;
    if (originalOpenAiKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalOpenAiKey;
    if (originalOpenAiEnabled === undefined) delete process.env.OPENAI_LIBRARY_SEARCH_ENABLED;
    else process.env.OPENAI_LIBRARY_SEARCH_ENABLED = originalOpenAiEnabled;
    if (originalMonkeytypeKey === undefined) delete process.env.MONKEYTYPE_API_KEY;
    else process.env.MONKEYTYPE_API_KEY = originalMonkeytypeKey;
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => {
  Module._resolveFilename = resolveFilename;
});
