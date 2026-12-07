import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const WIDTH = 960;
const HEIGHT = 570;
const BED = { x: -122, y: -64, w: 244, d: 128, r: 4 };
const TOP = 6;

const positions = {
  esp: { x: -105, y: -21, w: 56, d: 40, r: 2 },
  bme: { x: -35, y: 21, w: 24, d: 19, r: 1 },
  rtc: { x: -3, y: 21, w: 24, d: 19, r: 1 },
  oled: { x: 34, y: 18, w: 47, d: 26, r: 1 },
  mq: { x: -35, y: -35, w: 26, d: 22, r: 1 },
  sd: { x: 1, y: -35, w: 31, d: 22, r: 1 },
  ds: { x: 42, y: -35, w: 19, d: 18, r: 1 },
  buzzer: { x: 70, y: -35, w: 18, d: 18, r: 1 },
  resistor: { x: 93, y: -47, w: 17, d: 7, r: 1 },
};

const bounds = [
  ...k.boxCorners(BED, -2, 28),
  ...Object.values(positions).flatMap((plan) => k.boxCorners(plan, TOP, 28)),
];
const P = k.fitProjection(bounds, WIDTH, HEIGHT, { pad: 58, azimuth: 43, elevation: 31 });
const body = [];
const parts = [];
const addPart = (id, label, drawing) => {
  parts.push({ id, label });
  body.push(`<g data-part="${id}">${drawing}</g>`);
};
const addSlab = (id, label, plan, z, height, tone = "mid", className = "") =>
  addPart(id, label, k.solidSvg(k.slabOf(plan, z, height, P, 8, 0.45), { tone, crease: "lo", className }));
const addCylinder = (id, label, x, y, radius, z, height, tone = "mid", className = "") =>
  addPart(id, label, k.solidSvg(k.cylinder(x, y, radius, z, height, P, 20, 0.25), { tone, crease: "lo", className }));
const addLine = (id, label, path, tone = "lo") =>
  addPart(id, label, k.lineSvg(path, { tone }));
const addDot = (id, label, x, y, z, size = 0.52, tone = "lo") =>
  addPart(id, label, k.dotsSvg([k.iso([x, y, z], P)], { size, tone }));
const screen = (x, y, z) => k.iso([x, y, z], P);

// The open breadboard is a conceptual base, not a measured assembly drawing.
addSlab("breadboard-base", "Breadboard base", BED, 0, TOP, "mid", "z-breadboard");
addSlab("breadboard-positive-rail", "Positive rail", { x: -114, y: 54, w: 228, d: 4, r: 1 }, TOP, 0.5, "mid", "z-rail");
addSlab("breadboard-ground-rail", "Ground rail", { x: -114, y: -58, w: 228, d: 4, r: 1 }, TOP, 0.5, "mid", "z-rail");
addSlab("breadboard-center-trench", "Central terminal trench", { x: -114, y: -2.5, w: 228, d: 5, r: 0.5 }, TOP, 0.35, "lo", "z-trench");
const terminalField = (name, label, rows, ranges) => {
  const dots = [];
  for (const y of rows) {
    for (const [start, columns] of ranges) {
      dots.push(...k.dotGrid(start, y, columns, 1, 5.2, TOP + 0.15, P));
    }
  }
  addPart(name, label, k.dotsSvg(dots, { size: 0.88, tone: "lo" }));
};
terminalField("breadboard-terminal-holes-front", "Breadboard contact holes, front field", [-52, -47], [[-111, 39], [88, 5]]);
terminalField("breadboard-terminal-holes-back", "Breadboard contact holes, rear field", [46, 51], [[-111, 25], [88, 5]]);

