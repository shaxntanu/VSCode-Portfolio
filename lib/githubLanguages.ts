export interface LanguageData {
  name: string;
  repositoryCount: number;
  percentage: number;
  color: string;
  repositories: number[];
  groupedLanguages?: LanguageData[];
}

export interface LanguageScopeData {
  id: string;
  label: string;
  repositoriesAnalyzed: number;
  repositoriesWithoutLanguage: number;
  repositoriesWithDetailedLanguageData: number;
  languages: LanguageData[];
}

export interface PublicLanguageRepository {
  id: number;
  full_name?: string;
  name: string;
  private: boolean;
  visibility?: 'public' | 'private' | 'internal';
  language?: string | null;
  html_url: string;
}

export interface RepositoryLanguageResult {
  languages: string[];
  detailed: boolean;
}

export interface LanguageRepositoryIndexEntry {
  id: number;
  name: string;
}

export type RepositoryLanguageLookup = Map<string, RepositoryLanguageResult>;

const repositoryKey = (repository: PublicLanguageRepository) => (
  (repository.full_name || repository.name).toLowerCase()
);

const isPublicRepository = (repository: PublicLanguageRepository) => (
  repository.private === false &&
  repository.visibility !== 'private' &&
  repository.visibility !== 'internal'
);

const primaryLanguageFallback = (repository: PublicLanguageRepository): RepositoryLanguageResult => ({
  languages: typeof repository.language === 'string' && repository.language.trim()
    ? [repository.language.trim()]
    : [],
  detailed: false,
});

/** Fetch GitHub's complete language set for each unique public repository. */
export async function fetchRepositoryLanguages(
  repositories: PublicLanguageRepository[],
  headers: Record<string, string>,
  fetcher: typeof fetch = fetch,
  concurrency = 6,
): Promise<RepositoryLanguageLookup> {
  const publicRepositories = Array.from(new Map(
    repositories
      .filter(isPublicRepository)
      .map((repository) => [repositoryKey(repository), repository]),
  ).values());
  const results: RepositoryLanguageLookup = new Map(
    publicRepositories.map((repository) => [repositoryKey(repository), primaryLanguageFallback(repository)]),
  );
  let nextIndex = 0;
  let rateLimited = false;

  const worker = async () => {
    while (!rateLimited) {
      const repository = publicRepositories[nextIndex++];
      if (!repository) return;

      const fullName = repository.full_name?.trim();
      if (!fullName || !/^[\w.-]+\/[\w.-]+$/.test(fullName)) continue;

      try {
        const response = await fetcher(
          `https://api.github.com/repos/${fullName.split('/').map(encodeURIComponent).join('/')}/languages`,
          {
            headers,
            signal: AbortSignal.timeout(10_000),
            next: { revalidate: 3600 },
          },
        );

        if (response.status === 403 || response.status === 429) {
          rateLimited = true;
          return;
        }
        if (!response.ok) continue;

        const payload: unknown = await response.json();
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) continue;

        const languages = Object.entries(payload)
          .filter(([name, bytes]) => name.trim() && typeof bytes === 'number' && Number.isFinite(bytes) && bytes > 0)
          .map(([name]) => name);

        results.set(repositoryKey(repository), { languages, detailed: true });
      } catch {
        // Keep GitHub's primary-language field as a safe fallback for this public repository.
      }
    }
  };

  await Promise.all(Array.from(
    { length: Math.min(Math.max(1, concurrency), publicRepositories.length) },
    () => worker(),
  ));

  return results;
}

/** Summarize distinct language-to-repository uses for one public source scope. */
export function summarizeLanguageScope(
  id: string,
  label: string,
  repositories: PublicLanguageRepository[],
  languageLookup: RepositoryLanguageLookup,
  colorForLanguage: (name: string) => string,
  excludedRepositoryFullNames: ReadonlySet<string> = new Set(),
): LanguageScopeData {
  const uniqueRepositories = Array.from(new Map(
    repositories
      .filter(isPublicRepository)
      .filter((repository) => !excludedRepositoryFullNames.has(repositoryKey(repository)))
      .map((repository) => [repositoryKey(repository), repository]),
  ).values());
  const languagesByRepository = new Map<string, Set<number>>();
  const repositoryNamesById = new Map<number, string>();
  let repositoriesWithDetailedLanguageData = 0;
  let repositoriesWithoutLanguage = 0;

  for (const repository of uniqueRepositories) {
    const key = repositoryKey(repository);
    const result = languageLookup.get(key) ?? primaryLanguageFallback(repository);
    const distinctLanguages = Array.from(new Set(result.languages));
    repositoryNamesById.set(repository.id, repository.full_name || repository.name);
    if (result.detailed) repositoriesWithDetailedLanguageData += 1;
    if (distinctLanguages.length === 0) repositoriesWithoutLanguage += 1;

    for (const language of distinctLanguages) {
      const languageRepositories = languagesByRepository.get(language) ?? new Set<number>();
      languageRepositories.add(repository.id);
      languagesByRepository.set(language, languageRepositories);
    }
  }

  const totalLanguageUses = Array.from(languagesByRepository.values())
    .reduce((total, languageRepositories) => total + languageRepositories.size, 0);
  const languages = Array.from(languagesByRepository.entries())
    .map(([name, languageRepositories]) => ({
      name,
      repositoryCount: languageRepositories.size,
      percentage: totalLanguageUses > 0 ? (languageRepositories.size / totalLanguageUses) * 100 : 0,
      color: colorForLanguage(name),
      repositories: Array.from(languageRepositories)
        .sort((a, b) => (repositoryNamesById.get(a) ?? '').localeCompare(repositoryNamesById.get(b) ?? '')),
    }))
    .sort((a, b) => b.percentage - a.percentage || a.name.localeCompare(b.name));

  return {
    id,
    label,
    repositoriesAnalyzed: uniqueRepositories.length,
    repositoriesWithoutLanguage,
    repositoriesWithDetailedLanguageData,
    languages,
  };
}
