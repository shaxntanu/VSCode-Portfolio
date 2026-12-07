import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 1400;
const HEIGHT = 680;
const COLORS = {
  paper: "#f6f7f4",
  ink: "#18313a",
  muted: "#647278",
  rule: "#ccd6d3",
  teal: "#0a7378",
  gold: "#c28b20",
};

const projects = [
  {
    slug: "zephyr-station",
    preserveSystemView: true,
    metadataFile: "anatomy-parts.json",
    title: "Zephyr Station",
    kind: "Conceptual exploded view of the documented breadboard prototype",
    evidence: "Public Zephyr Station repository and its module inventory, plus user-provided bench photographs. The existing detailed system anatomy remains the system-view source.",
    caption: "This exploded view groups the documented controller, sensor, display, storage, and alert modules. Placement and proportions are explanatory, not a wiring or fabrication drawing.",
    source: "https://github.com/shaxntanu/Zephyr-Station",
    notes: [
      "The public project record names the ESP32, BME280, DS3231, OLED, MQ-135, MicroSD, DS18B20, buzzer, and 4.7 kOhm pull-up resistor.",
      "Module positions and dimensions are illustrative and are not inferred from the breadboard photographs.",
      "The system view is the detailed Anatomy plate; this paired exploded view is a compact functional grouping.",
    ],
    base: { label: "Breadboard prototype base", x: 0, y: 0, w: 130, d: 74, h: 5 },
    parts: [
      { label: "ESP32 Dev Module", x: 45, y: 25, w: 40, d: 24, h: 9, level: 4, type: "controller" },
      { label: "BME280 sensor breakout", x: 8, y: 8, w: 20, d: 16, h: 6, level: 2, type: "sensor" },
      { label: "DS3231 real-time clock", x: 9, y: 50, w: 20, d: 15, h: 6, level: 2, type: "sensor" },
      { label: "OLED display module", x: 98, y: 8, w: 27, d: 18, h: 7, level: 3, type: "display" },
      { label: "MQ-135 sensor module", x: 99, y: 49, w: 22, d: 18, h: 8, level: 3, type: "sensor", shape: "cylinder" },
      { label: "MicroSD logging module", x: 42, y: 6, w: 27, d: 15, h: 6, level: 2, type: "memory" },
      { label: "DS18B20 backup sensor", x: 75, y: 53, w: 19, d: 10, h: 5, level: 2, type: "sensor" },
      { label: "Active buzzer module", x: 39, y: 54, w: 20, d: 14, h: 6, level: 1, type: "output", shape: "cylinder" },
      { label: "4.7 kOhm pull-up resistor", x: 73, y: 8, w: 15, d: 8, h: 3, level: 1, type: "passive" },
    ],
  },

];

