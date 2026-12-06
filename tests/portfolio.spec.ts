import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { projects } from '../src/data/projects';
import { profile, certifications } from '../src/data/profile';

test('[Smoke] homepage presents the QA identity and real qualifications', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Samuele Iacono.', exact: true })).toBeVisible();
  await expect(page.locator('.role-label')).toContainText('QA Engineer');
  await expect(page.locator('.hero-description')).toContainText('Six years');
  const cv = page.locator('.hero-actions').getByRole('link', { name: 'Download CV' });
  await expect(cv).toBeInViewport();
  await expect(cv).toHaveAttribute('href', profile.cv);
  await expect(page.locator('main > section').nth(1)).toHaveAttribute('id', 'work');
  await expect(page.locator('#certifications')).toContainText('Currently studying');
  expect(errors).toEqual([]);
});

test('[Navigation] every section destination exists and main navigation works', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.locator('.mobile-menu summary').click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile navigation' : 'Main navigation', exact: true });
  await nav.getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('heading', { name: 'Selected work' })).toBeInViewport();
  const missing = await page.locator('a[href^="#"], a[href^="/#"]').evaluateAll(links => links.map(link => new URL((link as HTMLAnchorElement).href).hash.slice(1)).filter(id => !document.getElementById(id)));
  expect(missing).toEqual([]);
});

test('[Navigation] keyboard skip link reaches main content', async ({ page }) => {
  await page.goto('/'); await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('main');
});

test('[Media] piano recording loads on demand and can play and seek', async ({ page }) => {
  const videoRequests: string[] = [];
  page.on('request', request => { if (request.url().endsWith('.mp4')) videoRequests.push(request.url()); });
  await page.goto('/');
  await page.getByRole('link', { name: /There’s a piano here, too/ }).click();
  const video = page.locator('#beyond video');
  await expect(video).toBeInViewport();
  expect(videoRequests).toEqual([]);
  expect(await video.evaluate((element: HTMLVideoElement) => ({ controls: element.controls, paused: element.paused, autoplay: element.autoplay, preload: element.preload }))).toEqual({ controls: false, paused: true, autoplay: false, preload: 'none' });
  await expect(video).toHaveAttribute('playsinline', '');
  await expect(video.locator('source')).not.toHaveAttribute('src');
  await video.evaluate((element: HTMLVideoElement) => { element.muted = true; });
  const play = page.getByRole('button', { name: 'Play Bach’s Prelude in C major', exact: true });
  await play.focus();
  await page.keyboard.press('Enter');
  await expect(play).toBeHidden();
  await expect(video).toHaveAttribute('controls', '');
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThanOrEqual(2);
  const metadata = await video.evaluate((element: HTMLVideoElement) => ({ duration: element.duration, width: element.videoWidth, height: element.videoHeight }));
  expect(metadata.duration).toBeCloseTo(133.89, 0);
  expect(metadata.height).toBeGreaterThan(metadata.width);
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(.25);
  await video.evaluate((element: HTMLVideoElement) => { element.pause(); element.currentTime = 60; });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => !element.seeking && element.currentTime >= 60)).toBe(true);
  expect(await video.evaluate((element: HTMLVideoElement) => element.error)).toBeNull();
});

