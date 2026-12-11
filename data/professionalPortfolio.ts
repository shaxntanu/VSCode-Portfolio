export const professionalRoles = [
  {
    id: 'eleven-october',
    organization: 'Eleven October',
    role: 'Founder',
    period: 'October 2025 to present',
    summary: 'Started an open-hardware community for sharing embedded and IoT projects, including their firmware, circuit designs, and build notes.',
    work: [
      'Organize public repositories so other people can inspect how a device is assembled and programmed.',
      'Develop and document projects across ESP32 and ESP8266 boards, sensors, displays, and custom circuit boards.',
      'Maintain projects such as Jolt Locator, QUARK, and the RFID Attendance System.',
    ],
    source: 'pages/experience.tsx',
    link: 'https://github.com/ElevenOctober',
  },
  {
    id: 'ragastra',
    organization: 'Ragastra',
    role: 'Project Engineer, then Project Manager',
    period: 'September 2025 to August 2026',
    summary: 'Worked on a student maglev transportation concept, including wireless power transfer, electromagnetic systems, and the project repository.',
    work: [
      'Designed wireless-power-transfer coil layouts and power-delivery circuit concepts for a moving vehicle.',
      'Prepared cost, efficiency, and feasibility models for a short-track prototype.',
      'Maintained the team repository and its firmware, hardware files, and research documentation.',
      'Coordinated work across electronics, mechanical, and software tasks while serving as project manager from May to August 2026.',
    ],
    outcome: 'The team earned first position at the Ideastorm 2026 Punjab zonal round during IIT Roorkee E-Summit in February, and second place at IoT Innovate X at Thapar Institute. Ragastra was also selected as a national finalist for Ideastorm 2026.',
    source: 'pages/experience.tsx',
    link: 'https://github.com/Ragastra',
  },
  {
    id: 'grosity',
    organization: 'Grosity',
    role: 'Frontend Developer, Product Developer, then Product Development Team Lead',
    period: 'October 2025 to February 2026',
    summary: 'Progressed through three roles at an early-stage agritech startup, contributing to its public website and product planning.',
    work: [
      'Built and deployed the company website using React and Next.js.',
      'Helped plan a fresh-produce marketplace for farmers, vendors, and customers.',
      'Worked with the team on product direction and digital marketing activities.',
    ],
    source: 'pages/experience.tsx',
  },
  {
    id: 'in-amigos-foundation',
    organization: 'InAmigos Foundation',
    role: 'Prompt Engineer, selected through Internshala',
    period: 'October 2026',
    summary: 'Worked on prompts used in content and communication workflows.',
    work: [
      'Wrote structured prompts for content drafting, research assistance, and summarization.',
      'Reviewed generated responses for clarity, accuracy, tone, and fit with the requested task.',
      'Created reusable prompt templates for recurring work.',
    ],
    source: 'pages/experience.tsx',
  },
  {
    id: 'girlscript-summer-of-code',
    organization: 'GirlScript Summer of Code',
    role: 'Contributor and Mentee',
    period: 'May to October 2026',
    summary: 'Participated in an open-source program focused on learning collaborative development and maintainer workflows.',
    work: [
      'Worked with Git and GitHub issues, code review, and documentation as part of a contributor program.',
      'Developed experience collaborating with maintainers and other contributors.',
    ],
    source: 'pages/experience.tsx',
  },
  {
    id: 'iete-students-forum',
    organization: "IETE Students' Forum, Thapar Institute",
    role: 'Mentor',
    period: 'July 2026 to present',
    summary: 'Mentor students working on electronics and embedded-systems projects.',
    work: [
      'Help students reason through hardware design and firmware-development decisions.',
      'Share practical engineering workflows and technical knowledge.',
    ],
    source: 'pages/experience.tsx',
  },
  {
    id: 'electrofusion',
    organization: 'ElectroFusion Research Society, Thapar Institute',
    role: 'Core Member',
    period: 'December 2025 to present',
    summary: 'Support a student society focused on electronics and technical activities.',
    work: [
      'Contribute to event coordination, technical engagement, and society documentation.',
      'Take part in project ideation and student outreach.',
    ],
    source: 'pages/experience.tsx',
  },
  {
    id: 'team-oorja',
    organization: 'Team Oorja',
    role: 'Member, Electronics and Data Acquisition (DAQ)',
    period: 'April to October 2026',
    summary: 'Contributed to electronics, sensor integration, and DAQ work for Team Oorja\'s student electric go-kart project at Thapar Institute.',
    work: ['Worked with the electronics and data-acquisition systems associated with the go-kart project.'],
    link: 'https://www.linkedin.com/company/team-oorja/posts/?feedView=all',
    source: 'pages/experience.tsx',
  },
  {
    id: 'thapar-counselling-cell',
    organization: 'Thapar Institute Counselling Cell',
    role: 'Mental Health Student Ambassador',
    period: 'November 2025 to present',
    summary: 'Support campus mental-health awareness and help students find professional counselling resources.',
    work: ['Promote student well-being and connect students with the institute counselling service.'],
    source: 'pages/experience.tsx',
  },
];

