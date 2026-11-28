import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  VscAccount,
  VscSettings,
  VscMail,
  VscGithubAlt,
  VscCode,
  VscFiles,
  VscEdit,
  VscMenu,
  VscSourceControl,
} from 'react-icons/vsc';
import { useFolderContext } from '@/contexts/FolderContext';
import { getBadgeForPath, formatBadgeCount } from '@/data/badges';
import { useLanguage } from '@/contexts/LanguageContext';

import styles from '@/styles/Sidebar.module.css';

const sidebarTopItems = [
  { Icon: VscFiles, path: '/', labelKey: 'nav.label.explorer' },
  { Icon: VscGithubAlt, path: '/github', labelKey: 'meta.title.github' },
  { Icon: VscCode, path: '/projects', labelKey: 'nav.label.projects' },
  { Icon: VscEdit, path: '/publications', labelKey: 'nav.label.publications' },
  { Icon: VscSourceControl, path: '/engineering', labelKey: 'nav.label.engineering' },
  { Icon: VscMail, path: '/contact', labelKey: 'nav.label.contact' },
];

const sidebarBottomItems = [
  { Icon: VscAccount, path: '/about', labelKey: 'nav.label.about' },
  { Icon: VscSettings, path: '/settings', labelKey: 'nav.label.settings' },
];

const Sidebar = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const { mobileMenuOpen, setMobileMenuOpen } = useFolderContext();
  const [githubRepoCount, setGithubRepoCount] = useState<number>(0);

  useEffect(() => {
    // Fetch GitHub repo count
    const fetchGitHubRepoCount = async () => {
      try {
        const response = await fetch('https://api.github.com/users/shaxntanu');
        if (!response.ok) return;
        const data: unknown = await response.json();
        if (data && typeof data === 'object' && 'public_repos' in data && typeof data.public_repos === 'number' && Number.isInteger(data.public_repos)) {
          setGithubRepoCount(data.public_repos);
        }
      } catch (error) {
        console.error('Failed to fetch GitHub repo count:', error);
      }
    };

    fetchGitHubRepoCount();
  }, []);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        {sidebarTopItems.map(({ Icon, path, labelKey }) => {
          const badge = getBadgeForPath(path);
          // Use dynamic GitHub count if it's the GitHub path
          const badgeCount = path === '/github' && githubRepoCount > 0 
            ? githubRepoCount 
            : badge?.count || 0;
          
          return (
            <Link href={path} key={path} aria-label={t(labelKey, {}, path === '/engineering' ? 'Engineering history' : undefined)} title={t(labelKey, {}, path === '/engineering' ? 'Engineering history' : undefined)}>
              <div
                className={`${styles.iconContainer} ${
                  router.pathname === path && styles.active
                }`}
              >
                {path === '/' ? (
                  <Image
                    src="/icons/files_green.svg"
                    alt={t('nav.label.explorer')}
                    width={16}
                    height={16}
                    className={styles.icon}
                  />
                ) : (
                  <Icon
                    size={16}
                    fill={
                      router.pathname === path
                        ? 'rgb(225, 228, 232)'
                        : 'rgb(106, 115, 125)'
                    }
                    className={styles.icon}
                  />
                )}
                {badge && badge.show && badgeCount > 0 && (
                  <span className={styles.badge}>{formatBadgeCount(badgeCount)}</span>
                )}
              </div>
            </Link>
          );
        })}
        <div className={styles.mobileMenuBtn} role="button" tabIndex={0} aria-label={t('shell.explorer')} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setMobileMenuOpen(!mobileMenuOpen); } }}>
          <VscMenu
            size={16}
            fill="rgb(106, 115, 125)"
            className={styles.icon}
          />
        </div>
      </div>
      <div className={styles.sidebarBottom}>
        {sidebarBottomItems.map(({ Icon, path, labelKey }) => (
          <div className={styles.iconContainer} key={path}>
            <Link href={path} aria-label={t(labelKey)} title={t(labelKey)}>
              <Icon
                fill={
                  router.pathname === path
                    ? 'rgb(225, 228, 232)'
                    : 'rgb(106, 115, 125)'
                }
                className={styles.icon}
              />
            </Link>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
