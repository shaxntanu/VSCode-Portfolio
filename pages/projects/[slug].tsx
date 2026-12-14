import type { GetStaticPaths, GetStaticProps } from 'next';
import { projects } from '@/data/projects';
import { projectCaseStudies, type ProjectCaseStudy } from '@/data/projectCaseStudies';
import { getEngineeringProject } from '@/data/engineeringWorkbench';
import ProjectCaseStudyView from '@/components/ProjectCaseStudyView';
import { engineeringPortfolioEditorTarget, createEvidenceEditorTarget, createSourceControlEditorTarget } from '@/lib/editorTargets';
import { requestSecondaryEditor } from '@/lib/navigation';
import type { Project } from '@/types';

interface ProjectCaseStudyPageProps {
  project: Project;
  caseStudy: ProjectCaseStudy;
  title: string;
  ogDescription: string;
}

const ProjectCaseStudyPage = ({ project, caseStudy }: ProjectCaseStudyPageProps) => {
  const engineeringProject = getEngineeringProject(project.slug);

  return (
    <ProjectCaseStudyView
      project={project}
      caseStudy={caseStudy}
      onOpenEvidenceToSide={engineeringProject?.evidence.length
        ? () => requestSecondaryEditor(createEvidenceEditorTarget(project.slug, project.title))
        : undefined}
      onOpenHistoryToSide={engineeringProject?.repositoryUrl
        ? () => requestSecondaryEditor(createSourceControlEditorTarget(project.slug, project.title))
        : undefined}
      onOpenPortfolioToSide={() => requestSecondaryEditor(engineeringPortfolioEditorTarget)}
    />
  );
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: Object.keys(projectCaseStudies).map((slug) => ({ params: { slug } })),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<ProjectCaseStudyPageProps> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const project = projects.find((item) => item.slug === slug);
  const caseStudy = projectCaseStudies[slug];

  if (!project || !caseStudy) return { notFound: true };

  return {
    props: {
      project,
      caseStudy,
      title: `${project.title} case study`,
      ogDescription: project.description,
    },
  };
};

export default ProjectCaseStudyPage;