export const openSourceContributions = [
  {
    id: 'circup-pr-294',
    project: 'Circup',
    title: 'Pass manual CircuitPython version and board ID together',
    status: 'Merged',
    plainLanguage: 'When users supplied both a CircuitPython version and a board ID manually, Circup needed to keep those two values paired while checking which library build matched the device. This change fixes that update check.',
    detail: 'Circup is a command-line program that installs and updates CircuitPython libraries on microcontroller boards.',
    upstreamUrl: 'https://github.com/adafruit/circup/pull/294',
    articleUrl: 'https://shaxntanu.hashnode.dev/pairing-a-circuitpython-version-with-its-board-id-in-circup',
    articleTitle: 'Pairing a CircuitPython Version with Its Board ID in Circup',
  },
  {
    id: 'circup-pr-293',
    project: 'Circup',
    title: 'Improve terminal color contrast',
    status: 'Merged',
    plainLanguage: 'Changed Circup status colors to brighter terminal variants so the output is easier to read on dark terminal backgrounds. The article also explains the trade-off: the same colors may be less clear on a white background.',
    detail: 'ANSI colors are the standard color codes many terminal programs use to style text.',
    upstreamUrl: 'https://github.com/adafruit/circup/pull/293',
    articleUrl: 'https://shaxntanu.hashnode.dev/making-circup-s-terminal-colors-clearer-on-dark-backgrounds',
    articleTitle: 'Making Circup’s Terminal Colors Clearer on Dark Backgrounds',
  },
  {
    id: 'circup-pr-292',
    project: 'Circup',
    title: 'Add a confirmed local cache cleanup command',
    status: 'Merged',
    plainLanguage: 'Added `circup clear-cache` so users can remove Circup’s downloaded bundle data and local bundle settings without searching for the folder themselves. Circup asks before deleting it, and the command does not uninstall libraries already copied to a device.',
    detail: 'The change also refreshed the README help example and added checks that keep that example aligned with the command-line help.',
    upstreamUrl: 'https://github.com/adafruit/circup/pull/292',
    articleUrl: 'https://shaxntanu.hashnode.dev/a-safe-confirmed-way-to-clear-circup-s-local-cache',
    articleTitle: 'A Safe, Confirmed Way to Clear Circup’s Local Cache',
  },
  {
    id: 'circup-pr-291',
    project: 'Circup',
    title: 'Show progress during multi-library updates',
    status: 'Merged',
    plainLanguage: 'Added a position such as `5/389` to long update runs, so users can tell how many libraries have been processed and how many remain. The change reuses the existing update list and does not alter which libraries are installed.',
    upstreamUrl: 'https://github.com/adafruit/circup/pull/291',
    articleUrl: 'https://shaxntanu.hashnode.dev/tracking-progress-in-long-circuitpython-library-updates',
    articleTitle: 'Tracking Progress in Long CircuitPython Library Updates',
  },
  {
    id: 'tm1814-pr-6',
    project: 'Adafruit CircuitPython TM1814',
    title: 'Add library metadata for Circup update checks',
    status: 'Merged',
    plainLanguage: 'The library file did not identify its version and source repository in the standard fields Circup reads. I added those fields, matching the version already recorded in the project configuration, so Circup can identify the installed library during update checks.',
    validation: 'The PR records a successful metadata-extractor check and passing repository hooks. No board hardware was needed for this metadata-only change.',
    upstreamUrl: 'https://github.com/adafruit/Adafruit_CircuitPython_TM1814/pull/6',
    mergedCommitUrl: 'https://github.com/adafruit/Adafruit_CircuitPython_TM1814/commit/14e6f5e',
  },
  {
    id: 'circuitpython-pico-w-ap-info',
    project: 'Adafruit CircuitPython',
    title: 'Initial implementation proposal for Pico W network details',
    status: 'Initial PR closed without merge; later follow-up merged',
    plainLanguage: 'I proposed an implementation for `wifi.radio.ap_info`, an API that lets a program ask which Wi-Fi access point a Pico W is connected to. My PR #11625 was closed without being merged. A later PR by another contributor used the same core approach, added fixes for asynchronous connections and stale network addresses, and was merged as PR #11646. The article credits my initial implementation and distinguishes my work from the merged follow-up.',
    validation: 'The hardware results in the merged follow-up were reported by its author, not run by me. They should not be read as my own hardware test results.',
    upstreamUrl: 'https://github.com/adafruit/circuitpython/pull/11625',
    followUpUrl: 'https://github.com/adafruit/circuitpython/pull/11646',
    articleUrl: 'https://shaxntanu.hashnode.dev/what-is-my-pico-w-connected-to',
    articleTitle: 'What Is My Pico W Connected To?',
  },
  {
    id: 'circup-pr-290',
    project: 'Circup',
    title: 'Handle updates when a library changes into a package',
    status: 'Open and unmerged when checked on 29 November 2026',
    plainLanguage: 'A CircuitPython library can change from one file into a folder of related files. This proposed change teaches Circup’s disk and Web update paths to find and install that folder correctly instead of treating it like the old single file.',
    validation: 'A reviewer requested changes. This remains a proposed contribution and is not recorded as accepted or merged.',
    upstreamUrl: 'https://github.com/adafruit/circup/pull/290',
    articleUrl: 'https://shaxntanu.hashnode.dev/when-a-circuitpython-module-becomes-a-package-fixing-circup-updates',
    articleTitle: 'When a CircuitPython Module Becomes a Package: Fixing Circup Updates',
  },
  {
    id: 'circuitpython-sd-card-close-before-bus-reset',
    project: 'Adafruit CircuitPython',
    title: 'Close SD-card files before resetting buses',
    status: 'Initial PR closed without merge; proposal credited in a merged follow-up',
    plainLanguage: 'I investigated why buffered writes to an SD card could be lost during a CircuitPython soft reset. The reset could shut down the SPI bus before the file object had closed and flushed its data. My PR proposed ordering storage-related cleanup ahead of bus reset. It was closed without merge, and a maintainer later said the merged follow-up evolved from this work and credited several of my suggestions.',
    detail: 'CircuitPython runs on microcontrollers. A VFS file wrapper manages access to storage such as an SD card, while SPI is the bus used by many SD-card modules. Closing a file can flush buffered data, so shutdown must close the file while its bus is still available.',
    validation: 'PR #11647 recorded passing Unix and Zephyr checks, pre-commit and documentation checks, and 689 passing Build CI jobs while the documentation job was skipped. No physical SD-card hardware test was reported for my PR. PR #12017 was implemented and hardware-tested by another contributor; it is linked as a follow-up, not presented as my authored or hardware-validated change.',
    upstreamUrl: 'https://github.com/adafruit/circuitpython/pull/11647',
    followUpUrl: 'https://github.com/adafruit/circuitpython/pull/12017',
    issueUrl: 'https://github.com/adafruit/circuitpython/issues/11562',
    articleUrl: 'https://shaxntanu.hashnode.dev/closing-sd-card-files-before-circuitpython-resets-the-bus',
    articleTitle: 'Closing SD Card Files Before CircuitPython Resets the Bus',
  },
  {
    id: 'circuitpython-tcp-send-timeout-retries',
    project: 'Adafruit CircuitPython',
    title: 'Apply one timeout budget to TCP send retries',
    status: 'Merged',
    plainLanguage: 'On Pico W, socket.send() can wait for space in lwIP’s TCP send buffer and retry tcp_write() when lwIP reports ERR_MEM. This change uses one timeout budget across both stages, returns ETIMEDOUT when a finite nonzero timeout expires, and prevents tcp_output succeeding from masking a failed write. Zero-timeout behavior remains unchanged.',
    detail: 'The change starts the timer before waiting for send-buffer space, checks that same budget during write retries, and preserves the tcp_write() error if a later tcp_output() succeeds.',
    validation: 'The pull request reports a successful raspberry_pi_pico_w firmware build with the supported Arm GCC 14.3 toolchain. No physical Pico W test was run.',
    upstreamUrl: 'https://github.com/adafruit/circuitpython/pull/12084',
    issueUrl: 'https://github.com/adafruit/circuitpython/issues/12035',
    articleUrl: 'https://shaxntanu.hashnode.dev/when-a-tcp-send-retries-its-timeout-should-keep-counting',
    articleTitle: 'When a TCP Send Retries, Its Timeout Should Keep Counting',
  },
];