// The printed portfolio uses Anatomy only for Zephyr Station, where paired
// module views materially clarify the documented prototype. Other projects
// retain their photos, CAD/PCB renders, schematics, or 2D system diagrams.
const xml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const wrap = (value, maxChars = 39) => {
  const lines = [];
  let line = "";
  for (const word of value.split(/\s+/)) {
    if (line && `${line} ${word}`.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
};
const text = (x, y, value, size, fill = COLORS.ink, weight = 400, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Times New Roman, Times, serif" font-size="${size}px" font-weight="${weight}" fill="${fill}" ${extra}>${xml(value)}</text>`;

const style = `
.iso[data-theme="light"]{--anatomy-page:${COLORS.paper};--anatomy-card:#fff;--anatomy-text:${COLORS.ink};--anatomy-strong:${COLORS.ink};--anatomy-muted:${COLORS.muted};--anatomy-paper:#f8faf8;--anatomy-face:#edf2ef;--anatomy-top:#f7f9f7;--anatomy-shade-0:#c7d1ce;--anatomy-shade-1:#d7dfdc;--anatomy-shade-2:#e5ebe8;--anatomy-shade-3:#eff3f1;--anatomy-lit-top:#dbece8;--anatomy-lit-shade:#b9d8d3;--anatomy-hi:#384c51;--anatomy-mid:#718085;--anatomy-lo:#40585d;--anatomy-faint:#c5cfcc;--anatomy-lit:#0a7378;--anatomy-halo:#dae3df;--anatomy-halo-opacity:.14;--anatomy-dot:#18313a;--anatomy-weight:.7px;--anatomy-mono:'Times New Roman',Times,serif}
.iso-svg{background:${COLORS.paper}}
.iso-svg text{font-family:'Times New Roman',Times,serif}
.iso-solid.anatomy-base>.iso-fill{fill:#29464e}.iso-solid.anatomy-base>.iso-top{fill:#42646a}.iso-solid.anatomy-base>.iso-shade{fill:#213c44}
.iso-solid.anatomy-controller>.iso-fill,.iso-solid.anatomy-logic>.iso-fill{fill:#98b5b3}.iso-solid.anatomy-controller>.iso-top,.iso-solid.anatomy-logic>.iso-top{fill:#dce9e5}
.iso-solid.anatomy-display>.iso-fill{fill:#29464e}.iso-solid.anatomy-display>.iso-top{fill:#c9dfdc}
.iso-solid.anatomy-input>.iso-fill,.iso-solid.anatomy-sensor>.iso-fill{fill:#bdc9c4}.iso-solid.anatomy-input>.iso-top,.iso-solid.anatomy-sensor>.iso-top{fill:#eff2ef}
.iso-solid.anatomy-output>.iso-fill{fill:#c49a52}.iso-solid.anatomy-output>.iso-top{fill:#e8cc92}
.iso-solid.anatomy-memory>.iso-fill{fill:#476878}.iso-solid.anatomy-memory>.iso-top{fill:#a8c5cb}
.iso-solid.anatomy-passive>.iso-fill{fill:#af9b7d}.iso-solid.anatomy-passive>.iso-top{fill:#e4d6bd}
.iso-solid.anatomy-optional>.iso-fill{fill:#7e9a8f}.iso-solid.anatomy-optional>.iso-top{fill:#cfe0d5}
.iso-solid.anatomy-radio>.iso-fill{fill:#365966}.iso-solid.anatomy-radio>.iso-top{fill:#a8c8cc}
.iso-solid.anatomy-software>.iso-fill{fill:#dfc476}.iso-solid.anatomy-software>.iso-top{fill:#f6e6b6}
.iso-solid.anatomy-shell>.iso-fill{fill:#73868b}.iso-solid.anatomy-shell>.iso-top{fill:#c6d2d1}
.iso-solid.anatomy-frame>.iso-fill{fill:#52636b}.iso-solid.anatomy-frame>.iso-top{fill:#a9b8ba}
.iso-solid.anatomy-mount>.iso-fill{fill:#ba8156}.iso-solid.anatomy-mount>.iso-top{fill:#dfb189}
.iso-solid.anatomy-cfd>.iso-fill{fill:#4f7894}.iso-solid.anatomy-cfd>.iso-top{fill:#b9d6e1}.iso-solid.anatomy-cfd>.iso-shade{fill:#385b70}
.iso-part-number{fill:#fff;stroke:${COLORS.teal};stroke-width:2.5px;vector-effect:non-scaling-stroke}
.iso-part-number-text{fill:${COLORS.ink};font-family:'Times New Roman',Times,serif;font-weight:bold;text-anchor:middle;dominant-baseline:central}
`;

function makeProjection(project, exploded) {
  const base = project.base;
  const points = [...k.boxCorners(base, 0, base.h)];
  for (const part of project.parts) {
    const z = base.h + (exploded ? 6 + part.level * 12 : 1);
    points.push(...k.boxCorners({ x: part.x, y: part.y, w: part.w, d: part.d }, z, z + part.h));
  }
  const projection = k.fitProjection(points, 760, 510, { pad: 76, headroom: 30, azimuth: 43, elevation: 31 });
  projection.origin[0] += 28;
  projection.origin[1] += 88;
  return projection;
}

function renderSvg(project, exploded) {
  const viewName = exploded ? "Exploded view" : (project.kind.includes("Functional") ? "Functional anatomy" : "System anatomy");
  const projection = makeProjection(project, exploded);
  const body = [
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="${COLORS.paper}"/>`,
    `<path d="M36 104H1364" stroke="${COLORS.rule}" stroke-width="2"/>`,
    text(42, 51, `ENGINEERING ANATOMY / ${exploded ? "EXPLODED VIEW" : "SYSTEM VIEW"}`, 18, COLORS.teal, 700, 'letter-spacing="1.6"'),
    text(42, 87, project.title, 34, COLORS.ink, 700),
    text(1358, 57, viewName.toUpperCase(), 18, COLORS.muted, 700, 'text-anchor="end" letter-spacing="1.2"'),
  ];

  const base = project.base;
  body.push(`<g data-part="base">${k.solidSvg(k.slabOf({ ...base, r: 3 }, 0, base.h, projection, 10, 1.2), { tone: "mid", crease: "lo", className: "anatomy-base" })}</g>`);
  const baseZ = base.h;
  project.parts.forEach((part, index) => {
    const plan = { x: part.x, y: part.y, w: part.w, d: part.d, r: Math.min(2.5, part.w / 5, part.d / 5) };
    const z = baseZ + (exploded ? 6 + part.level * 12 : 1);
    const center = [part.x + part.w / 2, part.y + part.d / 2];
    const screen = (h) => k.iso([center[0], center[1], h], projection);
    if (exploded) {
      body.push(k.lineSvg(k.segment([center[0], center[1], baseZ + 1], [center[0], center[1], z], projection), { tone: "mid", dashed: true }));
    }
    const shape = part.shape === "cylinder"
      ? k.solidSvg(k.cylinder(center[0], center[1], Math.min(part.w, part.d) * 0.42, z, part.h, projection, 24, 0.5), { tone: "mid", crease: "lo", className: `anatomy-${part.type}` })
      : k.solidSvg(k.slabOf(plan, z, part.h, projection, 8, 0.7), { tone: "mid", crease: "lo", className: `anatomy-${part.type}` });
    body.push(`<g data-part="${xml(part.label)}">${shape}</g>`);
    const [sx, sy] = screen(z + part.h + 1);
    body.push(`<circle class="iso-part-number" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="15"/>`);
    body.push(`<text class="iso-part-number-text" x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" font-size="17px">${index + 1}</text>`);
  });

  body.push(`<rect x="820" y="126" width="540" height="492" rx="5" fill="#ffffff" stroke="${COLORS.rule}" stroke-width="2"/>`);
  body.push(text(850, 166, "COMPONENTS AND EVIDENCE", 19, COLORS.teal, 700, 'letter-spacing="1.1"'));
  body.push(text(850, 195, exploded ? "Separated for explanation; not an assembly instruction." : "Positions and proportions are diagrammatic.", 16, COLORS.muted, 400));
  const rowHeight = Math.min(49, 380 / project.parts.length);
  project.parts.forEach((part, index) => {
    const y = 231 + index * rowHeight;
    body.push(`<circle cx="864" cy="${y - 6}" r="14" fill="${COLORS.paper}" stroke="${COLORS.teal}" stroke-width="2"/>`);
    body.push(text(864, y, String(index + 1), 15, COLORS.ink, 700, 'text-anchor="middle"'));
    const lines = wrap(part.label, 43);
    lines.slice(0, 2).forEach((line, lineIndex) => body.push(text(891, y - 1 + lineIndex * 21, line, 19, COLORS.ink, 400)));
  });
  const noteLines = wrap(project.caption, 93);
  body.push(`<rect x="42" y="573" width="740" height="66" rx="4" fill="#edf2ef" stroke="${COLORS.rule}" stroke-width="1.5"/>`);
  noteLines.slice(0, 2).forEach((line, index) => body.push(text(58, 600 + index * 22, line, 17, COLORS.muted, 400)));
  body.push(text(1358, 650, project.slug.toUpperCase(), 15, COLORS.muted, 700, 'text-anchor="end" letter-spacing="1"'));

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label: `${project.title}: ${viewName}. ${project.caption}`,
    body,
    standalone: "light",
    className: "project-anatomy",
  });
  return svg.replace("</svg>", `<style>${style}</style></svg>`);
}

