const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const typescript = require('typescript');

const root = path.resolve(__dirname, '..');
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

const { fetchRepositoryLanguages, summarizeLanguageScope } = require('../lib/githubLanguages.ts');

const repositories = [
  {
    id: 1,
    full_name: 'shaxntanu/language-demo',
    name: 'language-demo',
    private: false,
    visibility: 'public',
    language: 'JavaScript',
    html_url: 'https://github.com/shaxntanu/language-demo',
  },
  {
    id: 2,
    full_name: 'VIGIL-IoT/VIGIL-FUSE',
    name: 'VIGIL-FUSE',
    private: false,
    visibility: 'public',
    language: 'Python',
    html_url: 'https://github.com/VIGIL-IoT/VIGIL-FUSE',
  },
  {
    id: 3,
    full_name: 'shaxntanu/private-work',
    name: 'private-work',
    private: true,
    visibility: 'private',
    language: 'Rust',
    html_url: 'https://github.com/shaxntanu/private-work',
  },
];

const main = async () => {
  const requestedUrls = [];
  const lookup = await fetchRepositoryLanguages(
    [...repositories, repositories[1]],
    { Accept: 'application/vnd.github+json' },
    async (url, options) => {
      requestedUrls.push(url);
      assert(options.signal instanceof AbortSignal, 'language requests are bounded by a timeout');
      assert.equal(options.next.revalidate, 3600, 'language metadata is cached for one hour');
      if (url.endsWith('/VIGIL-FUSE/languages')) {
        return new Response(JSON.stringify({ Python: 900, ANTLR: 80, R: 20, Empty: 0 }), {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ JavaScript: 100 }), {
        headers: { 'Content-Type': 'application/json' },
      });
    },
    1,
  );

  assert.equal(requestedUrls.length, 2, 'public repositories are deduplicated and private repositories are never queried');
  assert(!requestedUrls.some((url) => url.includes('private-work')));
  assert.equal(lookup.get('vigil-iot/vigil-fuse').detailed, true);
  assert.deepEqual(lookup.get('vigil-iot/vigil-fuse').languages, ['Python', 'ANTLR', 'R']);

  const scope = summarizeLanguageScope(
    'all',
    'All sources',
    [...repositories, repositories[1]],
    lookup,
    () => '#abcdef',
  );
  const names = scope.languages.map((language) => language.name);
  assert.deepEqual(names.sort(), ['ANTLR', 'JavaScript', 'Python', 'R'].sort());
  assert.equal(scope.repositoriesAnalyzed, 2, 'private repositories and duplicate public entries are excluded');
  assert.equal(scope.repositoriesWithDetailedLanguageData, 2);
  assert.equal(scope.repositoriesWithoutLanguage, 0);
  assert.equal(scope.languages.find((language) => language.name === 'ANTLR').repositories[0], 2);
  assert.equal(scope.languages.find((language) => language.name === 'R').repositoryCount, 1);

  let rateLimitCalls = 0;
  const rateLimitedLookup = await fetchRepositoryLanguages(
    repositories.slice(0, 2),
    {},
    async () => {
      rateLimitCalls += 1;
      return new Response('rate limited', { status: 403 });
    },
    1,
  );
  assert.equal(rateLimitCalls, 1, 'a rate-limit response stops further API calls');
  assert.deepEqual(rateLimitedLookup.get('vigil-iot/vigil-fuse'), { languages: ['Python'], detailed: false });

  const fallbackScope = summarizeLanguageScope('vigil', 'VIGIL IoT', [repositories[1]], rateLimitedLookup, () => '#abcdef');
  assert.equal(fallbackScope.repositoriesWithDetailedLanguageData, 0);
  assert.equal(fallbackScope.languages[0].name, 'Python', 'primary language remains available when detailed data is rate-limited');

  console.log('GitHub language aggregation, secondary languages, public-only filtering, fallback, and rate-limit handling passed.');
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
