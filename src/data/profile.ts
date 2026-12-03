export const profile = {
  name: 'Samuele Iacono',
  title: 'QA Engineer',
  location: 'Malta',
  email: 'samuiacono999@gmail.com',
  github: 'https://github.com/samiaco99',
  linkedin: 'https://www.linkedin.com/in/samuele-iacono-0b2669222/',
  cv: '/Samuele-Iacono-QA-CV-public.pdf',
  repository: 'https://github.com/samiaco99/samiaco99.github.io',
};

export const certifications = [
  { code: 'CTAL–TAE', title: 'Test Automation Engineering', level: 'ISTQB® Advanced Level · v2.0', year: '2026', status: 'Certified', verification: 'https://app.skillsclub.com/credential/298318-59ed5c48b767ed8cfbd80a567649bd105f5ef68f3e3c5a10eccbba455889819b' },
  { code: 'CTFL', title: 'Foundation Level', level: 'ISTQB® Certified Tester · v4.0', year: '2025', status: 'Certified', verification: 'https://app.skillsclub.com/credential/298604-16fc83c38ea287868ff4cd2eb2fb25a87cf560049d2f0f3dc3b5f2daf41f7644' },
  { code: 'CT–GenAI', title: 'Testing with Generative AI', level: 'ISTQB® · Continuing education', year: 'In progress', status: 'Currently studying', verification: null },
];

export const experience = [
  {
    years: '2022 — Present', role: 'QA Engineer', company: 'Chiliz', location: 'Gzira, Malta',
    intro: 'From mobile and fan-engagement products to decentralized trading and liquidity pools.',
    details: [
      'Build and maintain Playwright and TypeScript suites for trading workflows, wallet integrations and financial transactions. Validate records across the interface, custody integrations and blockchain endpoints.',
      'Migrate automation from Katalon to Playwright, establish shared conventions and investigate unreliable tests. Improve CI scheduling, resource use and quality gates to make release decisions better informed.',
      'Review automation and feature changes, contribute acceptance criteria and mentor a junior QA engineer. Explore AI-assisted testing and MCP tooling in daily quality engineering work.',
      'Earlier work included mobile regression, onboarding and KYC, plus automation for a fan-token market-data website.',
    ],
  },
  {
    years: '2020 — 2022', role: 'Junior QA Engineer', company: 'Abstract srl', location: 'Milan, Italy',
    intro: 'A foundation in manual testing and the details of an e-commerce release.',
    details: [
      'Tested Sunglass Hut’s e-commerce experience, maintained test cases in TestRail and Jira, and carried out manual regression before releases.',
      'Maintained regression suites and joined stakeholder discussions about product quality and release readiness.',
    ],
  },
];

export const expertise = [
  { title: 'Software testing', scope: 'Professional practice', description: 'Understand the product, question the assumptions and test the risks that matter.', skills: ['Exploratory & functional testing', 'Regression & risk-based testing', 'Test design & coverage audits', 'Web, mobile & release readiness'] },
  { title: 'Test automation', scope: 'Professional practice', description: 'Build tests that colleagues can understand, maintain and trust when they fail.', skills: ['Playwright · TypeScript · JavaScript', 'Page objects & explicit fixtures', 'Framework migration & flaky tests', 'CI/CD quality gates'] },
  { title: 'API & quality engineering', scope: 'Work + independent projects', description: 'Follow behaviour across system boundaries, from an HTTP contract to a stored transaction.', skills: ['REST APIs & Postman — professional', 'OpenAPI & contract tests — projects', 'Vitest & persistence tests — projects', 'k6 performance testing — projects'] },
  { title: 'Agentic AI', scope: 'Applied exploration', description: 'Use AI to investigate and assist. Check its findings against evidence before trusting them.', skills: ['AI-assisted testing — work', 'Claude Code, Cursor & MCP — work', 'Agent evaluation — independent project', 'Deterministic replay — independent project'] },
];

export const philosophy = [
  ['Understand the product', 'Learn what people are trying to do and what the system promises them.'],
  ['Identify the risks', 'Start with failures that affect money, access, trust or the ability to get things done.'],
  ['Design meaningful tests', 'Make the expected behaviour explicit. Choose examples that challenge the rule.'],
  ['Automate with purpose', 'Automate repeatable checks where they give useful feedback and stay maintainable.'],
  ['Measure the evidence', 'Look beyond a green run: what executed, what was checked, and what was missed?'],
  ['Keep improving', 'Use failures, flaky tests and review feedback to improve both the suite and the product.'],
];
