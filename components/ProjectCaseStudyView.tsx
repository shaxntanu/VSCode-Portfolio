import Link from 'next/link';
import Image from 'next/image';
import { VscArrowLeft, VscArrowRight, VscCircuitBoard, VscLinkExternal, VscSplitHorizontal } from 'react-icons/vsc';
import { categoryConfig } from '@/data/projects';
import { getEngineeringProject } from '@/data/engineeringWorkbench';
import type { Project } from '@/types';
import type { ProjectCaseStudy } from '@/data/projectCaseStudies';
import styles from '@/styles/ProjectCaseStudy.module.css';

export interface ProjectCaseStudyViewProps {
  project: Project;
  caseStudy: ProjectCaseStudy;
  onOpenEvidenceToSide?: () => void;
  onOpenHistoryToSide?: () => void;
  onOpenPortfolioToSide?: () => void;
  isSecondary?: boolean;
}
const ProjectCaseStudyView = ({ project, caseStudy, onOpenEvidenceToSide, onOpenHistoryToSide, onOpenPortfolioToSide, isSecondary = false }: ProjectCaseStudyViewProps) => {
  const mappedSkills = getEngineeringProject(project.slug)?.skills ?? [];
  const appliedSkills = mappedSkills.length > 0 ? mappedSkills : project.skills ?? [];
  const repositoryUrl = project.repositoryUrl ?? (project.link.includes('github.com') ? project.link : undefined);
  const projectSiteUrl = project.link && project.link !== '#' && project.link !== repositoryUrl ? project.link : undefined;
  const architectureSteps = project.architecture
    ?.split('→')
    .map((step) => step.trim())
    .filter(Boolean) ?? [];

  return (
    <main className={styles.page} data-secondary-view={isSecondary || undefined}>
      <Link href="/projects" className={styles.backLink}>
        <VscArrowLeft aria-hidden="true" />
        <span>All projects</span>
      </Link>

      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            {categoryConfig[project.category].titleHighlight.replace(/_/g, ' ')} · Case study
          </p>
          <h1>{project.title}</h1>
          <p className={styles.description}>{caseStudy.overview}</p>
          <div className={styles.meta}>
            <span>{project.dateRange}</span>
          </div>
        </div>
        <nav className={styles.resourceLinks} aria-label={`${project.title} links`}>
          {repositoryUrl && (
            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
              <VscLinkExternal aria-hidden="true" />
              GitHub repository
            </a>
          )}
          {projectSiteUrl && (
            <a href={projectSiteUrl} target="_blank" rel="noopener noreferrer">
              <VscLinkExternal aria-hidden="true" />
              Live project
            </a>
          )}
          {project.reportLink && (
            <a href={project.reportLink} target="_blank" rel="noopener noreferrer">
              <VscLinkExternal aria-hidden="true" />
              Technical report
            </a>
          )}
          <Link href={`/evidence/${project.slug}`}>
            <VscCircuitBoard aria-hidden="true" />
            Engineering evidence
          </Link>
          {onOpenEvidenceToSide && (
            <button type="button" onClick={onOpenEvidenceToSide} aria-label={`Open ${project.title} engineering evidence to side`}>
              <VscSplitHorizontal aria-hidden="true" />
              Open evidence to side
            </button>
          )}
          {onOpenHistoryToSide && (
            <button type="button" onClick={onOpenHistoryToSide} aria-label={`Open ${project.title} source history to side`}>
              <VscSplitHorizontal aria-hidden="true" />
              Open history to side
            </button>
          )}
          {onOpenPortfolioToSide && (
            <button type="button" onClick={onOpenPortfolioToSide} aria-label="Open Engineering Portfolio PDF to side">
              <VscSplitHorizontal aria-hidden="true" />
              Open Engineering Portfolio to side
            </button>
          )}
        </nav>
      </header>

      {appliedSkills.length > 0 && (
        <section className={styles.skills} aria-labelledby="applied-skills-heading">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionIndex}>00</span>
            <div>
              <p className={styles.sectionKicker}>Project connections</p>
              <h2 id="applied-skills-heading">Applied skills</h2>
            </div>
          </div>
          <div className={styles.skillLinks}>
            {appliedSkills.map((skill) => <Link key={skill} href={`/skillmatrix?skill=${encodeURIComponent(skill)}`}>{skill}</Link>)}
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="architecture-heading">
        <div className={styles.sectionHeading}>
          <span className={styles.sectionIndex}>01</span>
          <div>
            <p className={styles.sectionKicker}>System map</p>
            <h2 id="architecture-heading">Architecture path</h2>
          </div>
        </div>
        <div className={styles.architecture}>
          {architectureSteps.map((step, index) => (
            <div className={styles.architectureStep} key={`${step}-${index}`}>
              <span className={styles.architectureNode}>{step}</span>
              {index < architectureSteps.length - 1 && (
                <VscArrowRight className={styles.architectureArrow} aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="design-heading">
        <div className={styles.sectionHeading}>
          <span className={styles.sectionIndex}>02</span>
          <div>
            <p className={styles.sectionKicker}>Engineering design</p>
            <h2 id="design-heading">Subsystem breakdown</h2>
          </div>
        </div>
        <div className={styles.designGrid}>
          {caseStudy.designSections.map((section) => (
            <article className={styles.designCard} key={section.title}>
              <h3>{section.title}</h3>
              <p>{section.description}</p>
            </article>
          ))}
        </div>
      </section>

      {project.components && project.components.length > 0 && (
        <section className={styles.section} aria-labelledby="hardware-heading">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionIndex}>03</span>
            <div>
              <p className={styles.sectionKicker}>Bill of materials</p>
              <h2 id="hardware-heading">Hardware inventory</h2>
            </div>
          </div>
          <div className={styles.inventoryIntro}>
            <VscCircuitBoard aria-hidden="true" />
            <span>{project.components.length} listed components</span>
            {project.totalCost && <strong>Estimated total: {project.totalCost}</strong>}
          </div>
          <div className={styles.componentGrid}>
            {project.components.map((component, index) => (
              <article className={styles.componentCard} key={`${component.name}-${index}`}>
                <div className={styles.componentTitle}>
                  <h3>{component.name}</h3>
                  <span>×{component.quantity}</span>
                </div>
                <p>{component.role}</p>
                <dl>
                  <div>
                    <dt>Interface</dt>
                    <dd>{component.interface}</dd>
                  </div>
                  <div>
                    <dt>Voltage</dt>
                    <dd>{component.voltage}</dd>
                  </div>
                  {component.price && (
                    <div>
                      <dt>Listed price</dt>
                      <dd>{component.price}</dd>
                    </div>
                  )}
                </dl>
                {component.notes && <small>{component.notes}</small>}
              </article>
            ))}
          </div>
        </section>
      )}

      {caseStudy.visualEvidence && caseStudy.visualEvidence.length > 0 && (
        <section className={styles.section} aria-labelledby="visual-evidence-heading">
          <div className={styles.sectionHeading}>
            <span className={styles.sectionIndex}>04</span>
            <div>
              <p className={styles.sectionKicker}>Bench photographs</p>
              <h2 id="visual-evidence-heading">Prototype in operation</h2>
            </div>
          </div>
          <div className={styles.visualGrid}>
            {caseStudy.visualEvidence.map((photo) => (
              <figure className={styles.visualCard} key={photo.src}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width ?? 1280}
                  height={photo.height ?? 963}
                  loading="lazy"
                  unoptimized
                  className={styles.visualImage}
                  style={{ aspectRatio: `${photo.width ?? 1280} / ${photo.height ?? 963}` }}
                />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <footer className={styles.footer}>
        <p>Explore the code and project documentation.</p>
        <div className={styles.resourceLinks}>
          {repositoryUrl && (
            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
              GitHub repository <VscLinkExternal aria-hidden="true" />
            </a>
          )}
          {projectSiteUrl && (
            <a href={projectSiteUrl} target="_blank" rel="noopener noreferrer">
              Live project <VscLinkExternal aria-hidden="true" />
            </a>
          )}
          {project.reportLink && (
            <a href={project.reportLink} target="_blank" rel="noopener noreferrer">
              Technical report <VscLinkExternal aria-hidden="true" />
            </a>
          )}
          <Link href="/projects">Back to projects</Link>
        </div>
      </footer>
    </main>
  );
};


export default ProjectCaseStudyView;

\n