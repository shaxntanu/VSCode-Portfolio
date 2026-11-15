import { useState, useEffect } from 'react';
import { VscInfo } from 'react-icons/vsc';
import ProjectCard from '@/components/ProjectCard';
import SoftwareInfoPopup from '@/components/SoftwareInfoPopup';
import LightModeInfoPopup from '@/components/LightModeInfoPopup';
import { projects, categoryConfig, projectSubsectionConfig, ProjectCategory } from '@/data/projects';

import styles from '@/styles/ProjectsPage.module.css';

const ProjectsPage = () => {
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
  const groupedProjects = projects.reduce((acc, project) => {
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

  return (
    <div className={styles.layout}>
      <h1 className={styles.pageTitle}>firmware.ino</h1>
      <p className={styles.pageSubtitle}>
        A collection of hardware and software projects spanning embedded systems, IoT devices, and intelligent applications. From environmental monitoring stations and navigation systems to AI-powered chatbots and web dashboards, each project represents hands-on engineering work across the full technology stack.
      </p>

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
                  {config.titleHighlight}
                </a>
              ) : (
                <span style={{ color: config.color }}>{config.titleHighlight}</span>
              )}
              {category === 'SOFTWARE_SYSTEMS' && (
                <button
                  className={styles.infoButton}
                  onClick={() => setShowSoftwareInfo(true)}
                  aria-label="Why these projects info"
                  title="Click for more info"
                >
                  <VscInfo />
                  <span className={styles.infoText}>Why These Projects?</span>
                </button>
              )}
              {isLightMode && category === 'SOFTWARE_SYSTEMS' && (
                <button
                  className={styles.infoButton}
                  onClick={() => setShowLightModeInfo(true)}
                  aria-label="About Light Mode info"
                  title="Click for more info"
                >
                  <VscInfo />
                  <span className={styles.infoText}>About Light Mode</span>
                </button>
              )}
            </div>
            <div className={styles.container}>
              {primaryProjects.map((project) => (
                <div key={project.slug} id={project.slug}>
                  <ProjectCard 
                    project={project} 
                    categoryConfig={config}
                  />
                </div>
              ))}
            </div>
            {vigilProjects.length > 0 && (
              <section className={styles.projectSubsection} aria-label="VIGIL IoT projects">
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
