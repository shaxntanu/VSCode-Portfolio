import Link from 'next/link';
import { VscArrowLeft, VscCircuitBoard, VscLinkExternal, VscSourceControl } from 'react-icons/vsc';
import type { EngineeringEvidence } from '@/data/engineeringWorkbench';
import type { Component } from '@/types';
import styles from '@/styles/EngineeringEvidence.module.css';

export interface EvidenceProject {
  id: string;
  title: string;
  category: string;
  dateRange: string;
  description: string;
  repositoryUrl?: string;
  skills: string[];
}

export interface EngineeringEvidenceViewProps {
  project: EvidenceProject;
  evidence: EngineeringEvidence[];
  selectedCategory?: EngineeringEvidence['category'] | null;
  isSecondary?: boolean;
}
const categoryTitles: Record<EngineeringEvidence['category'], string> = {
  overview: 'Overview',
  architecture: 'System architecture and design',
  hardware: 'Hardware',
  firmware: 'Firmware and source',
  source: 'Source repositories',
  validation: 'Testing and validation',
  documentation: 'Technical documentation',
  demo: 'Demonstrations and related material',
};

export const engineeringEvidenceCategories = Object.keys(categoryTitles) as EngineeringEvidence['category'][];

const provenanceTitles: Record<EngineeringEvidence['provenance'], string> = {
  documented: 'Documented',
  simulated: 'Simulated',
  measured: 'Measured',
  'physically-validated': 'Physically validated',
  photographed: 'Photographed',
  'external-reference': 'External reference',
};

const EvidenceSource = ({ item }: { item: EngineeringEvidence }) => {
  if (!item.href) return <span className={styles.sourceLabel}>{item.sourceLabel}</span>;

  const isExternal = /^https?:\/\//i.test(item.href);
  if (isExternal) {
    return (
      <a className={styles.sourceLink} href={item.href} target="_blank" rel="noopener noreferrer">
        <span>{item.sourceLabel}</span>
        <VscLinkExternal aria-hidden="true" />
      </a>
    );
  }

  return <Link className={styles.sourceLink} href={item.href}>{item.sourceLabel}</Link>;
};

const ComponentInventory = ({ components }: { components: Component[] }) => (
  <div className={styles.componentGrid}>
    {components.map((component, index) => (
      <article className={styles.component} key={`${component.name}-${index}`}>
        <div className={styles.componentHeader}>
          <h4>{component.name}</h4>
          <span>×{component.quantity}</span>
        </div>
        <p>{component.role}</p>
        <dl>
          <div><dt>Interface</dt><dd>{component.interface}</dd></div>
          <div><dt>Voltage</dt><dd>{component.voltage}</dd></div>
          {component.price && <div><dt>Listed price</dt><dd>{component.price}</dd></div>}
        </dl>
        {component.notes && <small>{component.notes}</small>}
      </article>
    ))}
  </div>
);

const EngineeringEvidenceView = ({ project, evidence, selectedCategory = null, isSecondary = false }: EngineeringEvidenceViewProps) => {
  const categoryOrder = engineeringEvidenceCategories;

  return (
    <main className={styles.page} data-secondary-view={isSecondary || undefined}>
      <Link href="/projects" className={styles.backLink}>
        <VscArrowLeft aria-hidden="true" />
        <span>All projects</span>
      </Link>

      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>ENGINEERING EVIDENCE / {project.category}</p>
          <h1>{project.title}</h1>
          <p className={styles.description}>{project.description}</p>
          <div className={styles.meta}><span>{project.dateRange}</span></div>
        </div>
        <nav className={styles.heroLinks} aria-label={`${project.title} resources`}>
          {project.repositoryUrl && (
            <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
              <VscSourceControl aria-hidden="true" />
              Source repository
            </a>
          )}
          <Link href={`/engineering?project=${encodeURIComponent(project.id)}`}>
            <VscSourceControl aria-hidden="true" />
            Engineering history
          </Link>
        </nav>
      </header>

      {project.skills.length > 0 && (
        <section className={styles.skills} aria-labelledby="skills-heading">
          <h2 id="skills-heading">Applied skills</h2>
          <div className={styles.skillList}>
            {project.skills.map((skill) => (
              <Link key={skill} href={`/skillmatrix?skill=${encodeURIComponent(skill)}`}>
                {skill}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className={styles.notice}>
        Evidence below is limited to material present in the portfolio record or linked project sources.
        Missing categories are omitted instead of being inferred.
      </div>

      {evidence.length === 0 && (
        <div className={styles.emptyState} role="status">
          <h2>Engineering evidence is not available yet</h2>
          <p>This project does not currently have a linked report, repository, or documented technical artifact in the portfolio.</p>
        </div>
      )}

      {categoryOrder.map((category) => {
        const items = evidence.filter((item) => item.category === category);
        if (items.length === 0) return null;

        return (
          <section className={`${styles.section} ${selectedCategory === category ? styles.selectedEvidenceSection : ''}`} key={category} aria-labelledby={`evidence-${category}`}>
            <div className={styles.sectionHeading}>
              <span className={styles.sectionIndex}>{String(categoryOrder.indexOf(category) + 1).padStart(2, '0')}</span>
              <h2 id={`evidence-${category}`}>{categoryTitles[category]}</h2>
            </div>

            <div className={`${styles.evidenceGrid} ${category === 'hardware' ? styles.hardwareEvidenceGrid : ''}`}>
              {items.map((item) => (
                <article className={styles.evidenceCard} key={item.id} id={item.id}>
                  <div className={styles.evidenceTopline}>
                    {category === 'hardware' && <VscCircuitBoard aria-hidden="true" />}
                    <span className={styles.provenance}>{provenanceTitles[item.provenance]}</span>
                  </div>
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                  {item.components && <ComponentInventory components={item.components} />}
                  <EvidenceSource item={item} />
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <footer className={styles.footer}>
        <Link href={`/projects/${project.id}`}>Open project case study</Link>
        <Link href="/projects">Back to projects</Link>
      </footer>
    </main>
  );
};


export default EngineeringEvidenceView;

\n