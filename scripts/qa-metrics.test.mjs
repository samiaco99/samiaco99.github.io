import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from './qa-metrics.mjs';

// Synthetic records exercise the parser only. They are never published as portfolio evidence.
function report(records, errors = []) {
  const stats = { startTime: '2026-01-01T12:00:00Z', duration: 1234, expected: 0, unexpected: 0, flaky: 0, skipped: 0 };
  for (const record of records) stats[record.status]++;
  return { config: { projects: [{ name: 'chromium', metadata: { browserName: 'chromium' } }] }, errors, stats,
    suites: [{ suites: [{ specs: records.map((record, i) => ({ title: `Fixture ${i}`, tests: [{ projectName: 'chromium', ...record }] })) }] }] };
}
test('counts one execution per test, not per retry, and keeps flaky separate', () => {
  const result = summarize(report([
    { status: 'expected', results: [{ status: 'passed', duration: 50 }] },
    { status: 'flaky', results: [{ status: 'failed', duration: 100 }, { status: 'passed', duration: 60 }] },
    { status: 'skipped', results: [] },
    { status: 'unexpected', results: [{ status: 'timedOut', duration: 500 }] },
  ]));
  assert.equal(result.total, 4); assert.equal(result.passed, 1); assert.equal(result.flaky, 1);
  assert.equal(result.skipped, 1); assert.equal(result.failed, 1); assert.equal(result.passRate, 25);
  assert.equal(result.tests[1].durationMs, 160); assert.equal(result.durationMs, 1234);
  assert.equal(result.status, 'failed'); assert.equal(result.lastSuccessfulAt, null);
});
test('global runner errors prevent a successful result', () => {
  const result = summarize(report([{ status: 'expected', results: [{ status: 'passed' }] }], [{ message: 'teardown failed' }]));
  assert.equal(result.status, 'failed'); assert.equal(result.lastSuccessfulAt, null);
});
test('local success is explicitly local and has no invented CI provenance', () => {
  const result = summarize(report([{ status: 'expected', results: [{ status: 'passed' }] }]));
  assert.equal(result.source, 'local'); assert.equal(result.runUrl, null); assert.equal(result.commit, null);
  assert.equal(result.lastSuccessfulAt, '2026-01-01T12:00:01.234Z');
});
test('empty, truncated or inconsistent reports fail closed', () => {
  assert.throws(() => summarize(report([])), /empty/);
  assert.throws(() => summarize({}), /Invalid/);
  const input = report([{ status: 'expected', results: [{ status: 'passed' }] }]);
  input.stats.expected = 20;
  assert.throws(() => summarize(input), /disagree/);
});
test('CI provenance cannot be silently omitted', () => {
  assert.throws(() => summarize(report([{ status: 'expected', results: [{ status: 'passed' }] }]), { source: 'ci' }), /provenance|commit/);
});
test('unexpected passing tests and expected failures do not count as clean passes', () => {
  const result = summarize(report([{ status: 'unexpected', results: [{ status: 'passed' }] }, { status: 'expected', results: [{ status: 'failed' }] }]));
  assert.equal(result.passed, 0); assert.equal(result.failed, 2);
});
test('flaky or skipped runs cannot acquire a successful timestamp', () => {
  for (const status of ['flaky', 'skipped']) {
    const result = summarize(report([{ status, results: [{ status: 'passed' }] }]));
    assert.notEqual(result.status, 'passed'); assert.equal(result.lastSuccessfulAt, null);
  }
});
