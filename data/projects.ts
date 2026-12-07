import { Project, ProjectCategory, ProjectSubsection, CategoryConfig } from '@/types';

export type { Project, ProjectCategory, ProjectSubsection, CategoryConfig };

export const categoryConfig: Record<ProjectCategory, CategoryConfig> = {
  FLAGSHIP_PROJECTS: {
    title: '// ',
    titleHighlight: 'Flagship Projects',
    color: '#ef4444',
  },
  HARDWARE_MODULES: {
    title: '// ',
    titleHighlight: 'Hardware Modules',
    color: '#ff8c50', // Red/Orange - Hardware
  },
  SOFTWARE_SYSTEMS: {
    title: '// ',
    titleHighlight: 'SOFTWARE_SYSTEMS',
    color: '#2196f3', // Blue - Software (swapped)
  },
  MISC_LABS: {
    title: '// ',
    titleHighlight: 'MISC_LABS',
    color: '#a078ff', // Purple - Misc
  },
  COMMUNITY_PROJECT: {
    title: '// ',
    titleHighlight: 'Eleven October',
    color: '#00dc8c', // Green - Eleven October (swapped)
    link: 'https://github.com/ElevenOctober',
  },
  RAGASTRA_PROJECT: {
    title: '// ',
    titleHighlight: 'RAGASTRA',
    color: '#a078ff', // Purple - Ragastra
    link: 'https://github.com/Ragastra',
  },
  MINI_BUILDS: {
    title: '// ',
    titleHighlight: 'MINI_BUILDS',
    color: '#00d4ff', // Bright cyan/teal - Mini projects
  },
  CREATIVE_LAB: {
    title: '// ',
    titleHighlight: 'CREATIVE_LAB',
    color: '#ff6b9d', // Pink/Magenta - Creative experimentation
  },
};

export const projectSubsectionConfig: Record<ProjectSubsection, CategoryConfig> = {
  VIGIL_IOT: {
    title: '// ',
    titleHighlight: 'Vulnerability Intelligence & Guarding for IoT Layers',
    color: '#c18a00',
    link: 'https://github.com/VIGIL-IoT',
    dateRange: 'Sep 2026 - Present',
  },
};

