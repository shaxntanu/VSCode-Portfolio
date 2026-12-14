import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { VscChevronDown, VscGitCommit, VscLinkExternal, VscSearch, VscSourceControl } from 'react-icons/vsc';
import { getProjectRepositoryOptions } from '@/data/engineeringWorkbench';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';

import styles from '@/styles/SourceControl.module.css';

type CommitCategory = 'feat' | 'fix' | 'test' | 'docs' | 'refactor' | 'chore' | 'commit';
type CategoryFilter = 'all' | CommitCategory;

interface GithubCommitResponse {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: { name?: string; date?: string } | null;
    committer?: { name?: string; date?: string } | null;
    verification?: { verified?: boolean };
  };
  author?: { login?: string } | null;
}

interface CommitRecord {
  sha: string;
  url: string;
  message: string;
  author: string;
  date: string;
  verified: boolean;
  category: CommitCategory;
}

const PAGE_SIZE = 25;

const categoryFromMessage = (message: string): CommitCategory => {
  const match = message.match(/^\s*(feat|feature|fix|test|docs|refactor|chore|perf)(?:\([^)]*\))?!?:/i);
  const category = match?.[1]?.toLowerCase();
  if (category === 'feature') return 'feat';
  if (category === 'perf') return 'chore';
  return (category as CommitCategory | undefined) ?? 'commit';
};

const normalizeCommit = (entry: GithubCommitResponse): CommitRecord | null => {
  const sha = entry.sha;
  const message = entry.commit?.message?.trim();
  const date = entry.commit?.author?.date ?? entry.commit?.committer?.date;
  const url = entry.html_url;
  if (!sha || !message || !date || !url || !Number.isFinite(Date.parse(date))) return null;

  return {
    sha,
    url,
    message,
    author: entry.author?.login ?? entry.commit?.author?.name ?? 'Unknown author',
    date,
    verified: Boolean(entry.commit?.verification?.verified),
    category: categoryFromMessage(message.split('\n', 1)[0]),
  };
};

const categoryLabel: Record<CommitCategory, string> = {
  feat: 'Feature',
  fix: 'Fix',
  test: 'Test',
  docs: 'Documentation',
  refactor: 'Refactor',
  chore: 'Maintenance',
  commit: 'Git commit',
};

interface SourceControlProps {
  initialProject?: string;
  onClose?: () => void;
}

