/**
 * Captures real screenshots of the running app (default http://localhost:5173/).
 *   BASE_URL=...  OUT=screenshots  HEADFUL=1 (show the browser)  SOFTWARE_GL=1 (force software WebGL on machines without a GPU)
 * Requires Playwright: npm i -D playwright && npx playwright install chromium
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  try { const req = createRequire(import.meta.url); ({ chromium } = req(req.resolve('playwright', { paths: [process.env.PLAYWRIGHT_PATH || '.'] }))); } catch {
    console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2);
  }
}
const base = process.env.BASE_URL || 'http://localhost:5173/';
const out = process.env.OUT || 'screenshots';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  headless: !process.env.HEADFUL,
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: process.env.SOFTWARE_GL ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [],
});

async function session(name, viewport, touch, steps) {
  const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.waitForSelector('#list .ri', { state: 'attached' });
  await page.waitForTimeout(2500); // let the Earth texture load and the first frames settle
  for (const [file, act] of steps) {
    await act(page);
    await page.waitForTimeout(2800); // camera flights take ~1 s; the globe then eases into its free area
    await page.screenshot({ path: path.join(out, file) });
    console.log('wrote', path.join(out, file));
  }
  await ctx.close();
}

await session('desktop', { width: 1440, height: 900 }, false, [
  ['desktop-globe.png', async () => {}],
  ['desktop-python-record.png', p => p.click('.ri[data-id=python]')],
]);
await session('mobile', { width: 390, height: 844 }, true, [
  ['mobile-globe.png', async () => {}],
  ['mobile-index.png', p => p.tap('#tabs [data-v=index]')],
  ['mobile-python-record.png', p => p.tap('.ri[data-id=python]')],
]);
await browser.close();
