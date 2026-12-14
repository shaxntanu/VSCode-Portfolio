import { projects } from '@/data/projects';
import { projectCaseStudies } from '@/data/projectCaseStudies';
import { projectSkillMappings, getRelatedSkillNames } from '@/utils/skillsMapper';
import type { Component, Project } from '@/types';

export type EvidenceCategory =
  | 'overview'
  | 'architecture'
  | 'hardware'
  | 'firmware'
  | 'source'
  | 'validation'
  | 'documentation'
  | 'demo';

export type EvidenceProvenance =
  | 'documented'
  | 'simulated'
  | 'measured'
  | 'physically-validated'
  | 'photographed'
  | 'external-reference';

export interface EngineeringEvidence {
  id: string;
  projectId: string;
  category: EvidenceCategory;
  title: string;
  description?: string;
  href?: string;
  sourceLabel: string;
  provenance: EvidenceProvenance;
  components?: Component[];
}

export interface EngineeringProject {
  id: string;
  title: string;
  category: string;
  dateRange: string;
  description: string;
  project: Project;
  repositoryUrl?: string;
  evidence: EngineeringEvidence[];
  skills: string[];
}

export interface EngineeringMilestone {
  id: string;
  projectId: string;
  kind: 'git-commit' | 'documented-milestone';
  title: string;
  date: string;
  revision?: string;
  href?: string;
  details?: string;
  category: 'feat' | 'fix' | 'test' | 'docs' | 'refactor' | 'chore' | 'commit';
  author?: string;
}

const getPublicRepositoryUrl = (project: Project): string | undefined => {
  const candidate = project.repositoryUrl ?? project.link;

  try {
    const url = new URL(candidate);
    const segments = url.pathname.split('/').filter(Boolean);
    if (url.hostname !== 'github.com' || segments.length !== 2) return undefined;
    return `https://github.com/${segments[0]}/${segments[1].replace(/\.git$/, '')}`;
  } catch {
    return undefined;
  }
};

const createEvidence = (project: Project): EngineeringEvidence[] => {
  const evidence: EngineeringEvidence[] = [];
  const caseStudy = projectCaseStudies[project.slug];
  const repositoryUrl = getPublicRepositoryUrl(project);

  if (caseStudy) {
    evidence.push({
      id: `${project.slug}:overview`,
      projectId: project.slug,
      category: 'overview',
      title: 'Project overview',
      description: caseStudy.overview,
      href: `/projects/${project.slug}`,
      sourceLabel: 'Portfolio case study',
      provenance: 'documented',
    });

    caseStudy.designSections.forEach((section, index) => {
      evidence.push({
        id: `${project.slug}:design:${index + 1}`,
        projectId: project.slug,
        category: 'architecture',
        title: section.title,
        description: section.description,
        href: `/projects/${project.slug}`,
        sourceLabel: 'Portfolio case study',
        provenance: 'documented',
      });
    });
  }

  if (project.architecture) {
    evidence.push({
      id: `${project.slug}:architecture`,
      projectId: project.slug,
      category: 'architecture',
      title: 'System architecture',
      description: project.architecture,
      sourceLabel: 'Project metadata',
      provenance: 'documented',
    });
  }

  if (project.components?.length) {
    evidence.push({
      id: `${project.slug}:hardware-inventory`,
      projectId: project.slug,
      category: 'hardware',
      title: 'Listed hardware inventory',
      ...(project.totalCost
        ? { description: `Portfolio metadata lists an estimated total of ${project.totalCost}.` }
        : {}),
      href: `/projects/${project.slug}`,
      sourceLabel: 'Project bill of materials',
      provenance: 'documented',
      components: project.components,
    });
  }

  if (repositoryUrl) {
    evidence.push({
      id: `${project.slug}:repository`,
      projectId: project.slug,
      category: 'source',
      title: 'Source repository',
      description: 'Open the public repository to inspect source files and its actual Git history.',
      href: repositoryUrl,
      sourceLabel: 'GitHub repository',
      provenance: 'external-reference',
    });
  }

  if (project.reportLink) {
    evidence.push({
      id: `${project.slug}:technical-report`,
      projectId: project.slug,
      category: 'documentation',
      title: 'Technical report',
      href: project.reportLink,
      sourceLabel: 'Project report link',
      provenance: 'external-reference',
    });
  }

  if (project.videoEmbed) {
    evidence.push({
      id: `${project.slug}:video`,
      projectId: project.slug,
      category: 'demo',
      title: 'Project demonstration',
      href: project.videoEmbed,
      sourceLabel: 'Project video link',
      provenance: 'external-reference',
    });
  }

  for (const [title, href] of [
    ['Live application', project.streamlitLink],
    ['Notebook', project.notebookLink],
    ['Dataset', project.datasetLink],
  ] as const) {
    if (!href) continue;
    evidence.push({
      id: `${project.slug}:${title.toLowerCase().replaceAll(' ', '-')}`,
      projectId: project.slug,
      category: 'demo',
      title,
      href,
      sourceLabel: 'Project link',
      provenance: 'external-reference',
    });
  }

  return evidence;
};