// ESP32 development board: board, radio module, USB connector, headers and controls.
addSlab("esp32-dev-board", "ESP32 Dev Module carrier board", positions.esp, TOP, 2.6, "lo", "z-pcb");
addSlab("esp32-module", "ESP32 module", { x: -99, y: -15, w: 40, d: 28, r: 1.5 }, TOP + 2.6, 1.6, "mid", "z-module");
addSlab("esp32-usb-connector", "USB connector", { x: -106, y: -7, w: 6, d: 11, r: 1 }, TOP + 2.6, 2.6, "mid", "z-metal");
for (const side of ["north", "south"]) {
  const y = side === "north" ? -17 : 11;
  for (let index = 0; index < 6; index += 1) {
    const x = -96 + index * 7;
    addCylinder(`esp32-header-${side}-${index + 1}`, `${side} header pin ${index + 1}`, x, y, 0.42, TOP, 3.2, "lo", "z-metal");
  }
}
addCylinder("esp32-reset-button", "Reset button", -53, -14, 1.7, TOP + 2.6, 1.5, "hi", "z-button");
addCylinder("esp32-boot-button", "Boot button", -53, 5, 1.7, TOP + 2.6, 1.5, "hi", "z-button");
addLine("esp32-antenna-trace", "Module antenna trace", k.onTop([[-67, 8], [-63, 8], [-63, 5], [-59, 5], [-59, 8], [-56, 8]], TOP + 4.2, P), "mid");
// The boards use their repository-listed modules. Their footprints are illustrative.
const breakout = (prefix, label, plan, chipPlan, pinCount = 4) => {
  addSlab(`${prefix}-pcb`, `${label} breakout PCB`, plan, TOP, 1.7, "lo", "z-pcb");
  addSlab(`${prefix}-component`, `${label} component`, chipPlan, TOP + 1.7, 1.4, "mid", "z-chip");
  const pinY = [plan.y + 2.5, plan.y + plan.d - 2.5];
  for (let index = 0; index < pinCount; index += 1) {
    const x = plan.x + 3.5 + index * ((plan.w - 7) / Math.max(1, pinCount - 1));
    for (const [side, y] of [["front", pinY[0]], ["back", pinY[1]]]) {
      addCylinder(`${prefix}-pin-${side}-${index + 1}`, `${label} ${side} header ${index + 1}`, x, y, 0.38, TOP, 2.4, "lo", "z-metal");
    }
  }
};

breakout("bme280", "BME280 temperature, humidity and pressure sensor", positions.bme,
  { x: -29, y: 26, w: 11, d: 8, r: 0.8 }, 2);
breakout("ds3231", "DS3231 real-time clock", positions.rtc,
  { x: 2, y: 25, w: 10, d: 8, r: 0.8 }, 2);

// SSD1306 OLED: mounting PCB, display bezel, glass and a restrained live-value pattern.
addSlab("oled-pcb", "OLED module PCB", positions.oled, TOP, 1.7, "lo", "z-pcb");
addSlab("oled-bezel", "OLED bezel", { x: 39, y: 22, w: 37, d: 18, r: 1.3 }, TOP + 1.7, 1.3, "mid", "z-metal");
addSlab("oled-glass", "OLED glass", { x: 41, y: 24, w: 33, d: 14, r: 0.7 }, TOP + 3, 0.35, "hi", "z-screen");
for (let index = 0; index < 4; index += 1) {
  addCylinder(`oled-header-${index + 1}`, `OLED header pin ${index + 1}`, 43 + index * 7, 20, 0.4, TOP, 2.5, "lo", "z-metal");
}
for (const [index, span] of [[1, 17], [2, 24], [3, 12]]) {
  addLine(`oled-readout-line-${index}`, `OLED readout mark ${index}`, k.lineOnTop([43, 34 - index * 2.5], [43 + span, 34 - index * 2.5], TOP + 3.4, P), "lit");
}

// MQ-135 air-quality module: a perforated metal sensing can on a breakout board.
addSlab("mq135-pcb", "MQ-135 sensor PCB", positions.mq, TOP, 1.7, "lo", "z-pcb");
addCylinder("mq135-can", "MQ-135 sensor can", -22, -24, 7, TOP + 1.7, 16, "hi", "z-metal");
addPart("mq135-can-rings", "Sensor can vent bands", k.lineSvg(k.sideArc(-22, -24, 6.2, TOP + 11, P, 20), { tone: "mid" }) +
  k.lineSvg(k.sideArc(-22, -24, 6.2, TOP + 14, P, 20), { tone: "mid" }));
for (let index = 0; index < 4; index += 1) {
  addCylinder(`mq135-header-${index + 1}`, `MQ-135 header pin ${index + 1}`, -31 + index * 6, -34, 0.38, TOP, 2.4, "lo", "z-metal");
}

// SPI microSD module with a visible card edge and four connection pins.
addSlab("microsd-pcb", "MicroSD module PCB", positions.sd, TOP, 1.7, "lo", "z-pcb");
addSlab("microsd-socket", "MicroSD socket", { x: 5, y: -32, w: 23, d: 14, r: 1.2 }, TOP + 1.7, 2, "mid", "z-metal");
addSlab("microsd-card", "MicroSD card", { x: 7, y: -30, w: 18, d: 8, r: 0.6 }, TOP + 3.7, 0.6, "hi", "z-card");
for (let index = 0; index < 4; index += 1) {
  addCylinder(`microsd-header-${index + 1}`, `MicroSD header pin ${index + 1}`, 4 + index * 7, -34, 0.38, TOP, 2.4, "lo", "z-metal");
}

