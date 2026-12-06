# LaTeX package and publishing-system evaluation

Reviewed on 6 December 2026 against the existing A4 `book` publication, the project evidence inventory, and the available TeX Live and MiKTeX build paths. The package list from the design brief was treated as a research inventory. Packages were not added just to increase the package count.

## Selected publishing architecture

| Item | Purpose and availability | Engine compatibility | Decision and exact use |
| --- | --- | --- | --- |
| `book` class | Standard LaTeX book class, available in every supported distribution | pdfLaTeX, XeLaTeX, LuaLaTeX | Keep. The current content already uses its chapters, front matter, back matter, and two-sided layout. |
| `portfolio.sty` | Project-specific style entry point | XeLaTeX and LuaLaTeX through its `fontspec` module | Keep as a small loader for modular color, typography, layout, code, figure, component, table, and link styles. |
| LuaLaTeX | Unicode and OpenType document engine | LuaTeX packages | Select as the primary engine because it supports `fontspec`, the pinned IBM Plex font files, and the chosen microtype features. |
| XeLaTeX | Unicode and OpenType document engine | XeTeX packages | Retain as a practical local fallback. The CI build uses LuaLaTeX so the primary path is tested. |
| pdfLaTeX | Traditional PDF engine | pdfTeX packages | Not selected. It cannot use `fontspec` or the OpenType font setup used here without a second typography path. |
| TeX Live | TeX distribution used by GitHub Actions | LuaTeX and XeTeX packages | Use in CI with explicit Ubuntu package dependencies. The generated figure PDF and main PDF are compiled in separate, reproducible steps. |
| MiKTeX | TeX distribution on the local Windows machine | LuaTeX and XeTeX packages | Local engine availability was checked. MiKTeX's `latexmk` wrapper also needs Perl; local visual checks can use repeated LuaLaTeX runs when that wrapper is unavailable. |
| `latexmk` | Repeats TeX passes until references and page numbers settle | Uses the selected engine | Use in GitHub Actions as the reproducible full-document build command. It does not invoke shell escape. |
| Custom `.cls` | A class could package defaults and metadata | Engine-dependent | Not introduced. The existing `book` plus modular `.sty` loader already separates document structure from presentation; a custom class would add migration work without a demonstrated benefit. |
| Overleaf | Hosted authoring and build environment | Service-dependent | Not part of the production build. GitHub Actions is the documented, version-controlled publisher; no external service account is needed. |

## Package matrix

CTAN availability means that the package is catalogued for TeX distributions. It does not mean every package is installed in the local MiKTeX profile. The CI setup installs the packages selected below. Compatibility notes describe the package's normal engine path; the cited CTAN catalog/manual is the source of truth for package-specific behavior.

