# Samuele Iacono — QA Engineer

An editorial portfolio and collection of engineering case studies, built with Astro, TypeScript and Tailwind CSS. Static deployment target: **https://samiaco99.github.io**.

The site presents professional QA experience separately from independent technical projects. Every project case study links to a reviewed source revision and states its limitations. The QA Lab reads real Playwright execution data; it never simulates a test run.

## Develop

Requires Node.js 24+.

```sh
npm ci
npm run dev
```

The development server prints its local URL. On Windows, use `npm.cmd` / `npx.cmd` if PowerShell blocks the script shims.

## Validate

```sh
npm run check
npm run lint
npm run test:metrics
npm run build
npx playwright install chromium firefox webkit
npm test
npm run qa:generate
npm run qa:package
node scripts/verify-published-lab.mjs
```

Playwright starts the production preview automatically on port 4321. A local preview already using that port must serve this checkout's current `dist/`. CI always starts a fresh server. `verify-published-lab.mjs` serves the packaged static directory on port 4322 and closes that temporary server afterward; it is independent of Astro's preview-server lock.

The suite covers homepage identity, navigation, keyboard focus, all five case studies, internal links/assets, verified external destinations, CV download, persisted/system themes, automated WCAG checks in light/dark themes, responsive widths, missing/malformed QA results, metadata, no-JavaScript operation and the not-found page. Projects: Chromium, Firefox, WebKit and mobile Safari (iPhone 13 emulation, not a physical device).

No retries locally. CI permits one retry for diagnosis but fails flaky tests. Automated accessibility checks complement, rather than replace, manual keyboard and screen-reader testing. They are not accessibility certification.

## How the QA Lab stays honest

1. `npm test` writes the Playwright JSON and HTML reports.
2. `qa:generate` derives counts, status, timing, browser engines and individual results from the JSON report. A test/browser pair counts once, regardless of retries. Skips and flaky tests remain separate and stay in the pass-rate denominator. Empty reports, mismatched totals and incomplete CI provenance are rejected.
3. `qa:package` requires a clean passing run across all configured engines and mobile Safari. It copies the real data to `dist/qa-results.json` and the matching HTML report to `dist/qa-report/`.
4. The post-packaging browser check verifies the real metrics, filters, report, responsive layout and accessibility. It does not overwrite the primary report or pretend to be part of its test total.
5. GitHub Pages receives the already tested build plus execution evidence. There is no second application build after the tests.

The checked-in `public/qa-results.json` intentionally says **unavailable**. Generated local evidence is clearly labelled local and never committed as CI evidence. The deployed snapshot describes the last **published** run, not necessarily the most recent attempted workflow. Failed runs keep artifacts in Actions while the previous successful site stays deployed. Artifact retention is 30 days; the report copied into the current site remains available until the next deployment.

The browser only reads a static JSON file. Adding a real remote runner later requires an authenticated service and a deliberate API design; no credentials or fake “Run tests” button are shipped today. The metrics schema is versioned to keep that extension possible.

## GitHub Pages deployment

In **Settings → Pages → Build and deployment**, select **GitHub Actions**. The account-level repository uses `site: 'https://samiaco99.github.io'` and no base path.

`.github/workflows/quality.yml` runs installation, typing, ESLint, metrics-parser tests, production build, four browser projects including axe, report generation and a packaged-dashboard check. Only then can the deployment job run. PRs run the same quality gates without publishing. Pushes to `main` and manual runs on `main` deploy with `actions/deploy-pages`.

`.github/workflows/links.yml` checks external URLs separately on pushes, pull requests and manual dispatch. It fails on HTTP 404/410 and reports network, authentication or rate-limit restrictions as **unverified**, not as successful checks. Third-party uptime does not turn a deterministic UI check into a misleading failure. Run locally with `node scripts/check-external-links.mjs` after a build.

## Content and assets

| Location | Responsibility |
| --- | --- |
| `src/data/profile.ts` | Professional identity, experience, credentials, expertise and approach |
| `src/data/projects.ts` | Case studies, limitations and pinned repository evidence |
| `src/pages/index.astro` | Ten-section editorial homepage |
| `src/pages/work/[slug].astro` | Reusable static case-study template |
| `src/components/` | Section headings, project cards and QA Lab |
| `src/layouts/Layout.astro` | Metadata, navigation, accessible theme control and footer |
| `src/styles/global.css` | Design tokens, responsive layout and reduced-motion behaviour |
| `src/scripts/qa-lab.ts` | Validates and renders recorded test results, including failure states |
| `scripts/qa-metrics.mjs` | Pure report summarizer and CLI |
| `src/pages/cv.astro` | Reviewed public CV source |
| `public/` | Public CV, social image, favicon and honest initial QA state |
| `docs/content-audit.md` | Evidence review and content decisions |

Manrope and Instrument Serif are self-hosted through Fontsource. The site has no analytics, contact backend, external font requests or visitor accounts. Theme preference is the only persistent browser state. The contact links use email, LinkedIn and GitHub directly.

The hero portrait is the supplied CV photograph, stored in `src/assets/samuele-iacono.jpg`. Astro generates responsive WebP variants at build time. Its intrinsic dimensions reserve layout space, and the hero image loads eagerly. The crop is controlled in CSS for desktop and mobile; the photograph is not retouched. The supplied Bach recording lives in `public/media/`: an orientation-normalized H.264 derivative with its original AAC audio, a still preview and a music-description caption track. Native controls, inline playback and `preload="none"` keep playback visitor-controlled.

The public CV excludes the original CV's phone number and internal company metrics, as requested. To regenerate after an intentional content edit: build, start `npm run preview`, then run `npm run cv:generate`, and build again to copy the PDF. The original attachment is not tracked. Generate the 1200×630 social image with `node scripts/generate-social-image.mjs`.

## Design and editorial direction

`PianoPlayer.astro` attaches the recording source only after the visitor activates Play. This prevents eager fetching in browsers that override the preload hint. Native playback controls take over after activation, while a native video fallback supports visitors without JavaScript.

The information architecture was inspired by Alice Paggi's portfolio. The selected Trace & Evidence direction adds a name-led serif hero, cobalt navigation and evidence accents, plum personal notes and alternating project compositions. Gianluigi Di Giacomo's portfolio informed the variation in scale and section contrast. All copy, layout implementation, identity and diagrams here are original. Manrope and Instrument Serif remain self-hosted.

`src/styles/trace.css` contains the design layer over the shared base styles. `ProjectVisual.astro` explains a different testing idea for each project and is reused in its case study. Motion is limited to navigation, links and small diagram interactions, with reduced-motion support. Content is visible without animation or JavaScript.

The QA Lab derives its area/browser matrix from the actual execution records. Selecting a cell filters the list; selecting a test reveals its recorded outcome and duration (including retry attempts). Local snapshots explicitly say they are not CI. Inconsistent counts, outcomes, durations or provenance are rejected. Test fixtures belong only in the browser tests and are never copied into the published data. To review real local evidence, run the full suite, `npm run qa:generate`, `npm run qa:package`, and `node scripts/verify-published-lab.mjs`, then preview the existing build without rebuilding it.

Keep claims specific and source-backed. Do not publish employer-specific metrics or private project code. “Currently studying” must never become “certified” without evidence. Source snapshots describe the reviewed commit; update the evidence and its review date together.
