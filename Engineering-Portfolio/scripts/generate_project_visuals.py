#!/usr/bin/env python3
"""Build evidence-grounded project diagrams and their audit records."""

from __future__ import annotations

import argparse
import json
import re
from datetime import date, datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REPOSITORY_ROOT = ROOT.parent
INVENTORY_PATH = ROOT / "sources" / "evidence-inventory.json"
VISUALS_PATH = ROOT / "sources" / "project-visuals.json"
OUTPUT_DIRECTORY = ROOT / "output" / "generated"
PROJECT_CATEGORIES = {
    "flagship-project",
    "software-project",
    "embedded-project",
    "creative-computing",
    "academic-project",
    "coursework",
    "circuit-lab",
}


def escape_tex(value: str) -> str:
    replacements = {
        "\\": r"\textbackslash{}",
        "&": r"\&",
        "%": r"\%",
        "$": r"\$",
        "#": r"\#",
        "_": r"\_",
        "{": r"\{",
        "}": r"\}",
        "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }
    return "".join(replacements.get(char, char) for char in value)


def markdown_cell(value: str) -> str:
    return " ".join(value.replace("\u2014", "-").replace("\u2013", "-").split()).replace("|", "/")


def check_asset(relative_path: str) -> Path:
    candidate = (ROOT / relative_path).resolve()
    try:
        candidate.relative_to(REPOSITORY_ROOT.resolve())
    except ValueError as exc:
        raise ValueError(f"Visual asset escapes the repository: {relative_path}") from exc
    if not candidate.is_file():
        raise FileNotFoundError(f"Missing visual asset: {relative_path}")
    return candidate


def figure_body(project_id: str, figure: dict) -> str:
    steps = figure["steps"]
    if len(steps) != 3:
        raise ValueError(f"{project_id} must have exactly three diagram stages")

    layout_overrides = {
        "computer-always-awake": "feedback",
        "marcus-omega": "vertical",
        "vs-code-portfolio": "vertical",
        "roleforge": "vertical",
        "unicode-clean": "vertical",
        "shape-detection-system": "vertical",
        "digital-system-design": "vertical",
        "data-structures-ucm004": "vertical",
    }
    layout = figure.get("layout") or layout_overrides.get(project_id, "horizontal")

    def stage_text(stage: dict) -> str:
        return (
            r"{{\scriptsize\sffamily\bfseries\color{AccentTeal} "
            + escape_tex(stage["label"])
            + r"}\\[0.45mm]{\small\sffamily\bfseries\color{PrimaryInk} "
            + escape_tex(stage["title"])
            + r"}\\[0.4mm]{\scriptsize\sffamily\color{MutedInk} "
            + escape_tex(stage["detail"])
            + "}}"
        )

    lines = [r"\begin{tikzpicture}[x=1cm,y=1cm]"]
    if layout in {"branches", "horizontal"}:
        positions = (0, 4.65, 9.3)
        for index, (stage, position) in enumerate(zip(steps, positions), start=1):
            lines.append(rf"\node[stagebox] (stage{index}) at ({position},0) {stage_text(stage)};")
        if layout == "branches":
            lines.append(r"\node[font=\tiny\sffamily\color{MutedInk},anchor=south] at (4.65,1.25) {Independent examples};")
        else:
            lines.extend([
                r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage1.east) -- (stage2.west);",
                r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage2.east) -- (stage3.west);",
            ])
        lines.append(r"\path[use as bounding box] (-1.9,-1.9) rectangle (11.2,1.75);")
    elif layout == "vertical":
        for index, (stage, height) in enumerate(zip(steps, (1.95, 0, -1.95)), start=1):
            lines.append(rf"\node[stackbox] (stage{index}) at (0,{height}) {stage_text(stage)};")
        lines.extend([
            r"\draw[-{Stealth[length=2.6mm,width=1.8mm]},AccentTeal,line width=.8pt] (stage1.south) -- (stage2.north);",
            r"\draw[-{Stealth[length=2.6mm,width=1.8mm]},AccentTeal,line width=.8pt] (stage2.south) -- (stage3.north);",
            r"\path[use as bounding box] (-5.3,-2.85) rectangle (5.3,2.85);",
        ])
    elif layout == "feedback":
        positions = ((-3.35,.65), (3.35,.65), (0,-1.55))
        for index, (stage, position) in enumerate(zip(steps, positions), start=1):
            lines.append(rf"\node[stagebox] (stage{index}) at {position} {stage_text(stage)};")
        lines.extend([
            r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage1.east) -- (stage2.west);",
            r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage2.south west) to[bend left=12] (stage3.east);",
            r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage3.west) to[bend left=12] (stage1.south east);",
            r"\path[use as bounding box] (-5.3,-2.65) rectangle (5.3,1.95);",
        ])
    elif layout == "converge":
        positions = ((-3.35, .95), (-3.35, -.95), (3.35, 0))
        for index, (stage, position) in enumerate(zip(steps, positions), start=1):
            lines.append(rf"\node[stagebox] (stage{index}) at {position} {stage_text(stage)};")
        lines.extend([
            r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage1.east) -- ++(.55,0) |- ([yshift=3mm]stage3.west);",
            r"\draw[-{Stealth[length=1.5mm]},AccentTeal,line width=.55pt] (stage2.east) -- ++(.55,0) |- ([yshift=-3mm]stage3.west);",
            r"\path[use as bounding box] (-5.3,-2.35) rectangle (5.3,2.35);",
        ])
    else:
        raise ValueError(f"Unknown visual layout for {project_id}: {layout}")

    lines.append(r"\end{tikzpicture}")
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--generated-on",
        help="UTC date to record for this figure audit (YYYY-MM-DD)",
    )
    args = parser.parse_args()
    generated_on = args.generated_on or datetime.now(timezone.utc).date().isoformat()
    generated_on = date.fromisoformat(generated_on).isoformat()

    inventory = json.loads(INVENTORY_PATH.read_text(encoding="utf-8"))
    visual_manifest = json.loads(VISUALS_PATH.read_text(encoding="utf-8"))
    project_records = [
        record
        for record in inventory["items"]
        if record.get("category") in PROJECT_CATEGORIES
    ]
    figures = visual_manifest.get("projects", {})
    records_by_id = {record["id"]: record for record in project_records}

    missing = sorted(set(records_by_id) - set(figures))
    extra = sorted(set(figures) - set(records_by_id))
    if missing or extra:
        raise ValueError(f"Visual coverage mismatch. Missing={missing}; unexpected={extra}")

    generated = []
    provenance = []
    coverage_rows = []
    generated_page = 0
    tex_pages = []

    for record in project_records:
        project_id = record["id"]
        spec = figures[project_id]
        figure = spec["figure"]
        existing_visuals = spec.get("existingVisuals", [])
        for existing in existing_visuals:
            check_asset(existing["path"])

        source = figure.get("source") or next(
            (link for link in record.get("links", []) if link.startswith("https://")),
            record.get("source", "Portfolio record"),
        )
        figure_output = dict(figure)

        if figure["kind"] == "generated":
            generated_page += 1
            figure_output["path"] = "output/generated/project-diagrams.pdf"
            figure_output["page"] = generated_page
            tex_pages.append(figure_body(project_id, figure))
            generated.append(
                {
                    "project": project_id,
                    "figurePath": figure_output["path"],
                    "page": generated_page,
                    "type": figure["type"],
                    "classification": figure["classification"],
                    "sourceEvidence": source,
                }
            )
            coverage_visual = "Generated conceptual block diagram"
            quality = "No packaged technical visual found; compact evidence-based diagram added"
            proposed = figure["type"]
            tool = "TikZ / PGF, standalone class"
            status = "Generated and source-defined in project-visuals.json"
        elif figure["kind"] == "existing":
            check_asset(figure["path"])
            figure_output["page"] = None
            coverage_visual = "Repository-provided technical diagram"
            quality = "Existing source diagram retained and placed beside the project analysis"
            proposed = "Use existing " + figure["type"]
            tool = "Repository source asset"
            status = "Retained and positioned in the project catalogue"
        else:
            raise ValueError(f"Unknown figure kind for {project_id}: {figure['kind']}")

        provenance.append(
            {
                "project": project_id,
                "figurePath": figure_output["path"],
                "page": figure_output.get("page"),
                "type": figure["type"],
                "generatedOrExisting": figure["kind"],
                "classification": figure["classification"],
                "sourceEvidence": source,
                "tool": tool,
                "dateGenerated": generated_on if figure["kind"] == "generated" else None,
                "dateRecorded": generated_on,
                "limitations": figure["caption"],
                "sourceDefinition": "sources/project-visuals.json",
            }
        )

        for existing in existing_visuals:
            provenance.append(
                {
                    "project": project_id,
                    "figurePath": existing["path"],
                    "page": None,
                    "type": existing["type"],
                    "generatedOrExisting": "existing",
                    "classification": existing["classification"],
                    "sourceEvidence": existing["source"],
                    "tool": "Original project asset",
                    "dateGenerated": None,
                    "dateRecorded": generated_on,
                    "limitations": existing["caption"],
                    "sourceDefinition": "Repository asset listed in sources/project-visuals.json",
                }
            )

        if existing_visuals:
            existing_summary = ", ".join(
                f"{item['type']} ({item['path']})" for item in existing_visuals
            )
            coverage_visual += "; " + existing_summary
            quality += "; original material preserved"

        coverage_rows.append(
            "| {project} | {visual} | {quality} | {missing} | {proposed} | [{source}]({url}) | {tool} | {status} |".format(
                project=markdown_cell(record["title"]),
                visual=markdown_cell(coverage_visual),
                quality=markdown_cell(quality),
                missing="None",
                proposed=markdown_cell(proposed),
                source="Project evidence",
                url=source,
                tool=markdown_cell(tool),
                status=markdown_cell(status),
            )
        )

    OUTPUT_DIRECTORY.mkdir(parents=True, exist_ok=True)
    document = [
        r"\documentclass[multi=tikzpicture,border=1.5mm]{standalone}",
        r"\input{styles/colors.sty}",
        r"\input{styles/typography.sty}",
        r"\usepackage{tikz}",
        r"\setlength{\textwidth}{14.2cm}",
        r"\hyphenpenalty=10000",
        r"\emergencystretch=2em",
        r"\usetikzlibrary{arrows.meta}",
        r"\tikzset{stagebox/.style={draw=RuleColor,fill=PanelFill,rounded corners=1mm,line width=.45pt,minimum width=3.8cm,minimum height=1.8cm,text width=3.32cm,align=center,inner sep=1.8mm},stackbox/.style={draw=RuleColor,fill=PanelFill,rounded corners=1mm,line width=.45pt,minimum width=10.2cm,minimum height=1.3cm,text width=9.55cm,align=center,inner sep=1.6mm}}",
        r"\begin{document}",
        *tex_pages,
        r"\end{document}",
    ]
    diagram_source = OUTPUT_DIRECTORY / "project-diagrams.tex"
    diagram_source.write_text("\n\n".join(document) + "\n", encoding="utf-8")

    provenance_path = ROOT / "sources" / "figure-provenance.json"
    provenance_path.write_text(
        json.dumps(
            {
                "inventoryRevision": inventory["revision"],
                "generatedOn": generated_on,
                "visualManifest": "sources/project-visuals.json",
                "generatedFigureDocument": "output/generated/project-diagrams.pdf",
                "generatedFigureCount": len(generated),
                "figures": provenance,
            },
            indent=2,
            ensure_ascii=False,
        )
        + "\n",
        encoding="utf-8",
    )

    audit = [
        "# Project visual coverage",
        "",
        f"Audited {len(project_records)} project and lab entries on {generated_on} from the evidence inventory at `{inventory['revision']}`.",
        f"All {len(project_records)} entries have a primary visual: {len(generated)} generated conceptual vector diagrams and {len(project_records) - len(generated)} retained repository diagrams.",
        f"The manifest also records {sum(len(spec.get('existingVisuals', [])) for spec in figures.values())} existing supporting assets, including project photographs, PCB design renders, a repository state diagram, and an analysis chart.",
        "Generated diagrams are conceptual views based only on the portfolio evidence inventory and public links. They are not photographs, fabricated hardware, exact schematics, measured outputs, or security assurances.",
        "Existing project photographs, PCB layout renders, analysis charts, and repository diagrams are retained and identified in `figure-provenance.json`.",
        "",
        "| Project | Existing visual | Quality | Missing visual | Proposed illustration | Evidence source | Tool/package | Status |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
        *coverage_rows,
        "",
        "## Generated figure method",
        "",
        "A project-specific JSON specification supplies each label and stage. `scripts/generate_project_visuals.py` converts those records into a multipage standalone TikZ document. It intentionally uses block-level views when the repository does not provide enough information for an exact circuit or measured plot.",
        "",
        "The two existing architecture figures, for Aether and the Booth multiplier, remain repository assets. No 3D product render, circuit pinout, timing value, benchmark, or fabricated-board claim was invented.",
    ]
    (ROOT / "sources" / "visual-coverage.md").write_text(
        "\n".join(audit) + "\n", encoding="utf-8"
    )

    print(
        f"Audited {len(project_records)} projects: {len(generated)} generated vector figures, "
        f"{len(project_records) - len(generated)} retained repository diagrams."
    )
    print(f"Generated standalone figure source: {diagram_source.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