// Backup temperature module, buzzer and 4.7 kOhm pull-up resistor.
addSlab("ds18b20-pcb", "DS18B20 backup sensor carrier", positions.ds, TOP, 1.4, "lo", "z-pcb");
addCylinder("ds18b20-body", "DS18B20 sensor body", 51, -26, 3, TOP + 1.4, 4, "mid", "z-chip");
for (let index = 0; index < 3; index += 1) {
  addCylinder(`ds18b20-pin-${index + 1}`, `DS18B20 lead ${index + 1}`, 47 + index * 4, -34, 0.34, TOP, 2.3, "lo", "z-metal");
}
addSlab("buzzer-pcb", "Active buzzer carrier", positions.buzzer, TOP, 1.4, "lo", "z-pcb");
addCylinder("buzzer-body", "Active buzzer", 79, -26, 5.2, TOP + 1.4, 5.2, "mid", "z-chip");
addPart("buzzer-port", "Buzzer sound port", k.lineSvg(k.ring(79, -26, 1.6, TOP + 6.7, P, 18), { tone: "lo" }));
for (let index = 0; index < 2; index += 1) {
  addCylinder(`buzzer-pin-${index + 1}`, `Buzzer lead ${index + 1}`, 75 + index * 8, -34, 0.38, TOP, 2.4, "lo", "z-metal");
}
addSlab("pullup-resistor-body", "4.7 kOhm pull-up resistor", { x: 94, y: -45, w: 15, d: 4, r: 2 }, TOP + 0.8, 2.4, "mid", "z-resistor");
addPart("pullup-resistor-leads", "Pull-up resistor leads", k.lineSvg(k.segment([94, -43, TOP + 2], [87, -43, TOP + 1], P), { tone: "mid" }) +
  k.lineSvg(k.segment([109, -43, TOP + 2], [116, -43, TOP + 1], P), { tone: "mid" }));

// Logical bus paths are schematic interconnects, not a reproduction of wire routing.
const route = (id, label, points, tone = "lo") => {
  const [from, ...viaAndTo] = points;
  const to = viaAndTo.pop();
  addPart(id, label, k.wireSvg(screen(...from), screen(...to), {
    via: viaAndTo.map((point) => screen(...point)), tone, size: 0.7,
  }));
};
route("bus-i2c", "I2C sensor and display path", [[-49, 11, 9], [-42, 38, 9], [28, 38, 9], [41, 33, 9]], "lit");
route("bus-rtc", "RTC timekeeping path", [[-49, 5, 9], [-40, 10, 9], [-6, 10, 9], [-2, 25, 9]], "mid");
route("bus-spi", "MicroSD logging path", [[-49, -4, 9], [-41, -13, 9], [-1, -13, 9], [2, -27, 9]], "lo");
route("bus-sensing", "Environmental sensor path", [[-49, -11, 9], [-40, -24, 9], [-35, -24, 9]], "mid");
route("bus-alert", "Alert output path", [[-49, -17, 9], [-39, -43, 9], [69, -43, 9], [70, -26, 9]], "faint");

if (parts.length < 40 || parts.length > 80) {
  throw new Error(`Anatomy figure has ${parts.length} documented parts; expected 40-80.`);
}

