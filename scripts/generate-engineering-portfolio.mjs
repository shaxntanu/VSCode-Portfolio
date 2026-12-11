import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'Engineering-Portfolio');
const inventory = JSON.parse(readFileSync(join(root, 'sources/evidence-inventory.json'), 'utf8'));
const visualManifest = JSON.parse(readFileSync(join(root, 'sources/project-visuals.json'), 'utf8'));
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
const escapeHref = (url = '') => String(url)
  .replaceAll('%', '\\%')
  .replaceAll('&', '\\&')
  .replaceAll('#', '\\#');
const byCategory = (category) => inventory.items.filter((item) => item.category === category);
const externalLink = (url, label) => url && /^https:\/\//.test(url)
  ? `\\PortfolioLink{${escape(label)}}{${escapeHref(url)}}\n`
  : '';
const inlineExternalLink = (url, label) => url && /^https:\/\//.test(url)
  ? `\\PortfolioInlineLink{${escape(label)}}{${escapeHref(url)}}`
  : '';
const portfolioSource = () => '';
const linksFor = (entry, labels = []) => entry.links.map((url, index) => externalLink(url, labels[index] ?? `Source ${index + 1}`)).join('');
const inlineLinksFor = (entry, labels = []) => entry.links
  .map((url, index) => inlineExternalLink(url, labels[index] ?? `Source ${index + 1}`))
  .filter(Boolean)
  .join(' · ');
const projectLinkLabel = (url, index, entry) => {
  if (entry.id === 'android-studio-apps' && url.includes('drive.google.com')) return 'Android App Development certificate';
  if (url.includes('github.com')) return 'Repository';
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'Watch video';
  if (url.includes('vercel.app') || url.includes('streamlit.app')) return 'Live demo';
  if (url.includes('notion.site')) return 'Project report';
  if (url.includes('linkedin.com')) return 'Team profile';
  return `Reference ${index + 1}`;
};
const projectLinks = (entry) => (entry.links ?? [])
  .map((url, index) => inlineExternalLink(url, projectLinkLabel(url, index, entry)))
  .filter(Boolean)
  .join(' · ');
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
  `\\needspace{5\\baselineskip}\n\\section{${escape(title)}}\n\\label{item:${escape(entry.id)}}\n${dateLine(date)}`;

const experience = byCategory('experience');
const education = byCategory('university');
const flagshipProjects = byCategory('flagship-project');
const softwareProjects = byCategory('software-project');
const embeddedProjects = byCategory('embedded-project');
const creativeProjects = byCategory('creative-computing');
const academicProjects = byCategory('academic-project');
const coursework = byCategory('coursework');
const circuitLabs = byCategory('circuit-lab');
const contributions = byCategory('open-source-contribution');
const articles = byCategory('technical-article');
const reports = byCategory('technical-report');
const credentials = byCategory('credential');
const workstation = byCategory('workstation')[0];

const projectCategories = new Set([
  'flagship-project', 'software-project', 'embedded-project', 'creative-computing',
  'academic-project', 'coursework', 'circuit-lab',
]);
const projectVisuals = {};
let generatedVisualPage = 0;
for (const entry of inventory.items.filter((item) => projectCategories.has(item.category))) {
  const visual = visualManifest.projects[entry.id]?.figure;
  if (!visual) throw new Error(`Missing project visual specification for ${entry.id}`);
  projectVisuals[entry.id] = { ...visual };
  if (visual.kind === 'generated') {
    generatedVisualPage += 1;
    projectVisuals[entry.id].path = 'output/generated/project-diagrams.pdf';
    projectVisuals[entry.id].page = generatedVisualPage;
  }
}
const extraVisualProjects = Object.keys(visualManifest.projects).filter((id) => !projectVisuals[id]);
if (extraVisualProjects.length) throw new Error(`Visual manifest has unknown projects: ${extraVisualProjects.join(', ')}`);
const projectFigure = (entry, placement = 'compact') => {
  const visual = projectVisuals[entry.id];
  if (!visual) throw new Error(`Missing project figure for ${entry.id}`);
  const options = visual.page ? `page=${visual.page}` : '';
  const caption = visual.kind === 'generated' ? visual.type : visual.caption;
  const command = placement === 'project'
    ? 'PortfolioProjectFigure'
    : placement === 'mini'
      ? 'PortfolioMiniFigure'
    : placement === 'side'
      ? 'PortfolioSideFigure'
      : 'PortfolioCompactFigure';
  return `\\${command}{${options}}{${visual.path}}{${escape(caption)}}\n`;
};