export const projectExplanations: Record<string, { purpose: string; work: string; evidence?: string; boundary?: string }> = {
  'zephyr-station': {
    purpose: 'Track indoor temperature, humidity, pressure, and air-quality readings over time.',
    work: 'Integrated an ESP32 with environmental sensors, a local OLED display, a real-time clock, SD-card logging, and threshold alerts. The design keeps the readings available on the device and saves timestamped records for later review.',
    evidence: 'The project repository reports a 16-day run sampled every 10 seconds, with 34,560 readings per sensor. This is project-reported test data, not an independent certification.',
  },
  'jolt-locator': {
    purpose: 'Point toward a configured nearby Jolt store without relying on an online map.',
    work: 'Connected an ESP32 to a GPS receiver, compass sensor, and OLED. The GPS supplies coordinates; the compass supplies heading; the display presents location and direction for the prototype.',
    boundary: 'This is a prototype navigation aid. The portfolio does not claim route guidance or validated positional accuracy.',
  },
  'vigil-fuse': {
    purpose: 'Build VIGIL’s local command-line tool for auditing embedded firmware and IoT repositories.',
    work: 'As part of the VIGIL initiative, built a local command-line scanner that reads selected source, configuration, build, firmware, dependency, and hardware-policy files. It can report findings as text, JSON, or SARIF, and it keeps track of which parts of a repository were actually inspected.',
    boundary: 'It is an analysis tool, not a guarantee that a repository is secure. Optional analyzers and unsupported file types affect coverage.',
  },
  'vigil-spectra-32': {
    purpose: 'Provide a controlled environment for exploring security experiments around embedded systems.',
    work: 'Organized the project as a documented testbed with an experiment protocol, safety guidance, data-handling notes, and architecture material.',
    boundary: 'The repository describes an experimental lab testbed. Do not use it against systems without authorization or treat it as a production security product.',
  },
  'vigil-aether': {
    purpose: 'Make wireless channel behavior easier to explore without transmitting radio signals.',
    work: 'Built a deterministic browser simulator for channel selection and documented a KiCad carrier-board design with recorded ERC and DRC checks.',
    boundary: 'The browser simulation emits no RF. KiCad ERC and DRC checks are design checks, not proof that a manufactured board has been tested.',
  },
  skyforge: {
    purpose: 'Connect physical ESP32 controls to an interactive browser flight challenge.',
    work: 'Built an earlier breadboard controller prototype, then developed an Iteration 2 ESP32 DevKit V1 interface for a joystick, throttle potentiometer, buttons, and optional MPU-6050. The later firmware calibrates the inputs and streams control and tilt telemetry over USB serial. The repository also contains a standalone Vite and Three.js simulator and a KiCad four-layer PCB design.',
  },
  'quark-esp32-c3-monitor': {
    purpose: 'Show a compact view of computer and Codex App Server usage on a desk display.',
    work: 'Built an ESP32-C3 device with a 128 by 64 OLED and a Windows Python companion. The companion reads selected system and usage data, then sends it to the display over USB serial; the repository also contains a KiCad carrier-board design.',
  },
  'energy-consumption-analysis': {
    purpose: 'Group household electricity-use profiles by their daily shape rather than only by total consumption.',
    work: 'Created a Python research pipeline that converts synthetic load curves into 51 scale-normalized behavior features, reduces their dimensionality with PCA, and groups similar curves with K-means. The project includes validation and explanation views.',
    boundary: 'The documented study uses synthetic profiles. It is an exploratory student project, not a validated model of real households or a deployed energy service.',
  },
  'roleforge': {
    purpose: 'Help prepare a job application from evidence already present in a developer’s repositories.',
    work: 'Built a TypeScript command-line tool and skill that collect source-linked project evidence, compare it with job requirements, and prepare tailored resume or CV drafts for human review.',
    boundary: 'Generated application text still requires the candidate to check every claim. The tool should not invent evidence or submit applications without review.',
  },
  'unicode-clean': {
    purpose: 'Clean invisible Unicode and spacing problems in text before they cause confusing edits or comparisons.',
    work: 'Built a Python sanitizer, browser interface, and reusable agent skill. The tool preserves common code and URL spans, shows what it changed, and flags meaning-sensitive edits for review.',
  },
  'vanta-morph': {
    purpose: 'Turn a still image into an interactive particle-field visual.',
    work: 'Built a browser editor with WebGL motion controls and export options for an embeddable element or standalone HTML. Image processing happens in the browser; depth estimation uses the bundled model with a luminance-based fallback.',
  },
  'marcus-omega': {
    purpose: 'Offer a philosophy-focused chatbot with several ways to frame a conversation.',
    work: 'Built a web application around the Gemini API with 23 conversation modes, a bounded 10-turn context, and session-based chat and export controls.',
    boundary: 'Answers are generated by an AI model and need independent fact-checking.',
  },
  'rfid-attendance-system': {
    purpose: 'Register attendance from RFID cards and keep a timestamped record locally.',
    work: 'Split responsibilities across an Arduino Nano and ESP32: the Nano reads RFID cards and the real-time clock, while the ESP32 handles registration, duplicate checks, display and status feedback, and CSV storage on an SD card.',
  },
  'blind-stick': {
    purpose: 'Demonstrate obstacle alerts for a mobility-aid concept.',
    work: 'Created a Tinkercad proof of concept using an Arduino, ultrasonic distance sensing, and buzzer output to alert when an obstacle is within a configured range.',
    boundary: 'The portfolio evidence describes a simulation. It does not establish a tested or safety-certified assistive device.',
  },
  'the-ruin-machine': {
    purpose: 'Make probability and betting outcomes visible through a physical interactive demo.',
    work: 'Combined an ESP32, OLED, and buzzer in a simulator that lets users see the consequences of betting strategies.',
    boundary: 'It is an educational demonstration, not a proof about every possible gambling strategy or a financial product.',
  },
  'electromagnet-controller': {
    purpose: 'Wind a coil at a controlled speed for an electromagnet project.',
    work: 'Used an Arduino and CNC Shield V3 to pulse two stepper motors together; changing pulse timing changes the winding speed.',
  },
  'inductance-meter': {
    purpose: 'Estimate a coil’s inductance from how an RL circuit responds over time.',
    work: 'Sampled the circuit response with an ESP8266, estimated its time constant and total resistance, calculated inductance, and displayed the readings on an OLED.',
  },
  'servo-light-switch': {
    purpose: 'Operate physical wall switches from a Bluetooth-connected controller.',
    work: 'Sent commands over an HC-06 Bluetooth link to an ESP8266, which moved two servos to toggle switches and return to a resting position.',
  },
  'vs-code-portfolio': {
    purpose: 'Present engineering work through an interactive portfolio that feels familiar to users of Visual Studio Code.',
    work: 'Built a Next.js and React site with an editor-style shell, navigable project sections, theme and language controls, responsive layouts, and data-backed pages for projects, coursework, publications, skills, and GitHub activity.',
    boundary: 'The editor appearance is a portfolio interface, not an embedded copy of VS Code. Live service panels depend on the availability and limits of their upstream APIs.',
  },
  'shape-detection-system': {
    purpose: 'Explore how classical image-processing steps can reveal shapes and visual features in different images.',
    work: 'Organized six Python exercises around OpenCV, NumPy, Matplotlib, and Pillow. The tasks use thresholding, color segmentation, contours, geometric classification, and circle detection across shape, cookie, cone, tree, and smartwatch examples.',
    boundary: 'The repository is an educational collection of separate image-analysis exercises. It does not report a benchmark dataset, detection accuracy, or robustness across arbitrary camera conditions.',
  },
  'android-studio-apps': {
    purpose: 'Build two small Android applications as a first-year college event project.',
    work: 'The repository groups an EncoderDecoderApp and a Twitter-style social application, providing practice with Android screens, user input, and application-level data handling.',
    boundary: 'The available portfolio record describes a student project collection. It does not document a deployed service, production backend, or current compatibility test matrix.',
  },
  'arduino-nano-mini-projects': {
    purpose: 'Practice two Arduino Nano output paths: an I2C SSD1306 display and an RGB LED using PWM.',
    work: 'I kept the OLED text sketch and color-cycling sketch separate so each peripheral can be tested and debugged on its own.',
    boundary: 'These are starter examples, not one integrated product or a quantified hardware test.',
  },
  'computer-always-awake': {
    purpose: 'Keep a Windows computer from entering an idle state during a user-requested task.',
    work: 'I wrote a visible PowerShell loop that moves the pointer 50 pixels right and back every ten seconds; Ctrl+C or closing the terminal stops it.',
    boundary: 'Pointer movement can interrupt work, and Windows policies or application-specific idle detection may still activate.',
  },
  'pixelated-mask-touchdesigner': {
    purpose: 'Test a live hand-controlled pixel mask in TouchDesigner.',
    work: 'I connected webcam capture to MediaPipe landmarks and positioned the mask between thumb and index finger; reusable components keep tracking separate from the effect.',
    boundary: 'Tracking depends on camera view, lighting, hand pose, and runtime; this is a visual effect, not biometric identification.',
  },
  'operating-systems-ai-video': {
    purpose: 'Introduce core operating-system concepts through a short visual narrative.',
    work: 'I structured the visual narrative around introductory operating-system concepts.',
    boundary: 'No audience study or formal accuracy review is documented.',
  },
  'radix2-booth-multiplier': {
    purpose: 'Implement signed 4-bit multiplication in sequential Verilog and demonstrate the resulting RTL on a Boolean Spartan-7 FPGA board.',
    work: 'Designed a radix-2 Booth datapath that examines the pair {Q0, Q-1}, conditionally adds or subtracts a sign-extended multiplicand, then arithmetic-shifts a combined accumulator and multiplier register for four iterations. A four-state controller exposes start, busy, done, and shift-count signals.',
    evidence: 'The public UEC612 repository includes the synthesizable Booth module, an independent combinational array multiplier, a self-checking testbench, the project report, FPGA constraints, algorithm diagrams, and 15 photographed board cases. The report records 270 passing arithmetic checks and a reset check.',
    boundary: 'The 270 checks are the 14 directed assertions plus the 256-pair exhaustive sweep, not 270 unique operands. Only 15 board cases are photographed. The archived synthesis reports target XCVC1502, not the Boolean board XC7S50, and do not establish Spartan-7 timing closure.',
  },
};

