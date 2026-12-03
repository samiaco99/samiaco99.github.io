import { chromium } from '@playwright/test';
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4321/cv/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: 'public/Samuele-Iacono-QA-CV-public.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  console.log('Generated public CV from the reviewed /cv/ page.');
} finally { await browser.close(); }
