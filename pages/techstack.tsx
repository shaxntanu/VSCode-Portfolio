import styles from '@/styles/TechstackPage.module.css';
import { useLanguage } from '@/contexts/LanguageContext';

const tableLabelKeys: Record<string, string> = {
  ID: 'techstack.header.id',
  COMPONENT: 'techstack.header.component',
  CATEGORY: 'techstack.header.category',
  PROFICIENCY: 'techstack.header.proficiency',
  STATUS: 'techstack.header.status',
  'PCB Design': 'techstack.category.pcbDesign',
  Microcontroller: 'techstack.category.microcontroller',
  Sensors: 'techstack.category.sensors',
  Actuator: 'techstack.category.actuator',
  Measurement: 'techstack.category.measurement',
  Protocol: 'techstack.category.protocol',
  Language: 'techstack.category.language',
  HDL: 'techstack.category.hdl',
  Debugging: 'techstack.category.debugging',
  IDE: 'techstack.category.ide',
  Simulation: 'techstack.category.simulation',
  'Version Control': 'techstack.category.versionControl',
  Documentation: 'techstack.category.documentation',
  'Web Frontend': 'techstack.category.webFrontend',
  'Web Framework': 'techstack.category.webFramework',
  Database: 'techstack.category.database',
  Deployment: 'techstack.category.deployment',
  'CAD Design': 'techstack.category.cadDesign',
  'College Curriculum': 'techstack.category.collegeCurriculum',
  Advanced: 'techstack.proficiency.advanced',
  Intermediate: 'techstack.proficiency.intermediate',
  Beginner: 'techstack.proficiency.beginner',
  Basic: 'techstack.proficiency.basic',
  'Schematic Only': 'techstack.status.schematicOnly',
  'Daily Driver': 'techstack.status.dailyDriver',
  Deployed: 'techstack.status.deployed',
  Active: 'techstack.status.active',
  Applied: 'techstack.status.applied',
  'Library Use': 'techstack.status.libraryUse',
  Firmware: 'techstack.status.firmware',
  Learning: 'techstack.status.learning',
  Prototyping: 'techstack.status.prototyping',
  'AI-Assisted': 'techstack.status.aiAssisted',
  Curriculum: 'techstack.status.curriculum',
};

const csvData = `ID,COMPONENT,CATEGORY,PROFICIENCY,STATUS
001,KiCAD,PCB Design,Intermediate,Schematic Only
002,ESP32,Microcontroller,Advanced,Daily Driver
003,Arduino,Microcontroller,Advanced,Daily Driver
004,BME280 / GPS / OLED / Ultrasonic / SD,Sensors,Advanced,Deployed
005,Electromagnet,Actuator,Intermediate,Active
006,Multimeter,Measurement,Intermediate,Active
007,Vernier Caliper,Measurement,Advanced,Active
008,I2C / SPI / UART,Protocol,Intermediate,Applied
009,MQTT,Protocol,Intermediate,Library Use
010,C (Embedded),Language,Advanced,Firmware
011,C++ (Arduino/ESP32),Language,Intermediate,Daily Driver
012,Verilog,HDL,Beginner,Learning
013,Serial Monitor,Debugging,Advanced,Active
014,Arduino IDE,IDE,Advanced,Daily Driver
015,Kiro IDE,IDE,Advanced,Daily Driver
016,Tinkercad,Simulation,Advanced,Prototyping
017,Wokwi,Simulation,Advanced,Prototyping
018,Git / GitHub,Version Control,Advanced,Active
019,Notion,Documentation,Advanced,Daily Driver
020,Obsidian,Documentation,Advanced,Daily Driver
021,HTML / CSS / JavaScript,Web Frontend,Basic,AI-Assisted
022,React / Tailwind CSS,Web Framework,Basic,AI-Assisted
023,Firebase,Database,Basic,AI-Assisted
024,Vercel,Deployment,Advanced,Active
025,SolidWorks,CAD Design,Intermediate,Curriculum
026,AutoCAD,CAD Design,Intermediate,Curriculum
027,MATLAB,College Curriculum,Beginner,Curriculum
028,Verilog HDL,College Curriculum,Beginner,Curriculum`;

const TechStackPage = () => {
  const { t } = useLanguage();
  // Parse CSV
  const lines = csvData.trim().split('\n');
  const headers = lines[0].split(',');
  const rows = lines.slice(1).map(line => line.split(','));

  const getStatusColor = (status: string) => {
    const lowerStatus = status.toLowerCase();
    if (['daily driver', 'deployed', 'active', 'firmware'].includes(lowerStatus)) {
      return styles.statusGreen;
    }
    if (['learning', 'project-based', 'prototyping', 'schematic only', 'library use', 'applied', 'ai-assisted'].includes(lowerStatus)) {
      return styles.statusYellow;
    }
    return '';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}># SM_TECHSTACK.CSV</h1>
        <p className={styles.subtitle}>{t('techstack.subtitle')}</p>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index} className={styles.th}>
                  {t(tableLabelKeys[header], {}, header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className={styles.tr}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`${styles.td} ${
                      cellIndex === 4 ? getStatusColor(cell) : ''
                    }`}
                  >
                    {t(tableLabelKeys[cell], {}, cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>


    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { title: 'Tech Stack' },
  };
}

export default TechStackPage;
