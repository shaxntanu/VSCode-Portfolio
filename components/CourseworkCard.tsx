import { VscGithubInverted, VscCode, VscCircuitBoard } from 'react-icons/vsc';
import { SiStreamlit } from 'react-icons/si';
import { CourseworkItem } from '@/types';
import { useRouter } from 'next/router';
import Image from 'next/image';

import styles from '@/styles/CourseworkCard.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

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

interface CourseworkCardProps {
  coursework: CourseworkItem;
}

// Technology color mapping based on existing skill data
const getTechColor = (tech: string): string => {
  const techColors: Record<string, string> = {
    // Languages & Frameworks
    'Python': '#3776ab',
    'Java': '#f89820',
    'Kotlin': '#7f52ff',
    'JavaScript': '#f7df1e',
    'MATLAB': '#e16737',
    'Verilog': '#00dc8c',
    'HDL': '#00dc8c',
    
    // Development Tools
    'Android Studio': '#3ddc84',
    'OpenCV': '#5c3ee8',
    'NumPy': '#4dabcf',
    'Matplotlib': '#11557c',
    'Pandas': '#e70488',
    'Jupyter': '#f37626',
    
    // Areas & Technologies
    'Machine Learning': '#ff6b6b',
    'Digital Logic': '#a078ff',
    'Image Processing': '#2196f3',
    'Physics Simulation': '#9c27b0',
    'Data Science': '#ff9800',
    'Linear Programming': '#4caf50',
    'Optimization': '#ff5722',
    'Hardware Design': '#ff8c50',
    'XML': '#ff6600',
    
    // Default
    'default': '#64748b'
  };
  
  return techColors[tech] || techColors['default'];
};

const getYearColor = (year: number): string => {
  const yearColors = {
    1: '#00dc8c', // Green (Mint)
    2: '#00d4ff', // Cyan
    3: '#ff4757', // Red
    4: '#ffa502'  // Orange
  };
  return yearColors[year as keyof typeof yearColors] || '#64748b';
};

const CourseworkCard = ({ coursework }: CourseworkCardProps) => {
  const router = useRouter();
  const { t } = useLanguage();
  const yearColor = getYearColor(coursework.year);
  const logos = coursework.logo ? (Array.isArray(coursework.logo) ? coursework.logo : [coursework.logo]) : [];
  const linkedProjectDescription = coursework.projectReference
    ? t(`project.${coursework.projectReference}.description`, {}, coursework.description)
    : coursework.description;
  const description = t(`coursework.${coursework.slug}.description`, {}, linkedProjectDescription);

  const handleProjectReference = () => {
    if (coursework.projectReference) {
      // Navigate to projects page and scroll to the specific project
      router.push(`/projects`).then(() => {
        // Wait for navigation to complete, then scroll to the project
        setTimeout(() => {
          const element = document.getElementById(coursework.projectReference!);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      });
    }
  };

  const handleCircuitReference = () => {
    if (coursework.circuitReference) {
      // Navigate to circuits page and scroll to the specific circuit
      router.push(`/circuits`).then(() => {
        // Wait for navigation to complete, then scroll to the circuit
        setTimeout(() => {
          const element = document.getElementById(coursework.circuitReference!);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      });
    }
  };

  const renderTechTags = () => {
    // Show only 4 most relevant technologies to keep it clean
    const displayTechs = coursework.technologies.slice(0, 4);
    
    return (
      <div className={styles.techTags}>
        {displayTechs.map((tech, index) => (
          <span
            key={index}
            className={styles.techTag}
            style={{ 
              backgroundColor: `${getTechColor(tech)}20`,
              color: getTechColor(tech),
              borderColor: `${getTechColor(tech)}40`
            }}
          >
            {tech}
          </span>
        ))}
        {coursework.technologies.length > 4 && (
          <span className={styles.techTag} style={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 255, 255, 0.6)',
            borderColor: 'rgba(255, 255, 255, 0.2)'
          }}>
            +{coursework.technologies.length - 4}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      className={styles.card}
      style={{
        '--card-accent-color': yearColor,
      } as React.CSSProperties}
    >
      <div className={styles.content}>
        {/* Year badge */}
        <div 
          className={styles.yearBadge}
          style={{ backgroundColor: yearColor }}
        >
          {t('coursework.yearLabel', { year: coursework.year }, `YEAR ${coursework.year}`)}
        </div>

        {coursework.csMinorSemester && (
          <div className={styles.csMinorBadge}>
            {t('coursework.csMinorBadge', { semester: coursework.csMinorSemester }, `CS MINOR · SEM ${coursework.csMinorSemester}`)}
          </div>
        )}
        
        {/* Title */}
        <h3 className={styles.title} style={{ color: yearColor }}>
          {coursework.title}
        </h3>
        
        {/* Type and Subject */}
        <div className={styles.metaInfo}>
          <span className={styles.type}>{t(`coursework.type.${coursework.type}`, {}, coursework.type)}</span>
          {coursework.subject && (
            <>
              <span className={styles.separator}>•</span>
              <span className={styles.subject}>{coursework.subject}</span>
            </>
          )}
        </div>
        
        {/* Area */}
        <p className={styles.area}>{t(`coursework.area.${coursework.area}`, {}, coursework.area)}</p>
        
        {/* Description */}
        <p className={styles.description}>{description}</p>
        
        {/* Technology tags */}
        {renderTechTags()}
        
        {/* Action buttons - icon-only style like ProjectCard */}
        <div className={styles.actionButtons}>
          {/* Repository button */}
          <a
            href={coursework.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primaryButton}
            style={{ color: yearColor }}
            title={t('ui.viewRepository')}
          >
            <VscGithubInverted />
          </a>
          
          {/* Streamlit button */}
          {coursework.streamlitLink && (
            <a
              href={coursework.streamlitLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryButton}
              style={{ color: yearColor }}
              title={t('ui.openStreamlit')}
            >
              <SiStreamlit />
            </a>
          )}
          
          {/* Notebook button */}
          {coursework.notebookLink && (
            <a
              href={coursework.notebookLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryButton}
              style={{ color: yearColor }}
              title={t('ui.openNotebook')}
            >
              <JupyterIcon />
            </a>
          )}
          
          {/* Dataset button */}
          {coursework.datasetLink && (
            <a
              href={coursework.datasetLink}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryButton}
              style={{ color: yearColor }}
              title={t('ui.openDataset')}
            >
              <KaggleIcon />
            </a>
          )}
          
          {/* Project reference button */}
          {coursework.projectReference && (
            <button
              onClick={handleProjectReference}
              className={styles.secondaryButton}
              style={{ color: yearColor }}
              title={t('coursework.openProject')}
            >
              <VscCode />
            </button>
          )}

          {/* Circuit reference button */}
          {coursework.circuitReference && (
            <button
              onClick={handleCircuitReference}
              className={styles.secondaryButton}
              style={{ color: yearColor }}
              title={t('coursework.openCircuit')}
            >
              <VscCircuitBoard />
            </button>
          )}
        </div>
      </div>

      {/* Logo wrapper - positioned in bottom right corner */}
      {logos.length > 0 && (
        <div className={styles.logoWrapper}>
          {logos.map((logo, index) => (
            <Image
              key={index}
              src={logo}
              alt="Technology Logo"
              width={24}
              height={24}
              className={styles.logo}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseworkCard;
