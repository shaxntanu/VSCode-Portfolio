# Portfolio localization

The Pages Router uses Next.js locale routing. English keeps the existing URLs;
other languages use prefixes such as `/ja/projects`. Supported locale metadata
lives in `lib/i18n/locales.ts`. The `NEXT_LOCALE` cookie persists a selection.

`LanguageProvider` loads the requested dictionary through the app's initial
props, supplies `useLanguage()`, and keeps both language selectors synchronized.
The English dictionary supplies fallback strings. Project names, URLs, source
code and published book/article titles retain their original identity.

## Adding content

1. Add a semantic key to English `common.json` or `pages.json`.
2. Add the same key to all seven translated dictionaries.
3. Render it with `t('key')`. Keep interpolation names consistent, for example
   `t('leetcode.complete', { percent: '50' })` and `{{percent}}` in JSON.
4. For project summaries, use `project.<stable-slug>.description`; English
   summaries remain in `data/projects.ts`.
5. Run `npm run validate:i18n`, TypeScript and the production build.

## Current validation scope

The validator checks JSON parsing, supported locale directories, shared key
parity, duplicate keys between namespaces, interpolation names, unexpected keys,
and project-summary coverage using slugs discovered in the project catalogue.
It does not prove that every literal in the repository has been localized or
that translations have received independent professional linguistic review.

## Remaining content audit

The shared shell, homepage, About, project cards, coursework, publications,
Journal, Creative Lab, settings, workstation, 404 and LeetCode interfaces have
translation integration. The Education interface has translation integration,
but its detailed historical entries still need localization.

Remaining audit work includes experience prose, certificates, circuits and their
component details, library descriptions and controls, typing statistics, skill
matrix, tech stack, resume controls, command palettes, mascot dialogue, project
case studies and auxiliary popups. Until this work and browser verification are
complete, this is a partial multilingual implementation.

External PDFs, certificates, repository content and published articles remain in
their source language. Translated interface labels do not imply that external
documents have been translated.