const SourceControl = ({ initialProject, onClose }: SourceControlProps) => {
  const router = useRouter();
  const projectOptions = useMemo(() => getProjectRepositoryOptions(), []);
  const queryProject = typeof router.query.project === 'string' ? router.query.project : '';
  const [projectId, setProjectId] = useState(initialProject || queryProject || projectOptions[0]?.id || '');
  const [commits, setCommits] = useState<CommitRecord[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const loadMoreControllerRef = useRef<AbortController | null>(null);

  const selectedProject = projectOptions.find((project) => project.id === projectId) ?? projectOptions[0];
  const repoPath = selectedProject?.repositoryUrl.replace(/^https:\/\/github\.com\//, '') ?? '';

  useEffect(() => {
    emitPortfolioEvent({ name: 'engineeringHistoryOpened', project: selectedProject?.title });
  }, [selectedProject?.id, selectedProject?.title]);

  useEffect(() => {
    const preferredProject = initialProject || queryProject;
    if (preferredProject && projectOptions.some((project) => project.id === preferredProject)) {
      setProjectId(preferredProject);
    }
  }, [initialProject, queryProject, projectOptions]);

  useEffect(() => {
    if (!selectedProject) return;

    const controller = new AbortController();
    let active = true;
    loadMoreControllerRef.current?.abort();
    loadMoreControllerRef.current = null;
    setLoadingMore(false);
    setLoading(true);
    setError(null);
    setCommits([]);
    setPage(1);
    setExpanded(null);

    fetch(`https://api.github.com/repos/${repoPath}/commits?per_page=${PAGE_SIZE}&page=1`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 403) {
            throw new Error('GitHub has temporarily rate-limited this public history request. Try again later.');
          }
          if (response.status === 404) {
            throw new Error('GitHub returned 404. This repository may be unavailable or not public to the unauthenticated API.');
          }
          throw new Error(`GitHub could not load this history (HTTP ${response.status}).`);
        }
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error('GitHub returned an unexpected commit list.');
        return data.map((item) => normalizeCommit(item as GithubCommitResponse)).filter((item): item is CommitRecord => item !== null);
      })
      .then((records) => {
        if (!active) return;
        setCommits(records);
        setHasMore(records.length === PAGE_SIZE);
      })
      .catch((cause: unknown) => {
        if (!active || (cause instanceof DOMException && cause.name === 'AbortError')) return;
        setError(cause instanceof Error ? cause.message : 'Unable to load public Git history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      loadMoreControllerRef.current?.abort();
      loadMoreControllerRef.current = null;
    };
  }, [repoPath, selectedProject]);

  const loadMore = async () => {
    if (!selectedProject || loadingMore || !hasMore) return;
    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setLoadingMore(true);
    setError(null);

    try {
      const response = await fetch(`https://api.github.com/repos/${repoPath}/commits?per_page=${PAGE_SIZE}&page=${nextPage}`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`GitHub could not load the next page (HTTP ${response.status}).`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error('GitHub returned an unexpected commit list.');
      const records = data
        .map((item) => normalizeCommit(item as GithubCommitResponse))
        .filter((item): item is CommitRecord => item !== null);
      setCommits((current) => {
        const existing = new Set(current.map((commit) => commit.sha));
        return [...current, ...records.filter((commit) => !existing.has(commit.sha))];
      });
      setPage(nextPage);
      setHasMore(records.length === PAGE_SIZE);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : 'Unable to load more commits.');
      }
    } finally {
      if (loadMoreControllerRef.current === controller) {
        loadMoreControllerRef.current = null;
        setLoadingMore(false);
      }
    }
  };

  const filteredCommits = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return commits.filter((commit) => {
      const matchesCategory = categoryFilter === 'all' || commit.category === categoryFilter;
      const matchesSearch = !query || `${commit.message} ${commit.sha} ${commit.author}`.toLocaleLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [categoryFilter, commits, search]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<CommitCategory, number>();
    commits.forEach(({ category }) => counts.set(category, (counts.get(category) ?? 0) + 1));
    return counts;
  }, [commits]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>ENGINEERING SOURCE CONTROL</p>
          <h1><VscSourceControl aria-hidden="true" /> Development history</h1>
          <p className={styles.intro}>Public Git commits are loaded directly from their linked repositories. Each entry keeps its original revision and date.</p>
        </div>
        {onClose && <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close source control">×</button>}
      </header>

      <section className={styles.toolbar} aria-label="History filters">
        <label className={styles.control}>
          <span>Project repository</span>
          <span className={styles.selectWrap}>
            <select value={selectedProject?.id ?? ''} onChange={(event) => setProjectId(event.target.value)}>
              {projectOptions.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>
        <label className={styles.search}>
          <VscSearch aria-hidden="true" />
          <span className={styles.visuallyHidden}>Search loaded commits</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search message, author, revision" />
        </label>
        <label className={styles.control}>
          <span>Commit type</span>
          <span className={styles.selectWrap}>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as CategoryFilter)}>
              <option value="all">All types</option>
              {(Object.keys(categoryLabel) as CommitCategory[]).map((category) => (
                <option key={category} value={category} disabled={!categoryCounts.has(category)}>
                  {categoryLabel[category]} ({categoryCounts.get(category) ?? 0})
                </option>
              ))}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>
      </section>

      {selectedProject && (
        <div className={styles.repositoryBar}>
          <span>{loading ? 'Loading public history…' : `${commits.length} commits loaded`}</span>
          <a href={selectedProject.repositoryUrl} target="_blank" rel="noopener noreferrer">
            {selectedProject.repositoryUrl.replace('https://github.com/', '')}
            <VscLinkExternal aria-hidden="true" />
          </a>
        </div>
      )}

      {error && <div className={styles.error} role="alert">{error}</div>}
      {loading && <div className={styles.loading} role="status">Contacting the public GitHub commits API…</div>}
      {!loading && !error && commits.length === 0 && <div className={styles.empty}>No public commits were returned for this repository.</div>}
      {!loading && !error && commits.length > 0 && filteredCommits.length === 0 && <div className={styles.empty}>No commits match these filters.</div>}

      {filteredCommits.length > 0 && (
        <ol className={styles.timeline} aria-label={`${selectedProject?.title ?? 'Project'} Git commit history`}>
          {filteredCommits.map((commit) => {
            const originalIndex = commits.findIndex((candidate) => candidate.sha === commit.sha);
            const olderCommit = commits[originalIndex + 1];
            const compareUrl = olderCommit
              ? `https://github.com/${repoPath}/compare/${olderCommit.sha}...${commit.sha}`
              : undefined;

            return (
              <li className={styles.commit} key={commit.sha}>
                <span className={`${styles.node} ${styles[`node_${commit.category}`]}`} aria-hidden="true"><VscGitCommit /></span>
                <div className={styles.commitCard}>
                  <button
                    type="button"
                    className={styles.commitToggle}
                    aria-expanded={expanded === commit.sha}
                    onClick={() => {
                      const willExpand = expanded !== commit.sha;
                      setExpanded(willExpand ? commit.sha : null);
                      if (willExpand) emitPortfolioEvent({ name: 'engineeringCommitExpanded', project: selectedProject?.title, revision: commit.sha });
                    }}
                  >
                    <span className={styles.commitTitle}>{commit.message.split('\n', 1)[0]}</span>
                    <span className={styles.commitMeta}>
                      <span className={styles.type}>{categoryLabel[commit.category]}</span>
                      <time dateTime={commit.date}>{new Date(commit.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
                      <VscChevronDown className={expanded === commit.sha ? styles.chevronOpen : ''} aria-hidden="true" />
                    </span>
                  </button>
                  {expanded === commit.sha && (
                    <div className={styles.details}>
                      <p>{commit.message}</p>
                      <dl>
                        <div><dt>Author</dt><dd>{commit.author}</dd></div>
                        <div><dt>Revision</dt><dd><code>{commit.sha.slice(0, 12)}</code></dd></div>
                        <div><dt>Source</dt><dd>Actual Git commit</dd></div>
                        <div><dt>Signature</dt><dd>{commit.verified ? 'GitHub verified' : 'Not marked as verified'}</dd></div>
                      </dl>
                      <div className={styles.commitLinks}>
                        <a href={commit.url} target="_blank" rel="noopener noreferrer">Open commit <VscLinkExternal aria-hidden="true" /></a>
                        {compareUrl && <a href={compareUrl} target="_blank" rel="noopener noreferrer">Compare with previous loaded commit <VscLinkExternal aria-hidden="true" /></a>}
                      </div>
                      <Link href={`/evidence/${selectedProject?.id}`} className={styles.evidenceLink}>Inspect supporting project evidence</Link>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {hasMore && !loading && (
        <button type="button" className={styles.loadMore} onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Load older commits'}
        </button>
      )}

      <p className={styles.disclaimer}>Commit types are derived only from conventional prefixes in the actual commit subject. Unprefixed commits remain labeled as Git commits. Documented project milestones are not presented as Git commits.</p>
    </main>
  );
};

export default SourceControl;