const featureProjectIds = new Set([
  ...flagshipProjects.map((entry) => entry.id),
  'marcus-omega', 'vs-code-portfolio', 'energy-consumption-analysis',
  'roleforge', 'unicode-clean', 'vanta-morph', 'radix2-booth-multiplier',
]);
const compactFigureProjectIds = new Set(['computer-always-awake', 'arduino-nano-mini-projects']);
const featureProjectPhotos = {
  'zephyr-station': {
    path: '../public/images/projects/zephyr-station/bench-assembly.jpeg',
    caption: 'Bench prototype with wired sensors and display hardware.',
  },
  'vigil-aether': {
    path: 'assets/aether/prototype-perfboard.jpeg',
    caption: 'User-supplied Aether prototype photograph: perfboard, controller, two antenna-bearing radio modules, OLED, and battery. Not a measured RF result.',
  },
  skyforge: {
    path: '../public/images/projects/skyforge/earlier-breadboard-prototype.jpeg',
    caption: 'Earlier HELIX prototype with an ADXL345 and OLED telemetry. SkyForge Iteration 2 uses a different documented sensor configuration.',
  },
};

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
    implementation: 'The update loop now enumerates the selected candidates from one and adds the current position and total to each successful update message, for example `5/389 Updated adafruit_gps`. The PR records a focused check using two mock modules; the final diff changes the loop and output statement without adding a test file.',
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
  'circuitpython-sd-card-close-before-bus-reset': {
    problem: 'During a CircuitPython soft reset, buffered writes to an SD card could be lost. The board reset its SPI bus before the file finalizer had closed the VFS handle and flushed pending data.',
    implementation: 'I traced the failure to shutdown ordering and proposed closing VFS file wrappers and FAT directory iterators before resetting hardware buses. The PR explored a shutdown-specific first finalizer pass and then marked storage-related object types with MP_TYPE_FLAG_FINALISER_FIRST so their cleanup could run earlier.',
    outcome: 'My PR #11647 was closed without merge after its head repository was deleted. A maintainer later said merged PR #12017 evolved from this work and credited several of my suggestions. The follow-up implementation and its hardware testing belong to another contributor. PR #11647 recorded 689 passing Build CI jobs while the documentation job was skipped, plus Unix, Zephyr, pre-commit and documentation checks. I did not report a physical SD-card test.',
    figure: 'assets/contribution-circuitpython-sd-card-reset-order.png',
    figureCaption: 'The initial proposal closes storage handles while the SPI bus is available, then allows bus reset to proceed.',
    status: 'Initial PR closed without merge; its ideas were credited in merged PR #12017',
    codeLanguage: 'C++',
    codeCaption: 'Excerpt from the initial proposal marking storage finalizers to run first',
    code: `MP_DEFINE_CONST_OBJ_TYPE(\n    mp_type_vfs_fat_fileio,\n    MP_QSTR_FileIO,\n    MP_TYPE_FLAG_ITER_IS_STREAM | MP_TYPE_FLAG_FINALISER_FIRST,\n    ...)`,
  },
  'circuitpython-tcp-send-timeout-retries': {
    problem: 'On Raspberry Pi Pico W, a finite socket.send timeout must cover both waiting for lwIP send-buffer space and retrying tcp_write after ERR_MEM. If only part of that path is timed, the call can outlast the timeout requested by the caller.',
    implementation: 'PR #12084 starts one timer before the send-space wait and reuses that budget in the tcp_write retry loop. When a finite, nonzero timeout expires, the call returns ETIMEDOUT. The change keeps tcp_write errors when tcp_output succeeds and explicitly preserves zero-timeout behavior.',
    outcome: 'Merged into CircuitPython as PR #12084. The PR records a successful raspberry_pi_pico_w firmware build with Arm GCC 14.3. No physical Pico W test was reported.',
    figure: 'assets/contribution-circuitpython-tcp-send-timeout.png',
    figureCaption: 'One finite timeout budget covers send-space waiting and lwIP write retries; expiry returns ETIMEDOUT.',
    codeLanguage: 'C++',
    codeCaption: 'Check the shared finite timeout budget during tcp_write retries',
    code: `if (socket->timeout != 0 && socket->timeout != (unsigned)-1 &&\n    mp_hal_ticks_ms() - start > socket->timeout) {\n    timed_out = true;\n    break;\n}`,
  },
};

