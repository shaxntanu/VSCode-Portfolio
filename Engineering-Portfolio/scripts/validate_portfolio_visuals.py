#!/usr/bin/env python3
"""Check that every project visual is present, sourced, and reproducible."""

from __future__ import annotations

import argparse
from datetime import date
import json
import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
REPOSITORY_ROOT = ROOT.parent.resolve()
SOURCES = ROOT / "sources"
PROJECT_CATEGORIES = {
    "flagship-project",
    "software-project",
    "embedded-project",
    "creative-computing",
    "academic-project",
    "coursework",
    "circuit-lab",
}
ANATOMY_MANIFEST = ROOT / "assets" / "anatomy" / "manifest.json"
# The user-supplied SolidWorks/Creo assembly PDF retains its authored drawing
# labels. These two embedded source-font subsets are not used for portfolio
# typesetting; generated text and figures use Times New Roman.
SOURCE_CAD_FONT_FAMILIES = {"CenturyGothic"}


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def check_asset(relative_path: str) -> None:
    path = (ROOT / relative_path).resolve()
    try:
        path.relative_to(REPOSITORY_ROOT)
    except ValueError as exc:
        raise ValueError(f"Asset path escapes the repository: {relative_path}") from exc
    if not path.is_file():
        raise FileNotFoundError(f"Visual asset is missing: {relative_path}")


def resolve_input_path(value: str) -> Path:
    path = Path(value)
    if path.is_absolute():
        return path.resolve()
    for root in (Path.cwd(), ROOT, REPOSITORY_ROOT):
        candidate = (root / path).resolve()
        if candidate.exists():
            return candidate
    return (Path.cwd() / path).resolve()


