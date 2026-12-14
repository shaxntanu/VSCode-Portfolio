import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import styles from '@/styles/GithubPage.module.css';
import type { LanguageData, LanguageRepositoryIndexEntry, LanguageScopeData } from '@/lib/githubLanguages';
export type { LanguageData, LanguageScopeData } from '@/lib/githubLanguages';

interface Dimensions {
  width: number;
  height: number;
}

interface TreemapRectangle extends Dimensions {
  x: number;
  y: number;
}

interface TreemapTile extends TreemapRectangle {
  language: LanguageData;
}

interface WeightedLanguage {
  language: LanguageData;
  area: number;
}

const MAX_INDIVIDUAL_TILES = 6;

const getTreemapLanguages = (languages: LanguageData[]) => {
  const rankedLanguages = languages
    .filter((language) => language.repositoryCount > 0)
    .sort((a, b) => b.percentage - a.percentage || a.name.localeCompare(b.name));

  if (rankedLanguages.length <= MAX_INDIVIDUAL_TILES) return rankedLanguages;

  const visibleLanguages = rankedLanguages.slice(0, MAX_INDIVIDUAL_TILES);
  const groupedLanguages = rankedLanguages.slice(MAX_INDIVIDUAL_TILES);
  const groupedRepositories = new Set(groupedLanguages.flatMap((language) => language.repositories));

  return [
    ...visibleLanguages,
    {
      name: 'Other languages',
      repositoryCount: groupedRepositories.size,
      percentage: groupedLanguages.reduce((sum, language) => sum + language.percentage, 0),
      color: '#7b8497',
      repositories: [],
      groupedLanguages,
    },
  ];
};

const getWorstAspectRatio = (row: WeightedLanguage[], side: number) => {
  if (row.length === 0 || side <= 0) return Number.POSITIVE_INFINITY;

  const areas = row.map((item) => item.area);
  const totalArea = areas.reduce((sum, area) => sum + area, 0);
  const smallestArea = Math.min(...areas);
  const largestArea = Math.max(...areas);

  if (smallestArea <= 0 || totalArea <= 0) return Number.POSITIVE_INFINITY;

  return Math.max(
    (side * side * largestArea) / (totalArea * totalArea),
    (totalArea * totalArea) / (side * side * smallestArea),
  );
};

/** Arrange language tiles so each tile's area reflects its share of repository-language uses. */
const createTreemap = (languages: LanguageData[], dimensions: Dimensions): TreemapTile[] => {
  const totalLanguageUses = languages.reduce((sum, language) => sum + language.percentage, 0);
  if (totalLanguageUses <= 0 || dimensions.width <= 0 || dimensions.height <= 0) return [];

  const remaining: WeightedLanguage[] = languages
    .filter((language) => language.repositoryCount > 0)
    .sort((a, b) => b.percentage - a.percentage || a.name.localeCompare(b.name))
    .map((language) => ({
      language,
      area: (language.percentage / totalLanguageUses) * dimensions.width * dimensions.height,
    }));

  const tiles: TreemapTile[] = [];
  let x = 0;
  let y = 0;
  let width = dimensions.width;
  let height = dimensions.height;

  while (remaining.length > 0 && width > 0 && height > 0) {
    const side = Math.min(width, height);
    const row: WeightedLanguage[] = [];

    while (remaining.length > 0) {
      const candidate = remaining[0];
      const nextRow = [...row, candidate];

      if (row.length === 0 || getWorstAspectRatio(nextRow, side) <= getWorstAspectRatio(row, side)) {
        row.push(candidate);
        remaining.shift();
      } else {
        break;
      }
    }

    const rowArea = row.reduce((sum, item) => sum + item.area, 0);

    if (width >= height) {
      const stripWidth = Math.min(width, rowArea / height);
      let tileY = y;

      row.forEach((item) => {
        const tileHeight = rowArea > 0 ? (item.area / (stripWidth * height)) * height : 0;
        tiles.push({
          language: item.language,
          x,
          y: tileY,
          width: stripWidth,
          height: tileHeight,
        });
        tileY += tileHeight;
      });

      x += stripWidth;
      width = Math.max(0, width - stripWidth);
    } else {
      const stripHeight = Math.min(height, rowArea / width);
      let tileX = x;

      row.forEach((item) => {
        const tileWidth = rowArea > 0 ? (item.area / (stripHeight * width)) * width : 0;
        tiles.push({
          language: item.language,
          x: tileX,
          y,
          width: tileWidth,
          height: stripHeight,
        });
        tileX += tileWidth;
      });

      y += stripHeight;
      height = Math.max(0, height - stripHeight);
    }
  }

  return tiles;
};

