export type AcademicStage =
  | 'pre-primary'
  | 'primary'
  | 'middle-school'
  | 'secondary'
  | 'senior-secondary'
  | 'university';

export type EducationBranch = 'school' | 'university';
export type AcademicStatus = 'completed' | 'ongoing' | 'milestone';

export interface EducationCommit {
  id: string;
  hash: string;
  message: string;
  institution: string;
  location: string;
  academicLevel: string;
  academicStage: AcademicStage;
  branch: EducationBranch;
  academicYear?: string;
  chronologicalOrder: number;
  status: AcademicStatus;
  author: 'shaxntanu';
  description?: string;
  milestones?: string[];
  tags?: string[];
  featured?: boolean;
  head?: boolean;
  projectLinks?: { title: string; href: string }[];
  media?: { src: string; alt: string; caption?: string }[];
}

type EducationEntry = Omit<EducationCommit, 'hash' | 'author'>;

// Stable display identifiers derived from immutable entry IDs, not Git commits.
const hashFromId = (id: string): string => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < id.length; index += 1) {
    hash = Math.imul(hash ^ id.charCodeAt(index), 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(-7);
};

const entries: EducationEntry[] = [
  {
    id: 'st-sai-nursery',
    message: 'init: began academic journey',
    institution: 'ST Sai Public School',
    location: 'Waknaghat, Himachal Pradesh, India',
    academicLevel: 'Nursery / Pre-primary',
    academicStage: 'pre-primary',
    branch: 'school',
    chronologicalOrder: 1,
    status: 'completed',
    milestones: [
      'Started formal education in an engaging, playful learning environment.',
      'Experienced a balance of classroom learning and recreational activities.',
      'Developed an early enthusiasm for attending school and learning.',
    ],
  },
  {
    id: 'st-lukes-lkg',
    message: 'feat: began a new academic chapter',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Lower Kindergarten (LKG)',
    academicStage: 'pre-primary',
    branch: 'school',
    chronologicalOrder: 2,
    status: 'completed',
  },
  {
    id: 'st-lukes-ukg',
    message: 'feat: completed kindergarten education',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Upper Kindergarten (UKG)',
    academicStage: 'pre-primary',
    branch: 'school',
    chronologicalOrder: 3,
    status: 'completed',
  },
  {
    id: 'st-lukes-class-i',
    message: 'feat: completed first grade',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Class I',
    academicStage: 'primary',
    branch: 'school',
    chronologicalOrder: 4,
    status: 'completed',
  },
  {
    id: 'st-lukes-class-ii',
    message: 'feat: completed second grade',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Class II',
    academicStage: 'primary',
    branch: 'school',
    chronologicalOrder: 5,
    status: 'completed',
  },
  {
    id: 'st-lukes-computer-basics',
    message: 'feat: explored early computer applications',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Classes I–II',
    academicStage: 'primary',
    branch: 'school',
    chronologicalOrder: 6,
    status: 'milestone',
    description: 'A shared milestone from Classes I–II; the exact grade is not confirmed.',
    milestones: [
      'Got an introduction to basic computer applications.',
      'Explored digital creativity using Tux Paint.',
      'Gained early familiarity with computer-based learning.',
    ],
  },
  {
    id: 'st-lukes-class-iii',
    message: 'feat: completed third grade',
    institution: "St Luke's Senior Secondary School",
    location: 'Solan, Himachal Pradesh, India',
    academicLevel: 'Class III',
    academicStage: 'primary',
    branch: 'school',
    chronologicalOrder: 7,
    status: 'completed',
  },
  {
    id: 'dps-patiala-class-iv',
    message: 'feat: began a new chapter at DPS Patiala',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class IV',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 8,
    status: 'completed',
    milestones: [
      'Transitioned to a new academic environment.',
      'Began developing stronger social and collaborative skills.',
    ],
  },
  {
    id: 'dps-patiala-class-v',
    message: 'feat: completed fifth grade',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class V',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 9,
    status: 'completed',
  },
  {
    id: 'dps-patiala-class-vi-robotics',
    message: 'feat: discovered robotics',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class VI',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 10,
    status: 'completed',
    featured: true,
    tags: ['Key milestone'],
    milestones: [
      'Attended my first robotics class.',
      'Became a top-performing student in robotics.',
      'Developed a strong interest in electronics and robotics.',
      'This early exposure influenced my eventual decision to pursue Electronics and Communication Engineering.',
    ],
  },
  {
    id: 'dps-patiala-class-vii',
    message: 'feat: completed seventh grade',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class VII',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 11,
    status: 'completed',
  },
  {
    id: 'dps-patiala-class-viii',
    message: 'feat: completed middle school education',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class VIII',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 12,
    status: 'completed',
  },
  {
    id: 'dps-patiala-computing-period',
    message: 'feat: built digital and programming foundations',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Classes IV–VIII',
    academicStage: 'middle-school',
    branch: 'school',
    chronologicalOrder: 13,
    status: 'milestone',
    description: 'These skills span the Classes IV–VIII period; individual grades are not confirmed.',
    milestones: [
      'Demonstrated a strong aptitude for computer applications and became familiar with Microsoft Excel.',
      'Explored visual programming with Scratch and introductory programming with QB64.',
      'Developed an interest in computational thinking and technology.',
    ],
  },
  {
    id: 'dps-indirapuram-class-ix',
    message: 'feat: began secondary education at DPS Indirapuram',
    institution: 'Delhi Public School, Indirapuram',
    location: 'Indirapuram, Ghaziabad, Uttar Pradesh, India',
    academicLevel: 'Class IX',
    academicStage: 'secondary',
    branch: 'school',
    chronologicalOrder: 14,
    status: 'completed',
  },
  {
    id: 'dps-indirapuram-class-x',
    message: 'feat: completed secondary school education',
    institution: 'Delhi Public School, Indirapuram',
    location: 'Indirapuram, Ghaziabad, Uttar Pradesh, India',
    academicLevel: 'Class X',
    academicStage: 'secondary',
    branch: 'school',
    chronologicalOrder: 15,
    status: 'completed',
  },
  {
    id: 'dps-indirapuram-secondary-development',
    message: 'feat: strengthened collaboration and communication',
    institution: 'Delhi Public School, Indirapuram',
    location: 'Indirapuram, Ghaziabad, Uttar Pradesh, India',
    academicLevel: 'Classes IX–X',
    academicStage: 'secondary',
    branch: 'school',
    chronologicalOrder: 16,
    status: 'milestone',
    description: 'These developments span Classes IX–X; no individual grade is assigned.',
    milestones: [
      'Developed stronger interpersonal and communication skills.',
      'Became more socially active and comfortable collaborating with peers.',
    ],
  },
  {
    id: 'dps-patiala-class-xi',
    message: 'feat: began preparation for engineering education',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class XI',
    academicStage: 'senior-secondary',
    branch: 'school',
    chronologicalOrder: 17,
    status: 'completed',
    milestones: [
      'Transitioned into senior secondary education.',
      'Focused on science and preparation for undergraduate engineering.',
    ],
  },
  {
    id: 'dps-patiala-class-xii',
    message: 'release: completed school education',
    institution: 'Delhi Public School, Patiala',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Class XII',
    academicStage: 'senior-secondary',
    branch: 'school',
    chronologicalOrder: 18,
    status: 'completed',
    tags: ['School complete'],
    milestones: [
      'Continued preparation for undergraduate engineering.',
      'Concluded formal school education and transitioned towards university-level technical studies.',
    ],
  },
  {
    id: 'thapar-semester-i',
    message: 'feat: entered the world of engineering',
    institution: 'Thapar Institute of Engineering and Technology',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Semester I · First Year',
    academicStage: 'university',
    branch: 'university',
    academicYear: '2025',
    chronologicalOrder: 19,
    status: 'completed',
    milestones: [
      'Began a Bachelor of Engineering in Electronics and Communication Engineering.',
      'Developed Zephyr Station, an IoT-based environmental monitoring project.',
      'Zephyr Station was recognised for presentation at a competition organised by the Thapar School of Energy and Environment.',
      'Applied theoretical engineering knowledge to practical hardware and software systems.',
    ],
    projectLinks: [
      { title: 'Zephyr Station', href: '/projects#zephyr-station' },
    ],
  },
  {
    id: 'thapar-semester-ii',
    message: 'feat: expanded into hands-on engineering',
    institution: 'Thapar Institute of Engineering and Technology',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Semester II · First Year',
    academicStage: 'university',
    branch: 'university',
    academicYear: '2026',
    chronologicalOrder: 20,
    status: 'completed',
    milestones: [
      'Continued developing practical engineering projects.',
      'Expanded experience across electronics, embedded systems, hardware development and software integration.',
      'Built a stronger understanding of engineering through project-based learning.',
    ],
    projectLinks: [
      { title: 'Electromagnet Controller', href: '/projects#electromagnet-controller' },
      { title: 'Inductance Meter', href: '/projects#inductance-meter' },
      { title: 'Servo Light Switch', href: '/projects#servo-light-switch' },
      { title: 'RFID Attendance System', href: '/projects#rfid-attendance-system' },
      { title: 'Shape Detection System', href: '/projects#shape-detection-system' },
    ],
  },
  {
    id: 'thapar-cs-minor',
    message: 'feat: introduced computer science as a minor',
    institution: 'Thapar Institute of Engineering and Technology',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Second Year · Computer Science Minor',
    academicStage: 'university',
    branch: 'university',
    academicYear: '2026',
    chronologicalOrder: 21,
    status: 'milestone',
    milestones: [
      'Began pursuing a Minor in Computer Science alongside the primary Electronics and Communication Engineering degree.',
      'Expanded academic interests beyond the traditional boundaries of Electronics and Communication Engineering.',
      'Began approaching technical problems through electronics, programming, computer science and systems engineering.',
    ],
  },
  {
    id: 'thapar-semester-iii',
    message: 'feat: embraced interdisciplinary engineering',
    institution: 'Thapar Institute of Engineering and Technology',
    location: 'Patiala, Punjab, India',
    academicLevel: 'Semester III · Second Year',
    academicStage: 'university',
    branch: 'university',
    academicYear: '2026',
    chronologicalOrder: 22,
    status: 'ongoing',
    head: true,
    milestones: [
      'Participated in my first hackathon.',
      'Made my first open-source contribution.',
      'Began exploring research-oriented engineering.',
      'Developed an interdisciplinary approach combining hardware, software and computational techniques.',
      'Expanded my interests towards integrated technical systems.',
    ],
    projectLinks: [
      { title: 'Competitions and achievements', href: '/certificates' },
      { title: 'Open-source contributions', href: '/journal' },
      { title: 'Research and technical reports', href: '/publications' },
      { title: 'VIGIL-FUSE', href: '/projects#vigil-fuse' },
      { title: 'SPECTRA-32', href: '/projects#vigil-spectra-32' },
    ],
  },
];

export const educationCommits: EducationCommit[] = entries.map((entry) => ({
  ...entry,
  hash: hashFromId(entry.id),
  author: 'shaxntanu',
}));

export const academicStageLabels: Record<AcademicStage, string> = {
  'pre-primary': 'Pre-primary',
  primary: 'Primary',
  'middle-school': 'Middle school',
  secondary: 'Secondary',
  'senior-secondary': 'Senior secondary',
  university: 'University',
};
