// Journal data structure for Medium articles, Library project, and reading list

export interface MediumArticle {
  id: string;
  title: string;
  type: string;
  category: MediumArticleCategory;
  date: string;
  status: string;
  url: string;
}

export type MediumArticleCategory = 'PERSONAL_WRITING' | 'TECHNICAL_BLOG' | 'OPEN_SOURCE_CONTRIBUTION';

export const mediumArticleGroups: { category: MediumArticleCategory; title: string }[] = [
  { category: 'OPEN_SOURCE_CONTRIBUTION', title: 'Open Source Contributions' },
  { category: 'TECHNICAL_BLOG', title: 'Technical Blogs' },
  { category: 'PERSONAL_WRITING', title: 'Personal Writing' },
];

export interface LibraryProject {
  title: string;
  description: string;
  url: string;
  demoUrl?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  genres?: string[];
  cover: string;
  year: number;
  blurb: string;
  rating: number;
  finished: string;
  recommender?: string;
  publisher: string;
  binding: "hardcover" | "paperback" | "mass";
  finish: "cloth" | "gloss" | "matte";
  spine: string;
  band?: string;
  ink: string;
  face: "serif" | "sans" | "mono";
  caps?: boolean;
  width: number;
  height: number;
  lean: number;
  depth: number;
  wear: number;
  spineImage?: string;
}

export const mediumArticles: MediumArticle[] = [
  {
    id: 'BLG-001',
    title: 'How a Robotics Class Shaped My Engineering Journey',
    type: 'Personal Reflection',
    category: 'PERSONAL_WRITING',
    date: '2026-05-31',
    status: 'PUBLISHED',
    url: 'https://medium.com/@shaxntanu/how-a-robotics-class-shaped-my-engineering-journey-19acd8f99bb4',
  },
  {
    id: 'BLG-002',
    title: 'Qwen CLI has a sense of humour',
    type: 'Observation',
    category: 'PERSONAL_WRITING',
    date: '2026-09-29',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/qwen-cli-has-a-sense-of-humour-159506bd0840',
  },
  {
    id: 'BLG-003',
    title: 'What Is My Pico W Connected To?',
    type: 'Technical Blog · Open Source Contribution',
    category: 'TECHNICAL_BLOG',
    date: '2026-10-26',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/what-is-my-pico-w-connected-to-28b5c1d31ada',
  },
  {
    id: 'BLG-004',
    title: 'Pairing a CircuitPython Version with Its Board ID in Circup',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/pairing-a-circuitpython-version-with-its-board-id-in-circup-74b173c8eb2d',
  },
  {
    id: 'BLG-005',
    title: 'Making Circup’s Terminal Colors Clearer on Dark Backgrounds',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/making-circups-terminal-colors-clearer-on-dark-backgrounds-0de0044336ec',
  },
  {
    id: 'BLG-006',
    title: 'A Safe, Confirmed Way to Clear Circup’s Local Cache',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/a-safe-confirmed-way-to-clear-circups-local-cache-d321b465d15d',
  },
  {
    id: 'BLG-007',
    title: 'Tracking Progress in Long CircuitPython Library Updates',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.medium.com/tracking-progress-in-long-circuitpython-library-updates-26578a50161e',
  },
];

export const libraryProject: LibraryProject = {
  title: 'Virtual Library Guide',
  description: 'A guide you can give your vibe coding platform of choice (lovable, replit, claude code, etc.) to walk you through how to build a virtual library.',
  url: 'https://github.com/carollia99/virtual-library-guide',
  demoUrl: 'https://carollia-library.lovable.app/',
};