const formatPercentage = (percentage: number) => (
  percentage >= 0.01 ? `${percentage.toFixed(2)}%` : `${percentage.toFixed(4)}%`
);

interface LanguageTreemapProps {
  languages: LanguageData[];
  scopes: LanguageScopeData[];
  repositories: LanguageRepositoryIndexEntry[];
}

const LanguageTreemap = ({ languages, scopes, repositories }: LanguageTreemapProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<Dimensions>({ width: 1000, height: 500 });
  const [selectedScopeId, setSelectedScopeId] = useState('all');
  const selectedScope = scopes.find((scope) => scope.id === selectedScopeId) ?? scopes[0];
  const visibleLanguages = selectedScope?.languages ?? languages;
  const repositoryNames = useMemo(
    () => new Map(repositories.map((repository) => [repository.id, repository.name])),
    [repositories],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => {
      const nextDimensions = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      };

      setDimensions((current) => (
        Math.abs(current.width - nextDimensions.width) < 1 && Math.abs(current.height - nextDimensions.height) < 1
          ? current
          : nextDimensions
      ));
    });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const tiles = useMemo(
    () => createTreemap(getTreemapLanguages(visibleLanguages), dimensions),
    [visibleLanguages, dimensions],
  );

  return (
    <>
      <div className={styles.chartSection}>
        <div className={styles.treemapIntro}>
          <div>
            <h3 className={styles.treemapTitle}>Language map</h3>
            <p className={styles.treemapHint}>
              Tile area represents each language&apos;s share of public repository uses. Repositories can appear under more than one language. Smaller languages are grouped in Other; the list below shows every language and repository.
            </p>
          </div>
          <span className={styles.treemapScale}>Larger tile = more repository uses</span>
        </div>

        <div className={styles.languageScopeControls} role="group" aria-label="Filter language data by repository owner">
          <span className={styles.languageScopePrompt}>Repository scope</span>
          {scopes.map((scope) => (
            <button
              key={scope.id}
              type="button"
              className={styles.languageScopeButton}
              aria-pressed={selectedScope?.id === scope.id}
              onClick={() => setSelectedScopeId(scope.id)}
            >
              <span>{scope.label}</span>
              <span className={styles.languageScopeCount}>{scope.repositoriesAnalyzed}</span>
            </button>
          ))}
        </div>

        {selectedScope && (
          <div className={styles.languageScopeMetadata} aria-live="polite">
            <span>{selectedScope.label}</span>
            <span>{selectedScope.repositoriesAnalyzed} public repositories</span>
            <span>{visibleLanguages.length} languages</span>
            <span>{selectedScope.repositoriesWithoutLanguage} without detected languages</span>
            <span>{selectedScope.repositoriesWithDetailedLanguageData} detailed language lookups</span>
          </div>
        )}

        {selectedScope && selectedScope.repositoriesWithDetailedLanguageData < selectedScope.repositoriesAnalyzed && (
          <p className={styles.languageDataNotice} role="status">
            Detailed language data is unavailable for {selectedScope.repositoriesAnalyzed - selectedScope.repositoriesWithDetailedLanguageData} repositories. Their primary language is shown where GitHub provided it, so secondary languages may be missing.
          </p>
        )}

        <div
          ref={stageRef}
          className={styles.treemapStage}
          role="group"
          aria-label={`Language distribution by public repository uses for ${selectedScope?.label ?? 'all sources'}`}
        >
          {tiles.map((tile, tileIndex) => {
            const { language } = tile;
            const tileWidth = tile.width;
            const tileHeight = tile.height;
            const compact = tileWidth < 138 || tileHeight < 82;
            const showName = tileWidth >= 62 && tileHeight >= 38;
            const groupedLanguages = language.groupedLanguages;
            const tooltipId = `language-repositories-${language.name.replace(/[^a-zA-Z0-9_-]/g, '-')}-${tileIndex}`;

            return (
              <div
                key={language.name}
                className={styles.treemapTileWrapper}
                style={{
                  left: `${(tile.x / dimensions.width) * 100}%`,
                  top: `${(tile.y / dimensions.height) * 100}%`,
                  width: `${(tile.width / dimensions.width) * 100}%`,
                  height: `${(tile.height / dimensions.height) * 100}%`,
                  '--language-color': language.color,
                } as CSSProperties}
                data-tooltip-horizontal={tile.x + tile.width / 2 > dimensions.width / 2 ? 'right' : 'left'}
                data-tooltip-vertical={tile.y + tile.height / 2 > dimensions.height / 2 ? 'above' : 'below'}
                role="group"
                tabIndex={0}
                aria-describedby={tooltipId}
                aria-label={groupedLanguages
                  ? `${formatPercentage(language.percentage)} across ${language.repositoryCount} public repositories in ${groupedLanguages.length} smaller languages. Focus for the language breakdown.`
                  : `${language.name}, ${formatPercentage(language.percentage)}, used in ${language.repositoryCount} public repositories. Focus to browse repositories.`}
              >
                <div className={`${styles.treemapTile} ${compact ? styles.treemapTileCompact : ''}`}>
                  {showName && (
                    <span className={styles.treemapLanguageName}>
                      {groupedLanguages ? 'Other' : compact ? language.name.slice(0, 2) : language.name}
                    </span>
                  )}
                  {!compact && (
                    <>
                      <span className={styles.treemapPercentage}>{formatPercentage(language.percentage)}</span>
                      <span className={styles.treemapRepoCount}>
                        {groupedLanguages ? `${groupedLanguages.length} languages` : `${language.repositoryCount} repos`}
                      </span>
                    </>
                  )}
                </div>

                <div
                  id={tooltipId}
                  className={styles.languageTooltip}
                  role="group"
                  aria-label={groupedLanguages ? 'Smaller language breakdown' : `${language.name} repositories`}
                >
                  <div className={styles.languageTooltipHeader}>
                    <strong>{language.name}</strong>
                    <span>{formatPercentage(language.percentage)} · {language.repositoryCount} repos</span>
                  </div>
                  {groupedLanguages ? (
                    <>
                      <div className={styles.languageTooltipSubhead}>
                        {groupedLanguages.length} smaller languages · repositories for each language are listed below
                      </div>
                      <ul className={styles.languageBreakdownList}>
                        {groupedLanguages.map((groupedLanguage) => (
                          <li key={groupedLanguage.name}>
                            <span>{groupedLanguage.name}</span>
                            <span>{formatPercentage(groupedLanguage.percentage)} · {groupedLanguage.repositoryCount} repos</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <>
                      <div className={styles.languageTooltipSubhead}>
                        Used in {language.repositoryCount} {language.repositoryCount === 1 ? 'public repository' : 'public repositories'}
                      </div>
                      {language.repositories.length > 0 ? (
                        <ul className={styles.languageTooltipRepos}>
                          {language.repositories.map((repositoryId) => {
                            const repositoryName = repositoryNames.get(repositoryId);
                            return (
                              <li key={repositoryId}>
                                <a href={`https://github.com/${repositoryName ?? ''}`} target="_blank" rel="noopener noreferrer">
                                  <span>{repositoryName ?? 'Repository unavailable'}</span>
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className={styles.languageTooltipEmpty}>Repository details are unavailable.</p>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.languageDirectory}>
        <h3 className={styles.languageDirectoryTitle}>Browse by language</h3>
        <div className={styles.languageDirectoryGrid}>
          {visibleLanguages.map((language) => (
            <details
              key={language.name}
              className={styles.languageDetails}
              style={{ '--language-color': language.color } as CSSProperties}
            >
              <summary className={styles.languageSummary}>
                <span className={styles.languageIcon} />
                <span className={styles.languageSummaryName}>{language.name}</span>
                <span className={styles.languagePercentage}>{formatPercentage(language.percentage)}</span>
                <span className={styles.languageRepoCount}>{language.repositoryCount} repos</span>
              </summary>
              <div className={styles.languageDetailsBody}>
                <div className={styles.languageBytes}>{language.repositoryCount} public repositories use this language.</div>
                {language.repositories.length > 0 ? (
                  <ul className={styles.languageRepoList}>
                    {language.repositories.map((repositoryId) => {
                      const repositoryName = repositoryNames.get(repositoryId);
                      return (
                        <li key={repositoryId}>
                          <a href={`https://github.com/${repositoryName ?? ''}`} target="_blank" rel="noopener noreferrer">
                            <span>{repositoryName ?? 'Repository unavailable'}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className={styles.languageTooltipEmpty}>Repository details are unavailable.</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
};

export default LanguageTreemap;