// Engineering analysis for every distinct project shown in the portfolio.
// The three MINI_BUILDS aliases for projects described above are intentionally
// omitted by the inventory generator so the PDF does not repeat case studies.
export const projectEngineeringAnalysis: Record<string, {
  architecture: string;
  designReasoning: string;
  evidence: string;
  limits: string;
}> = {
  'blind-stick': {
    architecture: 'The documented proof of concept places an Arduino between the distance sensor and the alert output. The circuit source also samples a TMP36 temperature input, so the sample behavior combines obstacle distance and a temperature threshold rather than representing only one sensor path.',
    designReasoning: 'A timed trigger and echo measurement turns travel time into an approximate distance. Separating sensing from the threshold check makes the decision rule visible and easy to change in a teaching circuit.',
    evidence: 'The linked technical report and Tinkercad simulation are the evidence available for this entry. The circuit code uses a configured distance threshold and buzzer output.',
    limits: 'This is simulated proof of concept, not a built or safety-certified mobility aid. The portfolio record mentions voice alerts, but the linked circuit code demonstrates a buzzer rather than speech synthesis.',
  },
  'marcus-omega': {
    architecture: 'The application sends a bounded conversation context to Gemini and presents replies through a browser interface organized around 23 philosophical modes. The repository describes session-scoped conversations and user-controlled export.',
    designReasoning: 'A 10-turn context limit gives each conversation a finite working history. Session-only chat state avoids presenting the project as a durable personal-data store, while export makes persistence an explicit user action.',
    evidence: 'The public repository and linked project site describe the modes, context limit, and session/export behavior.',
    limits: 'Model output can be inaccurate or overly persuasive and should be checked independently. This is a conversational application, not a source of professional, medical, or legal advice.',
  },
  'vs-code-portfolio': {
    architecture: 'The site uses a Next.js and React application shell to present data-driven pages inside an editor metaphor. Project, coursework, article, publication, workstation, and skills content is stored in typed data modules and rendered by reusable page components.',
    designReasoning: 'Tabs, a file tree, command palette, terminal, and themes make the navigation model recognizable while the underlying content remains ordinary web pages. Keeping content outside presentation components makes project updates easier to review.',
    evidence: 'The public source includes the Next.js application, its data modules, theme and localization state, and dedicated portfolio pages. This PDF itself is built from a reproducible evidence inventory generated from those records.',
    limits: 'Live GitHub, Monkeytype, LeetCode, and other service panels depend on external services and rate limits. The editor styling does not claim feature parity with a code editor.',
  },
  'zephyr-station': {
    architecture: 'The ESP32 coordinates environmental sensors, a local OLED, a real-time clock, SD-card storage, and threshold alerts. Sensor readings flow to both immediate local feedback and timestamped records that can later be examined in a dashboard.',
    designReasoning: 'Local display and storage keep the core measurement loop useful without requiring a remote service. An RTC supplies timestamps so a sequence can be interpreted over time rather than as disconnected values.',
    evidence: 'The project repository reports a 16-day run sampled every 10 seconds, equivalent to 34,560 samples per sensor. The linked dashboard and technical report provide its implementation and observation record.',
    limits: 'The duration and sample count are project-reported, not an independent sensor calibration or reliability certification. Gas-sensor output is an indicator and should not be treated as a certified air-quality measurement.',
  },
  'vigil-fuse': {
    architecture: 'VIGIL’s FUSE is a local Python command-line scanner. It gathers bounded evidence from selected source, configuration, build, firmware, dependency, and hardware-policy files, then emits human-readable findings or machine-readable JSON and SARIF.',
    designReasoning: 'Attaching file evidence and inspection coverage to a finding helps a reviewer see why a rule fired and what the scanner did not inspect. Optional analyzers keep specialized checks separable from the core scan.',
    evidence: 'The public repository documents the CLI, output formats, analyzer boundaries, CI workflow, package, and release artifacts.',
    limits: 'A static signal is a review lead, not proof of exploitability, reachability, or a security defect. Unsupported file types and disabled optional analyzers reduce coverage; a clean scan does not prove a repository is secure.',
  },
  'vigil-spectra-32': {
    architecture: 'SPECTRA-32 separates an interactive scenario console from a Python virtual node and an ESP-IDF reference port. Its experiment workflow records the scenario, modeled events, and outcomes so vulnerable and hardened configurations can be compared.',
    designReasoning: 'The staged simulator provides a repeatable place to study behavior before depending on physical boards. Deterministic scenarios and explicit experiment notes make the comparison easier to reproduce and review.',
    evidence: 'The public repository documents the console, deterministic failure and recovery scenarios, virtual node, experiment protocol, safety rules, and planned hardware boundary.',
    limits: 'The recorded scenarios are software models. The ESP-IDF reference port is not evidence of completed hardware validation, and experiments are restricted to owned or explicitly authorized systems.',
  },
  'vigil-aether': {
    architecture: 'The browser model represents two nRF24 channel selectors over the RF_CH range 0 to 125 and maps a channel to a modeled center frequency. The repository separately contains a proposed ESP32 carrier-board design for two radio breakouts.',
    designReasoning: 'Sequential, fixed-offset, and seeded-random selection modes make channel choices reproducible and allow modeled visits and elapsed simulation time to be compared without requiring radio transmissions.',
    evidence: 'The repository records web checks and KiCad ERC/DRC results. A user-supplied photograph shows the perfboard prototype; the separate carrier-board design is not shown fabricated or fit-checked.',
    limits: 'The browser simulator emits no RF. Neither the photograph nor the legacy transmission routines establish measured range, propagation, or coexistence.',
  },
  skyforge: {
    architecture: 'The earlier breadboard prototype shown in the supplied photo is labeled HELIX (ADXL345) and displays pitch and PID roll/pitch values. The later Iteration 2 firmware uses an optional MPU-6050: it averages 160 startup samples for gyro bias and level reference, fuses gyro and accelerometer angles with a complementary filter, and falls back to stick-only control if the IMU is unavailable. The joystick center is averaged over 48 samples. Each 20-millisecond packet carries normalized joystick axes, throttle, roll and pitch, a button mask, and IMU status over 115200-baud USB serial.',
    designReasoning: 'A local serial link connects the physical controls directly to the browser game without a cloud service or account. Dead-zone and smoothing steps stabilize the stick input, while keyboard and mouse controls keep the simulator usable without a compatible serial browser or connected hardware.',
    evidence: 'The public source contains the Arduino firmware, a browser parser that bounds incoming values, the Three.js simulator, KiCad board files, and Gerber outputs. The hardware notes report KiCad ERC and DRC results for Iteration 2; these results are reported by the repository and were not independently rerun for this portfolio update.',
    limits: 'The software simulates a flight challenge and does not control or validate a real aircraft. The KiCad design is not presented as fabricated, fit-checked, or flight-tested. Web Serial is limited to supported Chromium browsers over HTTPS; the optional IMU does not provide absolute yaw.',
  },
  'jolt-locator': {
    architecture: 'An ESP32 receives coordinates from a NEO-6M GPS module over UART and heading from a QMC5883L compass over I2C, then presents the location and direction toward a configured destination on an OLED. The project also includes a KiCad PCB design.',
    designReasoning: 'Separating geographic position from orientation makes the navigation display depend on both where the device is and which way it faces. The design avoids requiring a live map for its basic directional view.',
    evidence: 'The public project repository, technical report, schematic, and PCB files document the sensor links and prototype design.',
    limits: 'No route planning, calibrated heading accuracy, GPS accuracy test, or manufactured-PCB validation is claimed. A compass requires calibration and can be disturbed by nearby magnetic material.',
  },
  'the-ruin-machine': {
    architecture: 'The ESP32 runs an interactive betting simulation and presents bankroll and outcome information through an OLED, buttons, and buzzer. It compares a fixed stake with a Martingale progression after losses.',
    designReasoning: 'Showing the state after each trial makes the growth of a recovery stake visible. The comparison separates a change in stake sizing from any change in the underlying probability of winning.',
    evidence: 'The public repository and technical report describe the simulator and its interaction model.',
    limits: 'A finite run is an educational illustration, not a statistical proof for every strategy or a prediction of future gambling outcomes. It is not a financial product.',
  },
  'electromagnet-controller': {
    architecture: 'An Arduino Uno issues coordinated step pulses through a CNC Shield V3 to two stepper motors that rotate the winding mechanism. Pulse timing controls the winding rate.',
    designReasoning: 'Driving both motors from one timing loop keeps their motion coordinated. Exposing the interval as the speed control makes the relationship between firmware timing and mechanical motion direct.',
    evidence: 'The public repository contains firmware and the project description identifies the Uno, CNC Shield V3, and paired motor arrangement.',
    limits: 'The source record does not provide measured winding tension, turn-count accuracy, coil temperature, or motor-current validation. Those quantities must be measured on the actual mechanism before relying on a winding result.',
  },
  'inductance-meter': {
    architecture: 'The ESP8266 samples the voltage response of an RL circuit after a step, estimates its time constant and total resistance, calculates inductance, and shows the result on an SSD1306 OLED.',
    designReasoning: 'The method uses the transient response rather than a calibrated commercial LCR front end. The calculation depends on identifying the time constant from sampled data and using the resistance in the same circuit model.',
    evidence: 'The public repository describes the RL time-constant method and contains the ESP8266 and OLED implementation.',
    limits: 'Accuracy depends on sample timing, ADC behavior, resistor value, wiring, and the selected transient window. The available project record does not claim traceable calibration against a reference inductance meter.',
  },
  'servo-light-switch': {
    architecture: 'An HC-06 Bluetooth serial link carries a command to an ESP8266. The controller maps the command to one of two servo outputs, moves an arm to toggle a wall switch, then returns the arm to its resting position.',
    designReasoning: 'Separating command reception from the servo action keeps the interface simple and allows each switch actuator to be addressed independently.',
    evidence: 'The public repository documents the ESP8266, HC-06, two servos, and switch-control behavior.',
    limits: 'The project does not establish electrical isolation, safe mains wiring, switch compatibility, or a certified home-automation installation. The physical actuator should be evaluated without exposing the controller or user to mains voltage.',
  },
  'rfid-attendance-system': {
    architecture: 'The Arduino Nano reads MFRC522 cards and DS3231 time; the ESP32 owns attendance rules, duplicate checks, OLED and status feedback, and CSV persistence on an SD card. Buttons support local registration, with a documented attendance reset interval.',
    designReasoning: 'Splitting reader and timekeeping from user-facing storage makes each controller responsibility visible. Local files keep the attendance record available without a cloud dependency.',
    evidence: 'The public repository lists the two controllers, peripherals, duplicate prevention, user registration, status outputs, and CSV storage.',
    limits: 'The record does not show a security assessment of card cloning, a privacy review for attendance data, power-loss recovery testing, or validation of clock drift. CSV persistence is not equivalent to a tamper-resistant attendance system.',
  },
  'shape-detection-system': {
    architecture: 'The repository is a collection of six image-analysis exercises, each pairing an input image with explicit preprocessing and a task-specific OpenCV operation. Contours support geometric classification; color masks, thresholds, and circle detection address other image examples.',
    designReasoning: 'Using separate exercises keeps the processing pipeline interpretable: a reader can inspect how a threshold or color range changes the candidate pixels before examining the detected shape.',
    evidence: 'The public repository contains six organized examples using Python, OpenCV, NumPy, Matplotlib, and Pillow, including geometric objects, cookies, cones, trees, and smartwatch displays.',
    limits: 'These examples do not report benchmark accuracy or generalization across varied lighting, backgrounds, cameras, or object poses. Threshold choices may need retuning for a new image.',
  },
  'android-studio-apps': {
    architecture: 'The year-one repository groups two separate Android applications: an encoder/decoder utility and a Twitter-style social interface. This gives the work two different interaction patterns, a focused tool flow and a multi-screen social-app flow.',
    designReasoning: 'Building both apps in an Android Studio collection provides practice with screens, user input, navigation, and application data without presenting them as one production backend.',
    evidence: 'The public repository is the source for the two app names and their student-project scope.',
    limits: 'The portfolio record does not establish a deployed service, user study, production authentication, or a current Android-device compatibility matrix.',
  },
  'energy-consumption-analysis': {
    architecture: 'The Python pipeline derives 51 scale-normalized behavioral features from daily load curves, applies PCA, and groups projected profiles with K-means. Validation and explanation views help inspect cluster structure; a separate web interface exposes the analysis.',
    designReasoning: 'Normalizing scale is intended to make timing and shape comparable apart from total energy magnitude. PCA compresses correlated features, while the cluster validation and explanation views make the result inspectable rather than treating a label as ground truth.',
    evidence: 'The public repository contains reproducible synthetic profiles with known archetypes, feature extraction, PCA and clustering code, plus separate scripts for measured datasets without behavioral ground-truth labels.',
    limits: 'The primary study is exploratory and synthetic. Results on measured subsets lack behavioral labels, and the work is not a validated utility forecasting or customer-classification service.',
  },
  'roleforge': {
    architecture: 'RoleForge follows a compiler-like flow: inspect repository files, extract source-linked candidate evidence, parse job requirements, match evidence to requirements, then draft application material for human review.',
    designReasoning: 'Treating source evidence as the input to an application draft makes each claim traceable. The tool separates evidence collection from job matching so unsupported requirements can remain gaps instead of being filled by invention.',
    evidence: 'The public repository documents a TypeScript CLI and portable skill, with repository analysis, evidence mapping, resume/CV generation, and opportunity discovery workflows.',
    limits: 'Repository inspection can miss work or misinterpret context. A human must verify every generated claim and decide whether to submit an application; the tool must not invent evidence.',
  },
  'unicode-clean': {
    architecture: 'A dependency-free Python sanitizer applies conservative Unicode and whitespace rules, while the repository packages the same workflow as a cross-agent skill and an optional browser interface.',
    designReasoning: 'Preserving code and URL spans reduces the chance that cleanup changes executable examples or links. Showing the proposed edits and flagging meaning-sensitive transformations keeps the user in control.',
    evidence: 'The public repository contains the Agent Skills instructions, Python helper, and browser app. It supports installation across Codex and Claude Code using the portable skill format.',
    limits: 'Unicode cleanup is context-sensitive. A string that looks invisible can be meaningful in a language, identifier, or domain, so review is required for flagged or unrecognized text.',
  },
  'vanta-morph': {
    architecture: 'The browser editor estimates image depth with the bundled FastDepth model and falls back to luminance if the model is unavailable. WebGL renders a pointer-reactive particle field, and the output can be exported as a custom element or standalone HTML.',
    designReasoning: 'Local image processing avoids sending the selected image to a remote rendering service. A luminance fallback preserves a usable output path when depth inference cannot load, while motion controls expose the visual transformation to the user.',
    evidence: 'The public repository and site describe the upload, depth and motion controls, WebGL rendering, and two export formats.',
    limits: 'The depth map is an estimate and can misread ambiguous scenes. Output quality and frame rate vary with image content, browser, graphics hardware, and model availability; no universal performance claim is made.',
  },
  'computer-always-awake': {
    architecture: 'A foreground PowerShell loop generates periodic pointer movement and exits on Ctrl+C.',
    designReasoning: 'Keeping the utility in a terminal avoids a background service and leaves its run state visible.',
    evidence: 'The reviewed jiggler.ps1 source specifies 50-pixel movement every ten seconds.',
    limits: 'Windows policies, remote sessions, or application-specific idle detection may still activate.',
  },
  'arduino-nano-mini-projects': {
    architecture: 'One sketch sends text to an OLED over I2C; another cycles an RGB LED with PWM.',
    designReasoning: 'Separate sketches make bus communication and timer-driven output easier to inspect.',
    evidence: 'The repository contains both Arduino Nano examples.',
    limits: 'No integrated enclosure, calibrated color output, or extended reliability test is documented.',
  },
  'quark-esp32-c3-monitor': {
    architecture: 'A Windows companion reads selected local telemetry and Codex App Server usage, then sends a compact update over USB serial to an ESP32-C3 and its 128 by 64 OLED. A physical switch selects system or Codex pages; a button advances or refreshes a page.',
    designReasoning: 'A wired local serial link keeps the display path on the computer rather than introducing a cloud relay. The device and companion divide host-specific collection from embedded rendering.',
    evidence: 'The public repository includes the firmware, Windows companion, CI workflow, system diagram, and KiCad carrier-board files. User-supplied photographs show the assembled display and captured Codex and system telemetry pages.',
    limits: 'The photographs document the device and displayed snapshots, not independent accuracy tests. Readings depend on locally available operating-system and App Server data. This is a convenience display, not an official billing or quota API, and it does not report billing headroom.',
  },
  'pixelated-mask-touchdesigner': {
    architecture: 'Webcam frames feed MediaPipe hand landmarks; thumb and index points position the mask.',
    designReasoning: 'Landmarks make placement respond to gesture, while reusable components can be connected to other TouchDesigner scenes.',
    evidence: 'The public repository lists the project and reusable tracking components.',
    limits: 'Tracking quality depends on camera view, lighting, hand pose, and runtime.',
  },
  'operating-systems-ai-video': {
    architecture: 'The video sequences introductory operating-system ideas through visual storytelling.',
    designReasoning: 'The visual sequence presents introductory operating-system concepts in a short format.',
    evidence: 'The portfolio links the published video.',
    limits: 'No audience study or formal accuracy review is documented.',
  },
  'radix2-booth-multiplier': {
    architecture: 'The design stores a five-bit signed accumulator A, a sign-extended five-bit multiplicand M, a four-bit multiplier Q, and one prior multiplier bit Q-1. A ten-bit concatenation {A,Q,Q-1} is arithmetically shifted after each Booth decision; after the fourth shift, {A[3:0],Q} is captured as the signed eight-bit product.',
    designReasoning: 'Radix-2 recoding converts each adjacent multiplier-bit pair into no operation, addition, or subtraction, reusing one add/subtract datapath rather than building a combinational array of partial products. The five-bit accumulator preserves the signed -8 endpoint during intermediate arithmetic.',
    evidence: 'The repository includes synthesizable RTL, an independent magnitude-based array reference, a testbench comparing both implementations and a signed expression, and the project report. The report records 14 directed checks plus all 256 signed operand pairs, reset and handshake checks, and 15 photographed Boolean-board cases.',
    limits: 'The exhaustive result is project-reported XSim evidence, not independently rerun here. The 15 board photos cover selected cases, not the complete input space. The archived utilization report is for XCVC1502 rather than the Boolean Spartan-7 target; no Spartan-7 timing report is supplied. A mechanical start button needs synchronization/debounce, and the one-cycle done pulse needs latching or stretching for a human-visible indicator.',
  },
};

