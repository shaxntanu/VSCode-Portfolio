import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import { VscGithubInverted, VscCircuitBoard, VscMortarBoard, VscCode, VscSearch } from 'react-icons/vsc';
import { SiVercel, SiNotion, SiStreamlit } from 'react-icons/si';
import { AnimatePresence } from 'framer-motion';
import BOMViewer from '@/components/BOMViewer';
import { getProjectSkills, normalizeSkillName } from '@/utils/skillsMapper';

import { Project, CategoryConfig } from '@/types';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { getEngineeringEvidence } from '@/data/engineeringWorkbench';
import { useLanguage } from '@/contexts/LanguageContext';
import { ProjectCardTextureSurface } from '@/components/ProjectCardTexture';

import styles from '@/styles/ProjectCard.module.css';

// Jupyter notebook icon component
const JupyterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 128 128">
    <path fill="#F37626" d="M64.0 0C28.7 0 0 28.7 0 64.0s28.7 64.0 64.0 64.0 64.0-28.7 64.0-64.0S99.3 0 64.0 0zm0 8.0c30.9 0 56.0 25.1 56.0 56.0s-25.1 56.0-56.0 56.0S8.0 94.9 8.0 64.0 33.1 8.0 64.0 8.0z"/>
    <path fill="#F37626" d="M64.0 16.0c-26.5 0-48.0 21.5-48.0 48.0s21.5 48.0 48.0 48.0 48.0-21.5 48.0-48.0-21.5-48.0-48.0-48.0zm0 8.0c22.1 0 40.0 17.9 40.0 40.0s-17.9 40.0-40.0 40.0-40.0-17.9-40.0-40.0 17.9-40.0 40.0-40.0z"/>
    <path fill="#F37626" d="M64.0 32.0c-17.7 0-32.0 14.3-32.0 32.0s14.3 32.0 32.0 32.0 32.0-14.3 32.0-32.0-14.3-32.0-32.0-32.0zm0 8.0c13.3 0 24.0 10.7 24.0 24.0s-10.7 24.0-24.0 24.0-24.0-10.7-24.0-24.0 10.7-24.0 24.0-24.0z"/>
  </svg>
);

