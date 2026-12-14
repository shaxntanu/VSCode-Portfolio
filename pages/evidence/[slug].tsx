import { useEffect } from 'react';
import { useRouter } from 'next/router';
import type { GetStaticPaths, GetStaticProps } from 'next';
import { engineeringProjects, type EngineeringEvidence } from '@/data/engineeringWorkbench';
import EngineeringEvidenceView, { engineeringEvidenceCategories, type EvidenceProject } from '@/components/EngineeringEvidenceView';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';

interface EngineeringEvidencePageProps {
  project: EvidenceProject;
  evidence: EngineeringEvidence[];
  title: string;
  ogDescription: string;
}

const EngineeringEvidencePage = ({ project, evidence }: EngineeringEvidencePageProps) => {
  const router = useRouter();
  const selectedCategory = typeof router.query.category === 'string' && engineeringEvidenceCategories.includes(router.query.category as EngineeringEvidence['category'])
    ? router.query.category as EngineeringEvidence['category']
    : null;

  useEffect(() => {
    emitPortfolioEvent({ name: 'evidenceInspectorOpened', project: project.title, projectId: project.id });
  }, [project.id, project.title]);

  useEffect(() => {
    if (!router.isReady || !selectedCategory) return;
    const target = document.getElementById('evidence-' + selectedCategory);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    emitPortfolioEvent({ name: 'evidenceCategorySelected', project: project.title, projectId: project.id, category: selectedCategory });
  }, [router.isReady, selectedCategory, project.id, project.title]);

  return <EngineeringEvidenceView project={project} evidence={evidence} selectedCategory={selectedCategory} />;
};

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: engineeringProjects.map(({ id }) => ({ params: { slug: id } })),
  fallback: 'blocking',
});

export const getStaticProps: GetStaticProps<EngineeringEvidencePageProps> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const record = engineeringProjects.find(({ id }) => id === slug);
  if (!record) return { notFound: true };

  return {
    props: {
      project: {
        id: record.id,
        title: record.title,
        category: record.category,
        dateRange: record.dateRange,
        description: record.description,
        ...(record.repositoryUrl ? { repositoryUrl: record.repositoryUrl } : {}),
        skills: record.skills,
      },
      evidence: record.evidence,
      title: `${record.title} engineering evidence`,
      ogDescription: `Engineering evidence and traceable project resources for ${record.title}.`,
    },
  };
};

export default EngineeringEvidencePage;
