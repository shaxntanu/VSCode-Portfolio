# Engineering Portfolio

The LaTeX edition presents professional engineering work in plain language, with links to the underlying repositories, reports, certificates, articles, and upstream pull requests. It includes deep analysis for every distinct public project listed in the portfolio, academic repositories, and the selected circuit labs. Repeated mini-build cards point back to their full project write-ups rather than duplicating them. It distinguishes merged contributions from open proposals and from an initial proposal that was not merged. Personal writing, reading lists, contact details, and private project material are excluded.

## Build locally

The Main Edition uses Times New Roman for portfolio-authored prose, headings, code, charts, and generated figure annotations. The font is supplied by the local operating system or installed in the GitHub Actions build from Microsoft's Core Fonts package under its license. No proprietary font files are committed, and the build fails if Times New Roman is unavailable rather than silently substituting another face. The original SolidWorks/Creo assembly PDF retains its authored Century Gothic labels as source evidence. The bundled IBM Plex files remain only as licensed typography-comparison assets and are not used by the Main Edition.

From the repository root, run:

    node scripts/inventory-engineering-portfolio.mjs
    py -3 Engineering-Portfolio/scripts/generate_project_visuals.py
    node Engineering-Portfolio/assets/anatomy/build-project-views.mjs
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

The project-visual manifest records evidence and limits for all project and lab entries. The figure script validates local assets, produces conceptual vector diagrams with TikZ, and writes the visual coverage audit and figure provenance JSON. The Anatomy assessment at `sources/anatomy-assessment.md` records the spatial-illustration decision for each entry. `assets/anatomy/manifest.json` is the source of truth for Anatomy build outputs and LaTeX references. Run `node Engineering-Portfolio/assets/anatomy/build-project-views.mjs` to rebuild the selected skill-based SVGs, vector PDFs, and PNG previews. CI uses `rsvg-convert` from `librsvg2-bin`; local builds also recognize Inkscape. On Windows without either converter, the local fallback uses installed Chrome or Edge to print the styled SVG to a vector PDF, then uses PyMuPDF only to rasterize that verified PDF for its preview. Install PyMuPDF for Python 3 if it is not already available. The fallback does not feed the styled SVG directly to PyMuPDF, which does not support the figure's CSS variables. The print edition uses paired system and exploded views only for Zephyr Station, where a labeled grouping clarifies the documented sensor modules. Ragastra is represented with its supplied CAD views, award photographs, ANSYS screenshots, suspension research, vehicle concept, and EAGLE schematics. Other projects keep the actual photos, board renders, source diagrams, and simulation records that best communicate their evidence. Conceptual figures are not exact schematics, measured outputs, fabricated hardware, or validation claims.

The contribution status chart and eight contribution-specific diagrams are generated with Matplotlib. The diagrams sit with their explanations and code excerpts in the Open-Source Contributions chapter. The Booth multiplier case study includes four original photographs of the Boolean Spartan-7 demonstration, its repository datapath and controller diagrams, and a table of the 15 photographed operand and LED results. The build uses the free Ubuntu `python3-matplotlib` package in CI.

For a local build, install Matplotlib for Python 3 with `py -3 -m pip install matplotlib`.

The workflow publishes one print-ready Main Edition PDF to GitHub Pages and uploads it as a workflow artifact. The previous digital and print PDF URLs remain aliases to the same Main Edition file so existing links continue to work. The evidence inventory and source files are not included in the Pages artifact.

The technical evidence chapter uses public project source and user-provided project photographs. QUARK's KiCad board illustrations are design renders, while separate photographs show its perfboard prototype and OLED pages; the photos document displayed snapshots, not independent telemetry or billing validation. Jolt Locator's board illustration is a KiCad 3D design render, not a photograph of a fabricated board. The Aether photograph documents a perfboard assembly, while the repository's KiCad carrier design and browser simulation remain separate evidence; the photo is not a measured RF result. The Booth multiplier photographs are actual laboratory images of the FPGA board and are labeled separately. The SkyForge HELIX/ADXL345 photograph documents an earlier prototype and is distinguished from the later MPU-6050 design. The Team Oorja photo shows the go-kart body and provides project context; it is not presented as a photograph of the DAQ instrumentation. Zephyr Station photographs show its breadboard setup and OLED readouts, captioned to describe only what is visible. Ragastra award and simulation photographs are captioned as team results and design evidence; they do not claim physical CFD validation. Every Anatomy view states where placement, geometry, or scale is conceptual.

## Main edition

- PDF: `Shantanu_Engineering_Portfolio_Main.pdf`
- Pages landing page: <https://shaxntanu.github.io/VSCode-Portfolio/>

The Main Edition uses mirrored A4 margins and keeps source URLs clickable in a compact source index. It is a print-oriented PDF, not a certified PDF/X file.
