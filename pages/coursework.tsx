import { useState, useMemo } from 'react';
import { VscFilter, VscSearch } from 'react-icons/vsc';
import CourseworkCard from '@/components/CourseworkCard';
import { courseworkData, getCourseworkByYear, searchCoursework } from '@/data/coursework';
import { CourseworkYear } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';

import styles from '@/styles/CourseworkPage.module.css';

type FilterOption = 'ALL' | CourseworkYear;
type CSMinorFilter = 'ALL' | 1 | 2 | 3;

const CourseworkPage = () => {
  const { t } = useLanguage();
  const [selectedYear, setSelectedYear] = useState<FilterOption>('ALL');
  const [selectedCSMinor, setSelectedCSMinor] = useState<CSMinorFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and search logic
  const filteredCoursework = useMemo(() => {
    let filtered = getCourseworkByYear(selectedYear);
    
    // Apply CS-Minor filter
    if (selectedCSMinor !== 'ALL') {
      filtered = filtered.filter(item => item.csMinorSemester === selectedCSMinor);
    }
    
    if (searchQuery.trim()) {
      filtered = searchCoursework(searchQuery.trim()).filter(item => {
        const matchesYear = selectedYear === 'ALL' || item.year === selectedYear;
        const matchesCSMinor = selectedCSMinor === 'ALL' || item.csMinorSemester === selectedCSMinor;
        return matchesYear && matchesCSMinor;
      });
    }
    
    return filtered;
  }, [selectedYear, selectedCSMinor, searchQuery]);

  // Group by year for display
  const groupedCoursework = useMemo(() => {
    const groups: Record<CourseworkYear, typeof courseworkData> = {
      1: [],
      2: [],
      3: [],
      4: []
    };

    filteredCoursework.forEach(item => {
      groups[item.year].push(item);
    });

    return groups;
  }, [filteredCoursework]);

  // Get years that have content or should be shown
  const yearsToShow = selectedYear === 'ALL' 
    ? [1, 2, 3, 4] as CourseworkYear[]
    : [selectedYear];

  const getYearLabel = (year: CourseworkYear) => {
    const labels = {
      1: 'YEAR_1',
      2: 'YEAR_2', 
      3: 'YEAR_3',
      4: 'YEAR_4'
    };
    return labels[year];
  };

  const renderEmptyState = (year: CourseworkYear) => (
    <div className={styles.emptyState}>
      <div className={styles.emptyStateHeader}>
        <span className={styles.emptyFileName}>{getYearLabel(year)}.log</span>
      </div>
      <div className={styles.emptyStateContent}>
        <p className={styles.emptyStateText}>{t('coursework.noEntries')}</p>
        <p className={styles.emptyStateSubtext}>{t('coursework.awaiting')}</p>
      </div>
    </div>
  );

  return (
    <div className={styles.layout}>
      <h1 className={styles.pageTitle}>coursework.log</h1>
      <p className={styles.pageSubtitle}>
        {t('coursework.subtitle')}
      </p>

      {/* Filters and Search */}
      <div className={styles.controls}>
        <div className={styles.filters}>
          <VscFilter className={styles.filterIcon} />
          <span className={styles.filterLabel}>{t('ui.filter')}:</span>
          {(['ALL', 1, 2, 3, 4] as FilterOption[]).map((year) => (
            <button
              key={year}
              className={`${styles.filterButton} ${selectedYear === year ? styles.active : ''}`}
              onClick={() => setSelectedYear(year)}
            >
              {year === 'ALL' ? t('ui.all') : t('coursework.yearLabel', { year }, `YEAR ${year}`)}
            </button>
          ))}
        </div>

        <div className={styles.searchContainer}>
          <VscSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder={t('coursework.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* CS-Minor Filter */}
      <div className={styles.controls}>
        <div className={styles.filters}>
          <VscFilter className={styles.filterIcon} />
          <span className={styles.filterLabel}>{t('coursework.csMinorLabel')}:</span>
          {(['ALL', 1, 2, 3] as CSMinorFilter[]).map((sem) => (
            <button
              key={sem}
              className={`${styles.filterButton} ${selectedCSMinor === sem ? styles.active : ''}`}
              onClick={() => setSelectedCSMinor(sem)}
            >
              {sem === 'ALL' ? t('ui.all') : t('coursework.semesterLabel', { semester: sem }, `SEM ${sem}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Coursework Content */}
      {yearsToShow.map((year) => {
        const yearCoursework = groupedCoursework[year];
        const hasContent = yearCoursework.length > 0;
        const standardCoursework = yearCoursework.filter(item => !item.csMinorSemester);
        const csMinorCoursework = yearCoursework.filter(item => item.csMinorSemester);

        return (
          <div key={year} className={styles.yearSection}>
            <div className={styles.yearHeader}>
              <span className={styles.comment}>{`// `}</span>
              <span className={styles.yearTitle} style={{ color: '#00dc8c' }}>
                {getYearLabel(year)}
              </span>
              <span className={styles.yearCount}>
                ({hasContent ? t('coursework.entriesCount', { count: yearCoursework.length }) : t('coursework.empty')})
              </span>
            </div>

            {hasContent ? (
              <>
                {standardCoursework.length > 0 && (
                  <div className={styles.courseworkGrid}>
                    {standardCoursework.map((item) => (
                      <CourseworkCard key={item.id} coursework={item} />
                    ))}
                  </div>
                )}

                {csMinorCoursework.length > 0 && (
                  <div className={styles.csMinorSection}>
                    <div className={styles.csMinorHeader}>
                      <span className={styles.comment}>{'// '}</span>
                      <span className={styles.csMinorTitle}>CS_MINOR</span>
                      <span className={styles.yearCount}>
                        ({t('coursework.entriesCount', { count: csMinorCoursework.length })})
                      </span>
                    </div>
                    <div className={styles.courseworkGrid}>
                      {csMinorCoursework.map((item) => (
                        <CourseworkCard key={item.id} coursework={item} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              renderEmptyState(year)
            )}
          </div>
        );
      })}

      {filteredCoursework.length === 0 && searchQuery.trim() && (
        <div className={styles.noResultsState}>
          <div className={styles.noResultsContent}>
            <VscSearch className={styles.noResultsIcon} />
            <p className={styles.noResultsText}>{t('coursework.noResults', { query: searchQuery })}</p>
            <p className={styles.noResultsSubtext}>{t('coursework.adjustSearch')}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'Coursework',
      ogDescription: 'Academic coursework archive - mobile apps, image processing, simulations, AI, optimization, and digital logic design.'
    },
  };
}

export default CourseworkPage;