// Kaggle dataset icon component
const KaggleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 128 128">
    <path d="M0 0h128v128H0z" fill="none" />
    <path fill="#20beff" d="M21.139 76.066q-.054.219-.436.218h-4.849c-.291 0-.55-.126-.763-.381L7.083 65.715L4.85 67.841v7.9q0 .544-.544.544H.545Q0 76.286 0 75.741V39.73c0-.362.181-.55.544-.55h3.76q.545 0 .545.55v22.174l9.589-9.697q.381-.38.762-.382h5.013q.326.001.436.272c.073.219.06.381-.062.49L10.46 62.392l10.568 13.13q.219.22.111.545m19.641.218h-3.759q-.6.002-.599-.55v-.764q-2.398 1.797-6.156 1.798q-3.432-.001-5.94-2.124c-1.635-1.452-2.45-3.3-2.45-5.557q-.001-5.34 6.646-7.245q2.614-.764 7.9-1.308q.164-2.014-1.063-3.432q-1.227-1.417-3.569-1.417c-2.034 0-4.104.733-6.21 2.18q-.49.273-.709-.11l-1.955-2.777q-.272-.328.163-.763q4.195-2.888 8.716-2.888q3.488 0 5.94 1.635q3.597 2.397 3.596 7.68v15.09q0 .55-.55.551m-4.36-11.38q-5.339.547-7.3 1.418q-2.67 1.141-2.397 3.27q.163 1.197 1.199 1.933q1.035.736 2.397.843c2.542.183 4.583-.49 6.101-2.015zM63.59 85.736q-2.97 3.079-8.416 3.08q-3.162-.001-5.993-1.58a20 20 0 0 1-1.417-1.01a49 49 0 0 1-1.906-1.552q-.38-.325-.062-.817l2.566-2.566a.58.58 0 0 1 .437-.164a.55.55 0 0 1 .38.164q3.051 3.05 5.939 3.051c4.4 0 6.591-2.288 6.591-6.865v-2.833q-2.559 2.126-6.81 2.126q-5.284 0-8.28-3.977c-1.743-2.324-2.616-5.255-2.616-8.771q0-5.014 2.507-8.494c1.956-2.795 4.74-4.194 8.336-4.194q4.086 0 6.863 2.125v-1.09q0-.544.546-.545h3.76c.361 0 .55.183.55.546v24.352q0 5.935-2.97 9.014m-1.88-26.177q-1.362-3.486-6.319-3.487q-6.373.001-6.372 7.955q0 4.413 2.124 6.428q1.579 1.58 4.086 1.58c3.413 0 5.575-1.162 6.476-3.487zm27.5 26.184q-2.97 3.076-8.416 3.077q-3.161 0-5.994-1.579q-.599-.382-1.415-1.008a50 50 0 0 1-1.907-1.552q-.38-.326-.061-.818l2.566-2.566a.58.58 0 0 1 .436-.164a.55.55 0 0 1 .381.164q3.05 3.05 5.938 3.05q6.6 0 6.6-6.863V74.65c-1.71 1.416-3.973 2.124-6.81 2.124q-5.285 0-8.281-3.976c-1.744-2.324-2.616-5.255-2.616-8.771q0-5.013 2.505-8.493c1.956-2.796 4.741-4.195 8.336-4.195q4.087 0 6.864 2.125v-1.09q0-.543.546-.544h3.758c.363 0 .551.182.551.545v24.352q0 5.935-2.969 9.015m-1.88-26.177q-1.362-3.486-6.319-3.487q-6.374 0-6.374 7.954q0 4.414 2.125 6.427q1.579 1.582 4.086 1.581c3.412 0 5.575-1.162 6.475-3.486v-8.983zm13.184 16.717h-3.76c-.363 0-.55-.18-.55-.55V39.73c0-.362.182-.55.55-.55h3.76c.362 0 .55.182.55.55v36.012c0 .363-.182.55-.55.55m27.4-11.06q-.001.545-.544.546H109.68c.217 1.779.98 3.27 2.288 4.46q2.235 1.907 5.611 1.906c1.998 0 3.79-.562 5.394-1.688q.49-.33.817 0l2.566 2.615c.291.29.291.55 0 .762c-2.615 1.956-5.648 2.942-9.104 2.942q-5.557 0-9.262-3.704q-3.594-3.65-3.595-9.316q-.001-5.34 3.541-9.044q3.27-3.376 8.494-3.377q4.956 0 8.335 3.541q3.486 3.651 3.214 9.153zm-7.136-8.008c-1.234-1.125-2.724-1.69-4.462-1.69q-2.452 0-4.303 1.635c-1.851 1.635-2.016 2.506-2.341 4.25h13.129q-.056-2.506-2.017-4.195" />
  </svg>
);

interface ProjectCardProps {
  project: Project;
  categoryConfig: CategoryConfig;
  accented?: boolean;
  texturedBackground?: boolean;
}

