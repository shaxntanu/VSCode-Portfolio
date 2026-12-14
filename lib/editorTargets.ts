import type { SecondaryEditorTarget } from '@/types/editor';

export const createEvidenceEditorTarget = (projectId: string, projectTitle: string): SecondaryEditorTarget => ({
  kind: 'engineering-evidence',
  path: `/evidence/${projectId}`,
  title: `${projectTitle} engineering evidence`,
  fileName: `${projectId}.evidence`,
  projectId,
});

export const createSourceControlEditorTarget = (projectId: string, projectTitle: string): SecondaryEditorTarget => ({
  kind: 'source-control',
  path: `/engineering?project=${encodeURIComponent(projectId)}`,
  title: `${projectTitle} source history`,
  fileName: 'engineering.git',
  projectId,
});

export const engineeringPortfolioEditorTarget: SecondaryEditorTarget = {
  kind: 'engineering-portfolio',
  path: '/engineering-portfolio',
  title: 'Engineering Portfolio',
  fileName: 'engineering_portfolio.pdf',
};

\n