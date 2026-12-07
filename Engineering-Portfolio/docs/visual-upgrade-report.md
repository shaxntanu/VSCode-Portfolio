# Visual Upgrade Report

Review date: 7 December 2026

## Portfolio

- Main Edition after this pass: 66 pages, A4, approximately 5.23 MB.
- Primary engine: LuaLaTeX (local MiKTeX LuaHBTeX 1.24.0).
- CI command: `latexmk -lualatex -interaction=nonstopmode -halt-on-error -outdir=output -jobname=Shantanu_Engineering_Portfolio_Main main.tex`.
- Local command: run LuaLaTeX twice on `main.tex` after generating and compiling `output/generated/project-diagrams.tex`.
- The GitHub Actions workflow is configured for the LuaLaTeX build. CI and Pages deployment have not been run for this local revision.

## Visual coverage

- Projects and labs audited: 41.
- Projects with existing real visuals preserved: 7.
- Generated conceptual vector diagrams: 39.
- Existing repository diagrams kept as primary visuals: 2.
- Supporting real project photographs, PCB renders, or data charts: 13.
- Anatomy isometric system view added for Zephyr Station; the project-by-project spatial review is in `sources/anatomy-assessment.md`.
- Projects without a meaningful primary visual: 0.
- Every generated diagram is labeled conceptual and links to its source evidence. The diagrams do not claim to be exact schematics, fabricated hardware, measured results, or security validation.
- The full project-by-project audit is in `sources/visual-coverage.md`; source paths, classification, dates, tools, and limitations for all figures are in `sources/figure-provenance.json`.

### Generated figure register

