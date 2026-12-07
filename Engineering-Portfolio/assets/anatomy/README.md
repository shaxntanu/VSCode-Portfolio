# Anatomy figures

This directory contains the MIT-licensed Anatomy isometric SVG kit and figures made for the Engineering Portfolio. The figures are supplemental technical views. They do not replace photographs, schematics, PCB renders, or test records.

## Zephyr Station

- `zephyr-station/build.mjs` generates the editable SVG, interactive HTML plate, print HTML, and `parts.json` inventory.
- `zephyr-station/system-view.svg` is the standalone vector source.
- `zephyr-station/system-view.html` is the browser plate with the legend and evidence notes.
- `zephyr-station/system-view-print.html` is a single-sheet print source for the LaTeX edition.
- `zephyr-station/system-view.pdf` is the vector export embedded in the portfolio PDF.

The listed module types come from the public [Zephyr Station repository](https://github.com/shaxntanu/Zephyr-Station). Module placement, footprints, and the breadboard layout are illustrative and not to scale. The view is not an exact wiring or fabrication drawing. The user-provided bench and OLED photographs remain the evidence of the actual prototype.

Build the SVG, HTML, and part inventory from the repository root with:

```powershell
node Engineering-Portfolio/assets/anatomy/zephyr-station/build.mjs
```

The print HTML can be exported as a vector PDF with Microsoft Edge:

```powershell
$html = (Resolve-Path Engineering-Portfolio/assets/anatomy/zephyr-station/system-view-print.html).Path
$url = 'file:///' + ($html -replace '\\', '/')
$pdf = (Resolve-Path Engineering-Portfolio/assets/anatomy/zephyr-station).Path + '\system-view.pdf'
$edge = Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
& $edge --headless=new --disable-gpu --no-pdf-header-footer "--print-to-pdf=$pdf" $url
```

The current Zephyr repository describes a 16-day monitoring period, 10-second interval, and 34,560 records for each of four measurements, but those quantities conflict mathematically. The portfolio preserves them as published values and explicitly describes the mismatch rather than deriving an unsupported corrected count.