def command_output(command: list[str]) -> str:
    completed = subprocess.run(
        command,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    return completed.stdout


def validate_pdf(
    pdf_path: Path,
    expected_pages: int | None = None,
    require_fonts: bool = False,
    require_vector: bool = False,
) -> None:
    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF is missing: {pdf_path}")

    info = command_output(["pdfinfo", "-box", str(pdf_path)])
    pages_match = re.search(r"^Pages:\s+(\d+)", info, flags=re.MULTILINE)
    if not pages_match:
        raise ValueError(f"Could not read page count for {pdf_path}")
    pages = int(pages_match.group(1))
    if expected_pages is not None and pages != expected_pages:
        raise ValueError(f"Expected {expected_pages} pages in {pdf_path}, found {pages}")

    image_report = command_output(["pdfimages", "-list", str(pdf_path)])
    image_rows = [
        line.split()
        for line in image_report.splitlines()
        if len(line.split()) >= 14 and line.split()[2] == "image"
    ]
    if require_vector and image_rows:
        raise ValueError(f"Generated project diagrams must remain vector-only: {pdf_path}")

    if require_fonts:
        extracted_text = command_output(["pdftotext", "-layout", str(pdf_path), "-"])
        if re.search(r"AI[ -]+Generated\s+Content", extracted_text, flags=re.IGNORECASE):
            raise ValueError("The Main Edition contains the prohibited production label.")
        if not re.search(r"^Page size:\s+[^\r\n]*\(A4\)$", info, flags=re.MULTILINE):
            raise ValueError(f"Main Edition is not an A4 PDF: {pdf_path}")
        if any(min(int(row[12]), int(row[13])) < 150 for row in image_rows):
            raise ValueError(f"A raster image falls below 150 effective dpi in {pdf_path}")
        fonts = command_output(["pdffonts", str(pdf_path)])
        embedded = set()
        for line in fonts.splitlines()[2:]:
            flags = re.search(
                r"\s+(yes|no)\s+(yes|no)\s+(yes|no)\s+(?:\d+|-)\s+(?:\d+|-)\s*$",
                line,
            )
            if not flags:
                continue
            embedded_flag, subset_flag, _ = flags.groups()
            font_name = line.split()[0]
            if embedded_flag != "yes":
                raise ValueError(f"A font is not embedded in {pdf_path}: {font_name}")
            if subset_flag != "yes":
                raise ValueError(f"A font is not subsetted in {pdf_path}: {font_name}")
            embedded.add(font_name.split("+")[-1])
        if not any(name.startswith("TimesNewRomanPS") for name in embedded):
            raise ValueError(f"Times New Roman is not embedded and subsetted in {pdf_path}")
        other_families = {name for name in embedded if not name.startswith("TimesNewRomanPS")}
        unexpected_families = sorted(other_families - SOURCE_CAD_FONT_FAMILIES)
        if unexpected_families:
            raise ValueError(f"Non-Times New Roman fonts are present in {pdf_path}: {unexpected_families}")
        if other_families:
            print("Preserved source drawing font(s): " + ", ".join(sorted(other_families)))

        private_markers = ("NOEMA", "Neural Output for Expressive Meaning Augmentation")
        for marker in private_markers:
            if marker.casefold() in extracted_text.casefold():
                raise ValueError(f"The Main Edition contains private project material: {marker}")

        log_path = pdf_path.with_suffix(".log")
        if log_path.is_file():
            log_text = log_path.read_text(encoding="utf-8", errors="replace")
            if re.search(r"undefined references|Citation .* undefined", log_text, re.IGNORECASE):
                raise ValueError(f"Unresolved references remain in {log_path}")
            if "Overfull \\vbox" in log_text:
                raise ValueError(f"Overfull boxes remain in {log_path}")
            overfull_widths = [
                float(match.group(1))
                for match in re.finditer(r"Overfull \\hbox \\(([0-9.]+)pt too wide\\)", log_text)
            ]
            material_overfull = [width for width in overfull_widths if width > 0.5]
            if material_overfull:
                raise ValueError(
                    f"Material overfull lines remain in {log_path}: "
                    f"maximum {max(material_overfull):.2f} pt"
                )
            if overfull_widths:
                print(
                    f"Layout note: {len(overfull_widths)} line overflow warnings are under 0.5 pt "
                    f"(maximum {max(overfull_widths):.2f} pt)."
                )

    descriptor = ", vector-only" if require_vector else ""
    descriptor += ", A4 with embedded Times New Roman typesetting" if require_fonts else ""
    print(f"Validated PDF: {pdf_path.name}, {pages} pages{descriptor}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", help="Main Edition PDF to inspect with Poppler")
    parser.add_argument("--figures-pdf", help="Multipage vector diagram PDF to inspect")
    args = parser.parse_args()

    inventory = read_json(SOURCES / "evidence-inventory.json")
    manifest = read_json(SOURCES / "project-visuals.json")["projects"]
    provenance = read_json(SOURCES / "figure-provenance.json")
    records = [
        record
        for record in inventory["items"]
        if record.get("category") in PROJECT_CATEGORIES
    ]
    ids = {record["id"] for record in records}
    if ids != set(manifest):
        raise ValueError(
            f"Project coverage differs: missing={sorted(ids - set(manifest))}, "
            f"extra={sorted(set(manifest) - ids)}"
        )

    generated_pages = []
    expected_provenance = 0
    for record in records:
        spec = manifest[record["id"]]
        figure = spec.get("figure", {})
        if figure.get("kind") == "generated":
            generated_pages.append(len(generated_pages) + 1)
        elif figure.get("kind") == "existing":
            check_asset(figure["path"])
        else:
            raise ValueError(f"Primary figure type is missing for {record['id']}")

        expected_provenance += 1
        for visual in spec.get("existingVisuals", []):
            check_asset(visual["path"])
            expected_provenance += 1

    if sorted(generated_pages) != list(range(1, len(generated_pages) + 1)):
        raise ValueError("Generated figure page numbers are not contiguous and unique")
    if provenance.get("inventoryRevision") != inventory.get("revision"):
        raise ValueError("Figure provenance points at a different inventory revision")
    try:
        date.fromisoformat(provenance["generatedOn"])
    except (KeyError, TypeError, ValueError) as exc:
        raise ValueError("Figure provenance has no valid audit date") from exc
    if provenance.get("generatedFigureCount") != len(generated_pages):
        raise ValueError("Generated figure count does not match the manifest")
    if len(provenance.get("figures", [])) != expected_provenance:
        raise ValueError("Figure provenance does not include every primary and supporting visual")
    for figure in provenance["figures"]:
        generated = figure.get("generatedOrExisting") == "generated"
        try:
            date.fromisoformat(figure["dateRecorded"])
            if generated:
                date.fromisoformat(figure["dateGenerated"])
            elif figure.get("dateGenerated") is not None:
                raise ValueError("Existing visual must not claim a generation date")
        except (KeyError, TypeError, ValueError) as exc:
            raise ValueError(f"Figure provenance has an invalid date for {figure.get('project')}") from exc
        for field in ("project", "figurePath", "type", "classification", "sourceEvidence", "tool", "limitations"):
            if not figure.get(field):
                raise ValueError(f"Figure provenance is missing {field} for {figure.get('project')}")

    anatomy = read_json(ANATOMY_MANIFEST)
    if anatomy.get("schemaVersion") != 1 or not anatomy.get("figures"):
        raise ValueError("Anatomy manifest must contain at least one figure.")
    anatomy_view_count = 0
    anatomy_ids = set()
    allowed_classifications = {
        "exact-from-project-assets",
        "derived-from-documented-geometry",
        "conceptual-but-technically-faithful",
    }
    for figure in anatomy["figures"]:
        project = figure.get("project")
        if not project or project in anatomy_ids:
            raise ValueError(f"Anatomy manifest has a missing or duplicate project: {project}")
        anatomy_ids.add(project)
        if figure.get("status") != "generated":
            raise ValueError(f"Manifest entry is not generated: {project}")
        if figure.get("classification") not in allowed_classifications:
            raise ValueError(f"Anatomy classification is missing or invalid for {project}")
        check_asset(figure["builder"])
        latex_source = ROOT / figure["latexSource"]
        if not latex_source.is_file():
            raise FileNotFoundError(f"Anatomy LaTeX source is missing for {project}: {figure['latexSource']}")
        latex_text = latex_source.read_text(encoding="utf-8")
        views = figure.get("views", [])
        if not views:
            raise ValueError(f"Anatomy manifest has no views for {project}")
        view_names = set()
        for view in views:
            view_name = view.get("name")
            if not view_name or view_name in view_names:
                raise ValueError(f"Anatomy manifest has a missing or duplicate view for {project}")
            view_names.add(view_name)
            for field in ("svg", "pdf", "preview", "latexReference"):
                if not view.get(field):
                    raise ValueError(f"Anatomy {project}/{view_name} is missing {field}")
            check_asset(view["svg"])
            check_asset(view["pdf"])
            check_asset(view["preview"])
            if view["latexReference"] not in latex_text:
                raise ValueError(
                    f"LaTeX does not reference Anatomy asset {view['latexReference']}"
                )
            svg_text = (ROOT / view["svg"]).read_text(encoding="utf-8")
            if not re.search(r"<svg\b", svg_text, re.IGNORECASE):
                raise ValueError(f"Anatomy source is not an SVG: {view['svg']}")
            if re.search(
                r"<script\b|<foreignObject\b|(?:href|src)\s*=\s*['\"]https?://|url\(\s*['\"]?https?://",
                svg_text,
                re.IGNORECASE,
            ):
                raise ValueError(f"Print SVG has a script or remote dependency: {view['svg']}")
            validate_pdf(ROOT / view["pdf"], expected_pages=1, require_vector=True)
            anatomy_view_count += 1

    tex_source = ROOT / "output" / "generated" / "project-diagrams.tex"
    coverage_report = SOURCES / "visual-coverage.md"
    if not tex_source.is_file():
        raise FileNotFoundError(f"Generated TikZ source is missing: {tex_source}")
    if not coverage_report.is_file():
        raise FileNotFoundError(f"Visual audit is missing: {coverage_report}")
    coverage_text = coverage_report.read_text(encoding="utf-8")
    if f"Audited {len(records)} project and lab entries" not in coverage_text:
        raise ValueError("Visual audit project total is stale")

    print(
        f"Validated {len(records)} project entries, {len(generated_pages)} generated figures, "
        f"{expected_provenance - len(records)} supporting visuals, and complete provenance."
    )
    print(f"Validated {len(anatomy_ids)} Anatomy figure(s), {anatomy_view_count} static views, and LaTeX references.")
    if args.figures_pdf:
        validate_pdf(resolve_input_path(args.figures_pdf), expected_pages=len(generated_pages), require_vector=True)
    if args.pdf:
        validate_pdf(resolve_input_path(args.pdf), require_fonts=True)


if __name__ == "__main__":
    main()
