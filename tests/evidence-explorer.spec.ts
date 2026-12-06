import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Test-only mixed outcomes exercise the UI's accounting; never published as evidence.
const mixedRun = {
  schemaVersion: 1, status: 'failed', source: 'local',
  startedAt: '2026-12-03T10:00:00Z', lastSuccessfulAt: null,
  commit: null, runUrl: null, reportUrl: '/qa-report/index.html',
  total: 4, passed: 1, failed: 1, flaky: 1, skipped: 1, errors: 0,
  passRate: 25, durationMs: 1200, browsers: ['chromium', 'firefox'], projects: ['chromium', 'firefox'],
  tests: [
    { title: '[Smoke] identity', project: 'chromium', status: 'passed', durationMs: 111 },
    { title: '[Smoke] identity', project: 'firefox', status: 'flaky', durationMs: 333 },
    { title: '[Navigation] Work link', project: 'chromium', status: 'failed', durationMs: 222 },
    { title: '[Navigation] Work link', project: 'firefox', status: 'skipped', durationMs: 0 },
  ],
};

test('[QA Lab] matrix filters real records and exposes individual execution details', async ({ page }) => {
  await page.route('**/qa-results.json', route => route.fulfill({ json: mixedRun }));
  await page.goto('/');
  await expect(page.locator('[data-qa-status]')).toHaveText('Recorded checks failed');
  await expect(page.locator('[data-metric="passRate"]')).toHaveText('25%');
  await expect(page.locator('[data-metric="tests"]')).toHaveText('2');
  await expect(page.locator('[data-metric="profiles"]')).toHaveText('2');
  await expect(page.locator('[data-metric="total"]')).toHaveText('4');
  await expect(page.locator('[data-qa-run]')).toBeHidden();
  await page.selectOption('#qa-area', 'Smoke');
  const matrix = page.locator('[data-qa-matrix]');
  await expect(matrix).toBeHidden();
  await page.getByText('Compare all areas and browsers', { exact: true }).click();
  await page.getByRole('button', { name: 'Smoke, firefox: 1 flaky', exact: true }).click();
  await expect(page.locator('[data-qa-tests] li')).toHaveCount(1);
  await expect(page.locator('#qa-browser')).toHaveValue('firefox');
  await expect(page.locator('#qa-area')).toHaveValue('Smoke');
  const record = page.locator('[data-qa-tests] button');
  await record.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('[data-qa-selected]')).toHaveText('[Smoke] identity');
  await expect(page.locator('[data-qa-selected-context]')).toHaveText('firefox · flaky · 0.33s · local execution, not CI');
  await expect(page.getByRole('link', { name: 'Inspect the WebKit check' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'View test source' })).toBeHidden();
  await page.selectOption('#qa-area', 'Navigation');
  await page.getByRole('button', { name: 'Navigation, firefox: 1 skipped', exact: true }).click();
  await expect(page.locator('[data-qa-tests] .test-outcome')).toHaveText('skipped');
  await expect(page.locator('[data-qa-selected]')).toHaveText('Choose a test.');
  await page.getByRole('button', { name: 'Show all', exact: true }).click();
  await expect(page.locator('[data-qa-tests] li')).toHaveCount(4);
  await expect(page.locator('[data-qa-matrix] button[aria-pressed=true]')).toHaveCount(0);
  await page.selectOption('#qa-browser', 'chromium');
  await expect(page.locator('[data-qa-tests] li')).toHaveCount(2);
  await expect(page.locator('[data-qa-accounting]')).toContainText('1 passed · 1 failed · 1 flaky · 1 skipped');
});

