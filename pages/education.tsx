import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  VscCheck,
  VscChevronDown,
  VscCopy,
  VscSourceControl,
} from 'react-icons/vsc';
import { academicStageLabels, educationCommits } from '@/data/education';
import type { AcademicStage, EducationBranch, EducationCommit } from '@/data/education';
import styles from '@/styles/EducationPage.module.css';

type BranchFilter = 'main' | EducationBranch;
type FilterValue<T extends string> = 'all' | T;
type SortOrder = 'newest' | 'oldest';

const stages: AcademicStage[] = [
  'pre-primary',
  'primary',
  'middle-school',
  'secondary',
  'senior-secondary',
  'university',
];

const statusLabels: Record<EducationCommit['status'], string> = {
  completed: 'Completed',
  ongoing: 'Ongoing',
  milestone: 'Milestone',
};

const institutions = Array.from(new Set(educationCommits.map((commit) => commit.institution)));
const academicYears = Array.from(
  new Set(educationCommits.flatMap((commit) => commit.academicYear ? [commit.academicYear] : [])),
).sort();

const EducationPage = () => {
  const [branch, setBranch] = useState<BranchFilter>('main');
  const [institution, setInstitution] = useState<FilterValue<string>>('all');
  const [stage, setStage] = useState<FilterValue<AcademicStage>>('all');
  const [year, setYear] = useState<FilterValue<string>>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [expandedCommit, setExpandedCommit] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<{ hash: string; copied: boolean } | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const visibleCommits = useMemo(() => educationCommits
    .filter((commit) => branch === 'main' || commit.branch === branch)
    .filter((commit) => institution === 'all' || commit.institution === institution)
    .filter((commit) => stage === 'all' || commit.academicStage === stage)
    .filter((commit) => year === 'all' || commit.academicYear === year)
    .sort((a, b) => sortOrder === 'newest'
      ? b.chronologicalOrder - a.chronologicalOrder
      : a.chronologicalOrder - b.chronologicalOrder),
  [branch, institution, stage, year, sortOrder]);

  const copyHash = async (hash: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(hash);
      } else {
        const field = document.createElement('textarea');
        field.value = hash;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard copy was unavailable');
      }

      setCopyFeedback({ hash, copied: true });
    } catch {
      setCopyFeedback({ hash, copied: false });
    }

    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyFeedback(null), 2200);
  };

  const resetFilters = () => {
    setBranch('main');
    setInstitution('all');
    setStage('all');
    setYear('all');
    setSortOrder('newest');
    setExpandedCommit(null);
  };

  const hasActiveFilters = branch !== 'main' || institution !== 'all' || stage !== 'all' || year !== 'all';

  return (
    <div className={styles.layout} data-ui="education-history">
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.title}>Education History</h1>
            <p className={styles.subtitle}>A version history of my academic journey.</p>
          </div>
          <div className={styles.currentScope}>
            <VscSourceControl aria-hidden="true" />
            <span>shaxntanu / education.git</span>
          </div>
        </div>

        <section className={styles.degree} aria-label="University degree and minor">
          <div className={styles.degreeLine}>
            <span className={styles.degreeLabel}>Primary degree</span>
            <span>Bachelor of Technology in Electronics and Communication Engineering</span>
          </div>
          <div className={styles.degreeLine}>
            <span className={styles.degreeLabel}>Minor</span>
            <span>Computer Science · began in the second academic year, 2026</span>
          </div>
          <p className={styles.universityName}>Thapar Institute of Engineering and Technology · Patiala, Punjab, India</p>
        </section>
      </header>

      <section className={styles.filters} aria-label="Filter academic history">
        <label className={styles.filterField}>
          <span>Branch</span>
          <span className={styles.selectWrap}>
            <VscSourceControl aria-hidden="true" />
            <select value={branch} onChange={(event) => setBranch(event.target.value as BranchFilter)}>
              <option value="main">main</option>
              <option value="school">school</option>
              <option value="university">university</option>
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>

        <label className={styles.filterField}>
          <span>Institution</span>
          <span className={styles.selectWrap}>
            <select value={institution} onChange={(event) => setInstitution(event.target.value)}>
              <option value="all">All institutions</option>
              {institutions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>

        <label className={styles.filterField}>
          <span>Academic stage</span>
          <span className={styles.selectWrap}>
            <select value={stage} onChange={(event) => setStage(event.target.value as FilterValue<AcademicStage>)}>
              <option value="all">All stages</option>
              {stages.map((value) => <option key={value} value={value}>{academicStageLabels[value]}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>

        <label className={styles.filterField}>
          <span>Academic year</span>
          <span className={styles.selectWrap}>
            <select value={year} onChange={(event) => setYear(event.target.value)}>
              <option value="all">All years</option>
              {academicYears.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>
      </section>
      <p className={styles.yearNote}>Year filters show confirmed university years only; school years are not assigned.</p>

      <div className={styles.listHeading}>
        <p aria-live="polite">{visibleCommits.length} {visibleCommits.length === 1 ? 'entry' : 'entries'}</p>
        <label className={styles.sortField}>
          <span>Order</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <VscChevronDown aria-hidden="true" />
        </label>
        {hasActiveFilters && (
          <button className={styles.resetButton} onClick={resetFilters} type="button">
            Clear filters
          </button>
        )}
      </div>

      {visibleCommits.length > 0 ? (
        <ol className={styles.timeline} aria-label="Academic history commits">
          {visibleCommits.map((commit) => {
            const isExpanded = expandedCommit === commit.id;
            const hasDetails = Boolean(commit.description || commit.milestones?.length || commit.projectLinks?.length || commit.media?.length);
            const copied = copyFeedback?.hash === commit.hash && copyFeedback.copied;
            const copyFailed = copyFeedback?.hash === commit.hash && !copyFeedback.copied;

            return (
              <li className={styles.commitItem} key={commit.id}>
                <span className={`${styles.node} ${commit.head ? styles.headNode : ''} ${commit.featured ? styles.featuredNode : ''}`} aria-hidden="true" />
                <article className={`${styles.commitRow} ${isExpanded ? styles.expandedRow : ''} ${commit.head ? styles.currentRow : ''} ${commit.featured ? styles.featuredRow : ''}`}>
                  <div className={styles.commitHeader}>
                    <div className={styles.commitSummary}>
                      {hasDetails ? (
                        <button
                          className={styles.expandButton}
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={`details-${commit.id}`}
                          onClick={() => setExpandedCommit(isExpanded ? null : commit.id)}
                        >
                          <VscChevronDown className={`${styles.expandIcon} ${isExpanded ? styles.expandedIcon : ''}`} aria-hidden="true" />
                          <span className={styles.commitMessage}>{commit.message}</span>
                        </button>
                      ) : (
                        <span className={styles.commitMessageStatic}>{commit.message}</span>
                      )}
                      {commit.tags?.map((tag) => <span className={styles.commitTag} key={tag}>{tag}</span>)}
                    </div>

                    <div className={styles.commitActions}>
                      {commit.head && <span className={styles.headLabel}>HEAD</span>}
                      <span className={styles.author}>{commit.author}</span>
                      <code className={styles.hash} title="Simulated academic-entry identifier">{commit.hash}</code>
                      <button
                        className={styles.copyButton}
                        type="button"
                        aria-label={`${copied ? 'Copied' : copyFailed ? 'Could not copy' : 'Copy'} simulated hash ${commit.hash}`}
                        title={copied ? 'Copied' : copyFailed ? 'Clipboard unavailable' : 'Copy simulated hash'}
                        onClick={() => void copyHash(commit.hash)}
                      >
                        {copied ? <VscCheck aria-hidden="true" /> : <VscCopy aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <div className={styles.commitMeta}>
                    <span>{commit.academicLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{commit.institution}</span>
                    <span className={styles.location}>{commit.location}</span>
                    {commit.academicYear && <span className={styles.academicYear}>{commit.academicYear}</span>}
                    <span className={styles.status}>{statusLabels[commit.status]}</span>
                  </div>

                  {hasDetails && (
                    <div className={styles.details} id={`details-${commit.id}`} hidden={!isExpanded}>
                      {commit.description && <p className={styles.description}>{commit.description}</p>}
                      {commit.milestones && commit.milestones.length > 0 && (
                        <ul className={styles.milestones}>
                          {commit.milestones.map((milestone) => (
                            <li key={milestone}><span aria-hidden="true">+</span>{milestone}</li>
                          ))}
                        </ul>
                      )}
                      {commit.projectLinks && commit.projectLinks.length > 0 && (
                        <div className={styles.relatedWork}>
                          <span className={styles.relatedLabel}>Related work</span>
                          <ul>
                            {commit.projectLinks.map((project) => (
                              <li key={project.href}>
                                <Link href={project.href}>{project.title}</Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {commit.media && commit.media.length > 0 && (
                        <div className={styles.mediaList}>
                          {commit.media.map((media) => (
                            <figure key={media.src}>
                              <Image src={media.src} alt={media.alt} width={640} height={480} />
                              {media.caption && <figcaption>{media.caption}</figcaption>}
                            </figure>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {copyFeedback?.hash === commit.hash && (
                    <span className={styles.srOnly} role="status" aria-live="polite">
                      {copied ? `Copied ${commit.hash}` : `Could not copy ${commit.hash}`}
                    </span>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className={styles.emptyState} role="status">
          <p>No academic entries match these filters.</p>
          <button type="button" onClick={resetFilters}>Clear filters</button>
        </div>
      )}

      <p className={styles.hashNote}>Academic hashes are stable display identifiers derived from entry IDs, not repository commits.</p>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: {
      title: 'Education History',
      ogDescription: 'A Git-inspired history of Shantanu Maratha’s academic journey, from early schooling through engineering and a Computer Science minor.',
    },
  };
}

export default EducationPage;