| Package | Purpose | Availability / engine notes | Decision | Fit, conflict, or exact use |
| --- | --- | --- | --- | --- |
| `fontspec` | OpenType font selection | XeLaTeX and LuaLaTeX only; CTAN lists both distributions | Selected | Loads the locally bundled IBM Plex Sans and Mono files. Not compatible with pdfLaTeX. |
| `microtype` | Protrusion and font expansion | Available in TeX Live and MiKTeX; feature coverage differs by engine | Selected | Used by LuaLaTeX for protrusion and expansion. Per CTAN, some kerning and interword adjustments are pdfTeX-only, so those are not assumed. |
| `unicode-math` | OpenType mathematics fonts | LuaLaTeX and XeLaTeX | Future | The document has no substantial equation-heavy typesetting requirement; no math font is added. |
| `lettrine` | Drop capitals | Standard LaTeX engine support | Rejected | Editorial drop caps would add decoration without improving technical navigation. |
| `titlesec` | Section heading control | Works with the selected engines and current `book` class | Selected | Sets the chapter and section hierarchy in `styles/layout.sty`. Avoid combining with a class that owns the same heading system. |
| `setspace` | Line-spacing controls | Standard LaTeX package | Future | A small global line rhythm is set directly; no alternate spacing modes are needed. |
| `letterspace` | Character tracking | Engine and font dependent | Rejected | No artificial tracking is needed for the selected IBM Plex typography. |
| `ragged2e` | Improved ragged text alignment | Standard LaTeX package | Selected | Available for deliberate ragged layouts and caption alignment; body text remains justified. |
| `geometry` | Page size and margins | Standard engine support; CTAN lists TeX Live and MiKTeX | Selected | Sets mirrored A4 margins for the Main Edition. |
| `pagelayout` | Declarative page layout tools | CTAN package; check its manual before use | Future | No current page needs a separate layout language. |
| `kaobook` | Margin-oriented book class | Class architecture with its own layout assumptions | Rejected | Competes with the existing `book` class and would require a broad migration. |
| `memoir` | Book class with integrated publishing controls | CTAN lists TeX Live and MiKTeX | Rejected | It replaces much of the current package stack and competes with `book`; migration is not justified. |
| `tufte-latex` | Tufte-inspired book and handout classes | CTAN catalogued; support and tagged-PDF status differ from this design | Rejected | Its margin-note layout would compress the existing long technical analysis and compete with `book`. |
| KOMA-Script | Alternative book and report classes | CTAN lists TeX Live and MiKTeX | Rejected for this edition | A credible alternative, but changing class now would duplicate the current page and heading work. Do not combine it with `memoir` or Tufte classes. |
| `beamer` | Presentation class | TeX Live and MiKTeX | Not applicable | The deliverable is an A4 printed portfolio, not slides. |
| `paracol` | Independently flowing columns | Standard package support | Future | No current spread needs independent column flow; figure and evidence blocks use stable single-column layout. |
| `multicol` | Balanced text columns | Standard package support | Rejected | Dense multi-column project prose would reduce print legibility. |
| `textpos` | Absolute page positioning | Standard package support | Rejected | Absolute coordinates are brittle across page sizes and content changes. |
| `eso-pic` | Page background overlays | Standard package support | Rejected | No page background or watermark is needed for the restrained print system. |
| `tikzpagenodes` | Page-relative TikZ anchors | TikZ dependency | Future | The current diagrams are self-contained and do not place annotations on page margins. |
| `fancyhdr` | Running headers and footers | Standard package support | Selected | Keeps the author's name and page number in the current two-sided book layout. |
| `xcolor` | Named colors | Standard package support | Selected | Centralized technical palette in `styles/colors.sty`; color is paired with labels and text, not used as the only signal. |
| `graphicx` | Image and PDF inclusion | Standard package support | Selected | Includes repository photographs, board design renders, charts, and selected pages from the generated vector figure PDF. |
| `adjustbox` | Scale and align included material | Standard package support | Selected | Available for constrained image placement; no clipping or trimming is used to alter evidence. |
| `wrapfig` | Wrap text around figures | Standard package support | Rejected | Narrow wrapped columns are a poor fit for detailed project explanations and print reading. |
| `subcaption` | Subfigures and grouped captions | Standard package support | Future | Existing grouped board photos have explicit minipage labels; no subfigure numbering is needed. |
| `wallpaper` | Page wallpaper | Standard package support | Rejected | Full-page texture conflicts with the restrained print design and consumes ink. |
| `pdfpages` | Include external PDF pages | Standard package support | Future | The portfolio includes selected images and code evidence instead of appending full external reports. |
| `tcolorbox` | Framed and breakable information panels | CTAN lists TeX Live and MiKTeX; depends on PGF | Selected | One reusable evidence-conventions box is used. It is not applied to every project, avoiding visual noise. |
| `mdframed` | Framed and breakable text | Standard package support | Rejected | Overlaps with `tcolorbox`; only one box system is kept. |
| `fancybox` | Legacy framed boxes | Standard package support | Rejected | Duplicates the selected `tcolorbox` role with fewer layout controls. |
| `fontawesome5` | Icon glyphs | Font and package dependent | Rejected | Technical labels and text are clearer than decorative icons in this printed document. |
| `qrcode` | QR code generation | CTAN catalogued; tagged-PDF status noted by CTAN | Rejected for now | Printed hyperlinks and the cover URL are already present. No QR code is added beside every repository link. |
| TikZ / PGF | Native vector diagrams | TeX Live and MiKTeX graphics bundle | Selected | Generates the project-specific block diagrams from `sources/project-visuals.json`, via standalone TeX. |
| `pgfplots` | Function and data plots | Based on PGF/TikZ; supports 2D and 3D plots | Future | Existing measured and structured charts are generated with Matplotlib from their source data. Duplicating plotting engines is unnecessary for this edition. |
| `pgfplotstable` | Plot data tables | PGFPlots support package | Future | No TeX-native chart or table currently requires it. |
| `tikz-3dplot` | 3D coordinate support for TikZ | TikZ dependency | Rejected for generated figures | Exact PCB views are already sourced from KiCad. No undocumented geometry is reconstructed as a pseudo-real render. |
| `tikz-network` | Network diagrams | TikZ dependency | Future | The current three-stage diagrams use a smaller, simpler TikZ vocabulary. |
| `tikz-planets` | Planetary graphics | TikZ dependency | Not applicable | No project in the evidence inventory needs a planetary visualization. |
| `PixelArtTikz` | Pixel-art graphics | TikZ dependency | Not applicable | The portfolio describes a TouchDesigner pixelated-mask experiment, but an invented illustration would not be evidence. |
| PSTricks | PostScript-based graphics | Often introduces a PostScript conversion workflow | Rejected | TikZ emits vector PDF directly with LuaLaTeX and avoids a second graphics toolchain. |
| `pst-solides3d` | 3D solids via PSTricks | PSTricks workflow | Rejected | No exact model dimensions or CAD evidence justify a generated 3D object. |
| `pst-fractal` | Fractal graphics | PSTricks workflow | Not applicable | Decorative fractals do not explain the projects. |
| `circuitikz` | Electrical network diagrams | PGF/TikZ based; CTAN lists TeX Live and MiKTeX | Future | Current circuit evidence is not sufficiently detailed for exact wiring. Block diagrams are explicitly labeled conceptual instead of guessed schematics. |
| `tikz-timing` | Digital timing diagrams | TikZ based; CTAN lists both distributions | Future | No timing chart is created unless a protocol sequence or measured timing is documented. The controller's state diagram is already repository evidence. |
| `pst-magneticfield` | Magnetic field graphics | PSTricks workflow | Rejected | The Maglev coursework provides interactive simulations but no validated field geometry or measured data for an exact field plot. |
| `pst-electricfield` | Electric field graphics | PSTricks workflow | Rejected | No verified field measurements or geometry require it. |
| `pst-optexp` | Optical system diagrams | PSTricks workflow | Not applicable | No optical system is represented. |
| `quantikz` | Quantum circuit diagrams | TikZ based | Not applicable | No quantum computing project is listed. |
| `siunitx` | Engineering units and quantities | TeX Live and MiKTeX support | Future | Current prose spells out units and avoids precision tables. Add it if a later edition gains a specification table. |
| `chemfig` | Chemical structure diagrams | TikZ based | Not applicable | No chemical structure is part of the portfolio evidence. |
| `amsmath` | Mathematical environments | Broad engine support | Future | No multi-line derivation is included in the current publication. |
| `amssymb` | Extended mathematical symbols | Broad engine support | Future | No symbol set beyond standard mathematics is required. |
| `amsfonts` | AMS mathematical fonts | Broad engine support | Future | No AMS font dependency is currently needed. |
| `mathtools` | Extensions to `amsmath` | Broad engine support | Future | No equation system requires its extensions in this edition. |
| `bm` | Bold mathematical symbols | Broad engine support | Future | No bold mathematical notation is currently used. |
| `physics` | Convenient physics notation | Broad engine support | Rejected for now | It adds a large command surface for a document with no derivation-heavy physics section. |
| `booktabs` | Publication-style table rules | Broad engine support | Selected | Uses horizontal rules for technical tables without spreadsheet-like vertical grids. |
| `tabularx` | Width-constrained tables | Broad engine support | Selected | Available for tables that need to fit the A4 text width. |
| `longtable` | Multi-page tables | Broad engine support | Selected | Kept for future long inventories; no project table is forced into a small page. |
| `array` | Table column formatting | Broad engine support | Selected | Supports the selected table packages and column types. |
| `tabularray` | Modern table interface | CTAN catalogued; package interface differs from traditional table packages | Future | The current `booktabs` and `tabularx` set is adequate; do not load a second table framework. |
| `multirow` | Cells spanning multiple rows | Broad engine support | Future | No current table needs row-spanning content. |
| `colortbl` | Colored table cells | Broad engine support | Rejected | Colored grid tables reduce print clarity and are not needed for data meaning. |
| `listings` | Source code in the document | Reads source without a front-end processor | Selected | Keeps the printed code excerpts syntax-styled without shell escape or Pygments. |
| `minted` | Pygments-based syntax highlighting | Requires Python/Pygments and shell-escape execution | Rejected | The visual improvement does not justify expanding the build's execution surface. |
| `algorithm2e` | Pseudocode layouts | Standard package support | Future | No algorithm needs formal pseudocode in this edition. |
| `algorithmicx` | Algorithm environment framework | Standard package support | Future | Not needed for the selected code examples. |
| `algpseudocode` | Pseudocode commands for algorithmicx | Standard package support | Future | Not needed for the selected code examples. |
| `fancyvrb` | Verbatim formatting | Standard package support | Future | `listings` already handles the source excerpts. |
| PythonTeX | Execute Python associated with TeX | External Python execution during TeX build | Rejected | Python runs as an explicit separate script over JSON evidence; the LaTeX compiler does not execute user or document code. |
| SageTeX | SageMath computation | Requires SageMath installation | Not applicable | No symbolic computation is needed for this portfolio. |
| LuaCode | Lua computation from TeX | LuaTeX environment | Rejected | Data and figures are generated explicitly before LaTeX compilation. |
| PyLuaTeX | Python integration with LuaTeX | External interpreter bridge | Rejected | A separate checked Python script is easier to audit and reproduce. |
| Python | Structured-data and figure generation | Python 3 with Matplotlib | Selected outside LaTeX | Generates the contribution chart and project diagram source from JSON. No arbitrary TeX content is executed. |
| Lua | Embedded document scripting | LuaLaTeX | Future | No inline scripting is needed. |
| Julia | Scientific computation | External runtime | Not applicable | No Julia data or analysis source exists in the evidence inventory. |
| R | Statistical computation | External runtime | Not applicable | No R-based analysis source exists in the evidence inventory. |
| Rust | Systems computation | External runtime | Not applicable | No Rust build step is needed to construct this PDF. |
| JavaScript | Portfolio inventory generation | Node.js 22 in CI | Selected outside LaTeX | Existing scripts read typed portfolio data and emit the evidence inventory and catalogue. The generated LaTeX is still reviewed source. |
| `animate` | Frame-based PDF animation | Viewer-dependent | Rejected | The print edition needs static figures that remain useful on paper. |
| `ocgx2` | Optional-content layers | Viewer-dependent | Rejected | Layer toggles are not reliable across PDF viewers and have no print benefit here. |
| `interactiveanimation` | Interactive PDF animation | Viewer-dependent | Rejected | Viewer support and print output are uncertain; no static evidence is gained. |
| `hyperref` | PDF links and metadata | Supported by modern LaTeX engines | Selected | Links project repositories, certificates, articles, and professional profiles. |
| `bookmark` | PDF outline/bookmarks | Used with hyperref | Selected | Improves navigation in the digital PDF without changing print layout. |
| `xurl` | URL line breaking | Works with hyperref | Selected | Allows long public repository URLs to wrap within print margins. |
| `biblatex` | Bibliography management | Commonly uses Biber | Not applicable | This is an evidence-led professional portfolio, not a literature review. Public source links appear with the claims they support. |
| `biber` | Bibliography processor | Separate executable | Not applicable | No BibLaTeX bibliography is required. |
| `natbib` | Citation commands | Standard package | Not applicable | No author-year citation system is used. |
| `cleveref` | Automatic reference names | Standard package | Future | Existing links and project section labels are sufficient; add if cross-references become denser. |
| `glossaries` | Glossary generation | Usually requires a makeindex-like tool | Future | Abbreviations are explained in context; no separate glossary is needed yet. |
| `nomencl` | Symbol list | Requires an indexing pass | Not applicable | No substantial notation set is present. |
| `acronym` | Acronym list | Standard package | Future | Acronyms are expanded in nearby explanatory text; an additional package would duplicate this. |
| `pdfx` | PDF/X and PDF/A metadata support | Supports pdfTeX, LuaTeX, and XeTeX | Rejected for this output | The Main Edition is print-oriented A4, not certified PDF/X or PDF/A. Package inclusion alone cannot establish conformance. |
| `crop` | Crop marks | Engine and printer workflow dependent | Rejected | The current target is standard A4 office and home printing, with no bleed or trim specification. |
| `ocgx2` | Layered PDF interactivity | Viewer-dependent | Rejected | It conflicts with the print-first output requirement and would need a reliable static alternative. |
| `standalone` | Independently compiled TeX pictures | TeX Live and MiKTeX | Selected | A single multipage standalone TikZ document supplies vector block diagrams to the project catalogue. |

