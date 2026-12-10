# Anatomy figures

This directory contains the MIT-licensed Anatomy skill kit and selected Zephyr Station figures for the Engineering Portfolio. Anatomy is supplemental and is used only where a labeled spatial grouping adds clear value. It does not replace photographs, schematics, PCB renders, or test records.

## Zephyr Station

- `manifest.json` lists every selected figure, source, output, confidence classification, and LaTeX reference.
- `zephyr-station/build.mjs` uses the Anatomy kit to generate the system and exploded SVGs, HTML views, and a grouped `parts.json` inventory. The model contains 77 details, grouped around nine repository-listed module types.
- `zephyr-station/system-view.svg` is the editable standalone vector source.
- `zephyr-station/exploded-view.svg` is the editable exploded view built from those same detailed parts. It keeps the breadboard and separates each documented module assembly; dashed guides show registration, not wiring.
- `zephyr-station/index.html` switches between the two standalone SVG views without a remote dependency.
- Both SVGs are converted to vector PDF and PNG preview files and included in the LaTeX edition. CI uses `rsvg-convert`, and local builds also recognize Inkscape. On Windows without either converter, an installed Chrome or Edge browser prints the styled SVG to vector PDF; PyMuPDF only rasterizes that PDF for the preview. Install PyMuPDF for Python 3 if it is not already available. The SVG is not passed directly to PyMuPDF because its SVG importer does not preserve the CSS-variable styles used here.

The listed module types come from the public [Zephyr Station repository](https://github.com/shaxntanu/Zephyr-Station). Module placement, footprints, and the breadboard layout are illustrative and not to scale. The view is not an exact wiring or fabrication drawing. The user-provided bench and OLED photographs remain the evidence of the actual prototype.

Build the SVG, vector PDF, PNG preview, HTML, and part inventory from the repository root with:

```powershell
node Engineering-Portfolio/assets/anatomy/build-project-views.mjs
```

The manifest currently selects Zephyr Station only. A project is added only when a spatial view explains something the supplied photos, board renders, CAD, or 2D diagram cannot show clearly. Ragastra keeps its supplied CAD and photo evidence instead of Anatomy. The local kit follows the installed Anatomy skill, with Times New Roman overrides to match the portfolio-wide font requirement. The SVG files remain the editable sources.

The current Zephyr repository describes a 16-day monitoring period, 10-second interval, and 34,560 records for each of four measurements, but those quantities conflict mathematically. The portfolio preserves them as published values and explicitly describes the mismatch rather than deriving an unsupported corrected count.
