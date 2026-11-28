import Image from 'next/image';
import RepoCard, { type RepoCardData } from '@/components/RepoCard';
import type { Activity } from 'react-activity-calendar';
import ActivityTerrain from '@/components/ActivityTerrain';
import GithubSkeleton from '@/components/GithubSkeleton';
import LanguageTreemap, { type LanguageData, type LanguageRepositoryUsage } from '@/components/LanguageTreemap';
import styles from '@/styles/GithubPage.module.css';
import { Repo, User } from '@/types';
import { useEffect, useMemo, useState, useRef } from 'react';
import { useMainAreaLoading } from '@/contexts/MainAreaLoadingContext';
import { getLanguageColor } from '@/utils/languageColors';

interface ContributionCalendarResponse {
  contributions: Activity[];
  total: Record<string, number> & { lastYear: number };
}

interface LoadedContributionCalendar {
  year: number | 'last-year';
  response: ContributionCalendarResponse;
}

interface OrganizationRepositoryGroup {
  name: string;
  url: string;
  repos: Repo[];
}

interface OrganizationRepositoryCards {
  name: string;
  url: string;
  repos: RepoCardData[];
}

interface GithubPageProps {
  repos?: RepoCardData[];
  organizationRepositories?: OrganizationRepositoryCards[];
  user?: Pick<User, 'login' | 'name' | 'avatar_url' | 'html_url' | 'bio' | 'public_repos' | 'followers' | 'following'>;
  totalStars?: number;
  totalForks?: number;
  languages?: LanguageData[];
  repositoriesAnalyzed?: number;
  repositoriesWithoutLanguage?: number;
  languagesDetected?: number;
}

const excludedRepositoryFullNames = new Set(['shaxntanu/about-arceus-labs']);

const toRepoCard = (repo: Repo): RepoCardData => ({
  id: repo.id,
  name: repo.name,
  description: repo.description || '',
  language: repo.language || '',
  watchers: repo.watchers || 0,
  forks: repo.forks || 0,
  stargazers_count: repo.stargazers_count || 0,
  html_url: repo.html_url,
  homepage: repo.homepage || '',
});