const customCss = `
@font-face{font-family:PortfolioMono;src:url(data:font/ttf;base64,${readFileSync(join(ROOT, "assets", "fonts", "ibm-plex", "IBMPlexMono-Regular.ttf")).toString("base64")}) format('truetype');font-weight:400}
.iso[data-theme="light"]{--anatomy-page:#f7f8f5;--anatomy-card:#ffffff;--anatomy-text:#33464d;--anatomy-strong:#172c38;--anatomy-muted:#657278;--anatomy-paper:#f6f8f6;--anatomy-face:#ffffff;--anatomy-top:#fbfcfb;--anatomy-shade-0:#bcc9c4;--anatomy-shade-1:#d0dad6;--anatomy-shade-2:#e0e7e3;--anatomy-shade-3:#edf1ef;--anatomy-lit-top:#d9ece9;--anatomy-lit-shade:#b7d5d1;--anatomy-hi:#4d5d63;--anatomy-mid:#68777b;--anatomy-lo:#46575d;--anatomy-faint:#d6dedb;--anatomy-lit:#0a7378;--anatomy-halo:#dce4e0;--anatomy-halo-opacity:.18;--anatomy-dot:#172c38;--anatomy-weight:.65px;--anatomy-mono:PortfolioMono,ui-monospace,monospace}
.z-breadboard>.iso-fill{fill:#f0f3f1}.z-breadboard>.iso-top{fill:#fbfcfb}
.z-rail>.iso-fill,.z-trench>.iso-fill{fill:#e3e9e6}.z-rail>.iso-top{fill:#f8faf8}
.z-pcb>.iso-fill{fill:#24404a}.z-pcb>.iso-top{fill:#31545a}.z-pcb>.iso-shade{fill:#1b333c}
.z-module>.iso-fill{fill:#d3dbd7}.z-module>.iso-top{fill:#eff3f0}
.z-chip>.iso-fill{fill:#3b484b}.z-chip>.iso-top{fill:#647174}
.z-metal>.iso-fill{fill:#b8c1bd}.z-metal>.iso-top{fill:#eef1ef}
.z-button>.iso-fill{fill:#d9e9e6}.z-button>.iso-top{fill:#ffffff}
.z-screen>.iso-fill{fill:#18313a}.z-screen>.iso-top{fill:#1f4148}
.z-card>.iso-fill{fill:#c9d5d0}.z-card>.iso-top{fill:#eef2f0}
.z-resistor>.iso-fill{fill:#c69a57}.z-resistor>.iso-top{fill:#e4c894}
.iso-plate{background:#fff;box-shadow:0 0 0 1px #d4dcd8}.iso-figure{margin:20px 0}
@media print{@page{size:260mm 160mm;margin:0}html,body{background:#fff!important}.iso-page{width:auto;margin:0;padding:6mm}.iso-plate{box-shadow:none;padding:13mm 8mm}.iso-figure{margin:0}details{display:none}}
`;

const label = "A conceptual isometric Zephyr Station bench assembly with an ESP32 Dev Module, BME280, DS18B20, MQ-135, DS3231, SSD1306 OLED, microSD module, buzzer and pull-up resistor. Placement is illustrative and not to scale; the repository documents the module list and buses, not this physical arrangement.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body, standalone: "light" });
const svgWithTheme = svg.replace(`<style>${k.ISO_CSS}</style>`, `<style>${k.ISO_CSS}${customCss}</style>`);
const plate = k.plateHtml({
  fig: "FIG. 01",
  title: "ZEPHYR STATION",
  hint: "Conceptual system assembly / not to scale",
  readout: "SENSE / TIME / LOG",
  keys: [
    { mark: "raised", label: "ESP32 controller and breakout modules" },
    { mark: "lit", label: "Representative signal path" },
    { mark: "dim", label: "Breadboard contacts and local wiring" },
  ],
  caption: "Module names follow the project README. Component placement and footprints are illustrative; this is not a wiring or fabrication drawing.",
  body: svgWithTheme,
});
const html = k.pageHtml({
  title: "Zephyr Station | Isometric System View",
  theme: "light",
  width: 1120,
  body: `${plate}<details><summary>Parts and evidence notes</summary><p>Repository-listed modules: ESP32 Dev Module, SSD1306 OLED, BME280, DS18B20, DS3231 RTC, MicroSD module, MQ-135, active buzzer and 4.7 kOhm pull-up resistor. The project repository also documents 16 days of sampling at 10-second intervals. Those results are project-reported; they are not an independent calibration.</p></details>`,
}).replace("</style>", `${customCss}</style>`);

const printHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Zephyr Station | Conceptual Isometric View</title><style>@page{size:260mm 160mm;margin:0}*{box-sizing:border-box}html,body{margin:0;width:260mm;height:160mm;background:#fff}.sheet{width:260mm;height:160mm;display:flex;align-items:center;justify-content:center;padding:0}svg{display:block;width:260mm;height:auto;max-height:160mm}</style></head><body><main class="sheet">${svgWithTheme}</main></body></html>`;

mkdirSync(HERE, { recursive: true });
writeFileSync(join(HERE, "system-view.svg"), svgWithTheme, "utf8");
writeFileSync(join(HERE, "system-view.html"), html, "utf8");
writeFileSync(join(HERE, "system-view-print.html"), printHtml, "utf8");
writeFileSync(join(HERE, "parts.json"), `${JSON.stringify({ figure: "Zephyr Station conceptual assembly", count: parts.length, parts }, null, 2)}\n`, "utf8");
console.log(`Built Zephyr Station Anatomy figure (${parts.length} parts).`);
