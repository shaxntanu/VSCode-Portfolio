# Anatomy integration report

## Environment

- The `anatomy` skill is installed at `C:\Users\Shantanu\.agents\skills\anatomy` and is visible in the Codex skill catalog. Its `SKILL.md` and MIT license were inspected; no duplicate installation was made.
- The installed skill's `examples/dial-indicator/build.mjs --light` smoke build ran from a temporary copy and wrote a 136 KB standalone HTML page. The project figure uses the installed skill's `iso-kit.mjs`; the vendored copy changes only font defaults to Times New Roman, as required for this portfolio.
- Local Node.js is v24.19.0. The SVG and HTML builders use Node's built-in modules. No API keys are needed.
- This Windows environment has no `rsvg-convert` or Inkscape on PATH. Google Chrome 158 is installed at `C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe`, although it is not on `PATH`. The local fallback uses headless Chrome to print the standalone SVG to PDF, then PyMuPDF to render that PDF as a 2,800-pixel PNG preview. A direct PyMuPDF SVG import was tested and rejected because it ignores the figure's CSS-variable styles and renders fills black. The verified Chrome PDF retained vector drawing operations and contained no embedded raster images. Ubuntu CI installs `librsvg2-bin` and uses `rsvg-convert` for SVG-to-PDF and SVG-to-PNG conversion.
- LaTeX includes prebuilt vector PDFs. The workflow converts assets before `latexmk`; shell escape is not used.

## Failure found

The LaTeX file already referenced the Zephyr Station system and exploded PDF plates, and the local Main Edition contained both on report page 60. The defect was in figure quality and build control: a second helper generated the exploded plate from only nine plain module slabs, separate from the detailed 77-part system model. The validator hard-coded Zephyr paths instead of using a manifest, so it could not ensure that the source SVG, preview, vector PDF, and LaTeX reference all belonged to one build entry. Other project folders in the working tree were untracked outputs and were not included by LaTeX.

The build now uses one manifest entry and one detailed model for both Zephyr views. The exploded view moves each documented module group while retaining its board, connector, pin, sensor, and display details. Its dashed guides show registration only. The manifest-driven builder converts both standalone SVGs to PDFs and previews, and the validator fails if a listed source/output is missing, references a remote asset, contains script markup, embeds raster images in its PDF, or is not referenced from LaTeX. The local converter does not send SVG directly to PyMuPDF; Chrome resolves the SVG styles before PDF creation, and PyMuPDF is used only for the PNG preview. A repeated local build exposed an intermittent Chrome timeout when Python captured the browser's stdout and stderr pipes. Redirecting those streams to `DEVNULL` allowed both figures to convert in a fresh full build.

## Figures

| Project | Skill-backed build | Outputs | LaTeX and validation |
| --- | --- | --- | --- |
| Zephyr Station system view | `node Engineering-Portfolio/assets/anatomy/zephyr-station/build.mjs` using the installed Anatomy kit | `assets/anatomy/zephyr-station/system-view.svg`, `.pdf`, `.png` | `chapters/technical-evidence.tex`, label `fig:zephyr-anatomy`; one-page vector PDF checked by `validate_portfolio_visuals.py` |
| Zephyr Station exploded view | Same build and 77-part module model; nine module groups are separated for clarity | `assets/anatomy/zephyr-station/exploded-view.svg`, `.pdf`, `.png` | `chapters/technical-evidence.tex`, label `fig:zephyr-exploded`; one-page vector PDF checked by `validate_portfolio_visuals.py` |

The printed captions state that placement and proportions are conceptual. The public PDF contains no tool provenance labels; it uses ordinary system-view and exploded-view captions.

## Scope decisions

Zephyr Station is the one selected Anatomy project because its repository names nine modules and the supplied photos do not clearly identify all of them in one view. Ragastra stays represented by the user's CAD, CFD, schematic, award, and prototype evidence. Aether and QUARK retain their real prototype photographs, repository diagrams, and board renders. SkyForge's supplied photo documents an earlier prototype, not the later firmware layout. Jolt Locator retains its KiCad board render. Other candidates lack verified assembly geometry or are better explained by their existing 2D diagrams. Private projects are excluded.

## Remaining failures

No static SVG, vector-PDF, manifest, LaTeX reference, or final-PDF integration blocker is known. The figures are standalone static SVGs; no interactive or motion capture is required for the print edition. Other candidate projects were reviewed, but no additional Anatomy figure was justified where real photos, CAD, PCB renders, or 2D diagrams already provide stronger evidence, or where geometry is not verified. Private projects remain excluded.
