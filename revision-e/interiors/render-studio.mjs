import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = new URL('./', import.meta.url), out = new URL('renders/', root);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const errors = [], traffic = [];
try {
  let page = await browser.newPage({ viewport: { width: Number(process.env.W ?? 2240), height: Number(process.env.H ?? 1400) }, deviceScaleFactor: 1, offline: true });
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', r => { if (/^https?:/.test(r.url())) traffic.push(r.url()); });
  await page.goto(new URL('studio.html?still', root).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true' || window.studioError);
  assert.equal(await page.evaluate(() => window.studioError), undefined, 'Viewer initialization');

  const shots = process.env.SHOTS?.split(',') ?? [
    'exterior', 'overview', 'ground-cut', 'upper-cut',
    'living', 'dining', 'kitchen', 'cooking-run', 'study', 'bath-lower', 'guest', 'mudroom',
    'primary', 'ensuite', 'bedroom-2', 'bedroom-3', 'bedroom-4', 'bath-upper', 'balcony'
  ];
  for (const name of shots) {
    const mode = ['overview', 'ground-cut', 'upper-cut'].includes(name) ? 'whole' : name === 'exterior' ? 'exterior' : 'walk';
    await page.evaluate(([s, m]) => window.interiorStudio.setShot(s, m), [name, mode]);
    const path = fileURLToPath(new URL(`${name}${process.env.PREVIEW ? '.preview' : ''}.jpg`, out));
    await page.screenshot({ path, type: 'jpeg', quality: process.env.PREVIEW ? 85 : 94 });
    console.log('Rendered', name);
  }
  // Also render an evening room-exhibit preview for QA.
  await page.evaluate(() => { window.interiorStudio.setShot('primary', 'exhibit'); window.interiorStudio.setLighting('evening'); });
  await page.screenshot({ path: fileURLToPath(new URL(`primary-exhibit-evening${process.env.PREVIEW ? '.preview' : ''}.jpg`, out)), type: 'jpeg', quality: 92 });

  if (!process.env.PREVIEW) {
    // Release the full-resolution still page before loading the interactive test page.
    await page.close();
    page = await browser.newPage({ viewport: { width: 1280, height: 850 }, offline: true });
    page.on('pageerror', err => errors.push(err.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) traffic.push(r.url()); });
    await page.goto(new URL('studio.html?room=kitchen', root).href, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true');
    assert.equal((await page.evaluate(() => window.interiorStudio.stats())).active, 'kitchen');
    await page.locator('[data-shot="exterior"]').click();
    assert.equal(await page.evaluate(() => window.interiorStudio.stats().mode), 'exterior');
    assert.equal(await page.evaluate(() => window.interiorStudio.stats().exteriorVisible), true);
    assert.equal(await page.evaluate(() => window.interiorStudio.stats().interiorVisible), false);
    const extBox = await page.locator('#stage').boundingBox();
    const extBefore = await page.evaluate(() => window.interiorStudio.stats().camera);
    await page.mouse.move(extBox.x + extBox.width / 2, extBox.y + extBox.height / 2);
    await page.mouse.down(); await page.mouse.move(extBox.x + extBox.width / 2 + 70, extBox.y + extBox.height / 2 + 22, { steps: 6 }); await page.mouse.up();
    assert.notDeepEqual(await page.evaluate(() => window.interiorStudio.stats().camera), extBefore, 'Exterior orbit should work');
    await page.locator('[data-mode="whole"]').click();
    assert.equal(await page.evaluate(() => window.interiorStudio.stats().mode), 'whole');
    await page.locator('[data-shot="kitchen"]').click();
    const stage = await page.locator('#stage').boundingBox();
    const camBefore = await page.evaluate(() => window.interiorStudio.stats().camera);
    await page.mouse.move(stage.x + stage.width / 2, stage.y + stage.height / 2);
    await page.mouse.down(); await page.mouse.move(stage.x + stage.width / 2 + 90, stage.y + stage.height / 2 + 35, { steps: 6 }); await page.mouse.up();
    const camAfter = await page.evaluate(() => window.interiorStudio.stats().camera);
    assert.notDeepEqual(camBefore, camAfter, 'OrbitControls must work inside Room Exhibit mode');
    await page.locator('[data-mode="walk"]').click();
    assert.equal((await page.evaluate(() => window.interiorStudio.stats())).mode, 'walk');
    await page.locator('[data-light="evening"]').click();
    await page.locator('#doors').click();
  }
  assert.deepEqual(errors, []); assert.deepEqual(traffic, []);
  console.log('Offline interactive studio checks passed (Exterior 3D, Orbit in exhibits, Walk mode, Evening lighting, Doors).');
} finally { await browser.close(); }
