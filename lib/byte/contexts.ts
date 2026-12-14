import { navFolders, portfolioFiles, rootFile } from '@/data/navigation';
import { getEngineeringProject } from '@/data/engineeringWorkbench';
import { supportedLanguages } from '@/lib/i18n/locales';
import { createByteRouteEntryVariants } from '@/lib/byte/messageLifecycle';

export interface ByteRouteContext {
  path: string;
  title: string;
  messageKey: string;
  animation: 'happy' | 'curious' | 'excited';
  projectId?: string;
}

export const byteRouteTitles: Record<string, string> = {
  '/': 'Home',
  '/about': 'About',
  '/contact': 'Contact',
  '/projects': 'Projects',
  '/minibuilds': 'Mini builds',
  '/circuits': 'Circuits',
  '/coursework': 'Coursework',
  '/github': 'GitHub',
  '/engineering': 'Engineering history',
  '/experience': 'Experience',
  '/certificates': 'Certificates',
  '/resume': 'Resume',
  '/engineering-portfolio': 'Engineering Portfolio',
  '/techstack': 'Tech stack',
  '/skillmatrix': 'Skill matrix',
  '/leetcode': 'LeetCode',
  '/keysprint': 'KeySprint',
  '/workstation.wcfg': 'Workstation',
  '/education': 'education.git',
  '/publications': 'Publications',
  '/creativelab': 'Creative Lab',
  '/journal': 'Technical blog',
  '/journal/library': 'Reading library',
  '/settings': 'Settings',
};

export const byteRouteMessageKeys: Record<string, string> = {
  '/': 'byte.route.home',
  '/about': 'byte.route.about',
  '/contact': 'byte.route.contact',
  '/projects': 'byte.route.projects',
  '/minibuilds': 'byte.route.minibuilds',
  '/circuits': 'byte.route.circuits',
  '/coursework': 'byte.route.coursework',
  '/github': 'byte.route.github',
  '/engineering': 'byte.route.engineering',
  '/experience': 'byte.route.experience',
  '/certificates': 'byte.route.certificates',
  '/resume': 'byte.route.resume',
  '/engineering-portfolio': 'byte.route.portfolio',
  '/techstack': 'byte.route.techstack',
  '/skillmatrix': 'byte.route.skills',
  '/leetcode': 'byte.route.leetcode',
  '/keysprint': 'byte.route.keysprint',
  '/workstation.wcfg': 'byte.route.workstation',
  '/education': 'byte.route.education',
  '/publications': 'byte.route.publications',
  '/creativelab': 'byte.route.creativelab',
  '/journal': 'byte.route.journal',
  '/journal/library': 'byte.route.library',
  '/settings': 'byte.route.settings',
};

export const byteDynamicRoutePatterns = ['/projects/[slug]', '/evidence/[slug]'] as const;

export const getNavigablePortfolioPaths = () =>
  Array.from(new Set([
    rootFile.path,
    ...portfolioFiles.map((file) => file.path),
    ...navFolders.flatMap((folder) => folder.files.map((file) => file.path)),
  ]));

export const getMissingByteRouteContexts = () =>
  getNavigablePortfolioPaths().filter((path) => !byteRouteTitles[path] || !byteRouteMessageKeys[path]);

export const normalizePortfolioPath = (input: string) => {
  let pathname = input.split(/[?#]/, 1)[0] || '/';
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // Keep the raw path if a malformed percent-escape appears in the URL.
  }

  const segments = pathname.split('/').filter(Boolean);
  const localeSegment = segments[0]?.toLowerCase();
  if (supportedLanguages.some(({ locale }) => locale.toLowerCase() === localeSegment)) {
    segments.shift();
  }

  const normalized = `/${segments.join('/')}`.replace(/\/{2,}/g, '/');
  return normalized === '/' ? '/' : normalized.replace(/\/$/, '');
};

export const getByteRouteContext = (input: string): ByteRouteContext => {
  const path = normalizePortfolioPath(input);

  if (byteRouteMessageKeys[path]) {
    return {
      path,
      title: byteRouteTitles[path],
      messageKey: byteRouteMessageKeys[path],
      animation: path === '/' ? 'happy' : 'curious',
    };
  }

  const [route, projectId] = path.split('/').filter(Boolean);
  if (route === 'projects' && projectId) {
    const project = getEngineeringProject(projectId);
    if (project) {
      return {
        path,
        title: project.title,
        messageKey: 'byte.route.project',
        animation: 'excited',
        projectId,
      };
    }
  }

  if (route === 'evidence' && projectId) {
    const project = getEngineeringProject(projectId);
    if (project) {
      return {
        path,
        title: project.title,
        messageKey: 'byte.route.evidence',
        animation: 'curious',
        projectId,
      };
    }
  }

  return {
    path,
    title: byteRouteTitles[path] ?? path.split('/').filter(Boolean).pop() ?? 'Workspace',
    messageKey: 'byte.route',
    animation: 'curious',
  };
};

export const getByteRouteEntryMessages = (
  route: ByteRouteContext,
  values: Record<string, string | number>,
  translate: (key: string, values: Record<string, string | number>) => string,
) => createByteRouteEntryVariants(
  translate(route.messageKey, values),
  translate('byte.route.prefix', { section: route.title }),
);