const writingDetails = {
  'circuitpython-pico-w-ap-info': {
    code: `wifi_network_obj_t *ap_info = mp_obj_malloc(wifi_network_obj_t, &wifi_network_type);\nap_info->record = record;\nreturn MP_OBJ_FROM_PTR(ap_info);`,
    codeCaption: 'Wrap the collected CYW43 connection record as a CircuitPython network object',
    mechanism: 'An SSID is the network name, a BSSID identifies the access point, RSSI describes received signal strength, and the channel identifies the radio channel in use. I worked in the Raspberry Pi port\'s C hardware-abstraction layer, where the public Python API reaches the CYW43 driver. The implementation first checks whether a connection exists. It then requests BSSID, RSSI and channel data and returns None if the driver cannot supply them. On success, it combines those values with the stored SSID and authentication state in a network object. This makes connection inspection available through the same Python interface used on other supported boards.',
    validation: 'The initial PR records a successful mpy-cross build and whitespace check. A board firmware build was blocked by the installed compiler version, and no board was attached for a hardware run. The later merged follow-up explicitly credits the initial approach, but its author supplied the subsequent asynchronous-connection fixes and hardware results. Those results are not my own measurements.',
    lesson: 'This work connects Python API design with C driver integration. The engineering lesson is that returning connection details requires correct state handling as well as reading radio registers. The write-up also records the contribution trail so readers can distinguish my implementation proposal from the additional work that reached the upstream project.',
  },
  'circup-pr-294': {
    mechanism: 'The failure sits at the boundary between command-line options and backend code. A string and a tuple can both be indexed in Python, so passing a version string into code expecting a pair can produce a plausible-looking but incorrect first element. I constructed version_override as (cpy_version, board_id) only when both options are present; otherwise it remains None. I then supplied that value to both backend constructors. This preserves the backend\'s expected data contract and keeps disk access and Web Workflow consistent.',
    validation: 'The regression test invokes the command with an explicit version and board ID and checks the arguments received by the disk backend. The PR records passing changed-file hooks. Its full local Windows run reported 65 passing tests and five failures in existing path-format and install-command assertions. These are the results recorded during the contribution, not tests rerun while preparing this portfolio.',
    lesson: 'The article follows a user-visible update problem back to a mismatched internal data shape. It shows how a small change at an interface can remove a failure across multiple commands, and why a regression test should inspect the values passed between components rather than only checking the final message.',
  },
  'circup-pr-293': {
    mechanism: 'Click translates names such as red and bright_red into terminal escape sequences. I changed the affected red and green messages to bright_red and bright_green across commands, bundle management, device backends and the Web Workflow shell. The text of an error still tells the user what happened; color supplies an additional visual cue. The article explains that a terminal maps ANSI codes to its own palette, so the change cannot guarantee a particular RGB value or the same appearance on every background.',
    validation: 'Focused CLI tests request colored output and check for the bright-red and bright-green escape codes. The PR records two focused color tests passing, repository hooks passing, and successful upstream CI. It also records a side-by-side rendering for review on a light background. The full local Windows run had five unrelated assertion failures, so the write-up does not present that local run as an entirely passing suite.',
    lesson: 'This contribution treats terminal readability as part of developer-tool usability. It explains both the implementation and the design trade-off: a stronger dark-background color may behave differently on a light theme. The test verifies the emitted terminal protocol, while the visual review addresses the experience the protocol creates.',
  },
  'circup-pr-292': {
    mechanism: 'Circup keeps downloaded bundles and local bundle configuration in DATA_DIR on the computer. I registered clear-cache as a command that can run without a board. It checks whether that directory exists before doing any work, reports an empty cache directly, and uses click.confirm with abort=True before calling shutil.rmtree. Declining the prompt exits before deletion. I also refreshed the README help block and added a comparison against generated CLI help so the documentation stays aligned as commands change.',
    validation: 'The regression cases cover deletion after confirmation, preservation after cancellation and the README help output. The PR records the focused checks and changed-file hooks passing. Its full local Windows run had 67 passes and five failures in unchanged path-format and install-error assertions. The command operates on the computer-side directory and does not uninstall the libraries already stored on a microcontroller.',
    lesson: 'The article explains how to make a destructive maintenance operation understandable and deliberate: identify the target, explain what will be removed, ask for confirmation, and test refusal as well as success. It also connects implementation work with documentation maintenance, because a useful command needs discoverable and accurate help.',
  },
  'circup-pr-291': {
    mechanism: 'Circup already creates a modules_to_update list. I reused that list and changed the loop to enumerate candidates starting at one. After a successful backend update, the message includes the current index and len(modules_to_update). For example, 5/389 means the fifth candidate in a list of 389; it does not mean five updates have succeeded. Skipped or failed earlier candidates still have positions in the list. This distinction matters because the counter communicates location in a batch rather than a count of successful installations.',
    validation: 'The PR description records a focused check using two mock modules and passing formatting, lint and whitespace hooks. The final upstream diff is limited to the enumeration and output changes in commands.py; it does not contain a committed regression-test file. The full local Windows run recorded 65 passes and five pre-existing failures. The change was merged into Circup.',
    lesson: 'This is a deliberately small usability improvement to a long-running operation. The article shows how to use information already present in a program to explain progress without adding a separate tracking system. It also clarifies the counter\'s meaning so the interface does not imply success or completion that has not occurred.',
  },
  'circup-pr-290': {
    mechanism: 'A Python package is a directory of modules, typically with an __init__.py entry point. A device may still contain an older .py or .mpy file when the next library bundle ships that directory structure. I proposed checking the bundle for a directory matching the library name before falling back to the legacy file path. The disk backend copies the package tree, while the Web Workflow backend uploads package contents through its file operations. Both must remove the old installed shape and resolve the new source shape consistently.',
    validation: 'The proposal uses a public EMC2101 package fixture and checks both disk and Web backends, including install --update. Its PR records four focused Windows regression cases passing and five failures in unchanged tests in the full local suite. Upstream CI is successful, but the reviewer requested changes to test methodology. As checked on 30 November 2026, the PR is open and unmerged. Passing CI does not mean maintainer acceptance.',
    lesson: 'The article develops the problem from a file-copy failure into a compatibility issue between old installed state and new release structure. It demonstrates reasoning across a model object, two storage backends and regression fixtures. The review status remains visible as part of the collaboration record, including the work still subject to maintainer review.',
  },
  'circuitpython-sd-card-close-before-bus-reset': {
    code: `MP_TYPE_FLAG_ITER_IS_STREAM | MP_TYPE_FLAG_FINALISER_FIRST,`,
    codeCaption: 'Flag proposed to prioritize the file object finalizer during shutdown',
    mechanism: 'CircuitPython soft reset tears down runtime objects and board hardware. An SD-card file can still hold buffered data when reset begins. If the SPI bus is reset before the file wrapper is finalized, its close operation can no longer use the storage device and the last writes may be lost. I traced the failure to this lifecycle ordering and proposed that VFS file wrappers and FAT directory iterators close in an earlier shutdown pass. The PR also explored a type flag that marks these finalizers for earlier execution. The desired sequence is to close storage handles while the bus is alive, then reset the bus.',
    validation: 'The issue and pull request document the lost-write failure and its reproduction context. PR #11647 records passing Unix and Zephyr checks, pre-commit and Read the Docs checks, and 689 passing Build CI jobs while the documentation job was skipped. I did not report a physical SD-card hardware run. The PR was closed without merge after the head repository was deleted. A maintainer later stated that PR #12017 evolved from this proposal and credited several suggestions. That follow-up was implemented and hardware-tested by another contributor, so those results are not attributed to me.',
    lesson: 'This contribution shows how shutdown order can affect data integrity even when the normal write path is correct. It connects object finalization, filesystem cleanup and hardware-bus lifetime, and records the upstream outcome precisely: the original PR was not merged, while ideas from it informed another contributor’s merged follow-up.',
  },
};

