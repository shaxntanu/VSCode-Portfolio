// Journal data structure for articles, the library project, and reading list

export type ArticleCategory = 'PERSONAL_WRITING' | 'TECHNICAL_BLOG' | 'OPEN_SOURCE_CONTRIBUTION';

export interface JournalArticle {
  id: string;
  title: string;
  type: string;
  category: ArticleCategory;
  date?: string;
  status: string;
  url: string;
  platform: 'medium' | 'hashnode';
  relatedPullRequest?: string;
  relatedPullRequestStatus?: string;
  followUpPullRequest?: string;
  underReview?: boolean;
}

export const articleGroups: { category: ArticleCategory; title: string }[] = [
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

export const articles: JournalArticle[] = [
  {
    id: 'BLG-001',
    title: 'How a Robotics Class Shaped My Engineering Journey',
    type: 'Personal Reflection',
    category: 'PERSONAL_WRITING',
    date: '2026-05-31',
    status: 'PUBLISHED',
    url: 'https://medium.com/@shaxntanu/how-a-robotics-class-shaped-my-engineering-journey-19acd8f99bb4',
    platform: 'medium',
  },
  {
    id: 'BLG-002',
    title: 'Qwen CLI Has a Sense of Humour',
    type: 'Observation',
    category: 'PERSONAL_WRITING',
    date: '2026-09-29',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/qwen-cli-has-a-sense-of-humour',
    platform: 'hashnode',
  },
  {
    id: 'BLG-003',
    title: 'What Is My Pico W Connected To?',
    type: 'Technical Blog · Open Source Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-10-26',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/what-is-my-pico-w-connected-to',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circuitpython/pull/11646',
  },
  {
    id: 'BLG-004',
    title: 'Pairing a CircuitPython Version with Its Board ID in Circup',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/pairing-a-circuitpython-version-with-its-board-id-in-circup',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circup/pull/294',
  },
  {
    id: 'BLG-005',
    title: 'Making Circup’s Terminal Colors Clearer on Dark Backgrounds',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/making-circup-s-terminal-colors-clearer-on-dark-backgrounds',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circup/pull/293',
  },
  {
    id: 'BLG-006',
    title: 'A Safe, Confirmed Way to Clear Circup’s Local Cache',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/a-safe-confirmed-way-to-clear-circup-s-local-cache',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circup/pull/292',
  },
  {
    id: 'BLG-007',
    title: 'Tracking Progress in Long CircuitPython Library Updates',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-11-23',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/tracking-progress-in-long-circuitpython-library-updates',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circup/pull/291',
  },
  {
    id: 'BLG-008',
    title: 'When a CircuitPython Module Becomes a Package: Fixing Circup Updates',
    type: 'Circup Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/when-a-circuitpython-module-becomes-a-package-fixing-circup-updates',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circup/pull/290',
    underReview: true,
  },
  {
    id: 'BLG-009',
    title: 'Closing SD Card Files Before CircuitPython Resets the Bus',
    type: 'CircuitPython Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/closing-sd-card-files-before-circuitpython-resets-the-bus',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circuitpython/pull/11647',
    relatedPullRequestStatus: 'closed unmerged',
    followUpPullRequest: 'https://github.com/adafruit/circuitpython/pull/12017',
  },
  {
    id: 'BLG-010',
    title: 'When a TCP Send Retries, Its Timeout Should Keep Counting',
    type: 'CircuitPython Contribution',
    category: 'OPEN_SOURCE_CONTRIBUTION',
    date: '2026-12-11',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/when-a-tcp-send-retries-its-timeout-should-keep-counting',
    platform: 'hashnode',
    relatedPullRequest: 'https://github.com/adafruit/circuitpython/pull/12084',
    relatedPullRequestStatus: 'merged',
  },
  {
    id: 'BLG-011',
    title: "What Anthropic's Lattice Results Mean for ML-KEM",
    type: 'Technical Blog',
    category: 'TECHNICAL_BLOG',
    date: '2026-12-15',
    status: 'PUBLISHED',
    url: 'https://shaxntanu.hashnode.dev/what-anthropic-s-lattice-results-mean-for-ml-kem',
    platform: 'hashnode',
  },
];

export const libraryProject: LibraryProject = {
  title: 'Virtual Library Guide',
  description: 'A guide you can give your vibe coding platform of choice (lovable, replit, claude code, etc.) to walk you through how to build a virtual library.',
  url: 'https://github.com/carollia99/virtual-library-guide',
  demoUrl: 'https://carollia-library.lovable.app/',
};
