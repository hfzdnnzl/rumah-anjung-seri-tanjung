import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, offline: true });
  await page.goto(new URL('index.html', import.meta.url).href, { waitUntil: 'load' });
  const stats = await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) await img.decode();
    return { sheets: document.querySelectorAll('.sheet').length, images: document.images.length };
  });
  assert.deepEqual(stats, { sheets: 8, images: 22 });
  await page.pdf({ path: fileURLToPath(new URL('Rumah-Anjung-Seri-Tanjung-Revision-E.pdf', import.meta.url)), printBackground: true, preferCSSPageSize: true });
  console.log(`Built Revision E design book: ${stats.sheets} pages, ${stats.images} verified images.`);
} finally { await browser.close(); }