const uniqueProjects = projects.filter((project, index) =>
  projects.findIndex((candidate) => candidate.slug === project.slug) === index,
);

export const engineeringProjects: EngineeringProject[] = uniqueProjects.map((project) => ({
  id: project.slug,
  title: project.title,
  category: project.affiliation === 'VIGIL' || project.subsection === 'VIGIL_IOT'
    ? 'VIGIL'
    : project.category.replaceAll('_', ' '),
  dateRange: project.dateRange,
  description: project.description,
  project,
  repositoryUrl: getPublicRepositoryUrl(project),
  evidence: createEvidence(project),
  skills: projectSkillMappings[project.slug] ?? project.skills ?? [],
}));

export const getEngineeringProject = (projectId: string) =>
  engineeringProjects.find((project) => project.id === projectId);

export const getEngineeringEvidence = (projectId: string) =>
  getEngineeringProject(projectId)?.evidence ?? [];

export const getProjectsForSkill = (skill: string) => {
  const normalizedSkill = skill.trim().toLocaleLowerCase();
  if (!normalizedSkill) return [];
  const relatedSkills = new Set(getRelatedSkillNames(skill).map((name) => name.trim().toLocaleLowerCase()));

  return engineeringProjects.filter((project) =>
    project.skills.some((candidate) => relatedSkills.has(candidate.trim().toLocaleLowerCase()) || candidate.trim().toLocaleLowerCase() === normalizedSkill),
  );
};

export const filterEngineeringProjects = (filter: string) => {
  const query = filter.trim().toLocaleLowerCase();
  if (!query || query === 'all') return engineeringProjects;

  return engineeringProjects.filter(({ category, id, project, skills, title, description }) => {
    const haystack = [id, category, project.category, project.subsection ?? '', title, description, ...skills]
      .join(' ')
      .toLocaleLowerCase();
    if (query.includes('hardware')) return project.category === 'HARDWARE_MODULES' || project.miniBuildType === 'ELECTRONICS';
    if (query.includes('software')) return project.category === 'SOFTWARE_SYSTEMS';
    if (query.includes('embedded') || query.includes('iot') || query.includes('firmware')) {
      return project.category === 'HARDWARE_MODULES' || /esp32|esp8266|arduino|firmware|embedded|iot/.test(haystack);
    }
    if (query.includes('vigil')) return project.affiliation === 'VIGIL' || project.subsection === 'VIGIL_IOT';
    if (query.includes('eleven')) return project.category === 'COMMUNITY_PROJECT';
    if (query.includes('mini')) return project.category === 'MINI_BUILDS';
    return haystack.includes(query);
  });
};

export const getProjectRepositoryOptions = () => {
  const seen = new Set<string>();
  return engineeringProjects.flatMap((project) => {
    if (!project.repositoryUrl || seen.has(project.repositoryUrl)) return [];
    seen.add(project.repositoryUrl);
    return [{ id: project.id, title: project.title, repositoryUrl: project.repositoryUrl }];
  });
};