## Selected typography

The old Main Edition required Times New Roman and relied on the CI image installing Microsoft's core fonts. That worked, but it tied the build to a proprietary font package and did not match the technical sans-serif direction in the design brief.

The requested display-font candidates were checked on the local Windows build host. Space Grotesk, Inter, JetBrains Mono, Bebas Neue, Manrope, Source Code Pro, and Bodoni Moda were not installed there. IBM Plex was available from IBM's upstream repository under SIL Open Font License 1.1, so IBM Plex Sans and IBM Plex Mono were selected and bundled with the license. The exact unmodified font files are pinned to an upstream Git revision in `assets/fonts/ibm-plex/SOURCE.md`.

Four sample pairings were rendered using the same cover title, paragraph, and code sample:

| Sample | Availability | Review |
| --- | --- | --- |
| Times New Roman + Latin Modern Mono | Existing Windows font plus TeX distribution font | Familiar serif body. The dense engineering pages read more like an academic report than a technical dossier. |
| Arial + IBM Plex Mono | Existing Windows Arial plus the licensed Plex mono face | Clear sans-serif, but the body and code voices come from unrelated families. |
| Latin Modern Sans + Latin Modern Mono | Included with MiKTeX/TeX Live | Highly reproducible, but the narrow, high-contrast Computer Modern shapes were less suited to long dense project descriptions. |
| IBM Plex Sans + IBM Plex Mono | Bundled OFL faces, same local and CI inputs | Selected. The sans body remains readable at 11 pt, Plex headings give a measured technical hierarchy, and the mono face keeps code and identifiers distinct. |

