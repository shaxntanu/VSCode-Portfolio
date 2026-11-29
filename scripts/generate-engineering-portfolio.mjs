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

const inlineText = (value = '') => escape(value).replace(/`([^`]+)`/g, (_, code) => {
  const breakable = code
    .replaceAll('\\_', '\\_\\allowbreak{}')
    .replaceAll('.', '.\\allowbreak{}');
  return `\\texttt{${breakable}}`;
});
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

// Curated, self-contained explanations and short source excerpts for the print portfolio.
// Keep these tied to the public upstream changes and do not imply ownership of follow-up work.
const contributionDetails = {
  'circup-pr-294': {
    problem: 'The CLI accepted a CircuitPython version and a board ID, but passed only the version string to the update backends. Their compatibility check expects both values together. The mismatch could make a local-path list or update operation parse the wrong value and fail.',
    implementation: 'The CLI now constructs a two-item override only when both options are present, then passes that pair to both the disk and Web Workflow backends. A regression test invokes the CLI with both manual values and checks that the backend receives the pair.',
    outcome: 'Merged in Circup. This fixes the manual-device identification path while leaving automatic device detection and the selected library list unchanged.',
    figure: 'assets/contribution-circup-board-override.png',
    figureCaption: 'Manual device identity remains a version and board-ID pair as it moves from the CLI to either backend.',
    codeLanguage: 'Python',
    codeCaption: 'Build the backend override only when both manual values are supplied',
    code: `version_override = (\n    (cpy_version, board_id)\n    if cpy_version is not None and board_id is not None\n    else None\n)`,
  },
  'circup-pr-293': {
    problem: 'Circup uses terminal colors to distinguish errors, warnings, and status messages. Standard red and green can be difficult to read against a black terminal background.',
    implementation: 'The change replaces the affected Click color names with their bright ANSI variants across Circup commands, bundle handling, device backends, and the Web Workflow shell. Focused CLI tests assert that the bright color codes are emitted.',
    outcome: 'Merged in Circup. Bright colors improve visibility in many dark terminal palettes, though the exact appearance still depends on each terminal and its configured ANSI palette.',
    figure: 'assets/contribution-circup-terminal-colors.png',
    figureCaption: 'Illustrative terminal swatches show the intended contrast change. Actual ANSI colors are controlled by the terminal palette.',
    codeLanguage: 'Python',
    codeCaption: 'Use a bright ANSI red for an install error',
    code: `click.secho(\n    f"Could not install '{name}': {ex}",\n    fg="bright_red",\n)`,
  },
  'circup-pr-292': {
    problem: 'Circup stores downloaded bundle data and local bundle settings on the computer. Before this change, clearing that local state required users to locate and remove the data folder themselves.',
    implementation: 'The new boardless `circup clear-cache` command first handles an already-empty cache, then asks for confirmation before removing Circup\'s local data directory. The work also adds tests for confirming and cancelling deletion and refreshes the README help example with a regression check.',
    outcome: 'Merged in Circup. The command removes Circup data on the computer; it does not uninstall libraries already copied to a connected CircuitPython board.',
    figure: 'assets/contribution-circup-clear-cache.png',
    figureCaption: 'The command checks for existing local data, requires confirmation, and leaves device-installed libraries alone.',
    codeLanguage: 'Python',
    codeCaption: 'Guard the local deletion with an explicit confirmation',
    code: `if not os.path.exists(DATA_DIR):\n    click.echo("Circup cache is already empty.")\n    return\n\nclick.confirm(\n    "This removes downloaded bundles and local bundle settings. Continue?",\n    abort=True,\n)\nshutil.rmtree(DATA_DIR)`,
  },
  'circup-pr-291': {
    problem: 'A user updating a large set of CircuitPython libraries could see update messages but had no indication of where the current library sat in the full update list.',
    implementation: 'The update loop now enumerates the selected candidates from one and adds the current position and total to each successful update message, for example `5/389 Updated adafruit_gps`. The regression test checks the displayed positions for multiple mock modules.',
    outcome: 'Merged in Circup. The index describes a module\'s position in the selected update list; it does not change which modules Circup selects or how updates are applied.',
    figure: 'assets/contribution-circup-update-progress.png',
    figureCaption: 'Each successful update message identifies its position in the selected batch.',
    codeLanguage: 'Python',
    codeCaption: 'Add the selected-list position to successful update output',
    code: `click.echo(f"{index}/{len(modules_to_update)} Updated {module.name}")`,
  },
  'tm1814-pr-6': {
    problem: 'Circup reads standard metadata from a CircuitPython library to identify its installed version and upstream repository. The TM1814 library source did not provide the `__version__` and `__repo__` values required by that check, so Circup could repeatedly report that an update was needed.',
    implementation: 'The change adds the two conventional module-level assignments to `adafruit_tm1814.py`. The version matches the value already recorded in the repository configuration, and the repository field points to the canonical Adafruit Git repository.',
    outcome: 'Merged in Adafruit_CircuitPython_TM1814. The pull request records a passing metadata-extractor check and repository hooks. This source-metadata change did not require a connected board.',
    figure: 'assets/contribution-tm1814-metadata.png',
    figureCaption: 'Circup can read the library version and repository directly from the module source during update checks.',
    codeLanguage: 'Python',
    codeCaption: 'Add the version and canonical repository metadata consumed by Circup',
    code: `__version__ = "0.0.0+auto.0"\n__repo__ = "https://github.com/adafruit/Adafruit_CircuitPython_TM1814.git"`,
  },
  'circuitpython-pico-w-ap-info': {
    problem: 'CircuitPython programs on Raspberry Pi Pico W could not use `wifi.radio.ap_info` to inspect the access point they had joined. The Raspberry Pi port raised `NotImplementedError` for this API.',
    implementation: 'My initial PR added a CYW43-backed implementation that checks connection state, reads the SSID, BSSID, signal strength, channel, and authentication mode, and packages the result as a CircuitPython network object. PR #11625 was closed without merge. A later PR by another contributor followed the same core approach, added handling for asynchronous connection state and stale network addresses, and was merged as #11646.',
    outcome: 'The initial proposal is credited as an unmerged contribution. Hardware results and validation reported on the merged follow-up belong to its author, not to me.',
    figure: 'assets/contribution-pico-w-ap-info.png',
    figureCaption: 'The proposed API maps the active Wi-Fi connection to a network-details object, or returns None when details are unavailable.',
    codeLanguage: 'C++',
    codeCaption: 'Return no access-point details if the CYW43 driver cannot read the connection',
    code: `cyw43_ev_scan_result_t record = {0};\nint32_t rssi;\nint32_t channel;\nif (cyw43_wifi_get_bssid(&cyw43_state, record.bssid) != 0 ||\n    cyw43_wifi_get_rssi(&cyw43_state, &rssi) != 0 ||\n    cyw43_ioctl(&cyw43_state, CYW43_IOCTL_GET_CHANNEL, sizeof(channel),\n        (uint8_t *)&channel, CYW43_ITF_STA) != 0) {\n    return mp_const_none;\n}`,
  },
  'circup-pr-290': {
    problem: 'A CircuitPython library can migrate from a single file such as `adafruit_emc2101.py` to a package directory containing `__init__.py` and related modules. Circup could still resolve the old single-file path, then fail when asked to copy the new package during an update.',
    implementation: 'The proposal checks whether the bundle contains a directory named after the library and uses that directory when present. Both disk and Web Workflow update paths then replace the old installed file with the package directory. Regression coverage uses the EMC2101 package fixture against both backends and the `install --update` command.',
    outcome: 'Open and unmerged as of 30 November 2026, with changes requested by a reviewer. The pull request reports four focused regression cases passing on Windows; its full local suite also reported five failures in unchanged tests. It is presented as a proposal, not an accepted change.',
    figure: 'assets/contribution-circup-package-migration.png',
    figureCaption: 'The update path detects the new package shape and supports replacement through disk and Web Workflow backends.',
    status: 'Open and unmerged; changes requested (checked 30 November 2026)',
    codeLanguage: 'Python',
    codeCaption: 'Prefer a package directory when a library has migrated from a single file',
    code: `package_path = os.path.join(search_path, self.name)\nif os.path.isdir(package_path):\n    self.bundle_path = package_path\nelse:\n    self.bundle_path = os.path.join(search_path, self.file)`,
  },
};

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
output += 'These contributions change how developers install CircuitPython libraries, diagnose terminal output, and inspect a Pico W network connection. Each entry explains the problem, the code change, and its verified outcome. The diagrams and code excerpts are printed here so the work can be understood without visiting an external page. Circup is Adafruit\'s command-line tool for installing and updating CircuitPython libraries on a connected microcontroller.\\par\n\n';
for (const [index, entry] of contributions.entries()) {
  const content = entry.content;
  const detail = contributionDetails[entry.id];
  if (!detail) throw new Error(`Missing print detail for contribution ${entry.id}`);
  if (index > 0) output += '\\clearpage\n';
  output += '\\needspace{26\\baselineskip}\n';
  output += sectionStart(entry, `${content.project}: ${content.title}`, detail.status ?? content.status);
  output += `\\textbf{Problem addressed:} ${inlineText(detail.problem)}\\par\n`;
  output += `\\textbf{Implementation:} ${inlineText(detail.implementation)}\\par\n`;
  output += `\\textbf{Outcome and validation:} ${inlineText(detail.outcome)}\\par\n`;
  output += `\\begin{center}\n\\includegraphics[width=\\textwidth,height=2.25in,keepaspectratio]{${detail.figure}}\\par\n{\\small\\textit{Figure: ${escape(detail.figureCaption)}}}\n\\end{center}\n`;
  output += `\\begin{lstlisting}[language=${detail.codeLanguage},caption={${escape(detail.codeCaption)}}]\n${detail.code}\n\\end{lstlisting}\n`;
  output += [
    ['upstreamUrl', 'Pull request'],
    ['followUpUrl', 'Merged follow-up pull request'],
    ['mergedCommitUrl', 'Merged commit'],
  ].map(([key, label]) => externalLink(content[key], label)).join('');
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
