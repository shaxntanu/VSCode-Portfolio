import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import styles from '@/styles/SkillMatrix.module.css';
import { getEngineeringEvidence, getProjectsForSkill } from '@/data/engineeringWorkbench';
import { emitPortfolioEvent } from '@/lib/portfolioEvents';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

interface Skill {
  name: string;
  tools: string;
  score: number;
  categoryColor: string;
}

interface SkillCategory {
  title: string;
  titleHighlight: string;
  color: string;
  skills: Skill[];
}

const skillData: SkillCategory[] = [
  {
    title: '// ',
    titleHighlight: 'HARDWARE_LAYER',
    color: '#ff8c50',
    skills: [
      { name: 'PCB Design & Schematics', tools: 'KiCAD', score: 66, categoryColor: '#ff8c50' },
      { name: 'Microcontrollers', tools: 'ESP32, Arduino', score: 99, categoryColor: '#ff8c50' },
      { name: 'Sensor Integration', tools: 'BME280, GPS, OLED, Ultrasonic, SD', score: 99, categoryColor: '#ff8c50' },
      { name: 'Measurement Tools', tools: 'Multimeter, Vernier Caliper', score: 99, categoryColor: '#ff8c50' },
      { name: 'Communication Protocols', tools: 'I2C, SPI, UART', score: 66, categoryColor: '#ff8c50' },
      { name: 'MQTT / IoT Protocols', tools: 'MQTT', score: 66, categoryColor: '#ff8c50' },
      { name: 'Electromagnet', tools: 'Electromagnet', score: 66, categoryColor: '#ff8c50' },
      { name: 'Enclosure Design', tools: 'SolidWorks', score: 66, categoryColor: '#ff8c50' },
      { name: '2D Drafting', tools: 'AutoCAD', score: 66, categoryColor: '#ff8c50' },
    ],
  },
  {
    title: '// ',
    titleHighlight: 'FIRMWARE_LOGIC',
    color: '#00dc8c',
    skills: [
      { name: 'C (Embedded)', tools: 'Embedded C', score: 99, categoryColor: '#00dc8c' },
      { name: 'C++ (Arduino/ESP32)', tools: 'Arduino, ESP-IDF', score: 66, categoryColor: '#00dc8c' },
      { name: 'Verilog', tools: 'HDLBits', score: 33, categoryColor: '#00dc8c' },
      { name: 'Debugging', tools: 'Serial Monitor, Hardware', score: 99, categoryColor: '#00dc8c' },
    ],
  },
  {
    title: '// ',
    titleHighlight: 'COLLEGE_CURRICULUM',
    color: '#ffc107',
    skills: [
      { name: 'MATLAB', tools: 'MATLAB', score: 33, categoryColor: '#ffc107' },
      { name: 'Verilog HDL', tools: 'HDL', score: 33, categoryColor: '#ffc107' },
    ],
  },
  {
    title: '// ',
    titleHighlight: 'TOOLCHAIN_OPS',
    color: '#a078ff',
    skills: [
      { name: 'Development IDE', tools: 'Arduino IDE, Kiro IDE', score: 99, categoryColor: '#a078ff' },
      { name: 'Simulation', tools: 'Tinkercad, Wokwi', score: 99, categoryColor: '#a078ff' },
      { name: 'Version Control', tools: 'Git, GitHub', score: 99, categoryColor: '#a078ff' },
      { name: 'Documentation', tools: 'Notion, Obsidian', score: 99, categoryColor: '#a078ff' },
      { name: 'Linux', tools: 'Ubuntu, Garuda Linux, CLI', score: 33, categoryColor: '#a078ff' },
    ],
  },
  {
    title: '// ',
    titleHighlight: 'WEB_INTEGRATION',
    color: '#2196f3',
    skills: [
      { name: 'Frontend', tools: 'HTML, CSS, JavaScript', score: 33, categoryColor: '#2196f3' },
      { name: 'Frameworks', tools: 'React, Tailwind CSS', score: 33, categoryColor: '#2196f3' },
      { name: 'Database', tools: 'Firebase', score: 33, categoryColor: '#2196f3' },
      { name: 'Deployment', tools: 'Vercel', score: 99, categoryColor: '#2196f3' },
    ],
  },
];