The comparison source is [`typography-samples.tex`](typography-samples.tex). It references installed Times New Roman and Arial only for the local comparison; neither is bundled. LuaLaTeX renders all four samples on one page.

The `portfolio.sty` loader imports focused style modules. Color tokens are in `styles/colors.sty`; font setup and microtype are in `styles/typography.sty`; page layout, tables, code, figures, components, and links each have a small module. The design stays with the standard `book` class rather than becoming a custom class.

## Official package references

- [CTAN: fontspec](https://ctan.org/pkg/fontspec), OpenType font selection for XeLaTeX and LuaLaTeX.
- [CTAN: microtype](https://ctan.org/pkg/microtype), engine-specific protrusion, expansion, spacing, and tracking support.
- [CTAN: tcolorbox](https://ctan.org/pkg/tcolorbox), breakable framed components; it depends on PGF.
- [CTAN: PGFPlots](https://ctan.org/pkg/pgfplots), TeX-native plot construction, evaluated but not needed alongside the existing Matplotlib source-data charts.
- [CTAN: CircuiTikZ](https://ctan.org/pkg/circuitikz), electrical network diagrams, deferred until exact documented wiring exists.
- [CTAN: TikZ-timing](https://ctan.org/pkg/tikz-timing), timing-diagram macros, deferred until exact timing values or sequences are documented.
- [CTAN: geometry](https://ctan.org/pkg/geometry), A4 dimensions and mirrored margins.
- [CTAN: listings](https://ctan.org/pkg/listings), source code typesetting without a shell-escape preprocessor.
- [CTAN: standalone](https://ctan.org/pkg/standalone), compilation of vector figures separately from the main publication.
- [CTAN: qrcode](https://ctan.org/pkg/qrcode), evaluated and not used because printed links are already present.
- [CTAN: KOMA-Script `scrbook`](https://ctan.org/pkg/scrbook), reviewed as a competing book-class option.
- [CTAN: memoir](https://ctan.org/pkg/memoir), reviewed as a competing book-class option.
- [CTAN: tufte-latex](https://ctan.org/pkg/tufte-latex), reviewed as a competing margin-oriented class.
- [IBM Plex source and SIL OFL license](https://github.com/IBM/plex), source for the exact static font files bundled with the portfolio.
