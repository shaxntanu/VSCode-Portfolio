import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createContext, runInContext } from 'node:vm';
import ts from 'typescript';

const root = process.cwd();
function readData(filename) {
  const source = readFileSync(join(root, 'data', filename), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const context = createContext({ exports, require: () => { throw new Error(`Unexpected runtime import in ${filename}`); } });
  runInContext(output, context, { filename, timeout: 1000 });
  return JSON.parse(JSON.stringify(exports));
}

const { projects } = readData('projects.ts');
const { courseworkData } = readData('coursework.ts');
const { circuits } = readData('circuits.ts');
const { articles } = readData('journal.ts');
const { educationCommits } = readData('education.ts');
const { certificateData } = readData('certificates.ts');
const { papers } = readData('publications.ts');
const professional = readData('professionalPortfolio.ts');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const sourceUrl = (path) => `https://github.com/shaxntanu/VSCode-Portfolio/blob/${revision}/${path}`;
const record = (category, id, title, path, content, links = []) => ({
  category,
  id,
  title,
  source: sourceUrl(path),
  links: links.filter((link) => typeof link === 'string' && /^https:\/\//.test(link)),
  content,
});

const flagshipSlugs = new Set([
  'zephyr-station', 'vigil-fuse', 'vigil-spectra-32', 'vigil-aether', 'skyforge', 'jolt-locator', 'quark-esp32-c3-monitor',
]);
const softwareSlugs = new Set([
  'vs-code-portfolio', 'marcus-omega', 'energy-consumption-analysis', 'roleforge', 'unicode-clean',
  'vanta-morph', 'shape-detection-system', 'android-studio-apps', 'computer-always-awake',
]);
const creativeSlugs = new Set(['pixelated-mask-touchdesigner', 'operating-systems-ai-video']);
const duplicateProjectCards = new Set([
  'electromagnet-turns-controller-mini', 'servo-light-switch-mini', 'inductance-meter-mini',
]);
const selectedProjects = projects.filter((project) => !project.isComingSoon && !duplicateProjectCards.has(project.slug));
const missingProjectContent = selectedProjects.filter((project) =>
  !professional.projectExplanations[project.slug] || !professional.projectEngineeringAnalysis[project.slug],
);
if (missingProjectContent.length) {
  throw new Error(`Missing deep project analysis: ${missingProjectContent.map((project) => project.slug).join(', ')}`);
}
const projectRecords = selectedProjects.map((project) => {
  const category = creativeSlugs.has(project.slug)
    ? 'creative-computing'
    : flagshipSlugs.has(project.slug)
    ? 'flagship-project'
    : softwareSlugs.has(project.slug)
      ? 'software-project'
      : 'embedded-project';
  const { code, codeVariants, ...content } = project;
  const enriched = {
    ...content,
    hasSourceCode: Boolean(code || codeVariants),
    explanation: professional.projectExplanations[project.slug],
    analysis: professional.projectEngineeringAnalysis[project.slug],
  };
  return record(category, project.slug, project.title, 'data/projects.ts', enriched, [project.repositoryUrl, project.link, project.reportLink, project.streamlitLink, project.videoEmbed]);
});

const duplicatedCourseProjects = new Set(['android-studio-apps-coursework', 'shape-detection-coursework', 'energy-consumption-analysis-coursework']);
const selectedCourses = courseworkData.filter((course) => !course.projectReference && !duplicatedCourseProjects.has(course.slug));
const missingCourseAnalysis = selectedCourses.filter((course) => !professional.courseworkEngineeringAnalysis[course.slug]);
if (missingCourseAnalysis.length) {
  throw new Error(`Missing academic project analysis: ${missingCourseAnalysis.map((course) => course.slug).join(', ')}`);
}
const courseRecords = courseworkData
  .filter((course) => selectedCourses.includes(course))
  .map((course) => record('coursework', course.slug, course.title, 'data/coursework.ts', {
    ...course,
    analysis: professional.courseworkEngineeringAnalysis[course.slug],
  }, [course.repositoryUrl]));

const boothProject = courseworkData.find((course) => course.slug === 'digital-system-design');
const boothProjectRecords = [record(
  'academic-project',
  'radix2-booth-multiplier',
  '4x4 Signed Radix-2 Booth Multiplier',
  'data/coursework.ts',
  {
    title: '4x4 Signed Radix-2 Booth Multiplier',
    slug: 'radix2-booth-multiplier',
    dateRange: 'Year 2 | UEC612 Digital System Design course project',
    description: 'Sequential Verilog multiplier implemented and demonstrated on a Real Digital Boolean Spartan-7 board.',
    technologies: ['Verilog', 'Vivado XSim', 'FPGA', 'Signed arithmetic'],
    explanation: professional.projectExplanations['radix2-booth-multiplier'],
    analysis: professional.projectEngineeringAnalysis['radix2-booth-multiplier'],
    courseTitle: boothProject?.title ?? 'Digital System Design Lab',
  },
  [
    'https://github.com/shaxntanu/UEC612-Digital-System-Design/tree/main/Project-4x4_Booth_Multiplier',
    'https://github.com/shaxntanu/UEC612-Digital-System-Design/blob/main/Project-4x4_Booth_Multiplier/Project_Report.tex',
  ],
)];

const duplicateCircuits = new Set(['blind-stick-circuit', 'digital-system-design']);
const selectedCircuits = circuits.filter((circuit) => !duplicateCircuits.has(circuit.slug));
const missingCircuitAnalysis = selectedCircuits.filter((circuit) => !professional.circuitEngineeringAnalysis[circuit.slug]);
if (missingCircuitAnalysis.length) {
  throw new Error(`Missing circuit analysis: ${missingCircuitAnalysis.map((circuit) => circuit.slug).join(', ')}`);
}
const circuitRecords = selectedCircuits
  .map(({ code, codeVariants, ...circuit }) => record('circuit-lab', circuit.slug, circuit.title, 'data/circuits.ts', {
    ...circuit,
    hasSourceCode: Boolean(code || codeVariants),
    analysis: professional.circuitEngineeringAnalysis[circuit.slug],
  }, [circuit.link, circuit.schematicLink]));

const articleRecords = articles
  .filter((article) => article.category !== 'PERSONAL_WRITING')
  .map((article) => record('technical-article', article.id, article.title, 'data/journal.ts', article, [article.url]));

const universityRecords = educationCommits
  .filter((entry) => entry.branch === 'university')
  .map((entry) => record('university', entry.id, entry.academicLevel, 'data/education.ts', entry, [
    'https://eced.thapar.edu/programmes',
  ]));

const experienceRecords = professional.professionalRoles.map((role) => record(
  'experience', role.id, `${role.role} at ${role.organization}`, role.source, role, [role.link],
));
const contributionRecords = professional.openSourceContributions.map((contribution) => record(
  'open-source-contribution', contribution.id, `${contribution.project}: ${contribution.title}`,
  'data/professionalPortfolio.ts', contribution,
  [contribution.upstreamUrl, contribution.followUpUrl, contribution.issueUrl, contribution.mergedCommitUrl, contribution.articleUrl],
));

const credentialRecords = certificateData.flatMap((category) => category.certificates.flatMap((certificate) =>
  certificate.courses
    .filter((course) => !(category.categoryKey === 'achievements' && course.name === 'Logo Time Machine'))
    .filter((course) => course.name !== 'Stress Management')
    .map((course) => record('credential', `${certificate.provider}-${course.name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), course.name, 'data/certificates.ts', {
      provider: certificate.provider,
      category: category.categoryKey,
      tags: course.tags,
    }, [course.url])),
));

const reportRecords = papers.map((paper) => record('technical-report', paper.id, paper.title, 'data/publications.ts', paper, [paper.link]));
const workstationRecord = record('workstation', 'workstation-profile', 'Development workstation', professional.workstationProfile.source, professional.workstationProfile, [professional.workstationProfile.link]);

const inventory = [
  ...experienceRecords,
  ...universityRecords,
  ...projectRecords,
  ...boothProjectRecords,
  ...courseRecords,
  ...circuitRecords,
  ...contributionRecords,
  ...articleRecords,
  ...reportRecords,
  ...credentialRecords,
  workstationRecord,
];

const privateContactPattern = /(?:\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|(?:\+\d{1,3}[ -]?)?(?:\d{5}[ -]?\d{5}|\d{3}[ -.]\d{3}[ -.]\d{4}))/;
function containsContact(value, key = '') {
  if (/url|link|id|hash|date|year|time|range/i.test(key)) return false;
  if (typeof value === 'string') return privateContactPattern.test(value);
  if (Array.isArray(value)) return value.some((item) => containsContact(item));
  if (value && typeof value === 'object') return Object.entries(value).some(([childKey, childValue]) => containsContact(childValue, childKey));
  return false;
}
const privateContactRecords = inventory.filter((entry) => containsContact(entry.content));
if (privateContactRecords.length) {
  console.error('Records contain contact-like data: ' + privateContactRecords.map((entry) => entry.category + '/' + entry.id).join(', '));
  throw new Error('Professional portfolio inventory contains an email address or phone number.');
}
if (inventory.some((entry) => entry.category === 'reading' || entry.content?.category === 'PERSONAL_WRITING')) {
  throw new Error('Personal reading or writing must not appear in the professional PDF inventory.');
}
if (!inventory.some((entry) => entry.category === 'open-source-contribution' && entry.content.id === 'tm1814-pr-6')) {
  throw new Error('The merged Adafruit TM1814 contribution is missing from the PDF inventory.');
}

const chapterByCategory = {
  experience: 'Experience and Leadership',
  university: 'Education',
  'flagship-project': 'Flagship Engineering Projects',
  'software-project': 'Software and Data Projects',
  'embedded-project': 'Embedded Systems and Hardware Projects',
  'creative-computing': 'Interactive and Creative Computing',
  'academic-project': 'Academic Engineering Projects',
  coursework: 'Academic Engineering Work',
  'circuit-lab': 'Circuit and Simulation Labs',
  'open-source-contribution': 'Open-Source Contributions',
  'technical-article': 'Technical Writing',
  'technical-report': 'Technical Reports',
  credential: 'Professional Learning and Recognition',
  workstation: 'Development Environment',
};
const destination = join(root, 'Engineering-Portfolio', 'sources');
mkdirSync(destination, { recursive: true });
writeFileSync(join(destination, 'evidence-inventory.json'), JSON.stringify({
  revision,
  inventoryScope: 'Public portfolio work only. Personal articles, reading lists, contact details, and private project material are excluded. Public creative-computing projects listed in the portfolio are included.',
  limitations: [
    'Open-source statuses are recorded per contribution using the linked upstream pull request.',
    'The Pico W entry distinguishes the author’s closed initial PR from the later merged follow-up by another contributor.',
    'Project measurements are labeled as project-reported unless independently verified.',
    'The Stress Management certificate is omitted because its portfolio link duplicates the Interpersonal Skills certificate link.',
  ],
  items: inventory,
}, null, 2) + '\n');
writeFileSync(join(destination, 'coverage-matrix.md'),
  '# Professional engineering portfolio coverage\n\n' +
  `Inventory source revision: \`${revision}\`. Personal writing and reading records are excluded.\n\n` +
  '| Section | Item | Source record | Evidence links |\n| --- | --- | --- | --- |\n' +
  inventory.map((entry) => `| ${entry.category} | ${entry.title.replaceAll('\u2014', '-').replaceAll('\u2013', '-').replaceAll('|', '/')} | [portfolio source](${entry.source}) | ${entry.links.map((link, index) => `[${index + 1}](${link})`).join(', ') || 'Portfolio record'} |`).join('\n') + '\n\n' +
  'The generated LaTeX catalogue uses the section names above. Open and unmerged proposals are labeled explicitly; they are not described as accepted contributions.\n');
console.log(`Inventoried ${inventory.length} professional records at revision ${revision}.`);
console.log(`Projects ${projectRecords.length}; academic project case studies ${boothProjectRecords.length}; coursework ${courseRecords.length}; circuits ${circuitRecords.length}; open-source records ${contributionRecords.length}; articles ${articleRecords.length}; reports ${reportRecords.length}; credentials ${credentialRecords.length}.`);