export const courseworkEngineeringAnalysis: Record<string, {
  method: string;
  evidence: string;
  limits: string;
}> = {
  'malus-maglev-simulation': {
    method: 'The repository pairs two interactive models: Malus\'s law relates transmitted intensity to the square of the cosine of the angle between polarizers, while the magnetic-levitation demonstration animates the balance between magnetic force and a modeled mass. User-adjustable parameters make the relationship visible.',
    evidence: 'The public repository contains the Python simulations and their controls. These are computational demonstrations rather than physical optics or magnetic-bearing measurements.',
    limits: 'The levitation model is an educational abstraction and does not model every nonlinear, thermal, geometric, or feedback-control effect in a real apparatus.',
  },
  'c-mini-projects': {
    method: 'The repository collects standalone C console exercises around input/output, conditionals, loops, arithmetic, and simple state. Examples include calculators, number guessing, password-attempt logic, prime and parity checks, BMI and age tools, quadratic roots, and ASCII conversion.',
    evidence: 'The public source repository lists the individual beginner programs, making the collection useful for tracing how small control-flow ideas map to executable code.',
    limits: 'These exercises are introductory programs rather than a single maintained application. The portfolio does not claim production input validation or a formal automated test suite for the entire collection.',
  },
  'optimization-techniques': {
    method: 'The MATLAB lab explores linear-programming feasible regions, candidate basic feasible solutions, constraint plots, corner points, and objective-value comparison.',
    evidence: 'The public course repository contains the MATLAB lab scripts. The analysis in this document describes the repository scope and does not assert a solver benchmark.',
    limits: 'A plotted feasible region and corner-point search illustrate small teaching examples; they are not evidence of large-scale optimization performance or numerical robustness.',
  },
  'ai-for-engineers': {
    method: 'The course repository progresses from Python fundamentals and tabular preprocessing to a house-price regression exercise and McCulloch-Pitts threshold models for logic gates.',
    evidence: 'The public lab repository separates exercises by topic, allowing the progression from data handling to basic supervised learning and hand-constructed neuron behavior to be inspected.',
    limits: 'Course exercises demonstrate concepts and do not establish predictive accuracy beyond their examples or a production machine-learning workflow.',
  },
  'digital-system-design': {
    method: 'The UEC612 labs move from combinational Boolean logic and behavioral/structural multiplexers to a ripple-carry adder and ALU, then to clocked SIPO shift registers and FPGA-oriented constraints. The course repository also contains a separate 4 by 4 signed radix-2 Booth multiplier, analyzed in the next section.',
    evidence: 'The public repository contains six experiment folders, Verilog source and testbenches, simulation artifacts, and FPGA files. The multiplier case study below distinguishes reported simulation results from photographed board demonstrations.',
    limits: 'Simulation verifies modeled RTL behavior under its testbench; it does not by itself prove timing closure or reliable behavior on physical hardware. The archived synthesis target and the later Boolean board target are different devices.',
  },
  'mangonel-edp': {
    method: 'The public repository currently serves as an Engineering Design Project resource collection and includes the Lab 0 Mangonel spreadsheet workbook. The workbook is the available artifact for examining the project parameters and calculations.',
    evidence: 'The repository description identifies the resource repository and the workbook; no additional tested launcher, manufactured mechanism, or detailed performance report is claimed here.',
    limits: 'The linked evidence is limited to a spreadsheet resource. This portfolio does not infer launch range, structural safety, material properties, or a completed physical design from the repository name.',
  },
  'os-shell-commands-ucm002': {
    method: 'The lab repository is arranged by operating-system topics, from navigation, paths, file operations, and redirection to process system calls and pthread-based concurrency. Runnable shell and C examples connect command syntax to operating-system behavior.',
    evidence: 'The public repository contains lab-wise notes and examples, including process and thread material.',
    limits: 'These examples are course exercises. They do not claim a secure multi-user shell, production process supervisor, or exhaustive portability across Linux distributions.',
  },
  'data-structures-ucm004': {
    method: 'The public course repository includes an array-backed C++ queue exercise and an assignment focused on arrays, giving practice with indexing, queue state, and basic data-structure operations.',
    evidence: 'The repository contains the queue source and the array assignment document.',
    limits: 'The available work is introductory and does not document a broad complexity benchmark, full standard-library conformance, or a complete collection of data structures.',
  },
};

