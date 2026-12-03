import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests', fullyParallel: true, forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, failOnFlakyTests: !!process.env.CI,
  workers: process.env.CI ? 4 : 4, timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'artifacts/playwright.json' }]],
  use: { baseURL: 'http://127.0.0.1:4321', trace: 'retain-on-failure', screenshot: 'only-on-failure', colorScheme: 'light', reducedMotion: 'reduce' },
  projects: [
    { name: 'chromium', metadata: { browserName: 'chromium' }, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', metadata: { browserName: 'firefox' }, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', metadata: { browserName: 'webkit' }, use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-safari', metadata: { browserName: 'webkit' }, use: { ...devices['iPhone 13'] } },
  ],
  webServer: { command: 'npm run preview', url: 'http://127.0.0.1:4321', reuseExistingServer: !process.env.CI, timeout: 30_000 },
});
