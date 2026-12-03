# Portfolio development conventions

## Scope and architecture

This is Samuele Iacono's static Astro portfolio for GitHub Pages. Keep it static; do not introduce a backend, a framework runtime, analytics or a contact service without a product need. Tailwind is integrated through its Vite plugin; the shared stylesheet contains named design tokens and component styles. Use TypeScript for content and browser behaviour. Reuse the layout and case-study template.

## Content rules

- The supplied CV and `docs/content-audit.md` govern professional history. Do not invent dates, qualifications, job titles, quantified impact or verification IDs.
- Preserve the QA Engineer identity. Independent projects demonstrate exploration; they are not employment history or claims of production operation.
- Keep ongoing study and planned features explicitly labelled. Rogue Piano is private; never include private code, assets or a fabricated release.
- Case studies need motivation, architecture, strategy, evidence, lessons and limitations. Cite exact source revisions. Do not silently refresh claims from a moving README.
- Keep internal company metrics, operational details and private contact data out of both HTML and PDFs. Only the reviewed public CV is distributed.

## UI conventions

Use semantic headings, visible focus, native buttons, labels and links. Support keyboard navigation, 320px width, reduced motion and both themes. All core content and navigation must remain available without JavaScript. Self-host fonts and keep JavaScript small. Never use a decorative status indicator as evidence.

## Test evidence

Never hard-code a pass rate or count. The dashboard reads `qa-results.json` generated from Playwright. Keep failed, flaky and skipped tests distinct. Retry attempts are not separate test executions. Zero tests is not a successful run. Local results must never be labelled CI. Preserve commit/run provenance and failure states.

The committed result file must remain the unavailable placeholder. Reports and generated local data belong in ignored `artifacts/` and `dist/`. Do not replace real results with test fixtures to make the dashboard look complete.

## Verification and release

Run `npm run check`, `npm run lint`, `npm run test:metrics`, `npm run build`, and appropriate Playwright tests. For publication, run the complete browser matrix, generate/package evidence, and run `node scripts/verify-published-lab.mjs`. CI enforces these gates before GitHub Pages deployment. Do not bypass a failing gate or hide flaky tests behind retries.

External links are monitored separately; blocked requests must be labelled unverified. Keep README commands, CI and package scripts in agreement. After CV changes regenerate its PDF and review the extracted text. Do not commit credentials, source CV attachments, local reports, browser traces or screenshots.
