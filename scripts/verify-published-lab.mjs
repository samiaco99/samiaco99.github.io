import { chromium, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
const data = JSON.parse(await readFile('dist/qa-results.json', 'utf8'));
// Test the packaged data after the suite without modifying or overwriting its report.
const port = 4322;
const root = resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
// Serve the packaged directory directly, independently of Astro's single-preview lock.
const server = createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = resolve(root, '.' + path);
    if (!file.startsWith(root + sep)) { response.writeHead(403).end(); return; }
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { response.writeHead(404).end('Not found'); }
});
let browser;
try {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${port}`);
  await expect(page.locator('[data-metric="total"]')).toHaveText(String(data.total));
  await expect(page.locator('[data-metric="tests"]')).toHaveText(String(new Set(data.tests.map(test => test.title)).size));
  await expect(page.locator('[data-metric="profiles"]')).toHaveText(String(data.projects.length));
  await expect(page.locator('[data-metric="passRate"]')).toHaveText(`${data.passRate}%`);
  const records = page.locator('[data-qa-tests] li');
  const count = page.locator('[data-qa-count]');
  const showAll = page.getByRole('button', { name: 'Show all', exact: true });
  const matrix = page.locator('[data-qa-matrix]');
  const matrixToggle = page.getByText('Compare all areas and browsers', { exact: true });
  await expect(matrix).toBeHidden();
  await expect(page.locator('#qa-area')).toHaveValue('Media');
  await showAll.click();
  await expect(records).toHaveCount(8);
  await expect(count).toHaveText(`Showing 1–8 of ${data.total} executions`);
  const firstTitle = await records.first().innerText();
  await page.getByRole('button', { name: 'Next results' }).click();
  await expect(count).toHaveText(`Showing 9–16 of ${data.total} executions`);
  await expect(count).toBeFocused();
  await page.getByRole('button', { name: 'Previous results' }).click();
  await expect(records.first()).toHaveText(firstTitle, { useInnerText: true });
  for (const project of data.projects) {
    await page.selectOption('#qa-browser', project);
    const total = data.tests.filter(test => test.project === project).length;
    await expect(count).toHaveText(`Showing 1–${Math.min(8, total)} of ${total} executions`);
  }
  await page.selectOption('#qa-browser', 'all');
  await expect(count).toHaveText(`Showing 1–8 of ${data.total} executions`);
  await matrixToggle.click();
  const firstCell = page.locator('.matrix-cell:not([disabled])').first();
  const area = await firstCell.getAttribute('data-area');
  const project = await firstCell.getAttribute('data-project');
  const matching = data.tests.filter(test => (test.title.match(/^\[([^\]]+)\]/)?.[1] ?? 'Other') === area && test.project === project);
  await firstCell.click();
  await expect(records).toHaveCount(Math.min(8, matching.length));
  await page.locator('[data-qa-tests] button').first().click();
  await expect(page.locator('[data-qa-selected]')).toHaveText(matching[0].title);
  await expect(page.locator('[data-qa-selected-context]')).toContainText(`${(matching[0].durationMs / 1000).toFixed(2)}s`);
  await showAll.click();
  await expect(records).toHaveCount(8);
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
  }
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 900 });
  await page.reload();
  await expect(page.locator('#qa-area')).toHaveValue('Media');
  await expect(matrix).toBeHidden();
  await page.getByRole('link', { name: 'Inspect the WebKit check' }).click();
  const webkit = data.tests.find(test => test.project === 'webkit' && test.title.includes('piano recording loads on demand'));
  await expect(page.locator('[data-qa-selected]')).toHaveText(webkit.title);
  await expect(page.locator('[data-qa-record-report]')).toHaveAttribute('href', data.reportUrl);
  if (data.source === 'ci') {
    await expect(page.locator('[data-qa-record-code]')).toHaveAttribute('href', `https://github.com/samiaco99/samiaco99.github.io/blob/${data.commit}/tests/${webkit.location.file}#L${webkit.location.line}`);
    await expect(page.locator('[data-qa-record-run]')).toHaveAttribute('href', data.runUrl);
  }
  const report = await page.request.get(`http://127.0.0.1:${port}/qa-report/index.html`);
  expect(report.status()).toBe(200);
  console.log(`Verified dashboard totals, filters, pagination, report, themes, accessibility and responsive layout against ${data.total} real test executions.`);
} finally { await browser?.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
