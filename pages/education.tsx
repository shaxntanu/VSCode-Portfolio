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
import { useLanguage } from '@/contexts/LanguageContext';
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

const statusKeys: Record<EducationCommit['status'], string> = {
  completed: 'education.completed',
  ongoing: 'education.ongoing',
  milestone: 'education.milestone',
};

const institutions = Array.from(new Set(educationCommits.map((commit) => commit.institution)));
const academicYears = Array.from(
  new Set(educationCommits.flatMap((commit) => commit.academicYear ? [commit.academicYear] : [])),
).sort();

const EducationPage = () => {
  const { t } = useLanguage();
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
    <div className={styles.layout} data-ui="education-history" role="region" aria-label={t('education.title')} tabIndex={0}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.title}>{t('education.title')}</h1>
            <p className={styles.subtitle}>{t('education.subtitle')}</p>
          </div>
          <div className={styles.currentScope}>
            <VscSourceControl aria-hidden="true" />
            <span>shaxntanu / education.git</span>
          </div>
        </div>

        <section className={styles.degree} aria-label="University degree and minor">
          <div className={styles.degreeLine}>
            <span className={styles.degreeLabel}>{t('education.degree')}</span>
            <span>{t('education.degreeName')}</span>
          </div>
          <div className={styles.degreeLine}>
            <span className={styles.degreeLabel}>{t('education.minor')}</span>
            <span>{t('education.minorDescription')}</span>
          </div>
          <p className={styles.universityName}>Thapar Institute of Engineering and Technology · Patiala, Punjab, India</p>
        </section>
      </header>

      <section className={styles.filters} aria-label={t('education.filterHistory')}>
        <label className={styles.filterField}>
          <span>{t('education.branch')}</span>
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
          <span>{t('education.institution')}</span>
          <span className={styles.selectWrap}>
            <select value={institution} onChange={(event) => setInstitution(event.target.value)}>
              <option value="all">{t('education.allInstitutions')}</option>
              {institutions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>

        <label className={styles.filterField}>
          <span>{t('education.academicStage')}</span>
          <span className={styles.selectWrap}>
            <select value={stage} onChange={(event) => setStage(event.target.value as FilterValue<AcademicStage>)}>
              <option value="all">{t('education.allStages')}</option>
              {stages.map((value) => <option key={value} value={value}>{t(`education.stage.${value}`, {}, academicStageLabels[value])}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>

        <label className={styles.filterField}>
          <span>{t('education.academicYear')}</span>
          <span className={styles.selectWrap}>
            <select value={year} onChange={(event) => setYear(event.target.value)}>
              <option value="all">{t('education.allYears')}</option>
              {academicYears.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <VscChevronDown aria-hidden="true" />
          </span>
        </label>
      </section>
      <p className={styles.yearNote}>{t('education.yearNote')}</p>

      <div className={styles.listHeading}>
        <p aria-live="polite">{t('education.entryCount', { count: visibleCommits.length, entryLabel: t(visibleCommits.length === 1 ? 'education.entry' : 'education.entries') })}</p>
        <label className={styles.sortField}>
          <span>{t('education.order')}</span>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
            <option value="newest">{t('education.newest')}</option>
            <option value="oldest">{t('education.oldest')}</option>
          </select>
          <VscChevronDown aria-hidden="true" />
        </label>
        {hasActiveFilters && (
          <button className={styles.resetButton} onClick={resetFilters} type="button">
            {t('common.clearFilters')}
          </button>
        )}
      </div>

      {visibleCommits.length > 0 ? (
        <ol className={styles.timeline} aria-label={t('education.commitList')}>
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
                          <span className={styles.commitMessage}>{t(`education.entry.${commit.id}.message`, {}, commit.message)}</span>
                        </button>
                      ) : (
                        <span className={styles.commitMessageStatic}>{t(`education.entry.${commit.id}.message`, {}, commit.message)}</span>
                      )}
                      {commit.tags?.map((tag) => <span className={styles.commitTag} key={tag}>{tag}</span>)}
                    </div>

                    <div className={styles.commitActions}>
                      {commit.head && <span className={styles.headLabel}>{t('education.head')}</span>}
                      <span className={styles.author}>{commit.author}</span>
                      <code className={styles.hash} title={t('education.hashTooltip')}>{commit.hash}</code>
                      <button
                        className={styles.copyButton}
                        type="button"
                        aria-label={copied
                          ? t('education.copiedHash', { hash: commit.hash })
                          : copyFailed
                            ? t('education.copyFailed', { hash: commit.hash })
                            : t('education.copyHash', { hash: commit.hash })}
                        title={copied
                          ? t('education.copiedHash', { hash: commit.hash })
                          : copyFailed
                            ? t('education.copyFailed', { hash: commit.hash })
                            : t('education.copyHash', { hash: commit.hash })}
                        onClick={() => void copyHash(commit.hash)}
                      >
                        {copied ? <VscCheck aria-hidden="true" /> : <VscCopy aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <div className={styles.commitMeta}>
                    <span>{t(`education.entry.${commit.id}.level`, {}, commit.academicLevel)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{commit.institution}</span>
                    <span className={styles.location}>{commit.location}</span>
                    {commit.academicYear && <span className={styles.academicYear}>{commit.academicYear}</span>}
                    <span className={styles.status}>{t(statusKeys[commit.status])}</span>
                  </div>

                  {hasDetails && (
                    <div className={styles.details} id={`details-${commit.id}`} hidden={!isExpanded}>
                      {commit.description && <p className={styles.description}>{t(`education.entry.${commit.id}.description`, {}, commit.description)}</p>}
                      {commit.milestones && commit.milestones.length > 0 && (
                        <ul className={styles.milestones}>
                          {commit.milestones.map((milestone, index) => (
                            <li key={milestone}><span aria-hidden="true">+</span>{t(`education.entry.${commit.id}.milestone.${index + 1}`, {}, milestone)}</li>
                          ))}
                        </ul>
                      )}
                      {commit.projectLinks && commit.projectLinks.length > 0 && (
                        <div className={styles.relatedWork}>
                          <span className={styles.relatedLabel}>{t('education.relatedWork')}</span>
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
          <p>{t('education.emptyState')}</p>
          <button type="button" onClick={resetFilters}>{t('common.clearFilters')}</button>
        </div>
      )}

      <p className={styles.hashNote}>{t('education.hashNote')}</p>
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