export const circuitEngineeringAnalysis: Record<string, {
  interpretation: string;
  verification: string;
}> = {
  'led-sequence-control': {
    interpretation: 'The sketch drives five digital outputs in sequence and then clears them in sequence. A series resistor on each LED limits current, so the visual chase also illustrates the electrical role of output protection.',
    verification: 'The Tinkercad simulation and schematic show the D2-D6 output pattern. The code uses fixed 500 ms delays, so timing is determined by the loop rather than a non-blocking scheduler.',
  },
  'logic-gates-simulator': {
    interpretation: 'Two button inputs are read as Boolean values, and three code variants compute OR, NOR, and XNOR for one LED output. The same physical input path makes it possible to compare truth tables by changing the expression.',
    verification: 'The circuit is a software-defined logic demonstration in Tinkercad, not a gate-level implementation with discrete logic ICs. The button wiring and input bias determine whether the input reads are stable.',
  },
  '74hc08-ic-verification': {
    interpretation: 'The circuit tests one 74HC08 two-input AND gate by applying the four possible input pairs and observing its output. Only the 11 input pair should make the output high.',
    verification: 'The simulation is structured around the complete two-input truth table. It demonstrates the IC and pin-level logic, but does not test propagation delay, noise margin, or electrical behavior over a voltage and temperature range.',
  },
  '74hc73-ic-verification': {
    interpretation: 'A 74HC73 J-K flip-flop stores one bit and updates it on the documented clock edge. The J/K combinations hold, clear, set, or toggle the stored output; the LED makes that state visible.',
    verification: 'The Arduino-generated clock and switch inputs allow the four J/K behaviors to be observed in simulation. This checks logical state transitions, not setup/hold margins or a measured hardware clock limit.',
  },
  'cd4511-7segment-decoder': {
    interpretation: 'The Arduino supplies a four-bit BCD value to the CD4511, which decodes it into segment-drive outputs for a common-cathode seven-segment display. Per-segment resistors limit LED current.',
    verification: 'The counter and single-digit modes illustrate the encoding path from a decimal value to BCD pins and then to visible segments. The circuit is a simulation and does not establish display brightness or IC timing under hardware load.',
  },
  'distance-measurement-ultrasonic': {
    interpretation: 'A trigger pulse starts an HC-SR04 measurement, and the Arduino converts echo pulse duration into round-trip distance using the speed of sound divided by two.',
    verification: 'The Tinkercad circuit displays the calculated distance in the serial monitor. The example uses pulseIn and a fixed delay, so timeout handling and environmental compensation are outside its demonstrated scope.',
  },
  'ir-sensor-operation': {
    interpretation: 'The IR module converts reflected infrared light into a digital presence signal. The Arduino maps the sensor state to an LED and a serial message.',
    verification: 'The Tinkercad simulation demonstrates the digital state path. Detection depends on surface reflectivity, distance, ambient light, and module threshold adjustment, none of which is calibrated here.',
  },
};

export const workstationProfile = {
  summary: 'The development setup uses Windows 11 as the host and Garuda Linux in a VirtualBox virtual machine stored on a secondary disk.',
  device: 'HP Victus 15-fa2xxx',
  processor: 'Intel Core i7-13620H',
  memory: '24 GB',
  graphics: 'NVIDIA RTX 5050 Laptop GPU and Intel UHD Graphics',
  internalStorage: '1 TB NVMe SSD',
  virtualization: 'Oracle VirtualBox 7.2.20',
  source: 'pages/workstation.wcfg.tsx',
  link: 'https://github.com/shaxntanu/garuda-shaxntanu',
};
