import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { VscClose, VscFile, VscFilePdf, VscSourceControl } from 'react-icons/vsc';
import { projects } from '@/data/projects';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { getEngineeringProject } from '@/data/engineeringWorkbench';
import type { SecondaryEditorTarget } from '@/types/editor';
import { useLanguage } from '@/contexts/LanguageContext';
import styles from '@/styles/SecondaryEditor.module.css';

const ProjectCaseStudyView = dynamic(() => import('@/components/ProjectCaseStudyView'), { ssr: false });
const EngineeringEvidenceView = dynamic(() => import('@/components/EngineeringEvidenceView'), { ssr: false });
const SourceControl = dynamic(() => import('@/components/SourceControl/SourceControl'), { ssr: false });
const EngineeringPortfolioViewer = dynamic(() => import('@/components/EngineeringPortfolioViewer'), { ssr: false });

interface SecondaryEditorProps {
  target: SecondaryEditorTarget;
  onClose: () => void;
}

const SecondaryEditor = ({ target, onClose }: SecondaryEditorProps) => {
  const { t } = useLanguage();
  const project = target.projectId ? projects.find((entry) => entry.slug === target.projectId) : undefined;
  const caseStudy = target.projectId ? projectCaseStudies[target.projectId] : undefined;
  const evidenceProject = target.projectId ? getEngineeringProject(target.projectId) : undefined;

  let content: ReactNode;
  if (target.kind === 'project-case-study' && project && caseStudy) {
    content = <ProjectCaseStudyView project={project} caseStudy={caseStudy} isSecondary />;
  } else if (target.kind === 'engineering-evidence' && evidenceProject) {
    content = (
      <EngineeringEvidenceView
        project={{
          id: evidenceProject.id,
          title: evidenceProject.title,
          category: evidenceProject.category,
          dateRange: evidenceProject.dateRange,
          description: evidenceProject.description,
          ...(evidenceProject.repositoryUrl ? { repositoryUrl: evidenceProject.repositoryUrl } : {}),
          skills: evidenceProject.skills,
        }}
        evidence={evidenceProject.evidence}
        isSecondary
      />
    );
  } else if (target.kind === 'source-control') {
    content = <SourceControl initialProject={target.projectId} />;
  } else if (target.kind === 'engineering-portfolio') {
    content = <EngineeringPortfolioViewer isSecondary />;
  } else {
    content = <p className={styles.unavailable} role="status">This item is not available in the secondary editor.</p>;
  }

  const FileIcon = target.kind === 'engineering-portfolio' ? VscFilePdf
    : target.kind === 'source-control' ? VscSourceControl
      : VscFile;

  return (
    <section className={styles.pane} aria-label={`${target.title} secondary editor`}>
      <header className={styles.header}>
        <div className={styles.tab}>
          <FileIcon aria-hidden="true" />
          <span className={styles.fileName}>{target.fileName}</span>
          <span className={styles.title}>{target.title}</span>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label={t('commands.recruiter.closeSecondaryButton', {}, 'Close secondary editor')}>
          <VscClose aria-hidden="true" />
        </button>
      </header>
      <div className={styles.viewport} data-page-scroll-viewport>
        <div className={styles.content} key={`${target.kind}:${target.path}`}>
          {content}
        </div>
      </div>
    </section>
  );
};

export default SecondaryEditor;
