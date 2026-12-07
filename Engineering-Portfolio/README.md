# Engineering Portfolio

The LaTeX edition presents professional engineering work in plain language, with links to the underlying repositories, reports, certificates, articles, and upstream pull requests. It includes deep analysis for every distinct public project listed in the portfolio, academic repositories, and the selected circuit labs. Repeated mini-build cards point back to their full project write-ups rather than duplicating them. It distinguishes merged contributions from open proposals and from an initial proposal that was not merged. Personal writing, reading lists, contact details, and private project material are excluded.

## Build locally

The Main Edition uses IBM Plex Sans for prose, headings, charts, and diagrams, with IBM Plex Mono for code. Both families are bundled under the SIL Open Font License, so local and CI builds use the same fonts without proprietary font files or silent substitutions. Font sources and license details are recorded in `assets/fonts/ibm-plex/SOURCE.md`.

From the repository root, run:

    node scripts/inventory-engineering-portfolio.mjs
    py -3 Engineering-Portfolio/scripts/generate_project_visuals.py
    node Engineering-Portfolio/assets/anatomy/zephyr-station/build.mjs
    # Export system-view-print.html to system-view.pdf with the Edge command in assets/anatomy/README.md.
    node scripts/generate-engineering-portfolio.mjs
    py -3 Engineering-Portfolio/scripts/generate_contribution_chart.py
    py -3 Engineering-Portfolio/scripts/generate_contribution_figures.py
    Set-Location Engineering-Portfolio
    New-Item -ItemType Directory -Path output -Force
    New-Item -ItemType Directory -Path output/generated -Force
    latexmk -lualatex -interaction=nonstopmode -halt-on-error -outdir=output/generated -jobname=project-diagrams output/generated/project-diagrams.tex
    latexmk -lualatex -interaction=nonstopmode -halt-on-error -outdir=output -jobname=Shantanu_Engineering_Portfolio_Main main.tex
    py -3 scripts/analyze_pdf_density.py output/Shantanu_Engineering_Portfolio_Main.pdf

On Windows, MiKTeX `latexmk` requires Perl on `PATH`. If Git for Windows is installed at its default location, its bundled Perl can be exposed to the current PowerShell session with:

    $gitPerlBin = Join-Path ${env:ProgramFiles} 'Git\usr\bin'
    $env:Path = "$gitPerlBin;$env:Path"

This only changes the current shell. If no Perl runtime is available, run LuaLaTeX directly for the standalone figures and run it twice for `main.tex` so references settle. GitHub Actions uses Ubuntu's `latexmk` package and the same LuaLaTeX engine.

The project-visual manifest records evidence and limits for all 41 project and lab entries. The figure script validates local assets, produces 39 conceptual vector diagrams with TikZ, and writes the visual coverage audit and figure provenance JSON. The Anatomy assessment at `sources/anatomy-assessment.md` records the spatial-illustration decision for each entry. One Anatomy figure is used for Zephyr Station, where the repository module list and prototype photos support a qualified system view. Existing source diagrams and 13 supporting assets, including photographs and PCB renders, are preserved. Conceptual figures are not exact schematics, measured outputs, fabricated hardware, or security assurances.

The contribution status chart and eight contribution-specific diagrams are generated with Matplotlib. The diagrams sit with their explanations and code excerpts in the Open-Source Contributions chapter. The Booth multiplier case study includes four original photographs of the Boolean Spartan-7 demonstration, its repository datapath and controller diagrams, and a table of the 15 photographed operand and LED results. The build uses the free Ubuntu `python3-matplotlib` package in CI.

For a local build, install Matplotlib for Python 3 with `py -3 -m pip install matplotlib`.

The workflow publishes one print-ready Main Edition PDF to GitHub Pages and uploads it as a workflow artifact. The previous digital and print PDF URLs remain aliases to the same Main Edition file so existing links continue to work. The evidence inventory and source files are not included in the Pages artifact.

The technical evidence chapter uses public project source and user-provided project photographs. QUARK and Jolt Locator board illustrations are KiCad layout or 3D design renders, not photographs of fabricated boards. The Booth multiplier photographs are actual laboratory images of the FPGA board and are labeled separately. The SkyForge HELIX/ADXL345 photograph documents an earlier prototype and is distinguished from the later MPU-6050 design. The Team Oorja photo shows the go-kart body and provides project context; it is not presented as a photograph of the DAQ instrumentation. Zephyr Station photographs show its breadboard setup and OLED readouts, captioned to describe only what is visible. Its accompanying Anatomy figure is a conceptual isometric view derived from the repository's module list, with illustrative placement and no claim of exact wiring or scale.

## Main edition

- PDF: `Shantanu_Engineering_Portfolio_Main.pdf`
- Pages landing page: <https://shaxntanu.github.io/VSCode-Portfolio/>

The Main Edition uses mirrored A4 margins and keeps source URLs clickable in a compact source index. It is a print-oriented PDF, not a certified PDF/X file.
