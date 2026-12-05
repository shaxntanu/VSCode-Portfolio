export interface ProjectCaseStudy {
  overview: string;
  visualEvidence?: {
    src: string;
    alt: string;
    caption: string;
    width?: number;
    height?: number;
  }[];
  designSections: {
    title: string;
    description: string;
  }[];
}

export const projectCaseStudies: Record<string, ProjectCaseStudy> = {
  'zephyr-station': {
    overview:
      'Zephyr Station is an ESP32 indoor monitor combining environmental sensors, OLED feedback, RTC timestamping, SD-card CSV logging, and buzzer alerts. Its initialization logic keeps the monitor running when an individual sensor is unavailable.',
    visualEvidence: [
      {
        src: '/images/projects/zephyr-station/bench-assembly.jpeg',
        alt: 'Zephyr Station prototype wiring and sensor modules arranged on a breadboard at the workbench.',
        caption: 'Bench assembly showing the wired prototype and connected sensor modules.',
      },
      {
        src: '/images/projects/zephyr-station/oled-live-overview.jpeg',
        alt: 'Zephyr Station OLED showing a timestamp, temperature, humidity, and air-quality reading.',
        caption: 'On-device overview displaying the timestamp and live environmental readings.',
      },
      {
        src: '/images/projects/zephyr-station/oled-environment-readings.jpeg',
        alt: 'Zephyr Station OLED showing pressure, light, and humidity readings.',
        caption: 'Environmental-data screen with pressure, light, and humidity values.',
      },
    ],
    designSections: [
      {
        title: 'Environmental sensing',
        description:
          'The BME280 measures temperature, humidity, and pressure. A DS18B20 is listed as a backup temperature sensor, while an MQ-135 monitors air-quality gases.',
      },
      {
        title: 'Local records and feedback',
        description:
          'A DS3231 real-time clock and MicroSD module support timestamped CSV logging. An SSD1306 OLED provides a local readout, and an active buzzer is listed for threshold alerts.',
      },
      {
        title: 'Peripheral integration',
        description:
          'The documented design assigns the OLED, BME280, and RTC to separate I²C buses, with SPI for the SD card, 1-Wire for the DS18B20, analog input for the MQ-135, and a digital output for the buzzer.',
      },
    ],
  },
  skyforge: {
    overview:
      'SkyForge connects an ESP32 controller to a browser-based 3D flight challenge. The supplied breadboard photograph documents an earlier prototype labeled HELIX (ADXL345) with PID readouts; Iteration 2 documents an MPU-6050-based complementary filter and USB serial telemetry. These revisions are described separately.',
    visualEvidence: [
      {
        src: '/images/projects/skyforge/earlier-breadboard-prototype.jpeg',
        alt: 'Earlier SkyForge breadboard prototype with an ESP32 and OLED showing pitch, PID roll and pitch values, and active status.',
        caption:
          'Earlier breadboard prototype. Its OLED identifies ADXL345 and displays pitch, PID roll and pitch values, and ACTIVE status. Iteration 2 uses the MPU-6050 telemetry path documented in the repository.',
        width: 1084,
        height: 607,
      },
    ],
    designSections: [
      {
        title: 'Controller revisions',
        description:
          'The photograph shows the earlier ESP32 and ADXL345 breadboard prototype with an OLED status display. The later Iteration 2 firmware is a separate revision that reads an optional MPU-6050 and sends normalized controller data to the simulator.',
      },
      {
        title: 'Firmware and serial telemetry',
        description:
          'The ESP32 calibrates joystick center and, when present, the MPU-6050 bias. It applies a stick dead zone and smoothing, then emits newline-delimited JSON at 115200 baud every 20 milliseconds with axes, throttle, roll, pitch, button state, and IMU availability.',
      },
      {
        title: 'Browser flight challenge',
        description:
          'A Vite and Three.js app reads Web Serial input, clamps parsed controller values, and drives a locally generated pixel city. A run lasts 90 seconds and includes 40 pickups, combo scoring, and a personal best stored on the device. Keyboard and mouse controls remain available when USB serial is unavailable.',
      },
      {
        title: 'PCB design and validation boundary',
        description:
          'The repository contains a KiCad four-layer controller board and Gerber outputs. Its Iteration 2 notes report zero ERC electrical errors and zero PCB DRC errors or unconnected items after copper zones were refilled. These are repository-reported design checks; the PCB is not presented as fabricated or fit-checked.',
      },
      {
        title: 'Upstream attribution',
        description:
          'The simulator adapts the city flight experience from Git City. The repository retains the upstream AGPL-3.0 license and credits the original author; SkyForge maintains its controller interface, firmware, and flight scene.',
      },
    ],
  },
  'jolt-locator': {
    overview:
      'Jolt Locator is an ESP32 GPS-and-compass prototype that displays coordinates and heading on an OLED and guides users toward a configured Jolt store location.',
    designSections: [
      {
        title: 'Position and heading',
        description:
          'A NEO-6M GPS receiver supplies location over UART2, while a QMC5883L magnetometer supplies compass heading over I²C.',
      },
      {
        title: 'On-device guidance',
        description:
          'The SSD1306 OLED is used to display coordinates and heading. An RGB LED indicates GPS lock and movement status, according to the component notes.',
      },
      {
        title: 'Physical controls',
        description:
          'One tactile button starts navigation and another stops it. The GPS, compass, OLED, status LED, and buttons connect directly to the ESP32.',
      },
    ],
  },
};
