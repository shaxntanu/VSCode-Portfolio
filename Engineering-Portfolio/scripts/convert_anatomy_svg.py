#!/usr/bin/env python3
"""Convert standalone Anatomy SVGs to vector PDFs and print previews.

Prefer librsvg in the build script. On a Windows workstation without librsvg,
use installed Chrome or Edge to print the SVG directly to a vector PDF, then
use PyMuPDF only to rasterize that already-correct PDF for the preview PNG.
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time

import pymupdf


def find_browser() -> tuple[Path, str] | None:
    names = ("chrome", "google-chrome", "chromium", "chromium-browser", "msedge")
    for name in names:
        resolved = shutil.which(name)
        if resolved:
            return Path(resolved), name

    candidates: list[tuple[Path, str]] = []
    if sys.platform == "win32":
        for root_name in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
            root = os.environ.get(root_name)
            if not root:
                continue
            base = Path(root)
            candidates.extend(
                [
                    (base / "Google" / "Chrome" / "Application" / "chrome.exe", "Google Chrome"),
                    (base / "Microsoft" / "Edge" / "Application" / "msedge.exe", "Microsoft Edge"),
                ]
            )
    elif sys.platform == "darwin":
        candidates.extend(
            [
                (Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"), "Google Chrome"),
                (Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"), "Microsoft Edge"),
            ]
        )

    return next(((path, name) for path, name in candidates if path.is_file()), None)


def wait_for_stable_file(path: Path, timeout: float = 20.0) -> bool:
    deadline = time.monotonic() + timeout
    previous_size = -1
    stable_checks = 0
    while time.monotonic() < deadline:
        if path.is_file():
            size = path.stat().st_size
            if size > 0 and size == previous_size:
                stable_checks += 1
                if stable_checks >= 2:
                    return True
            else:
                stable_checks = 0
                previous_size = size
        time.sleep(0.15)
    return False


def browser_pdf(svg_path: Path, pdf_path: Path) -> str:
    browser = find_browser()
    if browser is None:
        raise RuntimeError(
            "No SVG-to-PDF converter is available. Install librsvg (rsvg-convert) "
            "or Inkscape, or use an installed Chrome/Edge browser for the local fallback."
        )
    executable, browser_name = browser
    source = svg_path.read_text(encoding="utf-8")
    view_box = re.search(
        r"<svg\b[^>]*\bviewBox\s*=\s*['\"]\s*([\d.+-]+)[,\s]+([\d.+-]+)[,\s]+([\d.+-]+)[,\s]+([\d.+-]+)\s*['\"]",
        source,
        re.IGNORECASE,
    )
    if not view_box:
        raise ValueError(f"Anatomy SVG has no valid viewBox: {svg_path}")
    width, height = float(view_box.group(3)), float(view_box.group(4))
    if width <= 0 or height <= 0:
        raise ValueError(f"Anatomy SVG has an invalid viewBox: {svg_path}")

    page_width_mm = 260.0
    page_height_mm = page_width_mm * height / width
    width_text = f"{page_width_mm:.4f}mm"
    height_text = f"{page_height_mm:.4f}mm"
    html = (
        "<!doctype html><html><head><meta charset=\"utf-8\"><style>"
        f"@page{{size:{width_text} {height_text};margin:0}}"
        f"html,body{{margin:0;width:{width_text};height:{height_text};overflow:hidden}}"
        f"svg{{display:block;width:{width_text};height:{height_text}}}"
        "</style></head><body>"
        + source
        + "</body></html>"
    )

    with tempfile.TemporaryDirectory(prefix="anatomy-svg-") as temporary:
        temporary_path = Path(temporary)
        html_path = temporary_path / "figure.html"
        temporary_pdf = temporary_path / "figure.pdf"
        html_path.write_text(html, encoding="utf-8")
        profile_path = temporary_path / "profile"
        command = [
            str(executable),
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            "--no-pdf-header-footer",
            f"--user-data-dir={profile_path}",
            f"--print-to-pdf={temporary_pdf}",
            html_path.as_uri(),
        ]
        try:
            result = subprocess.run(
                command,
                check=False,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=90,
            )
        except subprocess.TimeoutExpired as exc:
            raise RuntimeError(f"{browser_name} timed out while printing {svg_path.name}.") from exc

        if result.returncode != 0:
            raise RuntimeError(
                f"{browser_name} failed to print {svg_path.name} "
                f"(exit code {result.returncode})."
            )
        if not wait_for_stable_file(temporary_pdf):
            status = f" (exit code {result.returncode})" if result.returncode is not None else ""
            raise RuntimeError(
                f"{browser_name} did not produce a stable PDF for {svg_path.name}{status}."
            )

        with pymupdf.open(temporary_pdf) as pdf:
            if pdf.page_count != 1:
                raise ValueError(f"Expected one PDF page from {svg_path}, got {pdf.page_count}.")
            page = pdf.load_page(0)
            if not page.get_drawings():
                raise ValueError(f"Converted PDF contains no vector drawing operations: {svg_path}")
            if page.get_images():
                raise ValueError(f"Converted PDF unexpectedly contains raster images: {svg_path}")
            pdf_bytes = temporary_pdf.read_bytes()

        pdf_path.parent.mkdir(parents=True, exist_ok=True)
        pdf_path.write_bytes(pdf_bytes)

    return browser_name


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--svg", required=True, type=Path)
    parser.add_argument("--pdf", required=True, type=Path)
    parser.add_argument("--png", required=True, type=Path)
    parser.add_argument("--preview-width", type=int, default=2800)
    args = parser.parse_args()
    if args.preview_width < 600:
        raise ValueError("Preview width must be at least 600 pixels.")

    browser_name = browser_pdf(args.svg, args.pdf)
    args.png.parent.mkdir(parents=True, exist_ok=True)
    document = pymupdf.open(args.pdf)
    page = document.load_page(0)
    scale = args.preview_width / page.rect.width
    page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False).save(args.png)
    print(f"Converted {args.svg.name} with {browser_name} to a vector PDF and PNG preview.")


if __name__ == "__main__":
    main()