| Project | Figure | Tool | Evidence source | Classification |
| --- | --- | --- | --- | --- |
| Blind Stick | block-level sensor and alert flow | TikZ / PGF, standalone class | [https://crocus-zenobia-863.notion.site/Smart-Blind-Stick-Report-2a01ebfe2064802580bcd52932677de4](https://crocus-zenobia-863.notion.site/Smart-Blind-Stick-Report-2a01ebfe2064802580bcd52932677de4) | `conceptual-from-documented-architecture` |
| Marcus Omega | application request flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Marcus](https://github.com/shaxntanu/Marcus) | `conceptual-from-documented-architecture` |
| VS Code Portfolio | content-to-interface flow | TikZ / PGF, standalone class | [https://vs-code-portfolio-one.vercel.app](https://vs-code-portfolio-one.vercel.app) | `conceptual-from-documented-architecture` |
| Zephyr Station | embedded sensing and logging flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Zephyr-Station](https://github.com/shaxntanu/Zephyr-Station) | `conceptual-from-documented-architecture` |
| Zephyr Station | conceptual isometric system view | Anatomy SVG source and vector PDF | [https://github.com/shaxntanu/Zephyr-Station](https://github.com/shaxntanu/Zephyr-Station) | `conceptual-isometric-assembly; not to scale` |
| FUSE - Firmware & Unified Security Engine | static-analysis pipeline | TikZ / PGF, standalone class | [https://github.com/VIGIL-IoT/VIGIL-FUSE](https://github.com/VIGIL-IoT/VIGIL-FUSE) | `conceptual-from-documented-architecture` |
| SPECTRA-32 | security experiment workflow | TikZ / PGF, standalone class | [https://github.com/VIGIL-IoT/VIGIL-Spectra-32](https://github.com/VIGIL-IoT/VIGIL-Spectra-32) | `conceptual-from-documented-architecture` |
| SkyForge | ESP32-to-browser control data flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/skyForge](https://github.com/shaxntanu/skyForge) | `conceptual-from-documented-architecture` |
| Jolt Locator | position and heading fusion flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/Jolt-Locator](https://github.com/ElevenOctober/Jolt-Locator) | `conceptual-from-documented-architecture` |
| The Ruin Machine | interactive probability demonstration flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/The-Ruin-Machine](https://github.com/ElevenOctober/The-Ruin-Machine) | `conceptual-from-documented-architecture` |
| Electromagnet Controller | stepper motor control flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/Arduino-Electromagnet-Turns-Controller](https://github.com/ElevenOctober/Arduino-Electromagnet-Turns-Controller) | `conceptual-from-documented-architecture` |
| Inductance Meter | RL response measurement flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/esp8266-inductance-meter](https://github.com/ElevenOctober/esp8266-inductance-meter) | `conceptual-from-documented-architecture` |
| Servo Light Switch | Bluetooth actuator flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/Servo-Light-Switch-Control-ESP8266-and-HC06](https://github.com/ElevenOctober/Servo-Light-Switch-Control-ESP8266-and-HC06) | `conceptual-from-documented-architecture` |
| RFID Attendance System | distributed attendance capture flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/RFID-Attendance-System](https://github.com/ElevenOctober/RFID-Attendance-System) | `conceptual-from-documented-architecture` |
| Shape Detection System | classical image processing flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Geometrical-Shape-Detection-and-Recognition-using-Python-in-Image-Processing-ELC-TIET-2029-ECE](https://github.com/shaxntanu/Geometrical-Shape-Detection-and-Recognition-using-Python-in-Image-Processing-ELC-TIET-2029-ECE) | `conceptual-from-documented-architecture` |
| Android Studio Apps Collection | paired student application overview | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Android-Studio-Apps_Shantanu](https://github.com/shaxntanu/Android-Studio-Apps_Shantanu) | `conceptual-from-documented-architecture` |
| Energy Consumption Pattern Analysis | data analysis pipeline | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Energy-Consumption-Pattern-Analysis-using-PCA-and-K-Means](https://github.com/shaxntanu/Energy-Consumption-Pattern-Analysis-using-PCA-and-K-Means) | `conceptual-from-documented-architecture` |
| RoleForge | evidence-to-application draft flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/roleforge](https://github.com/shaxntanu/roleforge) | `conceptual-from-documented-architecture` |
| Unicode Clean | conservative text cleanup flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/unicodeClean](https://github.com/shaxntanu/unicodeClean) | `conceptual-from-documented-architecture` |
| Vanta-Morph | browser image-to-particle flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/vantaMorph](https://github.com/shaxntanu/vantaMorph) | `conceptual-from-documented-architecture` |
| Computer Always Awake | foreground utility control loop | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Computer-Always-Awake](https://github.com/shaxntanu/Computer-Always-Awake) | `conceptual-from-documented-architecture` |
| Arduino Nano Mini Projects | paired Arduino output examples | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Arduino-NANO-Mini-Projects](https://github.com/shaxntanu/Arduino-NANO-Mini-Projects) | `conceptual-from-documented-architecture` |
| QUARK | host-to-device telemetry flow | TikZ / PGF, standalone class | [https://github.com/ElevenOctober/quark](https://github.com/ElevenOctober/quark) | `conceptual-from-documented-architecture` |
| Pixelated Mask | hand tracking interaction flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/TouchDesigner-Projects](https://github.com/shaxntanu/TouchDesigner-Projects) | `conceptual-from-documented-architecture` |
| Operating Systems | educational media concept | TikZ / PGF, standalone class | [https://github.com/shaxntanu/VSCode-Portfolio/blob/75772ffcd530fa51cbbbf89e4f735ac02ca54f5a/data/projects.ts](https://github.com/shaxntanu/VSCode-Portfolio/blob/75772ffcd530fa51cbbbf89e4f735ac02ca54f5a/data/projects.ts) | `conceptual-from-documented-architecture` |
| Malus and Maglev Simulation | paired physics simulation overview | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Malus-and-Maglev-Simulation-in-Python](https://github.com/shaxntanu/Malus-and-Maglev-Simulation-in-Python) | `conceptual-from-documented-architecture` |
| C Mini Projects | console exercise flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/C-Mini-Projects](https://github.com/shaxntanu/C-Mini-Projects) | `conceptual-from-documented-architecture` |
| Optimization Techniques Lab | linear programming workflow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/UMA035-Optimization-Techniques-MATLAB](https://github.com/shaxntanu/UMA035-Optimization-Techniques-MATLAB) | `conceptual-from-documented-architecture` |
| AI for Engineers Lab | coursework topic map | TikZ / PGF, standalone class | [https://github.com/shaxntanu/UCS321-AI-For-Engineers](https://github.com/shaxntanu/UCS321-AI-For-Engineers) | `conceptual-from-documented-architecture` |
| Digital System Design Lab | digital logic coursework progression | TikZ / PGF, standalone class | [https://github.com/shaxntanu/UEC612-Digital-System-Design](https://github.com/shaxntanu/UEC612-Digital-System-Design) | `conceptual-from-documented-architecture` |
| Mangonel Engineering Design Project | engineering design workbook flow | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Mangonel-EDP](https://github.com/shaxntanu/Mangonel-EDP) | `conceptual-from-documented-architecture` |
| Operating System Shell Commands | operating systems lab map | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Operating-System-Shell-Commands-UCM002](https://github.com/shaxntanu/Operating-System-Shell-Commands-UCM002) | `conceptual-from-documented-architecture` |
| Data Structures Implementation | array-backed queue concept | TikZ / PGF, standalone class | [https://github.com/shaxntanu/Data-Structures-UCM004](https://github.com/shaxntanu/Data-Structures-UCM004) | `conceptual-from-documented-architecture` |
| LED Sequence Control Circuit | low-voltage digital output block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/things/h4P9qGZ2TYe](https://www.tinkercad.com/things/h4P9qGZ2TYe) | `conceptual-from-documented-architecture` |
| Logic Gates Simulator Circuit | software-defined logic block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/things/aiENaNPlch4](https://www.tinkercad.com/things/aiENaNPlch4) | `conceptual-from-documented-architecture` |
| 74HC08 IC Verification Circuit | integrated circuit verification block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/things/3Gh4dBVkqEK-verification-of-74hc08](https://www.tinkercad.com/things/3Gh4dBVkqEK-verification-of-74hc08) | `conceptual-from-documented-architecture` |
| 74HC73 IC Verification Circuit | sequential logic verification block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/things/3k6pl1OnIPL-verification-of-74hc73](https://www.tinkercad.com/things/3k6pl1OnIPL-verification-of-74hc73) | `conceptual-from-documented-architecture` |
| CD4511 BCD to 7-Segment Decoder Circuit | BCD display block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/things/eygh0dbLKMC-cd4511-and-7-sd-ardunio-uno](https://www.tinkercad.com/things/eygh0dbLKMC-cd4511-and-7-sd-ardunio-uno) | `conceptual-from-documented-architecture` |
| Distance Measurement Using Ultrasonic Sensor | ultrasonic measurement block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/embed/krpqMRencWc](https://www.tinkercad.com/embed/krpqMRencWc) | `conceptual-from-documented-architecture` |
| IR Sensor Operation Using Arduino | infrared sensing block diagram | TikZ / PGF, standalone class | [https://www.tinkercad.com/embed/a0syYJ6pHPV](https://www.tinkercad.com/embed/a0syYJ6pHPV) | `conceptual-from-documented-architecture` |

### Retained source visuals

| Project | Existing visual | Source asset | Classification |
| --- | --- | --- | --- |
| Zephyr Station | real photograph | `../public/images/projects/zephyr-station/bench-assembly.jpeg` | `photographic-evidence` |
| Zephyr Station | real screenshot photograph | `../public/images/projects/zephyr-station/oled-live-overview.jpeg` | `photographic-evidence` |
| Zephyr Station | real screenshot photograph | `../public/images/projects/zephyr-station/oled-environment-readings.jpeg` | `photographic-evidence` |
| Aether | repository-provided architecture diagram | `assets/aether-block-diagram.png` | `repository-provided` |
| SkyForge | earlier prototype photograph | `../public/images/projects/skyforge/earlier-breadboard-prototype.jpeg` | `photographic-evidence` |
| Jolt Locator | PCB design render | `assets/jolt-locator-pcb-3d.png` | `design-render` |
| Energy Consumption Pattern Analysis | chart generated from project data | `assets/pca-explained-variance.png` | `data-generated` |
| QUARK | KiCad PCB layout render | `assets/quark-board-top.png` | `design-render` |
| QUARK | KiCad PCB layout render | `assets/quark-board-bottom.png` | `design-render` |
| 4x4 Signed Radix-2 Booth Multiplier | repository-provided datapath diagram | `assets/booth/booth-datapath.png` | `repository-provided` |
| 4x4 Signed Radix-2 Booth Multiplier | repository-provided state diagram | `assets/booth/booth-controller-fsm.png` | `repository-provided` |
| 4x4 Signed Radix-2 Booth Multiplier | real FPGA demonstration photograph | `assets/booth/fpga-case-03.jpg` | `photographic-evidence` |
| 4x4 Signed Radix-2 Booth Multiplier | real FPGA demonstration photograph | `assets/booth/fpga-case-09.jpg` | `photographic-evidence` |
| 4x4 Signed Radix-2 Booth Multiplier | real FPGA demonstration photograph | `assets/booth/fpga-case-10.jpg` | `photographic-evidence` |
| 4x4 Signed Radix-2 Booth Multiplier | real FPGA demonstration photograph | `assets/booth/fpga-case-11.jpg` | `photographic-evidence` |

## Packages researched

The complete candidate-by-candidate matrix is in `docs/package-evaluation.md`, with availability, engine compatibility, selection, conflicts, and exact use. The selected core is `fontspec`, `microtype`, `geometry`, `titlesec`, `fancyhdr`, `ragged2e`, `xcolor`, `graphicx`, `adjustbox`, `tcolorbox`, TikZ/PGF, `standalone`, `booktabs`, `tabularx`, `longtable`, `array`, `listings`, `hyperref`, `bookmark`, and `xurl`. Python with Matplotlib remains an explicit pre-build chart generator.

The `book` class and modular `portfolio.sty` remain the document foundation; a custom class and competing classes (`memoir`, KOMA-Script, `kaobook`, and Tufte) were evaluated and not adopted. `minted` was rejected because shell escape adds execution surface without a necessary benefit over `listings`. `circuitikz` and `tikz-timing` remain deferred until exact wiring or timing evidence exists. PGFPlots was not added because the chart inputs already use Matplotlib and real structured data. PSTricks tools, PDF/X claims, and viewer-dependent animation packages were not selected.

## Typography

The requested candidate families were reviewed: Space Grotesk, IBM Plex Mono, IBM Plex Sans, Inter, JetBrains Mono, Bebas Neue, Manrope, Source Code Pro, and Bodoni Moda. Four sample pairings were rendered in `docs/typography-samples.tex`. IBM Plex Sans and IBM Plex Mono were selected for a consistent technical voice, readable dense pages, and a reproducible build. The static font files are pinned to an upstream IBM revision and bundled under SIL Open Font License 1.1. Proprietary Times New Roman and Arial are not bundled or required.

## Print validation

- Main Edition: 66 pages, A4, 5,233,225 bytes in the locally built artifact.
- Embedded fonts: IBM Plex Sans and IBM Plex Mono are embedded and subsetted.
- Raster content: the custom validator confirmed that included raster images meet the 150 dpi floor.
- Vector content: the 39-page generated TikZ document contains no raster image records and is embedded as vector PDF pages.
- Blank-page review: all 66 page renders were inspected in six contact sheets; no blank page was found. Density triage flagged no page for excess blank space.
- References and layout: no unresolved references or overfull boxes remain. LuaLaTeX reports underfull line and ignored infinite-glue warnings in the source index; the affected pages were inspected at full size, with no clipped or overlapping content observed.
- Focused page review: the cover, contents, Zephyr Station, Jolt Locator, QUARK, contribution evidence, technical evidence, workstation, and source-index pages were reviewed at full resolution.
- PDF checks: the project-visual validator passed for all 41 project records, all 39 generated vector diagrams, supporting visuals, provenance, A4 page size, and embedded fonts. The density analysis passed with no pages flagged.
- The document is print-oriented and is not certified as PDF/X or tagged PDF/UA.

## Build and deployment status

- Local build: LuaLaTeX through MiKTeX `latexmk`; the full build completed successfully after resolving a section-title formatting error.
- The GitHub Actions workflow and GitHub Pages deployment have not run for this local revision. No remote deployment is claimed.

## Current output

The verified local Main Edition is `output/Shantanu_Engineering_Portfolio_Main.pdf`. The workflow is configured to publish this stable filename after a push and successful GitHub Actions run.
