# Engineering portfolio working edition

This is version 0.1, a source-derived catalogue. It is not the completed
evidence-reviewed engineering monograph requested for professional printing.
The landing page and PDF explicitly identify that limitation.

## Build locally

Install XeLaTeX, latexmk and genuine Times New Roman through a licensed setup.
The build fails if that font is missing. Font files must never be committed.

From the repository root:

```powershell
node scripts/inventory-engineering-portfolio.mjs
node scripts/generate-engineering-portfolio.mjs
Set-Location Engineering-Portfolio
latexmk -xelatex -interaction=nonstopmode -halt-on-error -outdir=output -jobname=Shantanu_Maratha_Engineering_Portfolio main.tex
latexmk -xelatex -interaction=nonstopmode -halt-on-error -outdir=output -jobname=Shantanu_Maratha_Engineering_Portfolio_Print -pretex='\def\PrintEdition{1}' -usepretex main.tex
```

GitHub Actions installs the Ubuntu Microsoft core-font installer, accepts its
EULA for installation, verifies Times New Roman and embeds it in the generated
documents. Raw font files are neither uploaded as artifacts nor deployed.
See [Microsoft's font FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq)
and [Ubuntu's installer package](https://packages.ubuntu.com/noble/ttf-mscorefonts-installer).

Stable filenames keep existing PDF links working. The official Pages actions
deploy only the landing page, two PDFs and build-date text. Source inventories
and local files are not copied to the Pages artifact.

## Remaining editorial work

Review the linked repositories and upstream contribution records; verify the
degree name and disputed dates; add experience, certifications and formal
publications; deduplicate overlapping projects; add original engineering
figures; complete page references; inspect every final page and validate QR
codes. The current print variant has the same catalogue and mirrored A4
margins, but is not certified PDF/X or a final print-ready deliverable.