const reportProjects = {
  'DOC-SBS-001': { id: 'blind-stick',
    method: 'The prototype uses an Arduino in a Tinkercad circuit to trigger an ultrasonic sensor, interpret the returned distance signal and drive a buzzer when an obstacle falls inside the configured range. This connects a measured input to an alert a user can notice. The report belongs to the early sensor-and-feedback part of my engineering work.',
    lesson: 'The central design question is how a distance reading becomes a clear alert. A simulation can illustrate that signal path, but it cannot establish real-world detection reliability, accessibility or safety for an assistive device.' },
  'DOC-ZPH-002': { id: 'zephyr-station',
    method: 'I integrated an ESP32 with environmental sensors, a local OLED, an RTC and SD-card storage. Sensor values are displayed locally, stored with timestamps and compared with alert thresholds. The documented hardware combines I2C devices, SPI storage, a 1-Wire temperature sensor and an analog gas sensor. Timestamped records allow a reader to examine trends instead of relying on a single display reading.',
    lesson: 'This stage of my work brings sensing, persistent data and local feedback into one system. The repository reports a 16-day run at 10-second intervals with 34,560 readings per sensor. That duration is a project-reported observation; it does not establish calibrated accuracy for every sensor or an independent certification.' },
  'DOC-JLT-003': { id: 'jolt-locator',
    method: 'I connected an ESP32 to a NEO-6M GPS receiver over UART and a QMC5883L compass and OLED over I2C. The GPS supplies position, the magnetometer supplies heading, and the display presents information for the configured destination. The project also includes a KiCad PCB design, extending the work from connected modules into a documented board layout.',
    lesson: 'This project combines two different kinds of navigation information: location and orientation. The documented outcome is a directional prototype and PCB design. It does not claim validated route guidance or a measured positioning accuracy.' },
  'DOC-TRM-004': { id: 'the-ruin-machine',
    method: 'The ESP32 simulation compares Martingale betting with a fixed-bet approach. It generates trial outcomes, updates bankroll and win statistics, and uses an OLED, buttons and buzzer to make the sequence interactive. Martingale increases the next stake after a loss; with finite funds, repeated losses make the required stake grow quickly. The device turns that sequence into an observable demonstration.',
    lesson: 'This report connects embedded interaction with probabilistic reasoning. A strategy can change the path of a bankroll without removing the underlying house edge. The prototype is an educational simulation, and a displayed run is not a statistical proof about all possible strategies.' },
  'DOC-WHP-005': { id: 'shape-detection-system',
    method: 'The coursework contains six Python and OpenCV image-analysis exercises. The approaches include thresholding to separate foreground from background, contours for geometric classification, color segmentation and circle detection. Exercises cover geometric shapes and examples involving cookies, cones, trees and smartwatch displays. The work uses explicit image-processing steps that can be inspected and adjusted.',
    lesson: 'This work expands my journey from physical sensor inputs to image data. The engineering task is to choose a representation that makes the desired object distinguishable. The portfolio describes coursework implementations and does not claim a benchmark accuracy or robustness across arbitrary lighting and backgrounds.' },
};

let output = `% Generated from professional evidence inventory ${inventory.revision}.\n`;

output += '\\chapter{Professional Experience and Leadership}\n';
for (const entry of experience) {
  const content = entry.content;
  const title = entry.id === 'in-amigos-foundation'
    ? 'Prompt Engineer | InAmigos Foundation'
    : `${content.role} | ${content.organization}`;
  output += sectionStart(entry, title, content.period);
  if (entry.id === 'in-amigos-foundation') {
    output += '\\textbf{Selection:} Selected through Internshala.\\par\n';
  }
  if (entry.id === 'team-oorja') {
    output += `\\PortfolioSideFigure{}{../public/images/experience/team-oorja-go-kart.jpeg}{Photo of Team Oorja's go-kart body. It provides project context and does not show the DAQ instrumentation.}\n`;
  }
  output += paragraphs(content.summary);
  output += '\\textbf{What I worked on}\\par\n';
  output += bullets(content.work);
  output += content.outcome ? `\\textbf{Recorded outcome:} ${escape(content.outcome)}\\par\n` : '';
  output += linksFor(entry, entry.id === 'team-oorja' ? ['Team Oorja LinkedIn profile'] : ['Organization or project']) + portfolioSource(entry);
}

output += '\\chapter{Education}\n';
output += 'I am pursuing a Bachelor of Engineering in Electronics and Communication Engineering at Thapar Institute of Engineering and Technology, alongside a Minor in Computer Science that began in my second year. The degree title follows the institute\'s official programme name. \\PortfolioInlineLink{Official degree programme}{https://eced.thapar.edu/programmes}\\par\n\n';
output += '\\textbf{How my work developed at university}\\par\n';
for (const entry of education) {
  const content = entry.content;
  output += `\\subsection*{${escape(content.academicLevel)} (${escape(content.academicYear ?? '')})}\n`;
  output += paragraphs(content.description);
  const milestones = entry.id === 'thapar-semester-iii'
    ? ['Participated in my first hackathon, made my first open-source contribution, and began exploring research-oriented engineering.']
    : content.milestones;
  output += bullets(milestones);
  // Semester III links repeat dedicated later chapters and leave an orphan print page.
  if (content.projectLinks?.length && entry.id !== 'thapar-semester-iii') {
    output += '\\textbf{Related work:} ' + content.projectLinks.map((project) => `\\href{${project.href}}{${escape(project.title)}}`).join(', ') + '\\par\n';
  }
  output += '\\smallskip\n';
}

