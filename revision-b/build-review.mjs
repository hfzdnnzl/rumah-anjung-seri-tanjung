import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const browser = await chromium.launch({
  ...(process.platform === 'darwin' ? { channel: 'chrome' } : {}),
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1330, height: 900 } });
  await page.goto(new URL('./index.html', import.meta.url).href, { waitUntil: 'load' });
  const resources = await page.evaluate(async () => {
    await document.fonts.ready;
    for (const img of document.images) {
      img.loading = 'eager';
      await img.decode();
    }
    return { images: document.images.length, title: document.title };
  });
  if (resources.images !== 2) throw new Error('Expected both the hero and the plan sheet');
  await page.pdf({
    path: fileURLToPath(new URL('./Rumah-Kayu-Seri-Tanjung-Revision-B.pdf', import.meta.url)),
    printBackground: true,
    preferCSSPageSize: true,
  });
  console.log(`Built ${resources.title} with ${resources.images} validated images.`);
} finally {
  await browser.close();
}
