#!/usr/bin/env python3
"""Flag PDF pages with unusually large empty lower regions for visual review."""

from __future__ import annotations

import argparse
from pathlib import Path
import re
import subprocess
import tempfile

from PIL import Image


def page_number(path: Path) -> int:
    match = re.search(r"-(\d+)\.png$", path.name)
    if not match:
        raise ValueError(f"Unexpected rendered page name: {path.name}")
    return int(match.group(1))


def analyze_page(path: Path, threshold: int) -> tuple[int, float, float]:
    with Image.open(path) as source:
        gray = source.convert("L")
        width, height = gray.size
        x0, x1 = round(width * 0.06), round(width * 0.94)
        y0, y1 = round(height * 0.08), round(height * 0.90)
        body = gray.crop((x0, y0, x1, y1))
        ink = body.point(lambda value: 255 if value < threshold else 0)
        histogram = ink.histogram()
        ink_ratio = histogram[255] / max(1, body.width * body.height)
        bounds = ink.getbbox()
        if bounds is None:
            lower_blank = 1.0
        else:
            lower_blank = max(0.0, (body.height - bounds[3]) / body.height)
    return page_number(path), ink_ratio, lower_blank


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path, help="PDF to render and assess")
    parser.add_argument("--scale-to", type=int, default=520)
    parser.add_argument("--threshold", type=int, default=245, help="Grayscale threshold from 0 to 255")
    parser.add_argument("--flag-blank-fraction", type=float, default=0.35)
    args = parser.parse_args()

    pdf = args.pdf.resolve()
    if not pdf.is_file():
        raise FileNotFoundError(pdf)
    if not 0 <= args.threshold <= 255:
        parser.error("--threshold must be between 0 and 255")
    if not 0 <= args.flag_blank_fraction < 1:
        parser.error("--flag-blank-fraction must be between 0 and 1")

    with tempfile.TemporaryDirectory(prefix="portfolio-density-") as temporary:
        prefix = Path(temporary) / "page"
        subprocess.run(
            ["pdftoppm", "-png", "-scale-to", str(args.scale_to), str(pdf), str(prefix)],
            check=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        pages = sorted(Path(temporary).glob("page-*.png"), key=page_number)
        metrics = [analyze_page(path, args.threshold) for path in pages]

    flagged = [row for row in metrics if row[2] > args.flag_blank_fraction]
    print(f"Analyzed {len(metrics)} pages from {pdf.name}.")
    print("Pages with more than {:.0%} blank space below body content:".format(args.flag_blank_fraction))
    if not flagged:
        print("None")
    for number, ink_ratio, lower_blank in flagged:
        print(f"Page {number:02}: lower blank {lower_blank:.0%}, ink coverage {ink_ratio:.1%} (review manually)")
    print("Density is a triage signal only; covers, contents pages, chapter openings and appendices may be intentionally sparse.")


if __name__ == "__main__":
    main()
