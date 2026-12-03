export type CaseSection = { title: string; paragraphs: string[] };
export type Project = {
  slug: string; name: string; category: string; question: string; summary: string;
  tags: string[]; repo: string; commit: string; diagram: string[];
  evidence: string; evidenceLabel: string; evidencePath: string;
  sections: CaseSection[];
};

export const projects: Project[] = [
  {
    slug: 'agentic-qa-bench', name: 'Agentic QA Bench', category: 'AI evaluation',
    question: 'How do you know your AI tester is right?',
    summary: 'An evaluation framework that checks AI findings against seeded defects and deterministic replay. The interesting result is what the agent misses.',
    tags: ['Python', 'FastAPI', 'MCP', 'Differential replay'], repo: 'agentic-qa-bench', commit: '47a6c24c2df27eca7851d8821b16f6499d057caf',
    diagram: ['Product specification', 'Agent exploration', 'Replay against clean + faulty builds', 'Evidence-backed scorecard'],
    evidence: '15 / 20', evidenceLabel: 'seeded bugs found · one v0.2 Sonnet run',
    evidencePath: 'results/published/v0.2/20261124-160050-claude-sonnet-5-5-high/scorecard.md',
    sections: [
      { title: 'The question behind the project', paragraphs: ['An earlier AI testing prototype reported an authentication redirect as a high-severity defect. The report sounded plausible, but the application was behaving correctly. That made the next question more useful than “can an agent generate tests?”: can I tell whether its findings are true?', 'Agentic QA Bench turns that question into a repeatable experiment. The agent explores a small ticketing API from a product specification, while a separate scoring system checks its reports.'] },
      { title: 'Technical approach', paragraphs: ['The v0.2 target contains 20 switchable defects: 12 core defects and eight deeper defects that require state sequences or interacting rules. Six specification-compliant behaviours act as decoys for false-positive reports.', 'The agent receives the specification and exploration tools. It does not receive the active bug list. It can try a reproduction on a fresh instance before submitting a structured finding. The same exam is available through an API agent loop and an MCP server.'] },
      { title: 'Architecture', paragraphs: ['The target API, agent loop, replay engine and scorer are separate modules. For each report, the scorer replays the same steps on a clean build and the faulty build. Matching traces indicate a false positive; differing traces lead to replay against individual bug builds for attribution.', 'This uses deterministic application behaviour as the oracle, rather than asking another language model to judge the answer. Transcripts and scorecards make the result inspectable.'] },
      { title: 'Testing strategy', paragraphs: ['The benchmark tests its own assumptions: the clean build conforms to the specification, seeded defects are observable and isolated, and decoys remain valid behaviour. Canonical reproductions check scoring and attribution.', 'CI runs offline tests, strict typing and sample scoring. Paid model evaluations use a separate manually triggered workflow. Turn and estimated-cost budgets limit individual agent sessions.'] },
      { title: 'What the evidence shows', paragraphs: ['The published Sonnet 5.5 high-effort run on 24 November 2026 found 15 of 20 seeded bugs: 75% recall and 100% precision across its 15 reports. It found 11 of 12 core defects and four of eight deep defects. Runtime was 136.4 seconds; estimated token cost was $0.43.', 'Three published Haiku 5.5 runs found 10, 11 and 12 of the 20 defects. Precision was 100% in each run, with an estimated cost of about $0.02 per run. These are repository-recorded experiments, not a general ranking of models.'] },
      { title: 'What I learned', paragraphs: ['A confident summary can overstate coverage. The Sonnet summary said logout and token revocation were checked, but the replay oracle showed that the deeper session-revocation defect was missed.', 'The first exam was too easy for the strongest tested models. Adding deeper state-dependent cases made the benchmark more informative. Evaluation design needs testing too.'] },
      { title: 'Limits and next questions', paragraphs: ['One Sonnet run and three Haiku runs are a small sample. The target is synthetic, the clean build is an assumed oracle, and the public bug registry creates a potential contamination risk.', 'Validated regression-test generation, repeated comparisons and a browser target remain roadmap items. The current benchmark evaluates an API; it does not yet demonstrate autonomous UI testing.'] },
    ],
  },
  {
    slug: 'playwright-architecture', name: 'Playwright Automation Portfolio', category: 'Automation architecture',
    question: 'A test suite should be easy to question.',
    summary: 'A SauceDemo test system built around explicit preconditions, readable intent and fast feedback. Architecture matters when the suite has to change.',
    tags: ['Playwright', 'TypeScript', 'Page objects', 'CI'], repo: 'e2e-automation-portfolio', commit: '3944d0147121a6e70478e2486381584c5a37727d',
    diagram: ['Behaviour specifications', 'Visible setup + lightweight fixtures', 'Typed page objects', 'Browser + diagnostic evidence'],
    evidence: '3 engines', evidenceLabel: 'configured for scheduled / manual regression', evidencePath: '.github/workflows/playwright.yml',
    sections: [
      { title: 'The question behind the project', paragraphs: ['A small demo shop still has meaningful risks: broken login, lost cart state, inconsistent prices and incorrect totals. I used SauceDemo to explore how to make a test system understandable to the next person who reviews or extends it.'] },
      { title: 'Technical approach', paragraphs: ['Tests state behaviour while typed page objects contain selectors and UI actions. Page readiness checks use both a URL and a page-specific element. Product assertions use named catalogue entries instead of relying on list position.', 'Fixtures inject page objects without silently logging in. Shared setup lives in explicit flow helpers, so the reader can see the preconditions of each scenario.'] },
      { title: 'Architecture', paragraphs: ['Specifications depend on page objects, fixtures, domain flow helpers and a shared catalogue contract. TypeScript path aliases keep those boundaries readable.', 'SauceDemo has no setup API. A separate helper seeds browser session and cart state for selected tests. That is deliberate coupling to private browser state, documented as a tradeoff rather than described as API integration.'] },
      { title: 'Testing strategy', paragraphs: ['Smoke tests protect login and checkout. Regression tests cover cart persistence, sorting, validation, totals, product consistency and session protection. Specialist checks cover representative accessibility, runtime errors and network resilience.', 'GitHub Actions separates static quality checks from fast Chromium smoke feedback and scheduled or manual Chromium, Firefox and WebKit regression. Mobile and visual suites are explicit local commands.'] },
      { title: 'What is implemented', paragraphs: ['The repository contains typed page objects, composed fixtures, tagged risk-based specifications and a three-engine regression workflow. The checkout case study links those choices back to user and business risks.', 'Browser configuration is coverage intent, not proof of a current passing run. This case study does not invent a test total or pass rate; the repository workflow is the source for execution status.'] },
      { title: 'What I learned', paragraphs: ['Hidden setup makes tests shorter but harder to reason about. Keeping preconditions visible helps distinguish a product failure from an automation assumption.', 'Retries can absorb transient CI noise, but they do not repair a flaky test. Traces, narrow readiness checks and predictable data make failures more useful.'] },
      { title: 'Limits and next questions', paragraphs: ['The public demo has shared users and no backend contract or deterministic setup API. Visual snapshots depend on the execution environment. The axe checks cover serious and critical findings in representative inventory UI, not a complete accessibility audit.'] },
    ],
  },
  {
    slug: 'contract-driven-api', name: 'Contract-Driven API Lab', category: 'API & integration',
    question: 'What happens on the other side of the API?',
    summary: 'A small orders API for studying contracts, ownership, persistence and operational behaviour through the same HTTP boundary.',
    tags: ['Fastify', 'OpenAPI', 'Vitest', 'SQLite', 'k6'], repo: 'contract-driven-api-lab', commit: 'a0134a60f15291c3c0ea8b556a58260235313d47',
    diagram: ['TypeBox contract', 'HTTP routes + authentication', 'Service + repository interface', 'Memory / SQLite'],
    evidence: 'One contract', evidenceLabel: 'runtime validation, TypeScript types and OpenAPI', evidencePath: 'src/schemas/order.schema.ts',
    sections: [
      { title: 'The question behind the project', paragraphs: ['API automation becomes more useful when I understand how the service is built. This lab explores validation, authentication, persistence and operational middleware without making the business domain unnecessarily large.'] },
      { title: 'Technical approach', paragraphs: ['TypeBox schemas define requests and responses. Runtime validation, derived TypeScript types and generated OpenAPI share that source. This reduces the number of places where the contract can drift.', 'The orders API includes JWT authentication, roles and ownership checks, request IDs, health endpoints, rate limiting and consistent error handling.'] },
      { title: 'Architecture', paragraphs: ['Routes call a service layer that depends on an OrderRepository interface. In-memory and SQLite implementations can be tested through the same HTTP routes.', 'SQLite migrations and database constraints add a persistence boundary without changing the route contract. Users remain seeded in memory; this is a bounded learning environment.'] },
      { title: 'Testing strategy', paragraphs: ['Vitest exercises the real Fastify app through app.inject(), including validation, permissions, pagination, middleware and persistence. OpenAPI snapshots detect contract changes.', 'CI includes typing, integration tests, HTTP smoke coverage with an 80% threshold, OpenAPI drift checks and a production build. Schemathesis fuzzing is advisory and does not block the build. k6 scripts cover smoke, load, spike, stress and soak scenarios.'] },
      { title: 'What the evidence shows', paragraphs: ['The repository README records local k6 runs with a 0.00% failure rate, including a 20-virtual-user, 30-minute soak with approximately 1.1 ms p95. These are author-recorded local baselines, not independently reproduced results or production capacity claims.', 'The stronger architectural evidence is in the code: the persistence-backed test suite exercises the same routes with SQLite and checks that a created order can be read back through the API.'] },
      { title: 'What I learned', paragraphs: ['A status-code assertion alone cannot establish that an API is correct. Contract shape, ownership, stored state and error consistency answer different questions.', 'Running through the real application boundary gives useful confidence while keeping the normal integration suite independent of network ports.'] },
      { title: 'Limits and next questions', paragraphs: ['The domain is intentionally small. Users are not a full persistent identity system. Contract fuzzing remains non-blocking, and its CI authentication setup differs from the default local command.', 'Local performance figures describe one controlled setup. They do not predict production throughput, infrastructure needs or behaviour under real customer traffic.'] },
    ],
  },
  {
    slug: 'igaming-quality', name: 'iGaming QA Lab', category: 'Domain & financial accuracy',
    question: 'One penny is enough to make a test matter.',
    summary: 'Exact settlement arithmetic, explicit domain rules and requirements that must be backed by passing tests. A study in testing the rules before the interface.',
    tags: ['TypeScript', 'Vitest', 'fast-check', 'Stryker'], repo: 'igaming-qa-lab', commit: 'b54e0ad4cd4b9111d95de840052370c3b1ab6060',
    diagram: ['Sourced requirement', 'Exact rational domain model', 'Examples + independent properties', 'Traceability gate + mutation testing'],
    evidence: 'Exact money', evidenceLabel: 'bigint fractions · rounding once per bet', evidencePath: 'docs/traceability.md',
    sections: [
      { title: 'The question behind the project', paragraphs: ['Experience testing wallets and transactions transfers to iGaming, but domain knowledge does not arrive automatically. This project is how I study rules such as dead heats, each-way terms and price changes, then turn them into testable requirements.', 'It is an independent simulation, not professional iGaming employment or a certified gambling platform.'] },
      { title: 'Technical approach', paragraphs: ['Amounts and odds use exact fractions over bigint. Rounding happens once at the end of settlement. For example, a £1 stake at decimal odds of 1.15 returns 115 pence, avoiding the floating-point calculation that can produce 114.', 'Each leg becomes a return factor. Accumulators multiply those factors, allowing winning, losing, void, dead-heat and Asian-handicap outcomes to share a model. Operator-specific rounding remains configurable.'] },
      { title: 'Architecture', paragraphs: ['Pure domain modules handle odds, rational arithmetic, racing terms, Asian handicaps, price checks and settlement. A separate requirement catalogue records IDs, sources and implementation status.', 'The traceability script joins requirement IDs in test names to actual Vitest results. It rejects missing or failing evidence, unknown IDs, unlabelled tests and tests assigned to requirements still marked planned.'] },
      { title: 'Testing strategy', paragraphs: ['Hand-calculated examples cover boundaries and payout rules. Property-based tests check invariants such as order independence and void-leg neutrality. One oracle computes expected payouts with plain integer arithmetic independently of the settlement implementation.', 'Stryker mutates the domain code to test whether the suite detects behavioural changes. The workflow enforces a 90% mutation threshold and checks that the committed traceability matrix is current.'] },
      { title: 'What the evidence shows', paragraphs: ['The reviewed traceability matrix records passing evidence for active odds, placement and settlement requirements. Wallet, responsible-gambling and casino requirements are explicitly marked planned.', 'The README reports an improvement from 83% to 100% mutation score after addressing surviving mutants; three equivalent mutants are annotated in the source. This is a repository-reported result, not a new mutation run performed by this portfolio.'] },
      { title: 'What I learned', paragraphs: ['Mutation survivors can expose an untested boundary or an unnecessary guard. A green suite is more informative when I know which changes it would catch.', 'Traceability is stronger as an executable constraint than as a document that can drift away from the test suite.'] },
      { title: 'Limits and next questions', paragraphs: ['Wallet concurrency and reconciliation, responsible-gambling controls, casino mathematics, a browser bet slip and performance scenarios remain planned. They must not be presented as implemented coverage.', 'The repository explicitly labels the Asian-handicap half-outcome accumulator model as an assumption without a confirming primary source. The project is educational and makes no regulatory-compliance claim.'] },
    ],
  },
  {
    slug: 'api-automation', name: 'API Automation Portfolio', category: 'API test design',
    question: 'Small helpers. Specific assertions.',
    summary: 'A focused Playwright API suite that checks response contracts and meaningful invariants without hiding the behaviour behind a large framework.',
    tags: ['Playwright API', 'TypeScript', 'REST', 'CI'], repo: 'api-automation-playwright-dummyjson', commit: 'cf5b961b43b73380486d8f796e1ad37db655d5a1',
    diagram: ['Tagged API specifications', 'Authenticated request fixture', 'Status + shape + semantic checks', 'DummyJSON public API'],
    evidence: 'Beyond 200', evidenceLabel: 'response shape and semantic invariants', evidencePath: 'utils/schema-validators.ts',
    sections: [
      { title: 'The question behind the project', paragraphs: ['A small API suite is an opportunity to make deliberate choices about abstraction. I wanted enough structure to reuse authentication and contracts, while keeping each scenario’s purpose visible to a reviewer.'] },
      { title: 'Technical approach', paragraphs: ['Playwright APIRequestContext exercises authentication, products, carts and users without launching a browser. Specs check the HTTP status, response shape and scenario-specific behaviour in that order.', 'TypeScript assertion functions validate required fields and useful invariants: non-negative prices, ratings within bounds, plausible email shape and relationships between cart totals.'] },
      { title: 'Architecture', paragraphs: ['Endpoint constants, response helpers and an authenticated-request fixture remove repetition. Contract validators have their own unit tests. Business assertions stay in the specs.', 'Smoke, regression, contract, negative, auth and CRUD tags support focused runs without splitting the suite into competing frameworks.'] },
      { title: 'Testing strategy', paragraphs: ['Static quality checks and validator unit tests run before API integration jobs. Smoke coverage runs on pushes, pull requests, scheduled weekdays and manual dispatch. The full suite runs on pushes, schedules and manual dispatch.', 'The suite includes invalid input, missing resources and authentication failures alongside positive scenarios. Reports and failure artifacts support investigation.'] },
      { title: 'What is implemented', paragraphs: ['The reviewed source contains shared contract validators, dedicated tests for those validators, a reusable auth fixture and API specifications across four endpoint areas.', 'No numeric pass-rate claim is made here. Public service availability can change, so execution evidence belongs to the repository’s dated workflow runs.'] },
      { title: 'What I learned', paragraphs: ['An HTTP 200 response is only the beginning of an assertion. Small semantic checks often expose a more useful failure than a broad snapshot of the whole response.', 'The helpers that need their own tests are the ones the rest of the suite trusts to decide correctness.'] },
      { title: 'Limits and next questions', paragraphs: ['DummyJSON is an external demo API. Create, update and delete responses are simulated rather than persisted, so this suite does not claim to verify durable CRUD behaviour.', 'Data and service availability are outside the repository’s control. Schema checks focus on stable fields and meaningful invariants rather than exhaustive payload validation.'] },
    ],
  },
];

export function sourceUrl(project: Project, path = project.evidencePath) {
  return `https://github.com/samiaco99/${project.repo}/blob/${project.commit}/${path}`;
}
