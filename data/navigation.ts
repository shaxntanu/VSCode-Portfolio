export interface NavFile {
  name: string;
  path: string;
  icon: string;
  external?: boolean;
  iconType?: 'image' | 'component' | 'svg';
}

export interface NavFolder {
  id: string;
  label: string;
  files: NavFile[];
}

export const rootFile: NavFile = {
  name: 'main.cpp',
  path: '/',
  icon: '/logos/cpp_icon.svg',
};

export const portfolioFiles: NavFile[] = [
  { name: 'about_datasheet.pdf', path: '/about', icon: '/logos/pdf_icon.svg' },
  { name: 'pinout_socials.json', path: '/contact', icon: '/logos/json_icon.svg' },
];

export const navFolders: NavFolder[] = [
  {
    id: 'development',
    label: 'DEVELOPMENT',
    files: [
      { name: 'firmware.ino', path: '/projects', icon: '/logos/arduino_icon.svg' },
      { name: 'minibuilds.cfg', path: '/minibuilds', icon: '/logos/minibuilds_icon.svg' },
      { name: 'circuits.sch', path: '/circuits', icon: '/logos/circuit_icon.svg' },
      { name: 'coursework.log', path: '/coursework', icon: '/logos/log_icon.svg' },
      { name: 'github.md', path: '/github', icon: '/logos/markdown_icon.svg' },
      { name: 'engineering.git', path: '/engineering', icon: '/logos/git_branch_icon.svg' },
    ],
  },
  {
    id: 'career',
    label: 'CAREER',
    files: [
      { name: 'experience_log.md', path: '/experience', icon: '/logos/markdown_icon.svg' },
      { name: 'upgrades.yaml', path: '/certificates', icon: '/logos/yaml_icon.svg' },
    ],
  },
  {
    id: 'resume',
    label: 'RESUME',
    files: [
      { name: 'sysdrive_cv.iso', path: '/resume', icon: '/logos/iso_icon.svg' },
      { name: 'engineering_portfolio.pdf', path: '/engineering-portfolio', icon: '/logos/pdf_icon.svg' },
    ],
  },
  {
    id: 'skills',
    label: 'SKILLS',
    files: [
      { name: 'sm_techstack.csv', path: '/techstack', icon: '/logos/csv_icon.svg' },
      { name: 'skillmatrix.ipynb', path: '/skillmatrix', icon: '/logos/jupyter_icon.svg' },
    ],
  },
  {
    id: 'more',
    label: 'MORE TO EXPLORE',
    files: [
      { name: 'leetcode.stats', path: '/leetcode', icon: '/logos/leetcode_icon.svg' },
      { name: 'keysprint.env', path: '/keysprint', icon: '/logos/env_icon.svg' },
      { name: 'workstation.wcfg', path: '/workstation.wcfg', icon: '/logos/garuda_linux.svg' },
      { name: 'education.git', path: '/education', icon: '/logos/git_branch_icon.svg' },
      { name: 'whitepapers.pdf', path: '/publications', icon: '/logos/pdf_icon.svg' },
      { name: 'creative.lab', path: '/creativelab', icon: '/icons/creative_lab_icon.svg' },
      { name: 'blog.md', path: '/journal', icon: '/logos/hashnode.svg', iconType: 'svg' },
      { name: 'library.md', path: '/journal/library', icon: '/icons/library.svg', iconType: 'svg' },
    ],
  },
];
