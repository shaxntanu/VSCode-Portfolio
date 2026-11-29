import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'Engineering-Portfolio');
const inventory = JSON.parse(readFileSync(join(root, 'sources/evidence-inventory.json'), 'utf8'));
const escape = (value = '') => String(value)
  .replaceAll('₹', 'INR ')
  .replaceAll('—', '-')
  .replaceAll('–', '-')
  .replaceAll('→', ' to ')
  .replaceAll('µ', 'micro')
  .replaceAll('Ω', ' ohm')
  .replace(/[\\{}$&#_%~^]/g, (character) => ({
    '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '$': '\\$', '&': '\\&', '#': '\\#',
    '_': '\\_', '%': '\\%', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}',
  }[character]));

const byCategory = (category) => inventory.items.filter((item) => item.category === category);
const externalLink = (url, label) => url && /^https:\/\//.test(url)
  ? `\\PortfolioLink{${escape(label)}}{${url}}\n`
  : '';
const portfolioSource = (entry) => externalLink(entry.source, 'Portfolio source record');
const linksFor = (entry, labels = []) => entry.links.map((url, index) => externalLink(url, labels[index] ?? `Source ${index + 1}`)).join('');
// The Blind Stick source profile has an unverified 2018 date, so omit it from the PDF until confirmed.
const dateLine = (value) => value && !String(value).includes('2018') ? `\\textit{${escape(value)}}\\par\n` : '';
const paragraphs = (value) => value ? `${escape(value)}\n\n` : '';
const bullets = (values = []) => values.length
  ? `\\begin{itemize}\n${values.map((value) => `\\item ${escape(value)}\n`).join('')}\\end{itemize}\n`
  : '';
const technologies = (values = []) => values.length
  ? `\\textbf{Tools and technologies:} ${escape(values.join(', '))}\\par\n`
  : '';
const sectionStart = (entry, title = entry.title, date = '') =>
  `\\needspace{7\\baselineskip}\n\\section{${escape(title)}}\n\\label{item:${escape(entry.id)}}\n${dateLine(date)}`;

const experience = byCategory('experience');
const education = byCategory('university');
const flagshipProjects = byCategory('flagship-project');
const softwareProjects = byCategory('software-project');
const embeddedProjects = byCategory('embedded-project');
const coursework = byCategory('coursework');
const circuitLabs = byCategory('circuit-lab');
const contributions = byCategory('open-source-contribution');
const articles = byCategory('technical-article');
const reports = byCategory('technical-report');
const credentials = byCategory('credential');
const workstation = byCategory('workstation')[0];
let output = `% Generated from professional evidence inventory ${inventory.revision}.\n`;

output += '\\chapter{Professional Experience and Leadership}\n';
for (const entry of experience) {
  const content = entry.content;
  output += sectionStart(entry, `${content.role} | ${content.organization}`, content.period);
  output += paragraphs(content.summary);
  output += '\\textbf{What I worked on}\\par\n';
  output += bullets(content.work);
  output += content.outcome ? `\\textbf{Recorded outcome:} ${escape(content.outcome)}\\par\n` : '';
  output += linksFor(entry, ['Organization or project']) + portfolioSource(entry);
}

output += '\\chapter{Education}\n';
output += 'I am pursuing a Bachelor of Engineering in Electronics and Communication Engineering at Thapar Institute of Engineering and Technology, alongside a Minor in Computer Science that began in my second year. The degree title follows the institute\'s official programme name.\\par\n\n';
output += '\\textbf{How my work developed at university}\\par\n';
for (const entry of education) {
  const content = entry.content;
  output += `\\subsection*{${escape(content.academicLevel)} (${escape(content.academicYear ?? '')})}\n`;
  output += paragraphs(content.description);
  output += bullets(content.milestones);
  if (content.projectLinks?.length) {
    output += '\\textbf{Related work:} ' + content.projectLinks.map((project) => `\\href{${project.href}}{${escape(project.title)}}`).join(', ') + '\\par\n';
  }
  output += '\\smallskip\n';
}
output += externalLink('https://eced.thapar.edu/programmes', 'Official degree programme');

const renderProject = (entry) => {
  const content = entry.content;
  const explanation = content.explanation;
  let section = sectionStart(entry, content.title, content.dateRange);
  if (explanation) {
    section += `\\textbf{Goal:} ${escape(explanation.purpose)}\\par\n`;
    section += `\\textbf{What I built:} ${escape(explanation.work)}\\par\n\n`;
    if (explanation.evidence) section += `\\textbf{Evidence:} ${escape(explanation.evidence)}\\par\n`;
    if (explanation.boundary) section += `\\textbf{Limit:} ${escape(explanation.boundary)}\\par\n`;
  } else {
    section += `\\textbf{What it does:} ${escape(content.description)}\\par\n\n`;
  }
  if (content.caseStudy?.designSections?.length) {
    section += '\\textbf{How the system is put together}\\par\n';
    section += bullets(content.caseStudy.designSections.map((part) => `${part.title}: ${part.description}`));
  }
  if (content.milestones?.length) section += `\\textbf{Recorded work}\\par\n${bullets(content.milestones)}`;
  section += technologies(content.technologies);
  const externalLabels = content.repositoryUrl
    ? ['Source repository', 'Project site or report', 'Additional project link']
    : ['Source repository or project', 'Project report', 'Additional project link'];
  section += linksFor(entry, externalLabels) + portfolioSource(entry);
  return section;
};

output += '\\chapter{Flagship Engineering Projects}\n';
output += 'These projects combine embedded software, electronics, research, and system documentation. Descriptions state what the project currently does and make test limits explicit.\\par\n\n';
for (const entry of flagshipProjects) output += renderProject(entry);