function htmlFor(project) {
  const note = project.notes.map((item) => `<li>${xml(item)}</li>`).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${xml(project.title)} | Anatomy</title>
<style>body{margin:0;background:#f2f4f1;color:${COLORS.ink};font:18px/1.55 'Times New Roman',Times,serif}.page{max-width:1200px;margin:36px auto;padding:28px;background:#fff;border:1px solid ${COLORS.rule}}h1,h2,p,li{font-family:'Times New Roman',Times,serif}h1{margin:0;font-size:34px}p,li{font-size:18px}.toolbar{display:flex;gap:10px;margin:18px 0}.toolbar button{font:16px 'Times New Roman',Times,serif;padding:9px 16px;border:1px solid #8ba0a2;background:#fff;color:${COLORS.ink};cursor:pointer}.toolbar button[aria-pressed="true"]{background:${COLORS.ink};color:#fff}.view{width:100%;height:auto;display:block}details{border-top:1px solid ${COLORS.rule};margin-top:20px;padding-top:12px}</style></head>
<body><main class="page"><h1>${xml(project.title)}</h1><p>${xml(project.kind)}. ${xml(project.caption)}</p><div class="toolbar" role="group" aria-label="Choose a project view"><button type="button" data-src="system-view.svg" aria-pressed="true">System anatomy</button><button type="button" data-src="exploded-view.svg" aria-pressed="false">Exploded view</button></div><img class="view" src="system-view.svg" alt="${xml(project.title)} conceptual anatomy view"><details><summary>Evidence notes</summary><ul>${note}</ul><p>Evidence: ${xml(project.source)}</p></details></main><script>const image=document.querySelector('.view');document.querySelectorAll('.toolbar button').forEach(button=>button.addEventListener('click',()=>{image.src=button.dataset.src;image.alt='${xml(project.title)} '+(button.dataset.src.includes('exploded')?'exploded view':'system anatomy');document.querySelectorAll('.toolbar button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));}));</script></body></html>`;
}

for (const project of projects) {
  const directory = join(HERE, project.slug);
  mkdirSync(directory, { recursive: true });
  if (!project.preserveSystemView) {
    writeFileSync(join(directory, "system-view.svg"), renderSvg(project, false), "utf8");
  }
  writeFileSync(join(directory, "exploded-view.svg"), renderSvg(project, true), "utf8");
  writeFileSync(join(directory, "index.html"), htmlFor(project), "utf8");
  writeFileSync(join(directory, project.metadataFile || "parts.json"), `${JSON.stringify({
    project: project.title,
    classification: project.kind,
    evidence: project.evidence,
    source: project.source,
    exactness: project.caption,
    components: [{ label: project.base.label, role: "base" }, ...project.parts.map(({ label, level, type }) => ({ label, explodedLayer: level, type }))],
    limitations: project.notes,
    outputs: ["system-view.svg", "exploded-view.svg", "system-view.pdf", "exploded-view.pdf", "system-view.png", "exploded-view.png", "index.html"],
  }, null, 2)}\n`, "utf8");
  const limitations = project.notes.map((note) => `- ${note}`).join("\n");
  const readme = `# ${project.title}\n\n${project.kind}.\n\n## Evidence\n\n${project.evidence}\n\n${project.source}\n\n## Caption\n\n${project.caption}\n\n## Limitations\n\n${limitations}\n\nThe views are generated from the editable SVGs and project configuration in the shared build-project-views.mjs source.\n`;
  writeFileSync(join(directory, "README.md"), readme, "utf8");
  console.log(`Built ${project.slug} Anatomy and exploded SVGs (${project.parts.length + 1} disclosed groups).`);
}