const renderProject = (entry) => {
  const content = entry.content;
  const explanation = content.explanation;
  const analysis = content.analysis;
  if (!explanation || !analysis) throw new Error(`Missing complete project analysis for ${entry.id}`);
  const feature = featureProjectIds.has(entry.id);
  const periodOrType = content.dateRange ?? content.period ?? (content.year ? String(content.year) : '');
  const tools = (content.technologies ?? content.skills ?? []).join(' · ');
  let section = sectionStart(entry, content.title, feature ? '' : periodOrType);
  if (feature && tools) section += `\\ProjectMetaStrip{${escape(periodOrType)}}{${escape(tools)}}\n`;
  const sourceLinks = projectLinks(entry);
  if (sourceLinks) section += `\\textbf{Links:} ${sourceLinks}\\par\\smallskip\n`;
  const sidePhoto = featureProjectPhotos[entry.id];
  if (feature) {
    section += '\\noindent\\begin{minipage}[t]{0.57\\textwidth}\\vspace{0pt}\n';
    section += `\\textbf{Purpose and build:} ${escape(`${explanation.purpose} ${explanation.work}`)}\\par\n`;
    section += `\\textbf{Engineering choices:} ${escape(`${analysis.architecture} ${analysis.designReasoning}`)}\\par\n`;
    section += '\\end{minipage}\\hfill\\begin{minipage}[t]{0.39\\textwidth}\\vspace{0pt}\n';
    section += entry.id === 'quark-esp32-c3-monitor'
      ? '\\PortfolioProjectBoards{assets/quark-board-top.png}{assets/quark-board-bottom.png}\n'
      : sidePhoto
        ? `\\PortfolioProjectFigure{}{${sidePhoto.path}}{${escape(sidePhoto.caption)}}\n`
        : projectFigure(entry, 'project');
    section += '\\end{minipage}\\par\\smallskip\n';
  } else {
    section += `\\textbf{Purpose and build:} ${escape(`${explanation.purpose} ${explanation.work}`)}\\par\n`;
    section += `\\textbf{Engineering choices:} ${escape(`${analysis.architecture} ${analysis.designReasoning}`)}\\par\n`;
  }
  const evidence = analysis.evidence || explanation.evidence;
  const limits = analysis.limits || explanation.boundary;
  if (evidence || limits) {
    section += `\\textbf{Validation:} ${escape([evidence, limits].filter(Boolean).join(' '))}\\par\n`;
  }
  if (!feature) {
    const miniFigure = entry.category === 'creative-computing' || compactFigureProjectIds.has(entry.id);
    section += projectFigure(entry, miniFigure ? 'mini' : 'compact');
  }
  if (entry.id === 'skyforge') section += projectFigure(entry, 'compact');
  if (content.caseStudy?.designSections?.length) {
    section += '\\textbf{How the system is put together}\\par\n';
    section += bullets(content.caseStudy.designSections.map((part) => `${part.title}: ${part.description}`));
  }
  if (content.milestones?.length) section += `\\textbf{Recorded work}\\par\n${bullets(content.milestones)}`;
  if (!feature) section += technologies(content.technologies ?? content.skills);
  section += portfolioSource(entry);
  return section;
};

output += '\\chapter{Flagship Engineering Projects}\n';
output += 'These projects combine embedded software, electronics, research, and system documentation. Descriptions state what the project currently does and make test limits explicit.\\par\n\n';
for (const entry of flagshipProjects) {
  output += renderProject(entry);
  if (entry.id === 'zephyr-station') {
    const gallery = [
      '\\needspace{18\\baselineskip}',
      '\\begin{center}',
      '\\textbf{Selected Zephyr Station prototype photographs}\\par\\smallskip',
      '\\begin{minipage}[t]{0.62\\textwidth}',
      '\\vspace{0pt}\\centering',
      '\\includegraphics[width=\\linewidth,height=2.35in,keepaspectratio]{../public/images/projects/zephyr-station/bench-assembly.jpeg}\\par',
      '{\\small\\itshape Bench assembly showing the wired prototype and connected sensor modules.}',
      '\\end{minipage}\\hfill',
      '\\begin{minipage}[t]{0.34\\textwidth}',
      '\\vspace{0pt}\\centering',
      '\\includegraphics[width=\\linewidth,height=1.2in,keepaspectratio]{../public/images/projects/zephyr-station/oled-live-overview.jpeg}\\par',
      '{\\footnotesize\\itshape OLED overview with timestamp and environmental readings.}\\par\\vspace{0.12in}',
      '\\includegraphics[width=\\linewidth,height=1.2in,keepaspectratio]{../public/images/projects/zephyr-station/oled-environment-readings.jpeg}\\par',
      '{\\footnotesize\\itshape OLED environment screen with pressure, light, and humidity values.}',
      '\\end{minipage}',
      '\\end{center}',
    ].join('\n');
    output += gallery + '\n';
  }
  if (entry.id === 'vigil-aether') {
    output += '\\PortfolioCompactFigure{}{assets/aether-block-diagram.png}{Repository-provided Aether system diagram for the browser simulator. The photographed perfboard prototype and proposed KiCad carrier are separate evidence.}\n';
  }
  if (entry.id === 'quark-esp32-c3-monitor') {
    const gallery = [
      '\\needspace{15\\baselineskip}',
      '\\begin{center}',
      '\\textbf{QUARK hardware prototype and display snapshots}\\par\\smallskip',
      '\\begin{minipage}[t]{0.48\\textwidth}',
      '\\vspace{0pt}\\centering',
      '\\includegraphics[width=\\linewidth,height=1.85in,keepaspectratio]{assets/quark/codex-usage-display.jpeg}\\par',
      '{\\footnotesize\\itshape OLED showing the Codex usage page at one captured moment; it is not official billing headroom.}',
      '\\end{minipage}\\hfill',
      '\\begin{minipage}[t]{0.48\\textwidth}',
      '\\vspace{0pt}\\centering',
      '\\includegraphics[width=\\linewidth,height=1.85in,keepaspectratio]{assets/quark/system-telemetry-display.jpeg}\\par',
      '{\\footnotesize\\itshape OLED system page showing CPU load and frequency at one captured moment.}',
      '\\end{minipage}',
      '\\end{center}',
    ].join('\n');
    output += gallery + '\n';
  }
}

