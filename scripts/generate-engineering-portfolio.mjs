import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'Engineering-Portfolio');
const inventory = JSON.parse(readFileSync(join(root, 'sources/evidence-inventory.json'), 'utf8'));
const escape = (value = '') => String(value).replaceAll('₹', 'INR ').replaceAll('—', '-').replaceAll('–', '-')
  .replaceAll('→', ' to ').replaceAll('µ', 'micro').replaceAll('Ω', ' ohm')
  .replace(/[\\{}$&#_%~^]/g, (character) => ({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','$':'\\$','&':'\\&','#':'\\#','_':'\\_','%':'\\%','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[character]));
const categories = [
  ['project', 'Project Catalogue'], ['coursework', 'Academic Projects'],
  ['circuit', 'Circuit Designs and Simulations'], ['article', 'Technical and Personal Writing'],
  ['education', 'Academic Development'], ['reading', 'Reading and Intellectual Interests'],
];
let output = `% Generated from public portfolio snapshot ${inventory.revision}.\n`;
for (const [category, heading] of categories) {
  output += `\\chapter{${heading}}\n`;
  for (const entry of inventory.items.filter((item) => item.category === category)) {
    const content = entry.content;
    output += `\\needspace{6\\baselineskip}\n\\section{${escape(entry.title)}}\n\\label{item:${entry.id}}\n`;
    if (content.dateRange || content.date || content.academicYear) output += `\\textit{${escape(content.dateRange || content.date || content.academicYear)}}\\par\n`;
    if (content.description || content.blurb) output += `${escape(content.description || content.blurb)}\n\n`;
    if (content.institution) output += `\\textbf{Institution:} ${escape(content.institution)}\\par\n`;
    if (content.academicLevel) output += `${escape(content.academicLevel)}\\par\n`;
    if (content.author) output += `\\textbf{Author:} ${escape(content.author)}\\par\n`;
    if (content.technologies?.length) output += `\\textbf{Technologies:} ${escape(content.technologies.join(', '))}\\par\n`;
    if (content.caseStudy) {
      output += `${escape(content.caseStudy.overview)}\n\n`;
      for (const section of content.caseStudy.designSections) output += `\\textbf{${escape(section.title)}} ${escape(section.description)}\n\n`;
    }
    if (content.milestones?.length) output += '\\begin{itemize}\n' + content.milestones.map((milestone) => `\\item ${escape(milestone)}\n`).join('') + '\\end{itemize}\n';
    const link = content.repositoryUrl || content.url || content.link;
    if (link && /^https:\/\//.test(link)) output += `\\textbf{Project or document:} \\url{${link}}\\par\n`;
    output += `\\smallskip{\\small\\href{${entry.source}}{Portfolio source: ${escape(entry.category)} / ${escape(entry.id)}}}\\par\n`;
  }
}
mkdirSync(join(root, 'chapters'), { recursive: true });
writeFileSync(join(root, 'chapters/catalogue.tex'), output);
console.log(`Generated catalogue from ${inventory.items.length} source records.`);