output += '\\chapter{Software and Data Projects}\n';
for (const entry of softwareProjects) output += renderProject(entry);

output += '\\chapter{Embedded Systems and Hardware Projects}\n';
for (const entry of embeddedProjects) output += renderProject(entry);

output += '\\chapter{Academic Engineering Work}\n';
for (const entry of coursework) {
  const content = entry.content;
  output += sectionStart(entry, content.title, content.year ? `Year ${content.year} | ${content.type}` : content.type);
  if (content.subject) output += `\\textbf{Course:} ${escape(content.subject)}\\par\n`;
  if (content.area) output += `\\textbf{Area:} ${escape(content.area)}\\par\n`;
  output += paragraphs(content.description);
  output += technologies(content.technologies);
  output += linksFor(entry, ['Course repository']) + portfolioSource(entry);
}

output += '\\chapter{Circuit and Simulation Labs}\n';
output += 'The following entries are circuit simulations or coursework records. A simulation demonstrates the modeled behavior; it does not certify a physical device.\\par\n\n';
for (const entry of circuitLabs) {
  const content = entry.content;
  output += sectionStart(entry, content.title, content.dateRange);
  output += paragraphs(content.description);
  if (content.workingPrinciple) output += `\\textbf{How it works:} ${escape(content.workingPrinciple)}\\par\n`;
  if (content.platform || content.software) output += `\\textbf{Platform:} ${escape([content.platform, content.software].filter(Boolean).join(', '))}\\par\n`;
  if (content.components?.length) {
    output += '\\textbf{Main parts}\\par\n';
    output += bullets(content.components.slice(0, 8).map((part) => `${part.name}: ${part.role}`));
  }
  output += linksFor(entry, ['Simulation', 'Schematic']) + portfolioSource(entry);
}

output += '\\chapter{Open-Source Contributions}\n';
output += 'Circup is Adafruit\'s command-line tool for installing and updating CircuitPython libraries on a connected microcontroller. CircuitPython is a Python implementation for small boards. Each entry below says whether the change merged, remains open, or was an initial proposal that was not merged.\\par\n\n';
for (const entry of contributions) {
  const content = entry.content;
  output += sectionStart(entry, `${content.project}: ${content.title}`, content.status);
  output += paragraphs(content.plainLanguage);
  if (content.detail) output += `\\textbf{Technical detail:} ${escape(content.detail)}\\par\n`;
  if (content.validation) output += `\\textbf{Validation or status:} ${escape(content.validation)}\\par\n`;
  output += [
    ['upstreamUrl', 'Pull request'],
    ['followUpUrl', 'Merged follow-up pull request'],
    ['mergedCommitUrl', 'Merged commit'],
    ['articleUrl', 'Article on Hashnode'],
  ].map(([key, label]) => externalLink(content[key], label)).join('') + portfolioSource(entry);
}

output += '\\chapter{Technical Writing and Reports}\n';
output += '\\section*{Technical articles}\n';
for (const entry of articles) {
  const content = entry.content;
  output += `\\subsection*{${escape(content.title)}}\n`;
  const articleMetadata = [content.type, content.date].filter(Boolean).map(escape).join(' | ');
  if (articleMetadata) output += `\\textit{${articleMetadata}}\\par\n`;
  output += `This article explains the related technical change or engineering topic in more detail.\\par\n`;
  output += linksFor(entry, ['Read the article']) + portfolioSource(entry);
}
output += '\\section*{Technical reports and academic documentation}\n';
output += 'These are project reports and course documents. They are not presented as peer-reviewed research papers.\\par\n\n';
for (const entry of reports) {
  const content = entry.content;
  output += `\\subsection*{${escape(content.title)}}\n`;
  output += `\\textit{${escape(content.type)} | ${escape(content.date)} | ${escape(content.status)}}\\par\n`;
  output += linksFor(entry, ['Open the report or document']) + portfolioSource(entry);
}

output += '\\chapter{Professional Learning and Recognition}\n';
output += 'This section lists technical courses, professional-development certificates, and internship documents recorded in the portfolio. The InAmigos Certificate of Selection was issued through Internshala.\\par\n\n';
for (const entry of credentials) {
  const content = entry.content;
  output += `\\subsection*{${escape(content.provider)}: ${escape(entry.title)}}\n`;
  if (content.tags?.length) output += `\\textit{${escape(content.tags.map((tag) => tag.replace(/^#/, '')).join(', '))} }\\par\n`;
  output += linksFor(entry, ['Credential or certificate']) + portfolioSource(entry);
}

output += '\\chapter{Development Environment}\n';
if (workstation) {
  const content = workstation.content;
  output += paragraphs(content.summary);
  output += '\\begin{description}[style=nextline,leftmargin=0pt,labelsep=0pt]\n';
  for (const [label, key] of [
    ['Computer', 'device'], ['Processor', 'processor'], ['Memory', 'memory'], ['Graphics', 'graphics'],
    ['Internal storage', 'internalStorage'], ['Virtualization software', 'virtualization'],
  ]) output += `\\item[${label}] ${escape(content[key])}\n`;
  output += '\\end{description}\n';
  output += linksFor(workstation, ['Garuda setup repository']) + portfolioSource(workstation);
}

mkdirSync(join(root, 'chapters'), { recursive: true });
writeFileSync(join(root, 'chapters/catalogue.tex'), output);
console.log(`Generated professional catalogue from ${inventory.items.length} records at ${inventory.revision}.`);
