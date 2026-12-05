# Engineering Portfolio

The LaTeX edition presents professional engineering work in plain language, with links to the underlying repositories, reports, certificates, articles, and upstream pull requests. It includes deep analysis for every distinct public project listed in the portfolio, academic repositories, and the selected circuit labs. Repeated mini-build cards point back to their full project write-ups rather than duplicating them. It distinguishes merged contributions from open proposals and from an initial proposal that was not merged. Personal writing, reading lists, contact details, and private project material are excluded.

## Build locally

Install XeLaTeX and Times New Roman from a licensed font installation. The document fails to compile if Times New Roman is missing. Do not commit font files.

From the repository root, run:

    node scripts/inventory-engineering-portfolio.mjs
    node scripts/generate-engineering-portfolio.mjs
    py -3 Engineering-Portfolio/scripts/generate_contribution_chart.py
    py -3 Engineering-Portfolio/scripts/generate_contribution_figures.py
    Set-Location Engineering-Portfolio
    New-Item -ItemType Directory -Path output -Force
    xelatex -interaction=nonstopmode -halt-on-error -output-directory=output -jobname=Shantanu_Engineering_Portfolio_Main main.tex
    xelatex -interaction=nonstopmode -halt-on-error -output-directory=output -jobname=Shantanu_Engineering_Portfolio_Main main.tex

GitHub Actions installs the Ubuntu Microsoft core-font package, accepts its EULA for installation, verifies Times New Roman, and checks that the font is embedded in the Main Edition PDF. Font files are not committed. See [Microsoft's font FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq) and [Ubuntu's installer package](https://packages.ubuntu.com/noble/ttf-mscorefonts-installer).

The contribution status chart and eight contribution-specific diagrams are generated with Matplotlib. The diagrams are embedded beside the corresponding explanations and source excerpts in the Open-Source Contributions chapter. The Booth multiplier case study places four original photographs of the physical Boolean Spartan-7 demonstration directly after the project analysis, alongside the original datapath and controller diagrams. The workflow installs the free Ubuntu python3-matplotlib package before generating the contribution figures.

For a local build, install Matplotlib for Python 3 with py -3 -m pip install matplotlib.

The workflow publishes one print-ready Main Edition PDF to GitHub Pages and uploads it as a workflow artifact. The previous digital and print PDF URLs remain aliases to the same Main Edition file so existing links continue to work. The evidence inventory and source files are not included in the Pages artifact.

The technical evidence chapter uses publicly available project source. QUARK and Jolt Locator board illustrations are KiCad layout or 3D design renders, not photographs of fabricated boards. The Booth multiplier photographs are actual laboratory images of the FPGA board and are labeled separately. The Team Oorja photo shows the go-kart body and provides project context; it is not presented as a photograph of the DAQ instrumentation. Zephyr Station includes photographs of its breadboard setup and OLED readouts, captioned to describe only what is visible.

## Main edition

- PDF: `Shantanu_Engineering_Portfolio_Main.pdf`
- Pages landing page: <https://shaxntanu.github.io/VSCode-Portfolio/>

The Main Edition uses mirrored A4 margins and prints full source URLs. It is a print-oriented PDF, not a certified PDF/X file.
