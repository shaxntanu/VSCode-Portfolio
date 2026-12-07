import styles from '@/styles/ExperiencePage.module.css';
import RotatingText from '@/components/RotatingText';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ExperiencePage = () => {
  const rotatingTexts = ['LOG', 'Product', 'IoT', 'Embedded', 'Circuits'];

  // Function to calculate duration between two dates
  const calculateDuration = (startDate: string, endDate: string | 'Present') => {
    const start = new Date(startDate);
    const end = endDate === 'Present' ? new Date() : new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'N/A';
    
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    
    if (months <= 0) return '< 1 mo';
    
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;
    
    if (years > 0 && remainingMonths > 0) {
      return `${years} yr${years > 1 ? 's' : ''} ${remainingMonths} mo${remainingMonths > 1 ? 's' : ''}`;
    } else if (years > 0) {
      return `${years} yr${years > 1 ? 's' : ''}`;
    } else {
      return `${remainingMonths} mo${remainingMonths > 1 ? 's' : ''}`;
    }
  };

  const markdownContent = `# EXPERIENCE LOG

---

## [Project / Research Initiative] Ragastra
**Timeline:** September 2025 - August 2026
**Location:** Patiala, Punjab  
**Roles:** Project Engineer (Sep 2025 - Aug 2026) • Project Manager (May 2026 - Aug 2026)

### WHAT WE'RE BUILDING
**Ragastra** is a student maglev transportation concept for controlled environments such as campuses and industrial corridors. The team divided the concept into mechanical, electrical, and control subsystems.

### TECHNICAL FOCUS
*   **Electromagnetic Suspension (EMS)** - Levitation force modeling, safety wheel integration, and fault-tolerant mechanical load paths.
*   **Wireless Power Transfer (WPT)** - TX/RX coil design, power flow modeling, and inductive coupling optimization for moving vehicles.
*   **Embedded Systems** - Real-time control logic, sensor fusion, and fail-safe mechanisms.
*   **System Architecture** - Integrating levitation, propulsion, power delivery, and safety subsystems.

### ENGINEERING CONTRIBUTIONS
*   Designed **WPT coil geometries** and power delivery circuits for contactless charging during motion.
*   Built system-level models for **cost breakdowns**, power efficiency, and deployment feasibility on short-track prototypes.
*   Owned **repository architecture** and documentation—maintaining codebases, schematics, and research notes created by team members.
*   Led **technical justification** for competition pitches, balancing innovation with engineering constraints.

### PROJECT MANAGEMENT
*   Maintained the source repository for **firmware, hardware files, and research documentation**.
*   Coordinated cross-functional work between electronics, mechanical, and software subsystems.
*   Ensured technical decisions were documented, reproducible, and aligned with project milestones.

### ACHIEVEMENTS
*   **🏆 First position – Ideastorm 2026, Punjab zonal round**, held during E-Summit 2026 organized by IIT Roorkee in February 2026.
*   **🥈 Second place – IoT Innovate X**, hosted at Thapar Institute of Engineering and Technology.
*   Selected as a **national finalist** for Ideastorm 2026 based on technical feasibility and system design clarity.

**Tech Stack:** Embedded C, Electromagnetics, WPT Circuit Design, Git, Technical Documentation, System Modeling

---

## [Open Source Organization] Founder @ Eleven October
**Timeline:** October 2025 - Present · ${calculateDuration('2025-10-01', 'Present')}\\
**Location:** Remote

### MISSION
**Eleven October** is an open-source hardware community for developers who want to go beyond tutorials and actually ship hardware. A collaborative space where schematics are shared, firmware is open sourced, and documentation is written for real-world use.

### WHAT WE BUILD
*   **IoT devices** - ESP32-based environmental sensors, GPS navigation systems, and smart automation.
*   **Custom PCB designs** - Schematics and layouts shared publicly for learning and iteration.
*   **Embedded firmware** - Production-ready code for microcontroller projects.
*   **Technical documentation** - Build guides, architecture docs, and component selection rationale.

### PHILOSOPHY
*   **By developers, for developers** - Building real hardware, writing real firmware, sharing everything.
*   **Transparent development** - Schematics, firmware, and documentation are publicly accessible for learning and iteration.
*   **Public iteration** - Making mistakes in public, learning from them, and building something real.
*   **Open hardware** - Every project designed to be forked, learned from, and improved upon.

### Projects under Eleven October
*   [Jolt Locator](https://github.com/ElevenOctober/Jolt-Locator) - Offline GPS navigation with compass guidance
*   [The Ruin Machine](https://github.com/ElevenOctober/The-Ruin-Machine) - Probability simulator proving gambling math
*   [Servo Light Switch](https://github.com/ElevenOctober/Servo-Light-Switch-Control-ESP8266-and-HC06) - Bluetooth home automation
*   [RFID Attendance System](https://github.com/ElevenOctober/RFID-Attendance-System) - Smart tracking with Arduino + ESP32
*   [Electromagnet Controller](https://github.com/ElevenOctober/Arduino-Electromagnet-Turns-Controller) - Coil winding automation
*   [Inductance Meter](https://github.com/ElevenOctober/esp8266-inductance-meter) - ESP8266-based measurement tool

**Tech Stack:** ESP32, ESP8266, Arduino, Embedded C/C++, IoT Protocols, PCB Design, Git, Open Source Hardware

---

## [Work Experience] Grosity • Early-Stage Agritech Startup
**Timeline:** October 2025 - February 2026 · ${calculateDuration('2025-10-01', '2026-02-28')}  
**Location:** Patiala, Punjab

### ROLE PROGRESSION
**Product Development Team Lead** (Dec 2025 - Feb 2026)  
**Product Developer** (Nov 2025 - Feb 2026)  
**Frontend Developer** (Oct 2025 - Nov 2025)

### WHAT I BUILT
*   **Company Website** - Developed and deployed the full public-facing website using AI-assisted workflows (Claude, GitHub Copilot, Kiro IDE).
*   **Product Strategy** - Contributed to defining digital product roadmap for fresh produce marketplace connecting farmers, vendors, and customers.
*   **Marketing Systems** - Built social media presence and executed digital campaigns for B2C and B2B channels.

### ENGINEERING WORK
*   Explored **IoT and embedded systems integration** for autonomous payload-delivery drone systems.
*   Designed electronics logic and sensor integration for agricultural automation.
*   Balanced hardware feasibility with business model constraints (B2B distribution + D2C direct sales).

### PRODUCT DEVELOPMENT
*   Worked on **business-to-consumer systems** understanding market fit and user-centric design.
*   Led product development initiatives combining web technologies with hardware automation concepts.
*   Bridged technical decisions with business strategy in early-stage startup environment.

**Tech Stack:** React, Next.js, TypeScript, AI-Assisted Development (Claude, Copilot), IoT Architecture, Embedded Systems, Product Strategy

---

## [Internship] InAmigos Foundation
**Role:** Prompt Engineer · **Timeline:** October 2026 (1 month) · **Location:** India

Developing and refining prompts for the foundation's content and communication workflows.

### RESPONSIBILITIES
*   Designing structured prompts for content creation, research assistance, and summarization.
*   Testing and improving prompts for clarity, relevance, and consistency.
*   Reviewing AI-generated responses for accuracy, tone, and alignment with organizational requirements.
*   Documenting reusable prompt templates to support efficient workflows.

---

## [Community & Technical Leadership]

### GirlScript Summer of Code (GSSoC)
**Role:** Contributor & Mentee  
**Timeline:** May 2026 - October 2026
**Location:** Remote

Selected for GirlScript Summer of Code, an open-source program focused on collaborative development and learning. Contributing to open-source projects by working on issues, improving codebases, and collaborating with maintainers and fellow contributors.

**Focus Areas:**
*   Open-source collaboration and GitHub workflows
*   Code reviews, issue resolution, and documentation
*   IoT, embedded systems, and AI-related projects

**Tech Stack:** Git, GitHub, Open Source Contribution, Software Development Workflows

---

### IETE Students' Forum, TIET
**Role:** Mentor  
**Timeline:** July 2026 - Present · ${calculateDuration('2026-07-01', 'Present')}  
**Location:** Patiala, Punjab

Mentoring students in electronics and embedded systems at the Institution of Electronics and Telecommunication Engineers (IETE) student chapter at Thapar Institute.

**Responsibilities:**
*   Technical mentorship for electronics and embedded systems projects
*   Guiding students through hardware design and firmware development
*   Knowledge sharing on industry practices and engineering workflows

**Tech Stack:** Electronics, Embedded Systems, Technical Mentoring, Circuit Design

---

### ElectroFusion Research Society, TIET
**Role:** Core Member
**Timeline:** December 2025 - Present · ${calculateDuration('2025-12-01', 'Present')}  
**Location:** Patiala, Punjab

Core member of TIET's technical society focused on electronics and innovation. Supporting the organization of events, research work, and technical activities.

**Contributions:**
*   Event coordination, logistics, and technical engagement
*   Documentation and communication for society initiatives
*   Brainstorming sessions and innovative project ideation
*   Representing the society in technical competitions and outreach

**Focus:** Event Management, Technical Activities, Research Collaboration, Student Engagement

---

### [Team Oorja](https://www.linkedin.com/company/team-oorja/posts/?feedView=all)
**Role:** Member, Electronics and Data Acquisition (DAQ)\
**Timeline:** April 2026 - October 2026
**Location:** Patiala, Punjab

Contributed to electronics, sensor integration, and **Data Acquisition (DAQ)** work for Team Oorja's student electric go-kart project at Thapar Institute.

**Tech Stack:** Electronics, Data Acquisition Systems, Sensor Integration

![Team Oorja go-kart body in the workshop](/images/experience/team-oorja-go-kart.jpeg)

*This photo shows the go-kart body in the workshop. It provides team-project context and does not show the DAQ instrumentation.*

---

## [Non-Technical Leadership]

### Thapar Institute Counselling Cell (TICC)
**Role:** Mental Health Student Ambassador (MHSA)  
**Timeline:** November 2025 - Present · ${calculateDuration('2025-11-01', 'Present')}  
**Location:** Patiala, Punjab

Dedicated to promoting a culture of mental well-being and psychological safety across the TIET campus. Serving as a crucial bridge between the student body and professional counselling services.

**Responsibilities:**
*   Peer support and empathetic communication with students
*   Managing sensitive interactions with strict confidentiality
*   Promoting mental health awareness and psychological safety on campus
*   Leveraging specialized training to connect students with professional resources

**Focus:** Peer Support, Mental Health Advocacy, Campus Well-being, Confidential Communication

---

## [HARDWARE PROJECT] Smart Blind Stick | Eleven October
**Role:** Lead Engineer  
**Timeline:** Jul 2018 - Aug 2018  

### KEY DELIVERABLES
*   Developed a **smart mobility aid** for visually impaired individuals with obstacle detection capabilities.
*   Integrated **ultrasonic sensors** for real-time distance measurement and collision avoidance.
*   Implemented multi-modal alerts with **buzzer** and **voice prompts** for enhanced user safety and navigation.

**Tech Stack:** Arduino, C++, Ultrasonic Sensors (HC-SR04), Audio Output, Embedded Systems

## [HARDWARE PROJECT] Zephyr-Station | Eleven October
**Role:** Lead Engineer  
**Timeline:** Aug 2025 - Nov 2025  

### KEY DELIVERABLES
*   **ESP32-based environmental monitoring system** with real-time sensor acquisition, **OLED display**, **SD card data logging**, and threshold-based alerts.
*   Integrated **BME280** (temperature, humidity, pressure) & **MQ135** (air quality) sensors for comprehensive environmental monitoring.
*   Designed custom power management circuits for off-grid reliability and low-power operation.

**Tech Stack:** C++, ESP32, BME280, MQ-135, SSD1306 OLED, I2C, SPI, SD Card Logging, IoT Architecture

## [HARDWARE PROJECT] Jolt-Locator | Eleven October
**Role:** Lead Engineer  
**Timeline:** Nov 2025 - Dec 2025  

### KEY DELIVERABLES
*   **GPS-based true-north navigation system** running on **ESP32** with real-time heading and location processing.
*   Implemented accurate compass functionality with magnetic declination correction for offline navigation.
*   Designed for outdoor navigation and location tracking applications with intuitive display interface.

**Tech Stack:** C++, ESP32, NEO-6M GPS, QMC5883L Magnetometer, I2C, UART, OLED Display, Offline Navigation

## [HARDWARE PROJECT] The-Ruin-Machine | Eleven October
**Role:** Lead Engineer  
**Timeline:** Jan 2026  

### KEY DELIVERABLES
*   **Probability and stochastic-model simulator** implemented on **ESP32** with physical I/O (**OLED + buzzer**).
*   Mathematical demonstration proving gambling always leads to loss through interactive simulations.
*   Designed intuitive user interface for educational purposes showing betting strategy failures.

**Tech Stack:** C++, ESP32, Probability Theory, Stochastic Modeling, OLED Display, Hardware RNG, Interactive Systems

---

## [EDUCATION] Thapar Institute (TIET)
**Degree:** Bachelor of Engineering in Electronics and Communication Engineering (Aug 2025 - 2029)

**Minor:** Computer Science (began in the second academic year)

**Focus:** Embedded Systems, IoT, Circuit Design, Signal Processing`;

  return (
    <>
      <div className={styles.content}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: () => (
              <div className={styles.h1Wrapper}>
                <div className={styles.h1Border}></div>
                <h1 className={styles.h1}>
                  EXPERIENCE{' '}
                  <RotatingText
                    texts={rotatingTexts}
                    rotationInterval={2000}
                    staggerFrom="last"
                    staggerDuration={0.025}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-120%' }}
                    transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                    mainClassName={styles.rotatingTextBox}
                    splitLevelClassName={styles.rotatingTextOverflow}
                  />
                </h1>
              </div>
            ),
            h2: ({ children }) => <h2 className={styles.h2}>{children}</h2>,
            h3: ({ children }) => <h3 className={styles.h3}>{children}</h3>,
            p: ({ children }) => <p className={styles.p}>{children}</p>,
            li: ({ children }) => <li className={styles.li}>{children}</li>,
            hr: () => <hr className={styles.hr} />,
            strong: ({ children }) => <strong className={styles.bold}>{children}</strong>,
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {children}
              </a>
            ),
            img: ({ src, alt }) => typeof src === 'string' ? (
              <Image
                src={src}
                alt={alt ?? ''}
                width={963}
                height={1280}
                loading="lazy"
                unoptimized
                className={styles.photo}
              />
            ) : null,
          }}
        >
          {markdownContent}
        </ReactMarkdown>
      </div>
    </>
  );
};

export async function getStaticProps() {
  return {
    props: { 
      title: 'Experience',
      ogDescription: 'Experience in prompt engineering at InAmigos Foundation, product development at Grosity, and engineering at Ragastra and Eleven October.'
    },
  };
}

export default ExperiencePage;
