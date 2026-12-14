import { projects } from '@/data/projects';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { engineeringProjects } from '@/data/engineeringWorkbench';
import { createEvidenceEditorTarget } from '@/lib/editorTargets';
import type { SecondaryEditorTarget } from '@/types/editor';

export interface RecruiterReviewStop {
  id: string;
  title: string;
  titleKey?: string;
  path: string;
  secondaryEditor?: SecondaryEditorTarget;
}

const flagshipProjects = projects
  .filter((project) => project.category === 'FLAGSHIP_PROJECTS' && !project.isComingSoon)
  .sort((left, right) => right.year - left.year)
  .slice(0, 2);

const flagshipReviewStops: RecruiterReviewStop[] = flagshipProjects.map((project) => {
  const hasCaseStudy = Boolean(projectCaseStudies[project.slug]);
  const hasEngineeringEvidence = engineeringProjects.some((entry) => entry.id === project.slug);
  const projectPath = hasCaseStudy
    ? `/projects/${project.slug}`
    : `/projects?filter=${encodeURIComponent(project.slug)}`;

  return {
    id: `flagship-${project.slug}`,
    title: project.title,
    path: projectPath,
    ...(hasEngineeringEvidence ? { secondaryEditor: createEvidenceEditorTarget(project.slug, project.title) } : {}),
  };
});

export const recruiterReviewPath: RecruiterReviewStop[] = [
  { id: 'profile', title: 'Profile', titleKey: 'commands.recruiter.stepProfile', path: '/about' },
  ...flagshipReviewStops,
  { id: 'open-source', title: 'Open Source Contributions', titleKey: 'commands.recruiter.stepOpenSource', path: '/journal' },
  { id: 'experience', title: 'Experience', titleKey: 'commands.recruiter.stepExperience', path: '/experience' },
  { id: 'engineering-portfolio', title: 'Engineering Portfolio', titleKey: 'commands.recruiter.stepPortfolio', path: '/engineering-portfolio' },
  { id: 'resume', title: 'Resume', titleKey: 'commands.recruiter.stepResume', path: '/resume' },
  { id: 'contact', title: 'Contact', titleKey: 'commands.recruiter.stepContact', path: '/contact' },
];

export const clampRecruiterStepIndex = (index: number, length = recruiterReviewPath.length): number => {
  if (length < 1 || !Number.isFinite(index)) return 0;
  return Math.min(length - 1, Math.max(0, Math.trunc(index)));
};

export const moveRecruiterStepIndex = (index: number, direction: -1 | 1, length = recruiterReviewPath.length): number =>
  clampRecruiterStepIndex(index + direction, length);

export const getRecruiterStepTitle = (
  index: number,
  translate?: (key: string, values?: Record<string, string | number>, fallback?: string) => string,
): string => {
  const stop = recruiterReviewPath[clampRecruiterStepIndex(index)];
  if (!stop) return '';
  return stop.titleKey && translate ? translate(stop.titleKey, {}, stop.title) : stop.title;
};