const ProjectCard = ({ project, categoryConfig, accented = false, texturedBackground = true }: ProjectCardProps) => {
  const router = useRouter();
  const { t } = useLanguage();
  const [bomOpen, setBomOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'interface' | 'voltage'>('name');
  const [descriptionOverflows, setDescriptionOverflows] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const logos = Array.isArray(project.logo) ? project.logo : [project.logo];
  const accentColor = project.accentColor ?? categoryConfig.color;

  useEffect(() => {
    const descriptionElement = descriptionRef.current;
    if (!descriptionElement) return;

    const updateOverflowState = () => {
      setDescriptionOverflows(descriptionElement.scrollHeight > descriptionElement.clientHeight + 1);
    };

    updateOverflowState();

    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(updateOverflowState);
    observer.observe(descriptionElement);
    return () => observer.disconnect();
  }, [project.description]);
  
  // Handle navigation to main projects page
  const handleProjectReference = () => {
    if (project.projectReference) {
      // Navigate to projects page and scroll to the specific project
      router.push(`/projects`).then(() => {
        // Wait for navigation to complete, then scroll to the project
        setTimeout(() => {
          const element = document.getElementById(project.projectReference!);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      });
    }
  };

  if (project.isComingSoon) {
    return (
      <article
        className={`${styles.card} ${styles.comingSoonCard}`}
        style={{ '--card-accent-color': accentColor } as React.CSSProperties}
        aria-label="Coming Soon"
      >
        {texturedBackground && <ProjectCardTextureSurface />}
        <div className={styles.comingSoonContent}>
          <h3 className={styles.comingSoonTitle}>Coming Soon</h3>
        </div>
      </article>
    );
  }
  
  // Determine which icon to show based on the link
  const getLinkIcon = () => {
    if (project.link === '#') return null;
    if (project.link.includes('github.com')) return <VscGithubInverted />;
    if (project.link.includes('vercel.app')) return <SiVercel />;
    if (project.link.includes('notion.site')) return <SiNotion />;
    return <VscCode />;
  };

  const getLinkLabel = () => {
    if (project.link.includes('github.com')) return 'GitHub';
    if (project.link.includes('vercel.app')) return t('ui.liveDemo');
    if (project.link.includes('notion.site')) return t('ui.viewProject');
    return t('ui.projectSite');
  };

  const categoryKey = project.affiliation === 'VIGIL' || project.subsection === 'VIGIL_IOT'
    ? 'projects.category.vigil'
    : ({
        FLAGSHIP_PROJECTS: 'projects.category.flagship',
        HARDWARE_MODULES: 'projects.category.hardware',
        SOFTWARE_SYSTEMS: 'projects.category.software',
        MISC_LABS: 'projects.category.misc',
        COMMUNITY_PROJECT: 'projects.category.community',
        RAGASTRA_PROJECT: 'projects.category.ragastra',
        MINI_BUILDS: 'projects.category.miniBuilds',
        CREATIVE_LAB: 'projects.category.creativeLab',
      } as const)[project.category];

  const getReportIcon = () => {
    if (!project.reportLink) return null;
    if (project.reportLink.includes('notion.site')) return <SiNotion />;
    return <SiNotion />; // default to Notion
  };

  const getCertificateIcon = () => {
    if (!project.certificateLink) return null;
    return <VscMortarBoard />; // Graduation cap icon for certificate
  };

  const getStreamlitIcon = () => {
    if (!project.streamlitLink) return null;
    return <SiStreamlit />; // Streamlit icon
  };

  const getNotebookIcon = () => {
    if (!project.notebookLink) return null;
    return <JupyterIcon />; // Jupyter notebook icon
  };

  const getDatasetIcon = () => {
    if (!project.datasetLink) return null;
    return <KaggleIcon />; // Kaggle dataset icon
  };

  const linkIcon = getLinkIcon();
  const reportIcon = getReportIcon();
  const certificateIcon = getCertificateIcon();
  const streamlitIcon = getStreamlitIcon();
  const notebookIcon = getNotebookIcon();
  const datasetIcon = getDatasetIcon();
  const hasCaseStudy = Boolean(projectCaseStudies[project.slug]);
  const hasEvidence = getEngineeringEvidence(project.slug).length > 0;
  
  return (
    <div
      className={`${styles.card} ${accented ? styles.accentedCard : ''}`}
      style={{
        '--card-accent-color': accentColor,
      } as React.CSSProperties}
    >
      <div className={styles.cardGlow}></div>
      {texturedBackground && <ProjectCardTextureSurface />}
      <div className={styles.content}>
        <div className={styles.logoWrapper}>
          {logos.map((logo, index) => (
            <Image
              key={index}
              src={logo}
              alt={`${project.title} logo ${index + 1}`}
              width={24}
              height={24}
              className={`${styles.logo} ${logo.includes('espressif_icon.svg') ? styles.espressifLogo : ''}`}
            />
          ))}
        </div>
        <div 
          className={styles.categoryBadge}
          style={{ backgroundColor: accentColor }}
        >
          {project.affiliation ?? t(categoryKey, {}, project.subsection ? project.subsection.replace('_', ' ') : project.category.replace('_', ' '))}
        </div>
        <h3 className={styles.title} style={{ color: accentColor }}>
          {project.title}
        </h3>
        <p className={styles.dateRange}>{project.dateRange}</p>
        <p
          ref={descriptionRef}
          className={`${styles.description} ${descriptionOverflows ? styles.scrollableDescription : ''}`}
        >
          {t(`project.${project.slug}.description`, {}, project.description)}
        </p>
        
        {/* Video Embed */}
        {project.videoEmbed && (
          <div className={styles.videoEmbed}>
            <iframe
              width="100%"
              height="315"
              src={project.videoEmbed}
              title={project.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        )}
        
        {/* Skill Tags */}
        {(() => {
          const skills = getProjectSkills(project.slug);
          if (skills.length === 0) return null;
          
          return (
            <div className={styles.skillTags}>
              {skills.map((skill, index) => (
                <Link
                  key={index}
                  href={`/skillmatrix?skill=${encodeURIComponent(skill.name)}`}
                  className={styles.skillTag}
                  style={{ 
                    backgroundColor: `${skill.color}20`,
                    color: skill.color,
                    borderColor: `${skill.color}40`
                  }}
                  title={`See projects using ${normalizeSkillName(skill.name)}`}
                >
                  {normalizeSkillName(skill.name)}
                </Link>
              ))}
            </div>
          );
        })()}
        
        {(hasEvidence || hasCaseStudy || linkIcon || project.repositoryUrl || reportIcon || certificateIcon || streamlitIcon || notebookIcon || datasetIcon || project.projectReference || (project.components && project.components.length > 0)) && (
          <div className={styles.linkIcons}>
            {hasEvidence && (
              <Link
                href={`/evidence/${project.slug}`}
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.inspectEvidence', {}, 'Inspect engineering evidence')}
              >
                <VscSearch aria-hidden="true" />
                <span>{t('ui.inspectEvidence', {}, 'Inspect evidence')}</span>
              </Link>
            )}
            {hasCaseStudy && (
              <Link
                href={`/projects/${project.slug}`}
                className={styles.iconLink}
                style={{ color: accentColor }}
              >
                <VscCode aria-hidden="true" />
                <span>{t('ui.caseStudy')}</span>
              </Link>
            )}
            {linkIcon && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={getLinkLabel()}
              >
                <span aria-hidden="true">{linkIcon}</span>
                <span>{getLinkLabel()}</span>
              </a>
            )}
            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.viewRepository')}
              >
                <VscGithubInverted aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            {streamlitIcon && (
              <a
                href={project.streamlitLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.openStreamlit')}
              >
                <span aria-hidden="true">{streamlitIcon}</span>
                <span>{t('ui.streamlit', {}, 'Streamlit app')}</span>
              </a>
            )}
            {notebookIcon && (
              <a
                href={project.notebookLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.openNotebook')}
              >
                <span aria-hidden="true">{notebookIcon}</span>
                <span>{t('ui.notebook', {}, 'Notebook')}</span>
              </a>
            )}
            {datasetIcon && (
              <a
                href={project.datasetLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.openDataset')}
              >
                <span aria-hidden="true">{datasetIcon}</span>
                <span>{t('ui.dataset', {}, 'Dataset')}</span>
              </a>
            )}
            {reportIcon && (
              <a
                href={project.reportLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.technicalReport')}
              >
                <span aria-hidden="true">{reportIcon}</span>
                <span>{t('ui.report', {}, 'Report')}</span>
              </a>
            )}
            {certificateIcon && (
              <a
                href={project.certificateLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.certificate')}
              >
                <span aria-hidden="true">{certificateIcon}</span>
                <span>{t('ui.certificate')}
                </span>
              </a>
            )}
            {project.projectReference && (
              <button
                onClick={handleProjectReference}
                className={styles.iconLink}
                style={{ color: accentColor }}
                title={t('ui.relatedProject')}
              >
                <VscCode aria-hidden="true" />
                <span>{t('ui.relatedProject')}</span>
              </button>
            )}
            {project.components && project.components.length > 0 && (
              <button
                onClick={() => setBomOpen(!bomOpen)}
                className={`${styles.iconLink} ${styles.bomButton}`}
                style={{ color: accentColor }}
                title={t('ui.billOfMaterials')}
                aria-expanded={bomOpen}
              >
                <VscCircuitBoard aria-hidden="true" />
                <span>{t('ui.billOfMaterials')}</span>
              </button>
            )}
          </div>
        )}

        {/* BOM Dropdown - toggled by button with closing animation */}
        <AnimatePresence mode="wait">
          {project.components && project.components.length > 0 && bomOpen && (
            <BOMViewer 
              components={project.components} 
              architecture={project.architecture}
              totalCost={project.totalCost}
              isInline={true}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
          )}
        </AnimatePresence>

        {/* Project Badge - College Project or Funded Prototype */}
        {project.fundedPrototype && (
          <div className={styles.fundedBadge}>
            <span className={styles.fundedBadgeText}>
              {project.badgeType === 'college' ? t('ui.collegeProject') : t('ui.fundedPrototype')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