for (const project of projects) {
  test(`[Case studies] ${project.name} has reasoning, limitations and a pinned source`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: `Read ${project.name} case study`, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/work/${project.slug}/$`));
    await expect(page.getByRole('heading', { level: 1, name: project.name, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Limits and next questions' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Inspect source evidence' })).toHaveAttribute('href', new RegExp(project.commit));
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
    await page.getByRole('link', { name: 'Back to selected work' }).click();
    await expect(page).toHaveURL(/\/#work$/);
  });
}

test('[Links] contact, repository and certificate destinations match their sources', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: profile.email, exact: true })).toHaveAttribute('href', `mailto:${profile.email}`);
  for (const cert of certifications.filter(cert => cert.verification)) {
    await expect(page.getByRole('link', { name: `Verify ${cert.code} certification` })).toHaveAttribute('href', cert.verification!);
  }
  const external = await page.locator('a[href^="http"]').evaluateAll(links => links.map(link => ({ href: (link as HTMLAnchorElement).href, text: link.textContent?.trim() })));
  expect(external.length).toBeGreaterThan(5);
  for (const link of external) { expect(new URL(link.href).protocol).toBe('https:'); expect(link.text).toBeTruthy(); }
  // External uptime is monitored separately; a third-party outage cannot masquerade as a UI defect.
});

test('[Links] all local page and asset links resolve', async ({ page, request }) => {
  const urls = new Set<string>();
  for (const path of ['/', ...projects.map(project => `/work/${project.slug}/`)]) {
    await page.goto(path);
    const links = await page.locator('a[href], link[rel="icon"], script[src], img[src]').evaluateAll(elements => elements.map(el => el.getAttribute('href') ?? el.getAttribute('src') ?? '').filter(href => href.startsWith('/') && !href.startsWith('//')));
    links.forEach(url => urls.add(url.split('#')[0] || '/'));
  }
  for (const url of urls) { const response = await request.get(url); expect(response.status(), url).toBe(200); }
});

test('[CV] downloadable public CV is a nonempty PDF without the original filename', async ({ page, request }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Download public CV', exact: true });
  await expect(link).toHaveAttribute('download', '');
  const response = await request.get(profile.cv);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/pdf');
  const body = await response.body();
  expect(body.subarray(0, 5).toString()).toBe('%PDF-');
  expect(body.length).toBeGreaterThan(10000);
  const downloaded = page.waitForEvent('download'); await link.click();
  expect((await downloaded).suggestedFilename()).toBe('Samuele-Iacono-QA-CV-public.pdf');
});

test('[Theme] theme selection survives navigation and reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/work/agentic-qa-bench/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('[Theme] system preference is respected without a saved choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' }); await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

for (const theme of ['light', 'dark']) {
  test(`[Accessibility] homepage passes automated WCAG checks in ${theme} theme`, async ({ page }) => {
    await page.goto('/');
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}

test('[Responsive] homepage and case study fit 320px, tablet and desktop widths', async ({ page }) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/work/agentic-qa-bench/']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} at ${width}px`).toBe(true);
    }
  }
});

test('[Navigation] compact menu closes on selection and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  const menu = page.locator('.mobile-menu');
  await menu.locator('summary').click(); await menu.getByRole('link', { name: 'QA Lab' }).click();
  await expect(menu).not.toHaveAttribute('open', '');
  await menu.locator('summary').click(); await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(menu.locator('summary')).toBeFocused();
});

test('[QA Lab] a missing result file never appears as a passing run', async ({ page }) => {
  await page.route('**/qa-results.json', route => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('/');
  await expect(page.locator('[data-qa-status]')).toHaveText('Results temporarily unavailable');
  await expect(page.locator('[data-metric="passRate"]')).toHaveText('—');
  await expect(page.locator('[data-qa-report]')).toBeHidden();
});

test('[QA Lab] malformed metrics are rejected', async ({ page }) => {
  await page.route('**/qa-results.json', route => route.fulfill({ json: { schemaVersion: 1, status: 'passed', total: 999, passRate: 100 } }));
  await page.goto('/');
  await expect(page.locator('[data-qa-status]')).toHaveText('Results temporarily unavailable');
  await expect(page.locator('[data-metric="total"]')).toHaveText('—');
});

test('[SEO] metadata, canonical URL and social image are present', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Samuele Iacono.*QA Engineer/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://samiaco99.github.io/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /software quality/);
  expect((await request.get('/og-image.png')).status()).toBe(200);
  expect((await request.get('/sitemap.xml')).status()).toBe(200);
});

test('[Resilience] essential content and navigation work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Samuele Iacono.');
  await expect(page.locator('[data-piano-player]')).toBeHidden();
  await expect(page.locator('[data-piano-fallback]')).toBeVisible();
  await expect(page.locator('[data-piano-fallback]')).toHaveAttribute('controls', '');
  await expect(page.locator('[data-piano-fallback] source')).toHaveAttribute('src', '/media/bach-prelude-c-major.mp4');
  await page.getByRole('link', { name: 'Read Agentic QA Bench case study' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agentic QA Bench');
  await context.close();
});

test('[Navigation] not-found page provides a route home', async ({ page }) => {
  await page.goto('/404/');
  await expect(page.getByRole('heading', { name: 'This page isn’t here.' })).toBeVisible();
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL(/\/$/);
});
