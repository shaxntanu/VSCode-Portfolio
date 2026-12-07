# Anatomy figures

This directory contains the MIT-licensed Anatomy isometric SVG kit and the selected Zephyr Station figures for the Engineering Portfolio. Anatomy is supplemental and is used only where a labeled spatial grouping adds clear value. It does not replace photographs, schematics, PCB renders, or test records.

## Zephyr Station

- `zephyr-station/build.mjs` generates the editable SVG, interactive HTML plate, print HTML, and `parts.json` inventory.
- `zephyr-station/system-view.svg` is the editable standalone vector source.
- `zephyr-station/system-view.html` is the browser plate with the legend and evidence notes.
- `zephyr-station/exploded-view.svg` is the editable exploded-view source generated from the project parts list.
- `zephyr-station/index.html` provides the interactive system/exploded view selector and evidence notes.
- Both SVG plates have vector PDF and PNG exports and are embedded in the LaTeX edition.

The listed module types come from the public [Zephyr Station repository](https://github.com/shaxntanu/Zephyr-Station). Module placement, footprints, and the breadboard layout are illustrative and not to scale. The view is not an exact wiring or fabrication drawing. The user-provided bench and OLED photographs remain the evidence of the actual prototype.

Build the SVG, HTML, and part inventory from the repository root with:

```powershell
node Engineering-Portfolio/assets/anatomy/zephyr-station/build.mjs
node Engineering-Portfolio/assets/anatomy/build-project-views.mjs
```

The shared view builder currently emits Anatomy only for Zephyr Station. GitHub Actions exports the selected SVGs to vector PDF and PNG with `rsvg-convert` after installing Times New Roman under its license. The SVG files remain the editable sources.

The current Zephyr repository describes a 16-day monitoring period, 10-second interval, and 34,560 records for each of four measurements, but those quantities conflict mathematically. The portfolio preserves them as published values and explicitly describes the mismatch rather than deriving an unsupported corrected count.
