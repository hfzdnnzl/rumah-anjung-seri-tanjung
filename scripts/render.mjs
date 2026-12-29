import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve('renders');
mkdirSync(OUT, { recursive: true });
const W = Number(process.env.W || 2560), H = Number(process.env.H || 1440);
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('pageerror', err => console.log('[pageerror]', err.message));
page.on('console', msg => { if (msg.type() === 'error') console.log('[console]', msg.text()); });
console.log('Loading model…');
await page.goto('http://127.0.0.1:4173/?ui=0', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__ready === true || window.__error, { timeout: 240000 });
const err = await page.evaluate(() => window.__error || null);
if (err) throw new Error(err);
await page.waitForTimeout(700);
await page.evaluate(() => window.__viewer.pause());
await page.evaluate(() => window.__viewer.setTimeOfDay('day'));

const shots = [
  ['01-hero-exterior', { preset: 'exterior' }],
  ['02-front-elevation', { preset: 'front' }],
  ['03-rear-exterior', { preset: 'rear' }],
  ['04-aerial', { view: { pos: [25.5, 27.5, -34.0], target: [-0.6, 2.8, 5.0], fov: 38, lighting: 'dayFront' } }],
  ['05-carved-gable-detail', { view: { pos: [8.6, 4.3, -13.4], target: [0.0, 6.3, -2.0], fov: 37, lighting: 'dayFront' } }],
  ['06-great-hall', { preset: 'hall' }],
  ['07-dining-and-kitchen', { preset: 'dining' }],
  ['08-master-suite', { preset: 'master' }],
  ['09-study-library', { preset: 'study' }],
  ['10-family-loft', { preset: 'loft' }],
  ['11-ground-floor-3d-plan', { preset: 'ground' }],
  ['12-upper-floor-3d-plan', { preset: 'upper' }],
  ['13-dusk-exterior', { preset: 'exterior', dusk: true }]
];

for (const [name, cfg] of shots) {
  if (cfg.dusk) {
    await page.evaluate(() => { window.__viewer.setTimeOfDay('dusk'); window.__viewer.setShot('exterior', { instant: true }); });
  } else {
    if (await page.evaluate(() => window.__viewer.pause)) { /* noop */ }
    await page.evaluate(() => window.__viewer.setTimeOfDay('day'));
    if (cfg.preset) await page.evaluate((p) => window.__viewer.setShot(p, { instant: true }), cfg.preset);
    else await page.evaluate((v) => window.__viewer.setView(v), cfg.view);
  }
  await page.waitForTimeout(cfg.preset === 'ground' || cfg.preset === 'upper' ? 550 : 450);
  await page.evaluate(() => window.__viewer.renderOnce());
  const file = `${OUT}/${name}.jpg`;
  await page.screenshot({ path: file, type: 'jpeg', quality: 93 });
  console.log('saved', name);
}
// Also save a PNG of the hero for inline use / cover
await page.evaluate(() => { window.__viewer.setTimeOfDay('day'); window.__viewer.setShot('exterior', { instant: true }); });
await page.waitForTimeout(450);
await page.evaluate(() => window.__viewer.renderOnce());
await page.screenshot({ path: `${OUT}/01-hero-exterior.png`, type: 'png' });
await browser.close();
console.log('done');