export const projects: Project[] = [
  // 2018
  {
    title: 'Blind Stick',
    description: 'Smart mobility aid with obstacle detection and voice alerts.',
    logo: '/logos/notion_icon.svg',
    link: 'https://crocus-zenobia-863.notion.site/Smart-Blind-Stick-Report-2a01ebfe2064802580bcd52932677de4',
    slug: 'blind-stick',
    category: 'COMMUNITY_PROJECT',
    dateRange: 'Jul 2018 - Aug 2018',
    year: 2018,
    fundedPrototype: true,
    badgeType: 'funded'
  },
  // 2025
  {
    title: 'Marcus Omega',
    description: 'A philosophical AI companion with 23 conversation modes, a 10-turn context window, and exportable chats kept only in the browser session.',
    logo: '/logos/vercel_icon.svg',
    link: 'https://glyphthoughts.github.io/Marcus-Landing-Page',
    repositoryUrl: 'https://github.com/shaxntanu/Marcus',
    slug: 'marcus-omega',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Jul 2025 - Sep 2025',
    year: 2025,
  },
  {
    title: 'VS Code Portfolio',
    description: 'Portfolio website styled as VS Code editor.',
    logo: '/logos/vscode_icon.svg',
    link: 'https://vs-code-portfolio-one.vercel.app',
    slug: 'vs-code-portfolio',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Jul 2025 - Present (Regular Maintenance)',
    year: 2025,
  },
  {
    title: 'Zephyr Station',
    description: 'ESP32 smart-room monitor combining temperature, humidity, pressure, and air-quality sensors with an OLED readout, RTC-timestamped SD-card logs, and threshold alerts.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/shaxntanu/Zephyr-Station',
    slug: 'zephyr-station',
    category: 'FLAGSHIP_PROJECTS',
    affiliation: 'FLAGSHIP',
    dateRange: 'Aug 2025 - Nov 2025',
    year: 2025,
    reportLink: 'https://crocus-zenobia-863.notion.site/Zephyr-Station-Technical-Report-de41e9c0afd3444195afbac904fe2edc',
    components: [
      {
        name: 'ESP32 DevKit V1',
        role: 'Main Controller & WiFi',
        interface: 'WiFi/Bluetooth',
        voltage: '3.3V/5V',
        quantity: 1,
        notes: 'Dual-core Xtensa processor, built-in WiFi and Bluetooth',
        price: '₹300'
      },
      {
        name: 'SSD1306 OLED Display',
        role: 'Real-time Visualization',
        interface: 'I2C (0x3C)',
        voltage: '3.3V',
        quantity: 1,
        notes: '0.96" 128x64 monochrome display on I2C Bus 0',
        price: '₹150'
      },
      {
        name: 'BME280',
        role: 'Environmental Sensor',
        interface: 'I2C (0x76/0x77)',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Temperature, humidity & pressure sensor on I2C Bus 1',
        price: '₹200'
      },
      {
        name: 'DS18B20',
        role: 'Backup Temperature Sensor',
        interface: '1-Wire',
        voltage: '3.3V-5V',
        quantity: 1,
        notes: 'Waterproof digital temperature sensor with 4.7kΩ pull-up',
        price: '₹120'
      },
      {
        name: 'DS3231 RTC Module',
        role: 'Real-Time Clock',
        interface: 'I2C',
        voltage: '3.3V-5V',
        quantity: 1,
        notes: 'High precision RTC with battery backup on I2C Bus 2',
        price: '₹80'
      },
      {
        name: 'MicroSD Card Module',
        role: 'Data Logging Storage',
        interface: 'SPI',
        voltage: '3.3V-5V',
        quantity: 1,
        notes: 'SD card reader for CSV data logging via SPI interface',
        price: '₹50'
      },
      {
        name: 'MQ-135 Gas Sensor',
        role: 'Air Quality Monitor',
        interface: 'Analog',
        voltage: '5V',
        quantity: 1,
        notes: 'Detects NH3, NOx, alcohol, benzene, smoke, CO2',
        price: '₹100'
      },
      {
        name: 'Active Buzzer 5V',
        role: 'Audio Alerts',
        interface: 'Digital Output',
        voltage: '5V',
        quantity: 1,
        notes: 'Alert buzzer for threshold violations',
        price: '₹20'
      },
      {
        name: '4.7kΩ Resistor',
        role: 'DS18B20 Pull-up',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 1,
        notes: 'Pull-up resistor for 1-Wire communication',
        price: '₹2'
      },
      {
        name: 'Breadboard & Jumper Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections and testing',
        price: '₹80'
      },
      {
        name: '5V 2A USB Power Supply',
        role: 'System Power',
        interface: 'USB',
        voltage: '5V',
        quantity: 1,
        notes: 'Powers ESP32 and all peripherals',
        price: '₹100'
      },
    ],
    architecture: 'ESP32 → [I2C Bus 0: OLED] → [I2C Bus 1: BME280] → [I2C Bus 2: RTC] → [SPI: SD Card] → [1-Wire: DS18B20] → [Analog: MQ-135] → [Digital: Buzzer] → WiFi Cloud Upload',
    totalCost: '₹1,202'
  },
  {
    title: 'FUSE — Firmware & Unified Security Engine',
    description: 'VIGIL project: a Python CLI for analyzing embedded and IoT repositories. FUSE scans selected source, configuration, and build metadata for security signals, then reports evidence and coverage in text, JSON, and SARIF, with optional dependency and firmware analyzers.',
    logo: '/logos/python_icon.svg',
    link: 'https://vigil-fuse.vercel.app',
    repositoryUrl: 'https://github.com/VIGIL-IoT/VIGIL-FUSE',
    slug: 'vigil-fuse',
    category: 'FLAGSHIP_PROJECTS',
    affiliation: 'VIGIL',
    accentColor: '#c18a00',
    dateRange: 'Oct 2026 - Present',
    year: 2026,
  },
  {
    title: 'Coming Soon',
    description: '',
    logo: '',
    link: '#',
    slug: 'flagship-coming-soon',
    category: 'FLAGSHIP_PROJECTS',
    dateRange: '',
    year: 2026,
    isComingSoon: true,
  },
  {
    title: 'SPECTRA-32',
    description: 'ESP32 security research testbed pairing a Streamlit scenario console with a separate Python node simulator and an ESP-IDF reference port for future hardware validation.',
    logo: ['/logos/espressif_icon.svg', '/logos/python_icon.svg'],
    link: '#',
    repositoryUrl: 'https://github.com/VIGIL-IoT/VIGIL-Spectra-32',
    streamlitLink: 'https://vigil-spectra-32.streamlit.app',
    slug: 'vigil-spectra-32',
    category: 'HARDWARE_MODULES',
    subsection: 'VIGIL_IOT',
    dateRange: 'Sep 2026 - Nov 2026',
    year: 2026,
  },
  {
    title: 'Aether',
    description: 'Portable 2.4 GHz RF learning platform built around an ESP32 and dual NRF24L01+ radios. It supports controlled frequency-hopping, protocol-coexistence, and signal-propagation experiments, with custom hardware and documentation.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://aether-nrf-sim.vercel.app',
    repositoryUrl: 'https://github.com/VIGIL-IoT/Aether',
    slug: 'vigil-aether',
    category: 'HARDWARE_MODULES',
    subsection: 'VIGIL_IOT',
    dateRange: 'May 2026 - Jul 2026',
    year: 2026,
  },
  {
    title: 'SkyForge',
    description: 'ESP32 joystick and throttle controller for a browser-based Three.js flight challenge. The project includes USB serial firmware, keyboard and mouse fallback controls, and a KiCad four-layer PCB design.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://skyforge-amber.vercel.app',
    repositoryUrl: 'https://github.com/shaxntanu/skyForge',
    slug: 'skyforge',
    category: 'HARDWARE_MODULES',
    dateRange: 'Sep 2026 - Oct 2026',
    year: 2026,
    skills: ['ESP32', 'Arduino C++', 'KiCad 9', 'Three.js', 'TypeScript', 'Vite', 'Web Serial API'],
  },
  {
    title: 'Jolt Locator',
    description: 'ESP32 GPS-and-compass prototype that displays coordinates and heading on an OLED and guides users toward a configured Jolt store location; the project also includes its first KiCad PCB design.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/Jolt-Locator',
    slug: 'jolt-locator',
    category: 'HARDWARE_MODULES',
    accentColor: '#00dc8c',
    dateRange: 'Nov 2025 - Dec 2025',
    year: 2025,
    reportLink: 'https://crocus-zenobia-863.notion.site/Jolt-Locator-Technical-Report-2d61ebfe20648069a6e1c0589107c909?pvs=73',
    components: [
      {
        name: 'ESP32 DevKit V1',
        role: 'Main Controller',
        interface: 'WiFi/Bluetooth',
        voltage: '3.3V/5V',
        quantity: 1,
        notes: 'Dual-core processor with WiFi/Bluetooth',
        price: '₹475'
      },
      {
        name: 'NEO-6M GPS Module',
        role: 'GPS Tracking',
        interface: 'UART2',
        voltage: '3.3V-5V',
        quantity: 1,
        notes: 'GPS receiver on GPIO 16/17',
        price: '₹760'
      },
      {
        name: 'QMC5883L Magnetometer',
        role: 'Digital Compass',
        interface: 'I2C',
        voltage: '3.3V',
        quantity: 1,
        notes: '3-axis magnetic sensor for heading',
        price: '₹238'
      },
      {
        name: 'SSD1306 OLED Display',
        role: 'Real-time Visualization',
        interface: 'I2C',
        voltage: '3.3V',
        quantity: 1,
        notes: '0.96" 128x64 monochrome display',
        price: '₹380'
      },
      {
        name: 'RGB LED (Common Cathode)',
        role: 'Status Indicator',
        interface: 'Digital Output',
        voltage: '3.3V',
        quantity: 1,
        notes: 'GPS lock & movement status on GPIO 25/26/27',
        price: '₹48'
      },
      {
        name: '6mm Tactile Buttons',
        role: 'User Input',
        interface: 'Digital Input',
        voltage: '3.3V',
        quantity: 2,
        notes: 'Mode switch & calibration on GPIO 32/33',
        price: '₹19'
      },
      {
        name: '330Ω Resistor',
        role: 'LED Current Limiting',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 3,
        notes: 'For RGB LED protection',
        price: '₹10'
      },
      {
        name: '4.7kΩ Resistor',
        role: 'I2C Pull-up',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 2,
        notes: 'Pull-up resistors for I2C bus',
        price: '₹5'
      },
      {
        name: '100nF Capacitor',
        role: 'Decoupling',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 3,
        notes: 'Power supply filtering',
        price: '₹10'
      },
      {
        name: '10µF Capacitor',
        role: 'Power Filtering',
        interface: 'Passive',
        voltage: '16V',
        quantity: 1,
        notes: 'Main power supply smoothing',
        price: '₹5'
      },
      {
        name: 'Breadboard & Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections',
        price: '₹475'
      },
    ],
    architecture: 'ESP32 → [UART2: NEO-6M GPS] → [I2C: QMC5883L + OLED] → [GPIO: RGB LED + Buttons] → Display coordinates & heading',
    totalCost: '₹2,470'
  },
  {
    title: 'The Ruin Machine',
    description: 'ESP32 gambling simulator using hardware-generated randomness to compare Martingale and flat betting, track bankroll and win statistics, and demonstrate house-edge probability on an OLED.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/The-Ruin-Machine',
    slug: 'the-ruin-machine',
    category: 'COMMUNITY_PROJECT',
    dateRange: 'Dec 2025 - Jan 2026',
    year: 2025,
    reportLink: 'https://crocus-zenobia-863.notion.site/The-Ruin-Machine-Technical-Report-2dc1ebfe2064806a9625f49a9871aaf3?pvs=73',
    components: [
      {
        name: 'ESP32 DevKit V1',
        role: 'Main Controller & RNG',
        interface: 'WiFi/Bluetooth',
        voltage: '3.3V/5V',
        quantity: 1,
        notes: 'Hardware random number generator for true randomness',
        price: '₹475'
      },
      {
        name: 'SSD1306 OLED Display',
        role: 'Real-time Visualization',
        interface: 'I2C (0x3C)',
        voltage: '3.3V',
        quantity: 1,
        notes: '0.96" 128x64 display on GPIO 21/22',
        price: '₹380'
      },
      {
        name: 'Active Buzzer 5V',
        role: 'Audio Feedback',
        interface: 'Digital Output',
        voltage: '5V',
        quantity: 1,
        notes: 'Win/loss alerts on GPIO 4',
        price: '₹48'
      },
      {
        name: '6mm Tactile Buttons',
        role: 'User Input',
        interface: 'Digital Input',
        voltage: '3.3V',
        quantity: 2,
        notes: 'BET button (GPIO 13) & MODE button (GPIO 12)',
        price: '₹19'
      },
      {
        name: '10kΩ Resistor',
        role: 'Button Pull-up',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 2,
        notes: 'Optional external pull-ups for buttons',
        price: '₹5'
      },
      {
        name: 'Breadboard & Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections',
        price: '₹285'
      },
    ],
    architecture: 'ESP32 [Hardware RNG] → [I2C: OLED] → [GPIO: Buzzer + Buttons] → Gambling simulation & statistics display',
    totalCost: '₹1,237'
  },
  // 2026
  {
    title: 'Electromagnet Controller',
    description: 'Arduino Uno and CNC Shield V3 firmware pulses two stepper motors together to wind an electromagnet coil, with pulse timing controlling the winding speed.',
    logo: '/logos/arduino_icon.svg',
    link: 'https://github.com/ElevenOctober/Arduino-Electromagnet-Turns-Controller',
    slug: 'electromagnet-controller',
    category: 'RAGASTRA_PROJECT',
    dateRange: 'Jan 2026 - Feb 2026',
    year: 2026,
    components: [
      {
        name: 'Arduino UNO',
        role: 'Main Controller',
        interface: 'USB',
        voltage: '5V',
        quantity: 1,
        notes: 'Controls stepper motor drivers',
        price: '₹1,900'
      },
      {
        name: 'CNC Shield V3',
        role: 'Stepper Driver Interface',
        interface: 'Digital I/O',
        voltage: '12V-24V',
        quantity: 1,
        notes: 'Shields for easy stepper connection',
        price: '₹475'
      },
      {
        name: 'A4988/DRV8825 Stepper Drivers',
        role: 'Motor Control',
        interface: 'Step/Dir',
        voltage: '12V-24V',
        quantity: 2,
        notes: 'X-axis and Y-axis motor drivers',
        price: '₹380'
      },
      {
        name: 'Stepper Motors',
        role: 'Winding Mechanism',
        interface: '4-wire',
        voltage: '12V',
        quantity: 2,
        notes: 'Synchronous rotation for even coil winding',
        price: '₹1,900'
      },
      {
        name: 'Power Supply 12V-24V',
        role: 'Motor Power',
        interface: 'DC',
        voltage: '12V-24V',
        quantity: 1,
        notes: 'Powers stepper drivers and motors',
        price: '₹1,425'
      },
    ],
    architecture: 'Arduino UNO → [CNC Shield V3] → [Step/Dir: A4988 Drivers] → [Stepper Motors X & Y] → Synchronous coil winding',
    totalCost: '₹6,080',
    fundedPrototype: true,
    badgeType: 'funded'
  },
  {
    title: 'Inductance Meter',
    description: 'ESP8266 meter samples an RL circuit step response, estimates its time constant and total resistance, then calculates coil inductance and displays the readings on an SSD1306 OLED.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/esp8266-inductance-meter',
    slug: 'inductance-meter',
    category: 'RAGASTRA_PROJECT',
    dateRange: 'Jan 2026 - Jan 2026',
    year: 2026,
    components: [
      {
        name: 'ESP8266 NodeMCU',
        role: 'Main Controller & ADC',
        interface: 'WiFi',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Measures time constant via analog pin A0',
        price: '₹380'
      },
      {
        name: 'SSD1306 OLED Display',
        role: 'Real-time Display',
        interface: 'I2C',
        voltage: '3.3V',
        quantity: 1,
        notes: '128x64 display on GPIO4/5 (D2/D1)',
        price: '₹380'
      },
      {
        name: '10kΩ Potentiometer',
        role: 'Variable Resistance',
        interface: 'Analog',
        voltage: 'N/A',
        quantity: 1,
        notes: 'Adjusts total resistance for measurement',
        price: '₹48'
      },
      {
        name: '330Ω Fixed Resistor',
        role: 'Known Resistance',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 1,
        notes: 'Series resistance with potentiometer',
        price: '₹5'
      },
      {
        name: '0.1µF Capacitor',
        role: 'ADC Smoothing',
        interface: 'Passive',
        voltage: '16V',
        quantity: 1,
        notes: 'Stabilizes analog readings on A0',
        price: '₹5'
      },
      {
        name: 'Air-core Inductor (Test coil)',
        role: 'Device Under Test',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 1,
        notes: 'Coil being measured',
        price: 'Variable'
      },
      {
        name: 'Breadboard & Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections',
        price: '₹285'
      },
    ],
    architecture: 'ESP8266 [GPIO D5] → [Fixed Resistor + Potentiometer] → [Inductor] → GND; A0 measures voltage rise → Calculate τ → Display L = R×τ',
    totalCost: '₹1,103'
  },
  {
    title: 'Servo Light Switch',
    description: 'ESP8266 receives serial commands from an HC-06 Bluetooth link and moves two servos to toggle wall switches, returning each arm to its center position after a command.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/Servo-Light-Switch-Control-ESP8266-and-HC06',
    slug: 'servo-light-switch',
    category: 'COMMUNITY_PROJECT',
    dateRange: 'Jan 2026 - Jan 2026',
    year: 2026,
    components: [
      {
        name: 'ESP8266 NodeMCU',
        role: 'Main Controller',
        interface: 'WiFi/UART',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Receives Bluetooth commands and controls servos',
        price: '₹380'
      },
      {
        name: 'HC-06 Bluetooth Module',
        role: 'Wireless Communication',
        interface: 'UART',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Bluetooth serial interface for remote control',
        price: '₹285'
      },
      {
        name: 'SG90/MG90S Servo Motors',
        role: 'Switch Actuation',
        interface: 'PWM',
        voltage: '5V',
        quantity: 2,
        notes: 'Physical switch togglers on GPIO14/12 (D5/D6)',
        price: '₹380'
      },
      {
        name: '5V External Power Supply',
        role: 'Servo Power',
        interface: 'DC',
        voltage: '5V',
        quantity: 1,
        notes: 'Powers servos independently from ESP',
        price: '₹475'
      },
      {
        name: 'Breadboard & Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections',
        price: '₹285'
      },
    ],
    architecture: 'Bluetooth App → [HC-06] → [UART: ESP8266] → [PWM GPIO14/12: Servos] → Physical switch toggle',
    totalCost: '₹1,805'
  },
  {
    title: 'RFID Attendance System',
    description: 'Two-board attendance logger: an Arduino Nano reads RFID cards and RTC timestamps, while an ESP32 manages registration and duplicate checks, OLED/LED/buzzer feedback, and CSV records on an SD card.',
    logo: ['/logos/arduino_icon.svg', '/logos/espressif_icon.svg'],
    link: 'https://github.com/ElevenOctober/RFID-Attendance-System',
    slug: 'rfid-attendance-system',
    category: 'COMMUNITY_PROJECT',
    dateRange: 'Jan 2026 - Feb 2026',
    year: 2026,
    components: [
      {
        name: 'Arduino Nano',
        role: 'RFID & RTC Handler',
        interface: 'UART/I2C/SPI',
        voltage: '5V',
        quantity: 1,
        notes: 'Handles RFID reading and timekeeping',
        price: '₹950'
      },
      {
        name: 'ESP32 Development Board',
        role: 'Display & Storage Logic',
        interface: 'UART/I2C/SPI',
        voltage: '3.3V/5V',
        quantity: 1,
        notes: 'Manages OLED, SD card, and attendance logic',
        price: '₹475'
      },
      {
        name: 'MFRC522 RFID Reader',
        role: 'Card Scanner',
        interface: 'SPI',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Reads RFID cards on Arduino SPI pins',
        price: '₹285'
      },
      {
        name: 'DS3231 RTC Module',
        role: 'Real-Time Clock',
        interface: 'I2C',
        voltage: '5V',
        quantity: 1,
        notes: 'Accurate timestamps with battery backup',
        price: '₹190'
      },
      {
        name: 'SSD1306 OLED Display',
        role: 'Visual Feedback',
        interface: 'I2C',
        voltage: '3.3V',
        quantity: 1,
        notes: '128x64 display on ESP32 GPIO21/22',
        price: '₹380'
      },
      {
        name: 'SD Card Module',
        role: 'Data Storage',
        interface: 'SPI',
        voltage: '3.3V-5V',
        quantity: 1,
        notes: 'Stores student and attendance CSV files',
        price: '₹190'
      },
      {
        name: 'RGB LED (Common Cathode)',
        role: 'Status Indicator',
        interface: 'Digital Output',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Visual feedback on ESP32 GPIO25/26/27',
        price: '₹48'
      },
      {
        name: 'Active Buzzer',
        role: 'Audio Feedback',
        interface: 'Digital Output',
        voltage: '5V',
        quantity: 1,
        notes: 'Attendance confirmation on ESP32 GPIO33',
        price: '₹48'
      },
      {
        name: '6mm Tactile Button',
        role: 'User Input',
        interface: 'Digital Input',
        voltage: '3.3V',
        quantity: 1,
        notes: 'Add user & reset functions on ESP32 GPIO14',
        price: '₹10'
      },
      {
        name: 'Resistors (330Ω, 10kΩ)',
        role: 'Current Limiting & Pull-ups',
        interface: 'Passive',
        voltage: 'N/A',
        quantity: 5,
        notes: 'For LED protection and button pull-ups',
        price: '₹19'
      },
      {
        name: 'Breadboard & Wires',
        role: 'Prototyping',
        interface: 'N/A',
        voltage: 'N/A',
        quantity: 1,
        notes: 'For circuit connections',
        price: '₹475'
      },
      {
        name: 'RFID Cards',
        role: 'Student IDs',
        interface: '13.56MHz',
        voltage: 'N/A',
        quantity: 10,
        notes: 'For attendance tracking',
        price: '₹475'
      },
      {
        name: 'MicroSD Card',
        role: 'Storage Medium',
        interface: 'FAT32',
        voltage: 'N/A',
        quantity: 1,
        notes: 'Stores CSV data files',
        price: '₹285'
      },
    ],
    architecture: 'Arduino Nano [MFRC522 RFID + DS3231 RTC] → [UART: ESP32] → [I2C: OLED] → [SPI: SD Card] → [GPIO: RGB LED + Buzzer + Button] → Attendance logging',
    totalCost: '₹3,829'
  },
  {
    title: 'Shape Detection System',
    description: 'Six Python image-analysis exercises using OpenCV: contour-based geometric shape classification plus image analyses for cookies, cones, trees, and smartwatch displays using thresholding, color segmentation, and circle detection.',
    logo: ['/logos/python_icon.svg', '/logos/jupyter_icon.svg'],
    link: 'https://github.com/shaxntanu/Geometrical-Shape-Detection-and-Recognition-using-Python-in-Image-Processing-ELC-TIET-2029-ECE',
    slug: 'shape-detection-system',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Feb 2026 - Feb 2026',
    year: 2026,
    fundedPrototype: true,
    badgeType: 'college',
    certificateLink: 'https://drive.google.com/file/d/1REfRVbNwPe1F2IFPOBTny1fCYRTbOdnq/view?usp=sharing'
  },
  {
    title: 'Android Studio Apps Collection',
    description: 'Year 1 college event project containing two Android Studio apps: EncoderDecoderApp and a Twitter-style social app.',
    logo: '/logos/android_icon.svg',
    link: 'https://github.com/shaxntanu/Android-Studio-Apps_Shantanu',
    slug: 'android-studio-apps',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Year 1 - College Event Project',
    year: 2026, // Using 2026 as the portfolio year, actual academic year is stored in coursework
    fundedPrototype: true,
    badgeType: 'college'
  },
  {
    title: 'Energy Consumption Pattern Analysis',
    description: 'Python research pipeline for shape-first segmentation of synthetic household load profiles: engineers 51 scale-invariant behavior features, applies PCA and stability-informed K-means, and includes validation, explainability, and interactive dashboards.',
    logo: '/logos/claude_icon.svg',
    link: 'https://github.com/shaxntanu/Energy-Consumption-Pattern-Analysis-using-PCA-and-K-Means',
    streamlitLink: 'https://energy-pattern-analysis.streamlit.app/',
    notebookLink: 'https://www.kaggle.com/code/shaxntanu/energy-consumption-pattern-analysis-pca-k-means',
    datasetLink: 'https://www.kaggle.com/datasets/shaxntanu/energy-consumption-pattern-analysis-dataset',
    slug: 'energy-consumption-analysis',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Year 2 - AI/ML Mini Project',
    year: 2026,
    fundedPrototype: true,
    badgeType: 'college'
  },
  {
    title: 'RoleForge',
    description: 'TypeScript career-preparation CLI and skill that analyzes repositories for sourced candidate evidence, matches that evidence to job requirements, and prepares tailored resumes and CVs with validation and human review.',
    logo: '/logos/claude_icon.svg',
    link: 'https://github.com/shaxntanu/roleforge',
    slug: 'roleforge',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Sep 2026 - Present',
    year: 2026,
  },
  {
    title: 'Unicode Clean',
    description: 'Dependency-free Python text sanitizer, browser app, and Codex skill for conservative Unicode and whitespace cleanup. It preserves common Markdown code and URL spans, records its changes, and flags meaning-sensitive edits for human review.',
    logo: '/logos/python_icon.svg',
    link: 'https://unicodeclean.vercel.app',
    repositoryUrl: 'https://github.com/shaxntanu/unicodeClean',
    slug: 'unicode-clean',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Oct 2026 - Present',
    year: 2026,
  },
  {
    title: 'Vanta-Morph',
    description: 'Browser-based image-to-particle art editor with depth-aware WebGL motion effects. Tune depth and movement, then export an embeddable particle-cloud element or standalone HTML; image processing stays local in the browser.',
    logo: '/logos/js_icon.svg',
    link: 'https://vanta-morph-beta.vercel.app',
    repositoryUrl: 'https://github.com/shaxntanu/vantaMorph',
    slug: 'vanta-morph',
    category: 'SOFTWARE_SYSTEMS',
    dateRange: 'Nov 2026 - Present',
    year: 2026,
  },
  // Mini Builds
  {
    title: 'Computer Always Awake',
    description: 'Small PowerShell utility that keeps a Windows PC awake by briefly moving the mouse cursor every ten seconds; stop it with Ctrl+C.',
    logo: '/logos/bash_icon.svg',
    link: 'https://github.com/shaxntanu/Computer-Always-Awake',
    slug: 'computer-always-awake',
    category: 'MINI_BUILDS',
    miniBuildType: 'SOFTWARE',
    dateRange: 'Utility Script',
    year: 2026,
  },
  {
    title: 'Arduino Nano Mini Projects',
    description: 'Two Arduino Nano starter sketches: an SSD1306 I²C OLED text display and an RGB LED color-cycling demo using PWM.',
    logo: '/logos/arduino_icon.svg',
    link: 'https://github.com/shaxntanu/Arduino-NANO-Mini-Projects',
    slug: 'arduino-nano-mini-projects',
    category: 'MINI_BUILDS',
    miniBuildType: 'ELECTRONICS',
    dateRange: 'Learning Projects',
    year: 2026,
  },
  {
    title: 'QUARK',
    description: 'ESP32-C3 desk display for Codex token usage, quotas, and live PC telemetry. A Windows Python companion reads system stats and sends updates to its 128×64 OLED over USB serial.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/quark',
    slug: 'quark-esp32-c3-monitor',
    category: 'HARDWARE_MODULES',
    accentColor: '#00dc8c',
    dateRange: 'ESP32-C3 Embedded Build',
    year: 2026,
  },
  {
    title: 'Arduino Electromagnet Turns Controller',
    description: 'Arduino Uno and CNC Shield V3 firmware pulses two stepper motors together to wind an electromagnet coil, with pulse timing controlling the winding speed.',
    logo: '/logos/arduino_icon.svg',
    link: 'https://github.com/ElevenOctober/Arduino-Electromagnet-Turns-Controller',
    slug: 'electromagnet-turns-controller-mini',
    category: 'MINI_BUILDS',
    miniBuildType: 'ELECTRONICS',
    dateRange: 'Eleven October',
    year: 2026,
  },
  {
    title: 'Servo Light Switch Control',
    description: 'ESP8266 receives serial commands from an HC-06 Bluetooth link and moves two servos to toggle wall switches, returning each arm to its center position after a command.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/Servo-Light-Switch-Control-ESP8266-and-HC06',
    slug: 'servo-light-switch-mini',
    category: 'MINI_BUILDS',
    miniBuildType: 'ELECTRONICS',
    dateRange: 'Eleven October',
    year: 2026,
  },
  {
    title: 'ESP8266 Inductance Meter',
    description: 'ESP8266 meter samples an RL circuit step response, estimates its time constant and total resistance, then calculates coil inductance and displays the readings on an SSD1306 OLED.',
    logo: '/logos/espressif_icon.svg',
    link: 'https://github.com/ElevenOctober/esp8266-inductance-meter',
    slug: 'inductance-meter-mini',
    category: 'MINI_BUILDS',
    miniBuildType: 'ELECTRONICS',
    dateRange: 'Eleven October',
    year: 2026,
  },
  // Creative Lab
  {
    title: 'Pixelated Mask',
    description: 'TouchDesigner and MediaPipe project that tracks hand landmarks and positions a live pixelated mask between the thumb and index finger, using a webcam and reusable tracking components.',
    logo: '/logos/touchdesigner_hand_icon.svg',
    link: 'https://github.com/shaxntanu/TouchDesigner-Projects',
    slug: 'pixelated-mask-touchdesigner',
    category: 'CREATIVE_LAB',
    dateRange: 'Experimental Work',
    year: 2026,
    projectReference: 'pixelated-mask-touchdesigner', // Reference to itself in main projects page
  },
  {
    title: 'Operating Systems',
    description: 'A short visual narrative introducing core operating-system concepts. Generative media tools were part of the production workflow.',
    logo: '/logos/youtube_icon.svg',
    link: '#',
    slug: 'operating-systems-ai-video',
    category: 'CREATIVE_LAB',
    dateRange: 'Educational Media',
    year: 2026,
    videoEmbed: 'https://www.youtube.com/embed/4Lb3VFPhbcs',
  },
];