test('[QA Lab] the release story opens the exact WebKit execution and its evidence', async ({ page }) => {
  const title = '[Media] piano recording loads on demand and can play and seek';
  const commit = 'a'.repeat(40);
  const repo = 'https://github.com/samiaco99/samiaco99.github.io';
  const runUrl = `${repo}/actions/runs/123`;
  await page.route('**/qa-results.json', route => route.fulfill({ json: {
    ...mixedRun, source: 'ci', commit, runUrl, total: 3, passed: 2, failed: 1, flaky: 0, skipped: 0, passRate: 66.7,
    browsers: ['webkit', 'chromium'], projects: ['webkit', 'chromium'],
    tests: [
      { title: '[Media] another media check', project: 'webkit', status: 'failed', durationMs: 20 },
      { title, project: 'chromium', status: 'passed', durationMs: 80 },
      { title, project: 'webkit', status: 'passed', durationMs: 140, location: { file: 'portfolio.spec.ts', line: 36 } },
    ],
  } }));
  await page.goto('/#qa-lab');
  const shortcut = page.getByRole('link', { name: 'Inspect the WebKit check' });
  await expect(shortcut).toBeVisible();
  await shortcut.press('Enter');
  await expect(page).toHaveURL(/#qa-webkit$/);
  await expect(page.locator('[data-qa-inspector]')).toBeFocused();
  await expect(page.locator('[data-qa-inspector]')).toBeInViewport();
  await expect(page.locator('[data-qa-selected]')).toHaveText(title);
  await expect(page.locator('[data-qa-selected-context]')).toHaveText('webkit · passed · 0.14s · recorded CI execution');
  await expect(page.getByRole('link', { name: 'View test source' })).toHaveAttribute('href', `${repo}/blob/${commit}/tests/portfolio.spec.ts#L36`);
  await expect(page.getByRole('link', { name: 'Open CI run', exact: true })).toHaveAttribute('href', runUrl);
  await expect(page.getByRole('link', { name: 'Open full Playwright report' })).toHaveAttribute('href', '/qa-report/index.html');
  await page.reload();
  await expect(page.locator('[data-qa-selected]')).toHaveText(title);
  await page.locator('[data-qa-tests]').getByRole('button', { name: /another media check/ }).click();
  await expect(page.getByRole('link', { name: 'View test source' })).toBeHidden();
});

test('[Accessibility] populated evidence explorer supports themes and narrow screens', async ({ page }) => {
  await page.route('**/qa-results.json', route => route.fulfill({ json: mixedRun }));
  await page.goto('/');
  await expect(page.locator('#qa-area option')).toHaveCount(3);
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.selectOption('#qa-area', 'Navigation');
  await page.getByText('Compare all areas and browsers', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Navigation, chromium: 1 failed', exact: true })).toBeVisible();
  await expect(page.locator('[data-qa-tests] li')).toHaveCount(2);
});

test('[QA Lab] contradictory counts, duplicate records and invalid durations fail closed', async ({ page }) => {
  for (const invalid of [
    { ...mixedRun, passRate: 100, status: 'passed' },
    { ...mixedRun, tests: [mixedRun.tests[0], mixedRun.tests[0], ...mixedRun.tests.slice(2)] },
    { ...mixedRun, tests: [{ ...mixedRun.tests[0], durationMs: -1 }, ...mixedRun.tests.slice(1)] },
  ]) {
    await page.route('**/qa-results.json', route => route.fulfill({ json: invalid }));
    await page.goto('/');
    await expect(page.locator('[data-qa-status]')).toHaveText('Results temporarily unavailable');
    await expect(page.locator('[data-metric="total"]')).toHaveText('—');
    await expect(page.locator('.qa-explorer')).toBeHidden();
    await page.unroute('**/qa-results.json');
  }
});

test('[Interaction] reduced motion keeps navigation and diagram movement still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const action = page.locator('.hero-actions .primary');
  await action.hover();
  expect(await action.evaluate(element => getComputedStyle(element).transform)).toBe('none');
  expect(await action.evaluate(element => getComputedStyle(element).transitionDuration)).toBe('0s');
  await page.getByRole('navigation', { name: 'Explore the portfolio' }).getByRole('link', { name: /The evidence/ }).click();
  await expect(page).toHaveURL(/#qa-lab$/);
  await expect(page.getByRole('heading', { name: 'You can check my checks.' })).toBeInViewport();
});
