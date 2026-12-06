import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Count test/browser combinations, never retry attempts. A flaky pass is not a clean pass. */
export function summarize(report, provenance = {}) {
  if (!report?.config?.projects || !Array.isArray(report.suites) || !report.stats) throw new Error('Invalid Playwright JSON report');
  const { startTime, duration } = report.stats;
  if (!Number.isFinite(Date.parse(startTime)) || !Number.isFinite(duration) || duration < 0) throw new Error('Invalid report timing');
  const tests = [];
  const walk = suites => {
    for (const suite of suites) {
      for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
          const result = test.results?.at(-1);
          let status;
          if (test.status === 'skipped') status = 'skipped';
          else if (test.status === 'flaky') status = 'flaky';
          else if (test.status === 'expected' && result?.status === 'passed') status = 'passed';
          else status = 'failed';
          const record = { title: spec.title, project: test.projectName, status, durationMs: (test.results ?? []).reduce((n, r) => n + (r.duration ?? 0), 0) };
          if (typeof spec.file === 'string' && Number.isSafeInteger(spec.line) && spec.line > 0) {
            record.location = { file: spec.file.replaceAll('\\', '/'), line: spec.line };
          }
          tests.push(record);
        }
      }
      walk(suite.suites ?? []);
    }
  };
  walk(report.suites);
  if (!tests.length) throw new Error('An empty run is not passing evidence');
  const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 };
  for (const test of tests) {
    if (typeof test.title !== 'string' || typeof test.project !== 'string') throw new Error('Missing test identity');
    counts[test.status]++;
  }
  const reportedTotal = ['expected', 'unexpected', 'flaky', 'skipped'].reduce((n, k) => n + (report.stats[k] ?? 0), 0);
  if (reportedTotal !== tests.length) throw new Error('Report statistics and test records disagree');
  const errors = Array.isArray(report.errors) ? report.errors.length : 0;
  const status = counts.failed || errors ? 'failed' : counts.flaky ? 'unstable' : counts.skipped ? 'incomplete' : 'passed';
  const projects = [...new Set(tests.map(t => t.project))];
  const browsers = [...new Set(projects.map(name => {
    const config = report.config.projects.find(p => p.name === name);
    const browser = config?.metadata?.browserName;
    if (!['chromium', 'firefox', 'webkit'].includes(browser)) throw new Error(`Missing browser metadata for ${name}`);
    return browser;
  }))];
  const source = provenance.source === 'ci' ? 'ci' : 'local';
  if (source === 'ci' && (!/^[a-f0-9]{40}$/.test(provenance.commit ?? '') || !/^https:\/\/github\.com\/samiaco99\/samiaco99\.github\.io\/actions\/runs\/\d+$/.test(provenance.runUrl ?? ''))) throw new Error('CI evidence requires a valid commit and run URL');
  const commit = /^[a-f0-9]{40}$/.test(provenance.commit ?? '') ? provenance.commit : null;
  return {
    schemaVersion: 1, status, source, startedAt: new Date(startTime).toISOString(),
    finishedAt: new Date(Date.parse(startTime) + duration).toISOString(),
    lastSuccessfulAt: status === 'passed' ? new Date(Date.parse(startTime) + duration).toISOString() : null,
    commit, runUrl: source === 'ci' ? provenance.runUrl : null,
    reportUrl: '/qa-report/index.html', total: tests.length, ...counts, errors,
    passRate: Math.round(counts.passed / tests.length * 1000) / 10,
    durationMs: duration, projects, browsers, tests,
  };
}

async function main() {
  const input = process.argv[2] ?? 'artifacts/playwright.json';
  const output = process.argv[3] ?? 'artifacts/qa-results.json';
  const report = JSON.parse(await readFile(input, 'utf8'));
  const ci = process.env.GITHUB_ACTIONS === 'true';
  const summary = summarize(report, {
    source: ci ? 'ci' : 'local', commit: process.env.GITHUB_SHA,
    runUrl: ci ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : null,
  });
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(summary, null, 2) + '\n');
  console.log(`${summary.total} executions: ${summary.passed} passed, ${summary.failed} failed, ${summary.flaky} flaky, ${summary.skipped} skipped (${summary.source}).`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
