export interface Article {
  id: string;
  title: string;
  description: string;
  cover_image: string;
  url: string;
  page_views_count: number;
  public_reactions_count: number;
  comments_count: number;
}

export type ProjectCategory = 'FLAGSHIP_PROJECTS' | 'HARDWARE_MODULES' | 'SOFTWARE_SYSTEMS' | 'MISC_LABS' | 'COMMUNITY_PROJECT' | 'RAGASTRA_PROJECT' | 'MINI_BUILDS' | 'CREATIVE_LAB';
export type ProjectSubsection = 'VIGIL_IOT';
export type MiniBuildType = 'ELECTRONICS' | 'SOFTWARE';

export type CircuitCategory = 'EMBEDDED' | 'ANALOG' | 'DIGITAL_LOGIC' | 'SENSORS' | 'POWER_ELECTRONICS' | 'COMMUNICATION' | 'PCB' | 'EDUCATIONAL';

export type CircuitDifficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export type CircuitStatus = 'VERIFIED' | 'IN_PROGRESS' | 'EXPERIMENTAL';

export type CourseworkYear = 1 | 2 | 3 | 4;

export type CourseworkType = 'College Project' | 'College Event Project' | 'Course Repository' | 'Academic Simulation' | 'Laboratory Work' | 'Subject Implementation';

export interface CourseworkItem {
  id: string;
  title: string;
  description: string;
  year: CourseworkYear;
  type: CourseworkType;
  subject?: string;
  area: string;
  technologies: string[];
  repositoryUrl: string;
  streamlitLink?: string; // Optional link to Streamlit app
  notebookLink?: string; // Optional link to Jupyter notebook
  datasetLink?: string; // Optional link to dataset
  projectReference?: string; // Reference to existing project slug if it exists in Projects
  circuitReference?: string; // Reference to existing circuit slug if it exists in Circuits
  slug: string;
  logo?: string | string[]; // Logo(s) to display - optional
  csMinorSemester?: 1 | 2 | 3; // CS-Minor semester (1st, 2nd, or 3rd)
}

export interface Component {
  name: string;
  role: string;
  interface: string;
  voltage: string;
  quantity: number;
  notes?: string;
  price?: string; // Component price
}

export interface Project {
  title: string;
  description: string;
  logo: string | string[]; // Support single or multiple logos
  link: string;
  repositoryUrl?: string; // Optional source repository link
  slug: string;
  category: ProjectCategory;
  subsection?: ProjectSubsection;
  affiliation?: string;
  accentColor?: string;
  miniBuildType?: MiniBuildType;
  dateRange: string;
  year: number;
  background?: string;
  reportLink?: string; // Optional link to technical report/article
  certificateLink?: string; // Optional link to certificate
  streamlitLink?: string; // Optional link to Streamlit app
  notebookLink?: string; // Optional link to Jupyter notebook
  datasetLink?: string; // Optional link to dataset
  videoEmbed?: string; // Optional YouTube embed URL
  projectReference?: string; // Reference to project slug in main projects page (for cross-navigation)
  components?: Component[]; // BOM components
  architecture?: string; // Architecture description
  totalCost?: string; // Total project cost
  fundedPrototype?: boolean; // Whether this is a funded prototype
  badgeType?: 'funded' | 'college'; // Type of badge to display
  skills?: string[]; // Relevant skills/technologies for this project
  isComingSoon?: boolean;
}

export interface CategoryConfig {
  title: string;
  titleHighlight: string;
  color: string;
  link?: string;
  dateRange?: string;
}

export interface Circuit {
  title: string;
  description: string;
  platform: string; // Arduino, ESP32, etc.
  software: string; // Tinkercad, KiCad, LTspice, etc.
  technologies: string[]; // List of technologies used
  category: CircuitCategory;
  difficulty: CircuitDifficulty;
  status: CircuitStatus;
  link: string; // External link to simulation/design
  embedUrl?: string; // Optional embed URL for inline viewing
  schematicLink?: string; // Optional link to schematic PDF/image
  code?: string; // Optional Arduino/firmware code
  codeVariants?: { label: string; code: string }[]; // Multiple code implementations
  hasBuzzer?: boolean; // Whether circuit includes a buzzer component
  fundedPrototype?: boolean; // Whether this is a funded prototype
  collegeCourseProject?: boolean; // Whether this is a college course project
  slug: string;
  year: number;
  dateRange?: string;
  components?: Component[]; // Optional BOM
  totalCost?: string; // Total project cost
  schematicImages?: string[]; // Optional circuit images
  workingPrinciple?: string; // How it works
  overview?: string; // Detailed overview
}

export interface Repo {
  id: number;
  name: string;
  full_name?: string;
  private: boolean;
  visibility?: 'public' | 'private' | 'internal';
  description: string;
  language: string;
  watchers: number;
  forks: number;
  stargazers_count: number;
  html_url: string;
  homepage: string;
  languages_url: string;
}

export interface User {
  login: string;
  name: string;
  avatar_url: string;
  html_url: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

// Status Bar and Activity Badge types
export interface StatusBarItem {
  id: string;
  text: string;
  icon?: React.ComponentType<any>;
  tooltip?: string;
  link?: string;
  priority: number;
  side: 'left' | 'right';
}

export interface ActivityBadge {
  path: string;
  count: number;
  show: boolean;
}

// LeetCode types for future API integration
export interface LeetCodeStats {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  easyTotal?: number;
  mediumTotal?: number;
  hardTotal?: number;
  ranking?: number;
  rating?: number;
  currentStreak?: number;
  longestStreak?: number;
}

export interface LeetCodeProblem {
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topicTags?: string[];
  titleSlug?: string;
  status?: string;
}
