# Engineering Workbench Architecture

## Locale rendering

The custom App keeps `getInitialProps` because it loads the selected locale's messages before rendering and passes them into `LanguageProvider`. This preserves server-rendered translations and avoids a client-side language flash or hydration mismatch. Each public page route has page-level static props or server-side props; the custom 404 remains Next.js's static 404 page. This keeps the current route rendering model while avoiding a risky localization rewrite.

## Shared portfolio records

Projects, skills, evidence, and source-control repository links are joined through stable project identifiers in `data/engineeringWorkbench.ts`. Source Control labels GitHub API records as commits. Portfolio-authored evidence is presented separately and is not given fabricated commit dates or revision identifiers. Telemetry in the status bar is calculated from portfolio records and is not described as live device telemetry.

## Evidence boundaries

Evidence records are generated from existing project metadata, case studies, bill-of-materials entries, report or demo links, and public repository URLs. The inspector omits unsupported categories and labels repository links as external references. It does not fetch or claim detailed source analysis as evidence. No signed Booth multiplier project or technical report was present in the tracked project metadata, public assets, or LaTeX source inventory at this checkout, so no report or validation result was invented. The Source Control page shows actual public Git commits; it does not present unaudited project history as commits.

## Byte route coverage

Before this change, Byte looked up route messages by `router.pathname`, but the existing message table had no `/education` entry. An unlisted route therefore produced no route-specific message. The new resolver normalizes locale-prefixed `router.asPath` values and maps every Explorer route, including `/education` to `education.git`, plus dynamic project and evidence routes. A clean-session direct load of `/education` displayed its education-specific message. The coverage check confirms 22 navigable route contexts, two dynamic route patterns, 72 translated Byte strings in each of 8 locales, and no missing route or message keys. Byte stores recent dialogue per browser session, stores discovered tips in preferences, and defers automatic messages while a modal or editable control is active.

## Loading boundaries

The Explorer, portfolio statistics dialog, and integrated terminal are loaded on demand. The terminal module loads on its first open; the shell records terminal requests so command-prefill actions work before the module is loaded. Route-specific chart, source-control, evidence, and project case-study code stays in page chunks. Evidence and project case-study routes pre-render the English locale; translated variants are generated on the first request through blocking fallback and then cached by the deployment platform. This avoids generating every project in every locale during each build while preserving direct localized URLs. Byte stays mounted because it owns workspace-wide route and event context. Command palettes stay mounted because their shortcuts and notification callback are active throughout the workspace.

## Search visibility

`pages/sitemap.xml.tsx` generates localized entries from the navigable route registry, project case studies, and engineering evidence IDs. `public/robots.txt` points crawlers to that sitemap. Dynamic project and evidence pages use their page titles and descriptions for social metadata. No project-specific social preview image assets were present in the repository, so those pages continue to use the existing portfolio image until real per-project artwork is added.

## Performance and security verification

The first workbench build generated 424 localized static paths, including 216 evidence variants, and spent 92.7 seconds building the evidence route. The final build generates 221 static paths, including 27 English evidence pages and 2 English project case studies. Evidence route generation now takes 9.1 seconds, a 90.2% reduction for that route. The route count is lower because translated project and evidence paths use blocking fallback; their URLs remain available and the French evidence and Japanese project routes were verified in a local production server. The terminal is also split out of the initial shell bundle and loads when opened.

Under the same Next.js 15.5.29 toolchain, the prior committed site reported 234 kB shared First Load JS and the completed workbench reports 251 kB, a 17 kB (7.3%) increase from the new global interactions. The homepage reports 243 kB First Load JS. The charts remain route-specific, with the heaviest chart routes at about 309 kB. These are build bundle measurements, not user-perceived latency. LCP, INP, CLS, and Lighthouse were not measured. Mobile browser checks at 390 px and 320 px found no document-width overflow on the home and engineering pages; the evidence page was checked at 390 px. The viewport was reset after testing.

The production dependency audit reports zero vulnerabilities. The full audit reports six moderate findings in development-only dependencies; no forced major upgrades were applied. Next.js stays on the compatible 15.x line and PostCSS is pinned to the compatible patched 8.5 line. GitHub returned HTTP 403 rate-limit responses during local builds, so live commit data was not verifiable in that environment; the page reports the fetch failure instead of inventing commits.
