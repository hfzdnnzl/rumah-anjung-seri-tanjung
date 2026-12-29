import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
mkdirSync('book/qa', { recursive: true });
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 1.5 });
page.on('pageerror', err => console.log('[pageerror]', err.message));
page.on('requestfailed', req => console.log('[failed]', req.url()));
await page.goto('http://127.0.0.1:4173/book/design-book.html', { waitUntil: 'load' });
await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }))); });
await page.waitForTimeout(500);
const pages = await page.locator('.page').count();
console.log('pages:', pages);
for (let i = 0; i < pages; i++) {
  const el = page.locator('.page').nth(i);
  await el.screenshot({ path: resolve(`book/qa/page-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 86 });
}
await page.pdf({ path: resolve('Rumah-Besar-Seri-Tanjung-Design-Book.pdf'), format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
console.log('PDF written');
await browser.close();
