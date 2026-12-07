import { certificateData } from '@/data/certificates';
import { papers } from '@/data/publications';
import { projects } from '@/data/projects';
import { getAllSkillNames } from '@/utils/skillsMapper';
import type { ProjectCategory } from '@/types';

export interface PortfolioMetrics {
  projects: {
    total: number;
    byCategory: Record<ProjectCategory, number>;
    withReports: number;
  };
  publications: number;
  certificates: number;
  listedSkills: number;
}

export const generateTelemetry = (): PortfolioMetrics => {
  const byCategory: Record<ProjectCategory, number> = {
    FLAGSHIP_PROJECTS: 0,
    HARDWARE_MODULES: 0,
    SOFTWARE_SYSTEMS: 0,
    MISC_LABS: 0,
    COMMUNITY_PROJECT: 0,
    RAGASTRA_PROJECT: 0,
    MINI_BUILDS: 0,
    CREATIVE_LAB: 0,
  };

  const listedProjects = projects.filter((project) => !project.isComingSoon);
  listedProjects.forEach((project) => { byCategory[project.category] += 1; });

  return {
    projects: {
      total: listedProjects.length,
      byCategory,
      withReports: listedProjects.filter((project) => Boolean(project.reportLink)).length,
    },
    publications: papers.length,
    certificates: certificateData.reduce((total, group) =>
      total + group.certificates.reduce((groupTotal, certificate) => groupTotal + certificate.courses.length, 0), 0),
    listedSkills: getAllSkillNames().length,
  };
};

export const getStatusBarMetrics = (): string[] => {
  const metrics = generateTelemetry();
  return [
    `Projects: ${metrics.projects.total}`,
    `Project categories: ${Object.values(metrics.projects.byCategory).filter(Boolean).length}`,
    `Projects with reports: ${metrics.projects.withReports}`,
    `Publication records: ${metrics.publications}`,
    `Certificates: ${metrics.certificates}`,
    `Skills listed: ${metrics.listedSkills}`,
  ];
};
