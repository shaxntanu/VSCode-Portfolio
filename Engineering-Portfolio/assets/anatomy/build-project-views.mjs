import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..", "..");
const MANIFEST = join(HERE, "manifest.json");
const CONVERTER = join(ROOT, "scripts", "convert_anatomy_svg.py");

function insideRoot(path) {
  const resolved = resolve(ROOT, path);
  const rel = relative(ROOT, resolved);
  if (isAbsolute(rel) || rel === ".." || rel.startsWith("..\\") || rel.startsWith("../")) {
    throw new Error("Anatomy manifest path escapes Engineering-Portfolio: " + path);
  }
  return resolved;
}

function run(command, args, label) {
  const result = spawnSync(command, args, { cwd: ROOT, encoding: "utf8", stdio: "inherit" });
  if (result.error) throw new Error(label + " could not start: " + result.error.message);
  if (result.status !== 0) throw new Error(label + " failed with exit code " + result.status + ".");
}

function canRun(command, args) {
  const result = spawnSync(command, args, { cwd: ROOT, stdio: "ignore" });
  return !result.error && result.status === 0;
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.figures) || manifest.figures.length === 0) {
  throw new Error("Anatomy manifest must contain at least one figure entry.");
}

const figures = manifest.figures.filter((figure) => figure.status === "generated");
if (figures.length !== manifest.figures.length) {
  throw new Error("Every manifest figure must have status 'generated'; remove incomplete entries.");
}

for (const builder of new Set(figures.map((figure) => figure.builder))) {
  const builderPath = insideRoot(builder);
  run(process.execPath, [builderPath], "Anatomy figure builder " + builder);
}

const useRsvg = canRun("rsvg-convert", ["--version"]);
const useInkscape = !useRsvg && canRun("inkscape", ["--version"]);
let converted = 0;
for (const figure of figures) {
  for (const view of figure.views ?? []) {
    const svg = insideRoot(view.svg);
    const pdf = insideRoot(view.pdf);
    const png = insideRoot(view.preview);
    for (const path of [svg, pdf, png]) {
      if (path === svg) continue;
      // Generated outputs are expected to remain inside the same project asset tree.
      if (!relative(join(ROOT, "assets", "anatomy"), path).startsWith("..")) continue;
      throw new Error("Anatomy output path must remain under assets/anatomy: " + path);
    }

    if (useRsvg) {
      run("rsvg-convert", ["--format=pdf", "--output=" + pdf, svg], "SVG-to-PDF conversion for " + view.name);
      run("rsvg-convert", ["--format=png", "--width=2800", "--output=" + png, svg], "SVG preview conversion for " + view.name);
    } else if (useInkscape) {
      run("inkscape", [svg, "--export-type=pdf", "--export-filename=" + pdf], "SVG-to-PDF conversion for " + view.name);
      run("inkscape", [svg, "--export-type=png", "--export-filename=" + png, "--export-width=2800"], "SVG preview conversion for " + view.name);
    } else {
      const python = process.platform === "win32" ? "py" : "python3";
      const pythonArgs = process.platform === "win32" ? ["-3", CONVERTER] : [CONVERTER];
      run(python, [...pythonArgs, "--svg", svg, "--pdf", pdf, "--png", png], "SVG-to-print-assets conversion for " + view.name);
    }

    for (const path of [svg, pdf, png]) {
      if (statSync(path).size === 0) throw new Error("Generated Anatomy output is empty: " + path);
    }
    converted += 1;
    console.log("Prepared " + view.name + ": SVG, vector PDF, and PNG preview.");
  }
}

console.log("Prepared " + converted + " Anatomy views from " + figures.length + " manifest figure(s).");