output += '\\chapter{Software and Data Projects}\n';
for (const entry of softwareProjects) output += renderProject(entry);

output += '\\chapter{Embedded Systems and Hardware Projects}\n';
for (const entry of embeddedProjects) output += renderProject(entry);

output += '\\chapter{Interactive and Creative Computing}\n';
output += 'I built a live hand-tracking effect in TouchDesigner and created a short educational video about operating-system concepts.\\par\n\n';
const renderCreativeProject = (entry) => {
  const content = entry.content;
  const explanation = content.explanation;
  const analysis = content.analysis;
  if (!explanation || !analysis) throw new Error(`Missing creative project analysis for ${entry.id}`);
  let section = `\\section{${escape(content.title)}}\n\\label{item:${escape(entry.id)}}\n`;
  if (content.dateRange) section += `\\textit{${escape(content.dateRange)}}\\par\n`;
  section += `\\textbf{Purpose and build:} ${escape(`${explanation.purpose} ${explanation.work}`)}\\par\n`;
  section += `\\textbf{Engineering choices:} ${escape(`${analysis.architecture} ${analysis.designReasoning}`)}\\par\n`;
  section += `\\textbf{Validation:} ${escape([analysis.evidence, analysis.limits || explanation.boundary].filter(Boolean).join(' '))}\\par\n`;
  section += projectFigure(entry, 'mini');
  section += technologies(content.technologies ?? content.skills);
  const creativeLinkLabels = entry.id === 'operating-systems-ai-video'
    ? ['Watch the video']
    : ['Source repository'];
  section += linksFor(entry, creativeLinkLabels) + portfolioSource(entry);
  return section;
};
if (creativeProjects.length === 2) {
  output += '\\noindent\\begin{minipage}[t]{0.48\\textwidth}\\vspace{0pt}\n';
  output += renderCreativeProject(creativeProjects[0]);
  output += '\\end{minipage}\\hfill\\begin{minipage}[t]{0.48\\textwidth}\\vspace{0pt}\n';
  output += renderCreativeProject(creativeProjects[1]);
  output += '\\end{minipage}\\par\\smallskip\n';
} else {
  for (const entry of creativeProjects) output += renderProject(entry);
}

output += '\\chapter{Academic Engineering Work}\n';
for (const entry of coursework) {
  const content = entry.content;
  const analysis = content.analysis;
  if (!analysis) throw new Error(`Missing academic analysis for ${entry.id}`);
  output += sectionStart(entry, content.title, content.year ? `Year ${content.year} | ${content.type}` : content.type);
  if (content.subject) output += `\\textbf{Course:} ${escape(content.subject)}\\par\n`;
  if (content.area) output += `\\textbf{Area:} ${escape(content.area)}\\par\n`;
  output += paragraphs(content.description);
  output += `\\textbf{Method and structure:} ${escape(analysis.method)}\\par\n`;
  output += `\\textbf{Evidence:} ${escape(analysis.evidence)}\\par\n`;
  output += `\\textbf{Scope and limits:} ${escape(analysis.limits)}\\par\n`;
  output += technologies(content.technologies);
  output += projectFigure(entry);
  output += linksFor(entry, ['Course repository']) + portfolioSource(entry);
}
output += '\\section{Distinct course project: 4x4 signed Radix-2 Booth multiplier}\n';
output += 'This project is part of the UEC612 Digital System Design repository and has its own technical case study below. It is listed separately from the course-lab collection because it has a dedicated sequential datapath, controller, exhaustive simulation, FPGA constraints, and photographed board demonstration.\\par\n';
for (const entry of academicProjects) {
  output += renderProject(entry);
  if (entry.id === 'radix2-booth-multiplier') {
    output += `\\begin{figure}[htbp]
\\centering
\\begin{minipage}[t]{0.48\\textwidth}
\\centering
\\includegraphics[width=\\linewidth,height=1.65in,keepaspectratio]{assets/booth/fpga-case-03.jpg}

\\small H03: (−3) × (−2) = 6, product LEDs 00000110.
\\end{minipage}\\hfill
\\begin{minipage}[t]{0.48\\textwidth}
\\centering
\\includegraphics[width=\\linewidth,height=1.65in,keepaspectratio]{assets/booth/fpga-case-09.jpg}

\\small H09: 7 × 7 = 49, product LEDs 00110001.
\\end{minipage}

\\medskip
\\begin{minipage}[t]{0.48\\textwidth}
\\centering
\\includegraphics[width=\\linewidth,height=1.65in,keepaspectratio]{assets/booth/fpga-case-10.jpg}

\\small H10: (−8) × 7 = −56, product LEDs 11001000.
\\end{minipage}\\hfill
\\begin{minipage}[t]{0.48\\textwidth}
\\centering
\\includegraphics[width=\\linewidth,height=1.65in,keepaspectratio]{assets/booth/fpga-case-11.jpg}

\\small H11: (−8) × (−8) = 64, product LEDs 01000000.
\\end{minipage}
\\caption{Four original photographs of the Boolean Spartan-7 board during documented Booth multiplier tests.}
\\label{fig:booth-fpga-board-cases}
\\end{figure}
`;
  }
}