const SkillMatrix = () => {
  const router = useRouter();
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [animatedScores, setAnimatedScores] = useState<{ [key: string]: number }>({});
  const chartRef = useRef<any>(null);

  useEffect(() => {
    setSelectedSkill(typeof router.query.skill === 'string' ? router.query.skill : null);
  }, [router.query.skill]);

  const selectedProjects = useMemo(() => {
    if (!selectedSkill) return [];

    const matchingSkills = skillData.flatMap((category) => category.skills).filter((skill) =>
      skill.name.toLocaleLowerCase() === selectedSkill.toLocaleLowerCase()
      || skill.tools.split(',').some((tool) => tool.trim().toLocaleLowerCase() === selectedSkill.toLocaleLowerCase()),
    );
    const tokens = new Set<string>([selectedSkill]);
    matchingSkills.forEach((skill) => skill.tools.split(',').forEach((tool) => tokens.add(tool.trim())));

    const projectMap = new Map<string, ReturnType<typeof getProjectsForSkill>[number]>();
    tokens.forEach((token) => getProjectsForSkill(token).forEach((project) => projectMap.set(project.id, project)));
    return Array.from(projectMap.values());
  }, [selectedSkill]);

  useEffect(() => {
    if (!selectedSkill) return;
    emitPortfolioEvent({ name: 'skillSelected', skill: selectedSkill, count: selectedProjects.length });
  }, [selectedSkill, selectedProjects.length]);

  // Counter animation effect - counts from 0 to target score
  useEffect(() => {
    if (hoveredSkill) {
      const [catIdx, skillIdx] = hoveredSkill.split('-').map(Number);
      const targetScore = skillData[catIdx].skills[skillIdx].score;
      
      let current = 0;
      const duration = 600; // Total animation duration in ms (0.6 seconds)
      const steps = 12; // Number of steps in animation
      const increment = targetScore / steps;
      const intervalTime = duration / steps;

      const timer = setInterval(() => {
        current += increment;
        if (current >= targetScore) {
          current = targetScore;
          setAnimatedScores(prev => ({ ...prev, [hoveredSkill]: Math.round(current) }));
          clearInterval(timer);
        } else {
          setAnimatedScores(prev => ({ ...prev, [hoveredSkill]: Math.round(current) }));
        }
      }, intervalTime);

      return () => clearInterval(timer);
    }
  }, [hoveredSkill]);

  // Prepare chart data
  const allSkills = skillData.flatMap((cat) => cat.skills);
  const labels = allSkills.map((s) => s.name);
  const scores = allSkills.map((s) => s.score);
  const colors = skillData.flatMap((cat) => cat.skills.map(() => cat.color));

  const chartData = {
    labels,
    datasets: [
      {
        data: scores,
        borderColor: (context: { dataIndex: number }) => colors[context.dataIndex] || '#00dc8c',
        backgroundColor: 'rgba(0, 220, 140, 0.1)',
        borderWidth: 2,
        pointBackgroundColor: colors,
        pointBorderColor: colors,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
        segment: {
          borderColor: (ctx: { p0DataIndex: number }) => colors[ctx.p0DataIndex] || '#00dc8c',
        },
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onHover: (_event: any, activeElements: any[]) => {
      if (activeElements.length > 0 && activeElements[0].element) {
        const index = activeElements[0].index;
        
        // Find the skill key for this index
        let count = 0;
        for (let catIdx = 0; catIdx < skillData.length; catIdx++) {
          for (let skillIdx = 0; skillIdx < skillData[catIdx].skills.length; skillIdx++) {
            if (count === index) {
              setHoveredSkill(`${catIdx}-${skillIdx}`);
              return;
            }
            count++;
          }
        }
      } else {
        setHoveredSkill(null);
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10, 10, 10, 0.9)',
        titleColor: '#fff',
        bodyColor: 'rgba(255, 255, 255, 0.7)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: {
          label: (context: any) => `Score: ${context.raw}`,
        },
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: false,
        min: 0,
        max: 110,
      },
    },
  };

  return (
    <div className={styles.matrixContainer}>
      <div className={styles.matrixHeader}>
        <span className={styles.matrixIcon}>▐▌▌</span>
        <span className={styles.matrixTitle}>SKILL MATRIX</span>
      </div>

      {selectedSkill && (
        <section className={styles.skillEvidencePanel} aria-labelledby="selected-skill-title">
          <div className={styles.skillEvidenceHeader}>
            <div>
              <p>Evidence-linked skill</p>
              <h2 id="selected-skill-title">{selectedSkill}</h2>
            </div>
            <button type="button" onClick={() => { setSelectedSkill(null); void router.replace('/skillmatrix', undefined, { shallow: true }); }} aria-label="Close skill details">×</button>
          </div>
          <p className={styles.skillEvidenceIntro}>
            These project associations come from the portfolio&apos;s skill metadata. Follow a project to inspect its repository, reports, hardware inventory, and other recorded evidence.
          </p>
          {selectedProjects.length > 0 ? (
            <div className={styles.skillProjectList}>
              {selectedProjects.map((project) => {
                const evidence = getEngineeringEvidence(project.id);
                return (
                  <article className={styles.skillProject} key={project.id}>
                    <div>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                    </div>
                    <div className={styles.skillEvidenceLinks}>
                      <Link href={`/projects#${project.id}`}>Project card</Link>
                      <Link href={`/evidence/${project.id}`}>Inspect evidence ({evidence.length})</Link>
                      {project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">Source repository</a>}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className={styles.skillEvidenceEmpty}>No project is currently linked to this skill in the portfolio metadata.</p>
          )}
        </section>
      )}

      <div className={styles.content}>
        <div className={styles.skillsColumn}>
          <div className={styles.columnHeader}>SKILL</div>
          {skillData.map((category, catIdx) => (
            <div key={catIdx}>
              <div className={styles.categoryHeader}>
                <span className={styles.comment}>{category.title}</span>
                <span style={{ color: category.color }}>{category.titleHighlight}</span>
              </div>
              {category.skills.map((skill, skillIdx) => {
                const skillKey = `${catIdx}-${skillIdx}`;
                const isHovered = hoveredSkill === skillKey;
                return (
                  <div
                    key={skillKey}
                    className={`${styles.skillRow} ${isHovered ? styles.hovered : ''}`}
                    onMouseEnter={() => setHoveredSkill(skillKey)}
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    <button
                      type="button"
                      className={styles.skillName}
                      style={isHovered ? { color: category.color } : {}}
                      aria-pressed={selectedSkill === skill.name}
                      onClick={() => setSelectedSkill(skill.name)}
                    >
                      {skill.name}
                    </button>
                    <span
                      className={styles.scoreBadge}
                      style={{
                        backgroundColor: isHovered ? category.color : 'rgba(255, 255, 255, 0.15)',
                        color: isHovered ? '#050505' : 'rgba(255, 255, 255, 0.7)',
                      }}
                    >
                      {isHovered ? (animatedScores[skillKey] || 0) : 0}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className={styles.toolsColumn}>
          <div className={styles.columnHeader}>TOOL</div>
          {skillData.map((category, catIdx) => (
            <div key={catIdx}>
              <div className={styles.categoryHeaderSpacer} />
              {category.skills.map((skill, skillIdx) => {
                const skillKey = `${catIdx}-${skillIdx}`;
                const isHovered = hoveredSkill === skillKey;
                return (
                  <div
                    key={skillKey}
                    className={styles.toolRow}
                    onMouseEnter={() => setHoveredSkill(skillKey)}
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    <button
                      type="button"
                      className={styles.toolName}
                      style={isHovered ? { color: 'rgba(255, 255, 255, 0.8)' } : {}}
                      aria-pressed={selectedSkill === skill.name}
                      onClick={() => setSelectedSkill(skill.name)}
                    >
                      {skill.tools}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerNote}>
          <span className={styles.comment}>{'// skill scores are self-assessed '}</span>
          <span style={{ color: '#a078ff' }}>(total = 100)</span>
        </div>
        <div className={styles.footerNote}>
          <span className={styles.comment}>{'// always '}</span>
          <span style={{ color: '#00dc8c' }}>iterating</span>
          <span className={styles.comment}>{', always '}</span>
          <span style={{ color: '#ff8c50' }}>improving</span>
        </div>
        <div className={styles.footerNote}>
          <span className={styles.comment}>{'// '}</span>
          <span style={{ color: '#2196f3' }}>WEB_INTEGRATION</span>
          <span className={styles.comment}>{' skills are AI-assisted'}</span>
        </div>
        <div className={styles.footerNote}>
          <span className={styles.comment}>{'// '}</span>
          <span style={{ color: '#ffc107' }}>SolidWorks, AutoCAD, Linux, MATLAB, Verilog</span>
          <span className={styles.comment}>{' learned in college curriculum'}</span>
        </div>
        <div className={styles.footerNote}>
          <span className={styles.comment}>{'// focusing on rapid prototyping for IoT dashboards and startup projects'}</span>
        </div>
      </div>

      <div className={styles.chartContainer}>
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>
    </div>
  );
};

export default SkillMatrix;