const GithubPage = ({ 
  repos = [], 
  organizationRepositories = [],
  user, 
  totalStars = 0, 
  totalForks = 0,
  languages = [],
  repositoriesAnalyzed = 0,
  repositoriesWithoutLanguage = 0,
  languagesDetected = 0
}: GithubPageProps) => {
  const username = 'shaxntanu';
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number | 'last-year'>('last-year');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [calendarData, setCalendarData] = useState<LoadedContributionCalendar | null>(null);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useMainAreaLoading('github-contribution-calendar', calendarLoading);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const year = selectedYear === 'last-year' ? 'last' : String(selectedYear);

    setCalendarLoading(true);
    setCalendarError(null);

    const fetchContributions = async () => {
      try {
        const response = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${username}?y=${year}`,
          { signal: controller.signal }
        );
        const result = await response.json() as ContributionCalendarResponse;

        if (!response.ok) {
          throw new Error('Unable to fetch GitHub contributions.');
        }
        if (!Array.isArray(result.contributions) || !result.total) {
          throw new Error('GitHub returned invalid contribution data.');
        }

        if (active) setCalendarData({ year: selectedYear, response: result });
      } catch (error) {
        if (!active) return;
        setCalendarData(null);
        setCalendarError(error instanceof Error ? error.message : 'Unable to fetch GitHub contributions.');
      } finally {
        if (active) setCalendarLoading(false);
      }
    };

    fetchContributions();

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedYear, username]);

  const calendarContributions = useMemo(
    () => [...(calendarData?.year === selectedYear ? calendarData.response.contributions : [])]
      .sort((first, second) => first.date.localeCompare(second.date)),
    [calendarData, selectedYear]
  );
  const selectedCalendarData = calendarData?.year === selectedYear
    ? calendarData.response
    : null;
  const activityCounts = useMemo(
    () => calendarContributions.map((activity) => activity.count),
    [calendarContributions]
  );
  const calendarEndDate = calendarContributions.at(-1)?.date
    ?? new Date().toISOString().slice(0, 10);

  // Generate year options (from current year down to 2025 when account started)
  const yearOptions: (number | 'last-year')[] = ['last-year'];
  for (let year = currentYear; year >= 2025; year--) {
    yearOptions.push(year);
  }

  const getYearLabel = (year: number | 'last-year') => {
    return year === 'last-year' ? 'Last 12 Months' : year.toString();
  };

  const handleYearSelect = (year: number | 'last-year') => {
    setIsDropdownOpen(false);
    if (year === selectedYear) return;

    // Start the overlay in the same update as the selection, so the old
    // calendar is never left interactive while the new year is loading.
    setCalendarLoading(true);
    setCalendarError(null);
    setCalendarData(null);
    setSelectedYear(year);
  };

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    setIsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
    }, 500); // 0.5 second delay
  };

  // Show skeleton if no user data is available
  if (!user) {
    return <GithubSkeleton />;
  }

  return (
    <div className={styles.container} inert={calendarLoading} aria-busy={calendarLoading}>
        {user && (
          <div className={styles.profileSection}>
            <div className={styles.profileHeader}>
              <Image
                src={user.avatar_url}
                alt={user.login}
                width={120}
                height={120}
                className={styles.avatar}
              />
              <div className={styles.profileInfo}>
                <h1 className={styles.name}>{user.name || user.login}</h1>
                <a href={user.html_url} target="_blank" rel="noopener noreferrer" className={styles.username}>
                  @{user.login}
                </a>
                {user.bio && <p className={styles.bio}>{user.bio}</p>}
              </div>
            </div>
            
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{user.public_repos}</span>
                <span className={styles.statLabel}>Repositories</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{user.followers}</span>
                <span className={styles.statLabel}>Followers</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{user.following}</span>
                <span className={styles.statLabel}>Following</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{totalStars}</span>
                <span className={styles.statLabel}>Total Stars</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{totalForks}</span>
                <span className={styles.statLabel}>Total Forks</span>
              </div>
            </div>

            <div className={styles.contributionSection}>
              <h3 className={styles.sectionTitle}>Contribution Graph</h3>
              <div className={styles.contributionWrapper}>
                {calendarError ? (
                  <p className={styles.calendarStatus} role="alert">{calendarError}</p>
                ) : selectedCalendarData ? (
                  <ActivityTerrain
                    className={styles.activityTerrain}
                    data={activityCounts}
                    endDate={calendarEndDate}
                    title={getYearLabel(selectedYear)}
                  />
                ) : (
                  <p className={styles.calendarStatus} role="status">
                    {calendarLoading ? 'Loading GitHub contributions…' : 'Contribution data is unavailable.'}
                  </p>
                )}
                <div 
                  className={styles.select}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className={styles.selected}>
                    <span>{getYearLabel(selectedYear)}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" className={styles.arrow}>
                      <path d="M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z"></path>
                    </svg>
                  </div>
                  <div className={`${styles.options} ${isDropdownOpen ? styles.optionsOpen : ''}`}>
                    {yearOptions.map((year) => (
                      <div
                        key={year}
                        className={`${styles.option} ${selectedYear === year ? styles.optionSelected : ''}`}
                        onClick={() => handleYearSelect(year)}
                      >
                        {getYearLabel(year)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={styles.reposSection}>
          <h2 className={styles.sectionTitle}>Repositories</h2>
          {repos.length === 0 ? (
            <p>Loading repositories...</p>
          ) : (
            <div className={styles.grid}>
              {repos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          )}
          {organizationRepositories.map((organization) => organization.repos.length > 0 && (
            <section className={styles.organizationRepoGroup} key={organization.name}>
              <h3 className={styles.organizationTitle}>
                <a href={organization.url} target="_blank" rel="noopener noreferrer">
                  {organization.name}
                </a>
              </h3>
              <div className={styles.grid}>
                {organization.repos.map((repo) => (
                  <RepoCard key={repo.id} repo={repo} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Language Distribution Section */}
        {languages.length > 0 && (
          <div className={styles.languageSection}>
            <div className={styles.languageHeader}>
              <h2 className={styles.sectionTitle}>Primary Language Distribution</h2>
              <div className={styles.languageMetadata}>
                <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Public repositories analyzed</span>
                  <span className={styles.metadataValue}>{repositoriesAnalyzed}</span>
                </div>
                <div className={styles.metadataItem}>
                  <span className={styles.metadataLabel}>Languages</span>
                  <span className={styles.metadataValue}>{languagesDetected}</span>
                </div>
                <div className={styles.metadataItem}>
                  <span className={styles.metadataLabel}>No primary language</span>
                  <span className={styles.metadataValue}>{repositoriesWithoutLanguage}</span>
                </div>
              </div>
            </div>
            <p className={styles.sectionSubtitle}>
              Primary languages across my public repositories and the public repositories of VIGIL IoT and Eleven October. All included public repositories are checked once; private repositories are excluded. Percentages are based on repositories with a detected primary language.
            </p>
            
            <LanguageTreemap languages={languages} />
          </div>
        )}
    </div>
  );
};

export async function getStaticProps() {
  const username = 'shaxntanu';
  const organizations = [
    { login: 'VIGIL-IoT', name: 'VIGIL IoT', url: 'https://github.com/VIGIL-IoT' },
    { login: 'ElevenOctober', name: 'Eleven October', url: 'https://github.com/ElevenOctober' },
  ];
  const githubHeaders: Record<string, string> = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }
    : { Accept: 'application/vnd.github+json' };

  const isPublicRepository = (value: unknown): value is Repo => {
    if (!value || typeof value !== 'object') return false;
    const repo = value as Partial<Repo>;
    return repo.private === false &&
      repo.visibility !== 'private' &&
      repo.visibility !== 'internal' &&
      typeof repo.id === 'number' &&
      typeof repo.name === 'string' &&
      typeof repo.html_url === 'string';
  };

  const fetchPublicRepos = async (owner: string, type: 'owner' | 'public'): Promise<Repo[]> => {
    const publicRepos: Repo[] = [];
    const perPage = 100;

    for (let page = 1; ; page++) {
      const response = await fetch(
        `https://api.github.com/${owner}/repos?type=${type}&sort=updated&per_page=${perPage}&page=${page}`,
        { headers: githubHeaders }
      );
      if (!response.ok) throw new Error(`GitHub repository request failed for ${owner}: ${response.status}`);

      const responseRepos: unknown = await response.json();
      if (!Array.isArray(responseRepos)) throw new Error(`GitHub returned invalid repository data for ${owner}`);

      publicRepos.push(...responseRepos.filter(isPublicRepository));
      if (responseRepos.length < perPage) return publicRepos;
    }
  };

  const fetchOrganizationRepos = async (organization: typeof organizations[number]): Promise<OrganizationRepositoryGroup> => {
    const repos = await fetchPublicRepos(`orgs/${organization.login}`, 'public');
    return { name: organization.name, url: organization.url, repos };
  };
  
  try {
    const [publicRepos, userRes, organizationRepositories] = await Promise.all([
      fetchPublicRepos(`users/${username}`, 'owner'),
      fetch(`https://api.github.com/users/${username}`, { headers: githubHeaders }),
      Promise.all(organizations.map(fetchOrganizationRepos)),
    ]);
    if (!userRes.ok) throw new Error(`GitHub profile request failed: ${userRes.status}`);
    const user: User = await userRes.json();

    // Calculate total stars and forks
    const visiblePublicRepos = publicRepos.filter((repo) => (
      !excludedRepositoryFullNames.has(repo.full_name?.toLowerCase() || '')
    ));
    const totalStars = visiblePublicRepos.reduce((acc, repo) => acc + (repo.stargazers_count || 0), 0);
    const totalForks = visiblePublicRepos.reduce((acc, repo) => acc + (repo.forks || 0), 0);

    // The repository-list endpoints already include GitHub's primary language.
    // Using those fields avoids one rate-limited API request per repository.
    const allPublicRepositories = [
      ...organizationRepositories.flatMap((organization) => organization.repos),
      ...visiblePublicRepos,
    ];
    const uniquePublicRepositories = Array.from(new Map(
      allPublicRepositories.map((repo) => [
        (repo.full_name || repo.name).toLowerCase(),
        repo,
      ]),
    ).values());
    const repositoriesAnalyzed = uniquePublicRepositories.length;

    const languageMap = new Map<string, { repositories: LanguageRepositoryUsage[] }>();
    uniquePublicRepositories.forEach((repo) => {
      if (typeof repo.language !== 'string' || !repo.language.trim()) return;

      const current = languageMap.get(repo.language) || { repositories: [] };
      current.repositories.push({
        name: repo.full_name || repo.name,
        url: repo.html_url,
      });
      languageMap.set(repo.language, current);
    });

    const repositoriesWithLanguage = Array.from(languageMap.values())
      .reduce((count, languageData) => count + languageData.repositories.length, 0);
    const repositoriesWithoutLanguage = repositoriesAnalyzed - repositoriesWithLanguage;

    const languages = Array.from(languageMap.entries())
      .map(([name, languageData]) => ({
        name,
        repositoryCount: languageData.repositories.length,
        percentage: repositoriesWithLanguage > 0 ? (languageData.repositories.length / repositoriesWithLanguage) * 100 : 0,
        color: getLanguageColor(name),
        repositories: languageData.repositories.sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .sort((a, b) => b.percentage - a.percentage);

    return {
      props: { 
        title: 'Github',
        ogDescription: 'GitHub stats, contribution graph, and repositories for shaxntanu.',
        repos: visiblePublicRepos.slice(0, 10).map(toRepoCard),
        organizationRepositories: organizationRepositories.map((organization) => ({
          ...organization,
          repos: organization.repos.map(toRepoCard),
        })),
        user: user?.login ? {
          login: user.login,
          name: user.name,
          avatar_url: user.avatar_url,
          html_url: user.html_url,
          bio: user.bio,
          public_repos: user.public_repos,
          followers: user.followers,
          following: user.following,
        } : null,
        totalStars,
        totalForks,
        languages,
        repositoriesAnalyzed,
        repositoriesWithoutLanguage,
        languagesDetected: languages.length,
      },
      revalidate: 3600,
    };
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    return {
      props: { 
        title: 'Github', 
        repos: [],
        organizationRepositories: [],
        user: null, 
        totalStars: 0, 
        totalForks: 0,
        languages: [],
        repositoriesAnalyzed: 0,
        repositoriesWithoutLanguage: 0,
        languagesDetected: 0,
      },
      revalidate: 60,
    };
  }
}

export default GithubPage;