output += '\\chapter{Circuit and Simulation Labs}\n';
output += 'The following entries are circuit simulations or coursework records. A simulation demonstrates the modeled behavior; it does not certify a physical device.\\par\n\n';
for (const entry of circuitLabs) {
  const content = entry.content;
  const analysis = content.analysis;
  if (!analysis) throw new Error(`Missing circuit analysis for ${entry.id}`);
  output += sectionStart(entry, content.title, content.dateRange);
  output += paragraphs(content.description);
  if (content.workingPrinciple) output += `\\textbf{How it works:} ${escape(content.workingPrinciple)}\\par\n`;
  output += `\\textbf{Engineering interpretation:} ${escape(analysis.interpretation)}\\par\n`;
  output += `\\textbf{What the simulation establishes:} ${escape(analysis.verification)}\\par\n`;
  if (content.platform || content.software) output += `\\textbf{Platform:} ${escape([content.platform, content.software].filter(Boolean).join(', '))}\\par\n`;
  if (content.components?.length) {
    output += '\\textbf{Main parts}\\par\n';
    output += bullets(content.components.slice(0, 8).map((part) => `${part.name}: ${part.role}`));
  }
  output += projectFigure(entry);
  const circuitLinks = inlineLinksFor(entry, ['Simulation', 'Schematic']);
  if (circuitLinks) output += `${circuitLinks}\\par\n`;
  output += portfolioSource(entry);
}

output += '\\chapter{Open-Source Contributions}\n';
output += 'These contributions improve CircuitPython storage shutdown, Circup library updates, terminal readability, and Pico W network inspection. Each entry explains the problem, the code change, and its verified outcome. The diagrams and code excerpts are printed here so the work can be understood without visiting an external page. Circup is Adafruit\'s command-line tool for installing and updating CircuitPython libraries on a connected microcontroller.\\par\n\n';
for (const [index, entry] of contributions.entries()) {
  const content = entry.content;
  const detail = contributionDetails[entry.id];
  if (!detail) throw new Error("Missing print detail for contribution " + entry.id);
  if (index > 0) output += '\\smallskip\n';
  output += '\\needspace{24\\baselineskip}\n';
  output += sectionStart(entry, content.project + ': ' + content.title, detail.status ?? content.status);
  output += '\\PortfolioSideFigure{}{'+ detail.figure +'}{'+ escape(detail.figureCaption) +'}\n';
  output += '\\textbf{Problem addressed:} ' + inlineText(detail.problem) + '\\par\n';
  output += '\\textbf{Code change:} ' + inlineText(detail.implementation) + '\\par\n';
  output += '\\textbf{Outcome and validation:} ' + inlineText(detail.outcome) + '\\par\n';
  output += '\\begin{lstlisting}[language=' + detail.codeLanguage + ',caption={' + escape(detail.codeCaption) + '}]\n' + detail.code + '\n\\end{lstlisting}\n';
  output += [
    ['upstreamUrl', 'Pull request'],
    ['followUpUrl', 'Merged follow-up pull request'],
    ['mergedCommitUrl', 'Merged commit'],
  ].map(([key, label]) => externalLink(content[key], label)).join('');
}

output += '\\chapter{Technical Writing and Reports}\n';
output += 'My technical writing records the engineering decisions behind my work. The project reports below cover sensor integration, data logging, navigation, embedded simulation and computer vision from November 2025 to March 2026. The later contribution articles explain work in the CircuitPython ecosystem: driver integration, command-line interfaces, compatibility bugs, maintenance commands and upstream review. The descriptions include the implementation and available evidence so a printed copy can stand on its own.\\par\n';
output += '\\textbf{2025: documenting embedded systems.} The Smart Blind Stick record explains a sensor-to-alert simulation. Zephyr Station brings multiple sensors, persistent logging and a local display into one device, while Jolt Locator combines positioning and heading with a first PCB design. These records show the system components and explain what their outputs mean.\\par\n';
output += '\\textbf{Early 2026: explaining computation through working projects.} The Ruin Machine connects an interactive embedded demonstration with probability and bankroll behavior. The image-processing coursework uses Python and OpenCV to make geometric structure visible in image data. These projects extend the same input-processing-output reasoning into simulation and computer vision.\\par\n';
output += '\\textbf{Late 2026: contributing within an upstream ecosystem.} The CircuitPython and Circup articles trace problems through APIs, storage lifecycles, backends and release structures. They document focused fixes, validation, review and the difference between an initial proposal and accepted upstream work. The writing makes the reasoning behind small code changes available to another developer or recruiter.\\par\n';
output += '\\section{Technical articles: implementation and engineering decisions}\n';
output += 'CircuitPython runs Python on microcontroller boards. Circup manages the libraries installed on those boards from a computer. The articles connect a developer-facing problem to the underlying code, then explain what was validated and where the contribution stands.\\par\n';
for (const entry of articles) {
  const content = entry.content;
  const contribution = contributions.find((item) => item.content.articleUrl === content.url);
  const detail = contribution && contributionDetails[contribution.id];
  if (contribution && !detail) throw new Error("Missing contribution detail for " + entry.id);
  output += '\\needspace{5\\baselineskip}\n\\subsection{' + escape(content.title) + '}\n';
  const articleMetadata = [content.type, content.date].filter(Boolean).map(escape).join(' | ');
  if (articleMetadata) output += '\\textit{' + articleMetadata + '}\\par\n';
  output += externalLink(content.url, 'Read on Hashnode');
  if (contribution && detail) {
    output += '\\textbf{Topic:} ' + inlineText(detail.problem) + '\\par\n';
    output += '\\textbf{Detailed contribution:} Section~\\ref{item:' + contribution.id + '}, page~\\pageref{item:' + contribution.id + '}.\\par\n';
    output += externalLink(contribution.content.upstreamUrl, 'Related pull request');
  } else {
    output += '\\textbf{Topic:} ' + escape(content.title) + '\\par\n';
  }
}
output += '\\smallskip\\section{Technical reports and academic documentation}\n';
output += 'These entries explain the underlying projects using their documented portfolio records. The report dates describe the publication record, not necessarily when a prototype was built. They are project and course documentation, with the implementation and evidence summarized here for readers of the printed edition.\\par\n\n';
for (const entry of reports) {
  const content = entry.content;
  const report = reportProjects[entry.id];
  const project = inventory.items.find((item) => item.id === report?.id);
  if (!report || !project) throw new Error(`Missing project context for report ${entry.id}`);
  const explanation = project.content.explanation;
  output += `\\needspace{18\\baselineskip}\n\\subsection{${escape(content.title)}}\n`;
  output += `\\textit{${escape(content.type)} | ${escape(content.date)} | ${escape(content.status)}}\\par\n`;
  output += `\\textbf{Purpose:} ${inlineText(explanation?.purpose ?? project.content.description)}\\par\n`;
  if (explanation) output += `\\textbf{My implementation:} ${inlineText(explanation.work)}\\par\n`;
  output += `\\textbf{Method and system design:} ${inlineText(report.method)}\\par\n`;
  output += `\\textbf{Outcome and engineering lesson:} ${inlineText(report.lesson)}\\par\n`;
  output += `\\textbf{Related project in this document:} Section~\\ref{item:${project.id}}, page~\\pageref{item:${project.id}}.\\par\n`;
  output += linksFor(entry, ['Original report (optional online reference)']);
}

