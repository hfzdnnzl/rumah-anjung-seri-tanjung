import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const folder = new URL('.', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const W = Number(process.env.W || 3200), H = Number(process.env.H || 2000);
const shots = process.env.SHOTS?.split(',') || ['hero', 'front', 'serambi', 'rear', 'high', 'left', 'right'];
const name = { hero: '01-hero-exterior', front: '02-front-elevation', serambi: '03-open-serambi', rear: '04-rear-exterior', high: '05-roof-overview', left: '06-left-layar', right: '07-right-layar' };
const errors = [], traffic = [];
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, offline: true });
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) traffic.push(req.url()); });
  await page.goto(new URL('index.html?still', folder).href, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true' || window.revisionError);
  assert.equal(await page.evaluate(() => window.revisionError), undefined, 'WebGL initialization error');
  console.log('WebGL stats:', await page.evaluate(() => window.revisionE.stats()));
  for (const shot of shots) {
    await page.evaluate(s => { window.revisionE.setShot(s); window.revisionE.render(); }, shot);
    const ext = process.env.PREVIEW ? '.preview.png' : '.png';
    await page.screenshot({ type: 'png', path: fileURLToPath(new URL(name[shot] + ext, folder)) });
    console.log('Captured', name[shot] + ext, W, H);
  }
  if (process.env.PREVIEW) { assert.deepEqual(errors, []); assert.deepEqual(traffic, []); }
  else {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(new URL('index.html', folder).href, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true' || window.revisionError);
    assert.equal(await page.evaluate(() => window.revisionError), undefined);
    await page.getByRole('button', { name: 'Front elevation' }).click();
    assert.equal(await page.getByRole('button', { name: 'Front elevation' }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Landscape' }).click();
    assert.equal(await page.evaluate(() => window.revisionE.stats().includeSite), false);
    await page.getByRole('button', { name: 'Rear angle' }).click();
    const before = await page.evaluate(() => window.revisionE.stats().camera);
    await page.mouse.move(650, 400); await page.mouse.down(); await page.mouse.move(761, 421, { steps: 9 }); await page.mouse.up();
    const after = await page.evaluate(() => window.revisionE.stats().camera);
    assert.notDeepEqual(before, after, 'Orbit drag should move the camera');
    assert.equal(await page.evaluate(() => window.revisionE.stats().active), 'rear');
    assert.deepEqual(errors, []); assert.deepEqual(traffic, []);
    console.log('Verified file:// exterior viewer offline.');
  }
} finally { await browser.close(); }
