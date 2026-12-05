import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { VscInfo } from 'react-icons/vsc';
import ProjectCard from '@/components/ProjectCard';
import SoftwareInfoPopup from '@/components/SoftwareInfoPopup';
import LightModeInfoPopup from '@/components/LightModeInfoPopup';
import { projects, categoryConfig, projectSubsectionConfig, ProjectCategory } from '@/data/projects';
import { useLanguage } from '@/contexts/LanguageContext';
import { filterEngineeringProjects } from '@/data/engineeringWorkbench';

import styles from '@/styles/ProjectsPage.module.css';

const ProjectsPage = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const projectFilter = typeof router.query.filter === 'string' ? router.query.filter : '';
  const [showSoftwareInfo, setShowSoftwareInfo] = useState(false);
  const [showLightModeInfo, setShowLightModeInfo] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    const checkLightMode = () => {
      const theme = localStorage.getItem('theme') || 'ayu-dark';
      setIsLightMode(theme === 'light');
    };

    checkLightMode();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme') {
        checkLightMode();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('themeChanged', checkLightMode);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('themeChanged', checkLightMode);
    };
  }, []);

  // Group projects by category
  const allowedSlugs = projectFilter
    ? new Set(filterEngineeringProjects(projectFilter).map((project) => project.id))
    : null;
  const groupedProjects = projects.reduce((acc, project) => {
    if (allowedSlugs && !allowedSlugs.has(project.slug)) return acc;
    if (!acc[project.category]) {
      acc[project.category] = [];
    }
    acc[project.category].push(project);
    return acc;
  }, {} as Record<ProjectCategory, typeof projects>);

  // Sort projects within each category by year (oldest to newest)
  Object.keys(groupedProjects).forEach((category) => {
    groupedProjects[category as ProjectCategory].sort((a, b) => a.year - b.year);
  });

  // Define category order: Hardware first, then Eleven October, then Ragastra, then Software (exclude CREATIVE_LAB)
  const categoryOrder: ProjectCategory[] = ['HARDWARE_MODULES', 'COMMUNITY_PROJECT', 'RAGASTRA_PROJECT', 'SOFTWARE_SYSTEMS', 'MISC_LABS'];
  const categoryLabels: Record<ProjectCategory, string> = {
    HARDWARE_MODULES: 'projects.category.hardware',
    SOFTWARE_SYSTEMS: 'projects.category.software',
    MISC_LABS: 'projects.category.misc',
    COMMUNITY_PROJECT: 'projects.category.community',
    RAGASTRA_PROJECT: 'projects.category.ragastra',
    MINI_BUILDS: 'projects.category.miniBuilds',
    CREATIVE_LAB: 'projects.category.creativeLab',
  };

  return (
    <div className={styles.layout}>
      <h1 className={styles.pageTitle}>firmware.ino</h1>
      <p className={styles.pageSubtitle}>
        {t('projects.subtitle')}
      </p>

      {projectFilter && (
        <div className={styles.filterNotice} role="status">
          <span>{filterEngineeringProjects(projectFilter).length} projects matching “{projectFilter}”</span>
          <button type="button" onClick={() => void router.push('/projects')}>Show all projects</button>
        </div>
      )}

      {categoryOrder.map((category) => {
        const categoryProjects = groupedProjects[category];
        if (!categoryProjects || categoryProjects.length === 0) return null;
        
        const config = categoryConfig[category];
        const vigilProjects = category === 'HARDWARE_MODULES'
          ? categoryProjects.filter((project) => project.subsection === 'VIGIL_IOT')
          : [];
        const primaryProjects = category === 'HARDWARE_MODULES'
          ? categoryProjects.filter((project) => project.subsection !== 'VIGIL_IOT')
          : categoryProjects;
        
        return (
          <div key={category} className={styles.categorySection}>
            <div className={styles.categoryHeader}>
              <span className={styles.comment}>{config.title}</span>
              {config.link ? (
                <a
                  href={config.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.categoryLink}
                  style={{ color: config.color }}
                >
                  {t(categoryLabels[category], {}, config.titleHighlight)}
                </a>
              ) : (
                <span style={{ color: config.color }}>{t(categoryLabels[category], {}, config.titleHighlight)}</span>
              )}
              {category === 'SOFTWARE_SYSTEMS' && (
                <button
                  className={styles.infoButton}
                  onClick={() => setShowSoftwareInfo(true)}
                  aria-label={t('projects.softwareInfo')}
                  title={t('projects.softwareInfo')}
                >
                  <VscInfo />
                  <span className={styles.infoText}>{t('projects.softwareInfo')}</span>
                </button>
              )}
              {isLightMode && category === 'SOFTWARE_SYSTEMS' && (
                <button
                  className={styles.infoButton}
                  onClick={() => setShowLightModeInfo(true)}
                  aria-label={t('projects.lightModeInfo')}
                  title={t('projects.lightModeInfo')}
                >
                  <VscInfo />
                  <span className={styles.infoText}>{t('projects.lightModeInfo')}</span>
                </button>
              )}
            </div>
            <div className={styles.container}>
              {primaryProjects.map((project) => (
                <div key={project.slug} id={project.slug}>
                  <ProjectCard 
                    project={project} 
                    categoryConfig={config}
                    texturedBackground
                  />
                </div>
              ))}
            </div>
            {vigilProjects.length > 0 && (
              <section className={styles.projectSubsection} aria-label={`${projectSubsectionConfig.VIGIL_IOT.titleHighlight} projects`}>
                <div className={styles.categoryHeader}>
                  <span className={styles.comment}>{projectSubsectionConfig.VIGIL_IOT.title}</span>
                  <a
                    href={projectSubsectionConfig.VIGIL_IOT.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.categoryLink}
                    style={{ color: projectSubsectionConfig.VIGIL_IOT.color }}
                  >
                    {projectSubsectionConfig.VIGIL_IOT.titleHighlight}
                  </a>
                  {projectSubsectionConfig.VIGIL_IOT.dateRange && (
                    <span className={styles.categoryDate}>{projectSubsectionConfig.VIGIL_IOT.dateRange}</span>
                  )}
                </div>
                <div className={`${styles.container} ${styles.vigilContainer}`}>
                  {vigilProjects.map((project) => (
                    <div key={project.slug} id={project.slug}>
                      <ProjectCard
                        project={project}
                        categoryConfig={projectSubsectionConfig.VIGIL_IOT}
                        texturedBackground
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      })}
      
      {showSoftwareInfo && <SoftwareInfoPopup onClose={() => setShowSoftwareInfo(false)} />}
      {showLightModeInfo && <LightModeInfoPopup onClose={() => setShowLightModeInfo(false)} />}
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'Projects',
      ogDescription: 'Hardware modules, IoT systems, and software projects - ESP32, custom PCBs, dashboards, and more.'
    },
  };
}

export default ProjectsPage;