output += '\\chapter{Professional Learning and Recognition}\n';
output += 'This section lists technical courses, professional-development certificates, and internship documents recorded in the portfolio. The InAmigos Certificate of Selection was issued through Internshala.\\par\n\n';
const renderCredential = (entry) => {
  const content = entry.content;
  let item = `\\noindent\\textbf{${escape(content.provider)}: ${escape(entry.title)}}\\par\n`;
  if (content.tags?.length) item += `{\\footnotesize\\itshape ${escape(content.tags.map((tag) => tag.replace(/^#/, '')).join(' · '))}}\\par\n`;
  item += linksFor(entry, ['Credential or certificate']) + portfolioSource(entry);
  return item + '\\vspace{4pt}\\par\n';
};
const credentialColumns = [[], []];
credentials.forEach((entry, index) => credentialColumns[index % 2].push(entry));
for (const [index, column] of credentialColumns.entries()) {
  if (index === 0) output += '\\noindent';
  output += `\\begin{minipage}[t]{0.48\\textwidth}\\vspace{0pt}\\small\n`;
  output += column.map(renderCredential).join('');
  output += '\\end{minipage}';
  if (index === 0) output += '\\hfill';
}
output += '\\par\\smallskip\n';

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


const sourceLabel = (entry, url, index) => {
  if (entry.id === 'android-studio-apps' && url.includes('drive.google.com')) return 'Android App Development certificate';
  if (url.includes('/pull/')) return 'Pull request';
  if (url.includes('hashnode.dev') || url.includes('medium.com')) return 'Article';
  if (url.includes('github.com')) return 'Repository';
  if (url.includes('vercel.app') || url.includes('streamlit.app') || url.includes('youtube.com')) return 'Project site or video';
  return 'Reference ' + (index + 1);
};
let sourceIndex = '\\chapter{Source Index}\\label{chapter:source-index}\n';
sourceIndex += 'Short links in this index point to the public records and project sources used to prepare this edition.\\par\\smallskip\n';
sourceIndex += '\\textbf{Profile links:} ' + [
  inlineExternalLink('https://shantanu-vsc-portfolio.vercel.app', 'Portfolio'),
  inlineExternalLink('https://github.com/shaxntanu', 'GitHub'),
  inlineExternalLink('https://www.linkedin.com/in/shantanu-maratha28', 'LinkedIn'),
  inlineExternalLink('https://hashnode.com/@shaxntanu', 'Hashnode'),
].join(' · ') + '\\par\\smallskip\n';
sourceIndex += '\\begin{longtable}{@{}p{0.31\\textwidth}p{0.63\\textwidth}@{}}\\small\n';
sourceIndex += '\\textbf{Portfolio record} & \\textbf{Linked evidence} ' + String.fromCharCode(92, 92) + '\n\\midrule\n';
for (const entry of inventory.items) {
  const sourceLink = inlineExternalLink(entry.source, 'Portfolio source record');
  const externalLinks = (entry.links ?? []).map((url, index) => inlineExternalLink(url, sourceLabel(entry, url, index))).filter(Boolean).join(' · ');
  if (!sourceLink && !externalLinks) continue;
  sourceIndex += escape(entry.title) + ' & ' + [sourceLink, externalLinks].filter(Boolean).join(' · ') + ' ' + String.fromCharCode(92, 92) + '\n';
}
sourceIndex += '\\bottomrule\n\\end{longtable}\n';

mkdirSync(join(root, 'chapters'), { recursive: true });
writeFileSync(join(root, 'chapters/catalogue.tex'), output);
writeFileSync(join(root, 'chapters/source-index.tex'), sourceIndex);
console.log(`Generated professional catalogue from ${inventory.items.length} records at ${inventory.revision}.`);
