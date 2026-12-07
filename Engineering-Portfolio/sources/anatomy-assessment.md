# Spatial and Anatomy illustration assessment

This review checks every project and lab entry in `sources/project-visuals.json` for whether an isometric Anatomy view would clarify real spatial relationships. The decision uses the portfolio's evidence inventory, current project figures, linked public repository records, and the photos or board renders already in the document. It avoids inferring dimensions, component placement, fabrication, or hardware validation from a software diagram.

## Decisions

| Project | Decision and reason |
| --- | --- |
| Blind Stick | Keep the 2D sensor-to-alert flow. The portfolio evidence supports a simulated system path, not a measured physical assembly. |
| Marcus Omega | Keep a software request-flow figure. A spatial model would add no useful information. |
| VS Code Portfolio | Keep an application and content architecture view. The project is an interface and routing system. |
| Zephyr Station | **Paired Anatomy and exploded views included.** The repository names nine module types, while the prototype photos do not clearly identify every module. The paired legends help readers relate the documented set to the breadboard prototype. Placement and scale remain illustrative; the figures are not wiring or fabrication drawings. |
| FUSE - Firmware & Unified Security Engine | Keep the security-analysis pipeline. The meaningful structure is file selection, analysis evidence, and reports, not physical geometry. |
| SPECTRA-32 | Keep the experiment and virtual-node workflow. The documented scenarios do not establish a completed physical assembly. |
| Aether | Retain the repository's block diagram and KiCad board design. The carrier is documented as unbuilt; another isometric view would imply a physical assembly that has not been verified. |
| SkyForge | Keep the control-input, ESP32, and browser-simulation flow. The available photo is explicitly an earlier HELIX prototype, so it cannot establish the later project's component arrangement. |
| Jolt Locator | Retain the existing KiCad 3D PCB design render and label it as a board design, not fabricated hardware. A second inferred enclosure or assembly view is unnecessary. |
| The Ruin Machine | Keep the interaction and probability-demo flow. The available record does not establish a measured assembly layout. |
| Electromagnet Controller | Keep a controller and stepper-control flow. No coil dimensions or winding performance are inferred. |
| Inductance Meter | Keep the measurement path in 2D. There is no verified board or enclosure geometry in the portfolio evidence. |
| Servo Light Switch | Keep the sensor-to-controller-to-servo flow. No exact physical placement is documented. |
| RFID Attendance System | Keep the reader-to-controller-to-record flow. A 3D assembly would require verified reader, enclosure, and mounting details that are not recorded here. |
| Shape Detection System | Keep a computer-vision pipeline. The project is image processing software. |
| Android Studio Apps Collection | Keep an application-suite view. The separate apps do not share one physical product form. |
| Energy Consumption Pattern Analysis | Keep the PCA and clustering plots and analysis flow. A spatial render would obscure the data and model decisions. |
| RoleForge | Keep a software workflow view. No physical form is involved. |
| Unicode Clean | Keep a text-processing flow. The implementation is software. |
| Vanta-Morph | Keep a software architecture view. The portfolio evidence does not describe a physical assembly. |
| Computer Always Awake | Keep the feedback-loop figure. The project is a software utility and its interaction loop is the useful explanation. |
| Arduino Nano Mini Projects | Keep individual circuit and control diagrams. The collection combines distinct builds, so one Anatomy scene would falsely imply a single assembly. |
| QUARK | Retain the KiCad board renders and host-to-device data-flow diagram. The repository documents the ESP32-C3, OLED, USB serial, firmware, and companion software, but no verified assembled-product geometry makes a physical Anatomy view necessary. |
| Pixelated Mask | Keep a visual-processing and interaction view. The project is a creative-computing patch, not a product assembly. |
| Operating Systems | Keep a storyboard or concept view. The portfolio record is a video, not a spatial hardware project. |
| 4x4 Signed Radix-2 Booth Multiplier | Keep the 2D datapath, controller, and measured FPGA photographs. A 3D view would be less clear than the Boolean arithmetic and control sequence. |
| Malus and Maglev Simulation | Keep the model and plotted output in 2D. The simulation is not evidence of a physical maglev apparatus. |
| C Mini Projects | Keep program-flow or data-structure figures. The entries are software exercises. |
| Optimization Techniques Lab | Keep the optimization surface and result plots. Their numerical axes carry the important meaning. |
| AI for Engineers Lab | Keep model, dataset, and result charts. Spatial rendering is not useful for this coursework. |
| Digital System Design Lab | Keep logic and timing diagrams. Digital signal relationships are clearer in 2D. |
| Mangonel Engineering Design Project | Keep the evidence-led project diagram. Add an isometric mechanism only if the repository supplies a verified CAD model or dimensions; do not infer geometry from the project name. |
| Operating System Shell Commands | Keep a command and output flow. The record describes command-line exercises. |
| Data Structures Implementation | Keep node, pointer, and operation diagrams. A software data structure is better represented with 2D relationships than product-like 3D. |
| LED Sequence Control Circuit | Keep a state or timing diagram. The portfolio does not establish a complete physical layout for a spatial render. |
| Logic Gates Simulator Circuit | Keep a logic-level diagram. The simulator and truth relationships are the relevant evidence. |
| 74HC08 IC Verification Circuit | Keep a schematic or truth-table view. A 3D package render would not clarify the measured logic behavior. |
| 74HC73 IC Verification Circuit | Keep a state-transition or timing view. Flip-flop behavior is clearer as a 2D logic record. |
| CD4511 BCD to 7-Segment Decoder Circuit | Keep the BCD-to-segment logic view. The truth mapping matters more than a package rendering. |
| Distance Measurement Using Ultrasonic Sensor | Keep the trigger, echo, and distance-calculation flow. No exact enclosure or mounting arrangement is documented. |
| IR Sensor Operation Using Arduino | Keep the detection-to-output flow. No verified mechanical assembly is recorded. |

| ARC-4 TTL Computer | Keep the documented logic and component diagram. The repository remains a draft with a reset-polarity blocker; a physical layout would suggest a validated build that is not evidenced. |

## Additional experience record

Ragastra appears as an experience record rather than one of the 41 project entries in the visual manifest. The user supplied the pod assembly drawing, SolidWorks and Creo design images, suspension research, ANSYS screenshots, EAGLE circuit schematics, and award photographs. Those project-specific records are more informative than a generic isometric reconstruction, so the print edition uses the real evidence and does not include Anatomy for Ragastra.

## Outcome

Only Zephyr Station uses paired Anatomy system and exploded views in the print edition. Its multiple documented modules benefit from a labeled grouping, while the captions state that arrangement and scale are explanatory. Ragastra uses its supplied CAD, award, CFD, suspension, concept, and circuit evidence instead. Other projects retain the photographs, board renders, schematics, and 2D diagrams that best match their evidence and subject matter.
