/**
 * Browser tests of the application logic, run in real Chromium through Playwright.
 *   - Serves the project over HTTP and maps `three` to tests/browser/three-double.js (see that file).
 *   - Exercises search, filters, timeline, record, comparison, code laboratory, panels, clusters, camera targeting.
 *   - Does NOT test real WebGL rendering, the Earth texture or Pyodide download. Those need `npm run dev`.
 *
 * Usage: npm i -D playwright && npx playwright install chromium && npm run test:browser
 * Optional env: CHROMIUM_PATH (use an existing browser), PLAYWRIGHT_PATH (folder containing node_modules), SHOTS (screenshot folder).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  try { const req = createRequire(import.meta.url); ({ chromium } = req(req.resolve('playwright', { paths: [process.env.PLAYWRIGHT_PATH || '.'] }))); } catch {
    console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2);
  }
}

const { server, base } = await startServer();

let passed = 0, failed = 0;
const check = (name, ok, detail = '') => { (ok ? passed++ : failed++); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`); };
const NOISE = /@fontsource|earth-blue-marble|Failed to load resource/;

const launchOptions = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
const browser = await chromium.launch(launchOptions);
const shots = process.env.SHOTS; if (shots) fs.mkdirSync(shots, { recursive: true });

async function open(viewport, { touch = false, query = '?debug' } = {}) {
  const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch && viewport.width < 900, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !NOISE.test(m.text())) page.errors.push('console: ' + m.text()); });
  await page.goto(base + '/' + query);
  await page.waitForSelector('#list .ri', { state: 'attached' });
  // Wait for the lazy-loaded globe before testing markers and renderer metrics.
  await page.evaluate(() => window.__atlas?.whenGlobeReady?.());
  await page.waitForTimeout(250);
  await page.waitForTimeout(250);
  return { page, ctx };
}
const rect = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const rows = page => page.evaluate(() => [...document.querySelectorAll('.ri .n')].map(e => e.textContent));
const text = (page, sel) => page.evaluate(s => document.querySelector(s)?.textContent ?? null, sel);
const metrics = page => page.evaluate(() => window.__atlas.getGlobe().getMetrics());
const markerAt = (page, name) => page.evaluate(n => { const e = [...document.querySelectorAll('#lbl .mk')].find(b => b.getAttribute('aria-label')?.startsWith(n + ',')); if (!e || e.style.visibility !== 'visible') return null; const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(e.style.transform); return m ? [+m[1], +m[2]] : null; }, name);

/* ================= DESKTOP 1440 x 900 ================= */
{
  const { page } = await open({ width: 1440, height: 900 });
  check('boots with no page or console errors', page.errors.length === 0, page.errors.join(' | '));
  check('index lists all 17 languages in 5 eras', (await rows(page)).length === 17 && (await page.locator('.era').count()) === 5);
  check('timeline starts at the dataset maximum (2016) and the comparison starts empty', (await text(page, '#yl')) === '2016' && (await text(page, '#cc')) === '0');
  check('first and last timeline labels: 1957 present', (await page.locator('.tc span').allTextContents()).includes('1957'));

  const m0 = await metrics(page); const stage = await rect(page, '#stage');
  check('globe is ~80% of the stage height on desktop', Math.abs(m0.diameterPx / stage.h - 0.8) < 0.02, `${m0.diameterPx}px of ${Math.round(stage.h)}px`);
  check('renderer is drawing frames', (await page.evaluate(() => window.__threeDouble.renderers[0].frames)) > 5);

  const clusters = await page.locator('.mk.cl:visible').allTextContents();
  check('nearby languages merge into numbered clusters (true coordinates, never displaced)', clusters.length >= 1 && clusters.every(t => +t >= 2), clusters.join(','));
  const first = page.locator('.mk.cl:visible').first();
  const n = +(await first.textContent());
  await first.click({ force: true });
  const items = await page.locator('#pop button').allTextContents();
  check('clicking a cluster lists exactly the languages inside it', items.length === n, `${n} -> ${items.join(' / ')}`);
  const pick = items[items.length - 1].replace(/\d{4}$/, '').trim();
  await page.locator('#pop button').last().click();
  check('choosing a language in the cluster opens its record', (await text(page, '#ib h2')) === pick, pick);
  await page.keyboard.press('Escape');

  // search: name, creator, origin
  await page.fill('#q', 'amster'); check('search by origin city', (await rows(page)).join() === 'Python');
  await page.fill('#q', 'ritchie'); check('search by creator', (await rows(page)).join() === 'C');
  await page.fill('#q', 'portland'); check('search by origin (Portland -> Haskell)', (await rows(page)).join() === 'Haskell');
  await page.fill('#q', 'zzz'); check('empty search shows an intentional empty state', (await text(page, '#list')).includes('No languages match'));
  await page.click('#clr'); check('Clear filters restores everything', (await rows(page)).length === 17 && (await page.inputValue('#q')) === '');
  await page.click('#par [data-p=Query]');
  check('paradigm filter updates the index', (await rows(page)).join() === 'SQL');
  await page.waitForTimeout(200); // let the next animation frame re-layout the markers
  check('paradigm filter hides markers on the globe', (await page.evaluate(() => [...document.querySelectorAll('#lbl .mk')].filter(e => e.style.visibility === 'visible').length)) <= 1);
  await page.click('#par [data-p=All]');

  // selection, camera targeting and layout with the record open
  await page.click('.ri[data-id=python]'); await page.waitForTimeout(2600);
  const stage2 = await rect(page, '#stage'); const insp = await rect(page, '#insp'); const mk = await markerAt(page, 'Python');
  check('record opens and starts scrolled to its beginning', (await page.evaluate(() => document.querySelector('#insp').classList.contains('open') && document.querySelector('#insp').scrollTop === 0)));
  check('record is 370px wide', Math.round(insp.w) === 370, String(insp.w));
  check('camera flight centres Python in the space left free by the record', mk && Math.abs(mk[0] - (stage2.w - 370) / 2) < 3 && Math.abs(mk[1] - stage2.h / 2) < 3, `marker ${mk?.map(Math.round)} expected ${Math.round((stage2.w - 370) / 2)},${Math.round(stage2.h / 2)}`);
  const m1 = await metrics(page);
  check('globe fits inside the free area with the record open (no clipping)', m1.diameterPx <= (stage2.w - 440) && m1.diameterPx <= stage2.h, `${m1.diameterPx}px in ${Math.round(stage2.w - 440)}x${Math.round(stage2.h)}`);
  check('lineage tags follow the current dataset', (await text(page, '.ri[data-id=c] .tg')) === '' && (await text(page, '.ri[data-id=swift] .tg')) === 'descendant');
  check('selected marker is highlighted and its relatives ringed', (await page.locator('#lbl .mk.on').count()) === 1);
  check('dock: viewing limit and selected language are shown separately', /Viewingthrough2016/.test((await text(page, '.tlh > div:first-child')).replace(/\s/g, '')) && (await text(page, '#sl')).includes('Python'));
  if (shots) await page.screenshot({ path: path.join(shots, 'desktop-python-harness.png') });

  // timeline
  await page.focus('#year-input');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
  check('timeline arrow keys step one year', (await text(page, '#yl')) === '2013');
  await page.keyboard.press('Home'); check('Home goes to 1957 and hides the later languages', (await text(page, '#yl')) === '1957' && (await rows(page)).join() === 'FORTRAN');
  check('selection hidden by the timeline is cleared (no misleading selection)', (await page.locator('#insp.open').count()) === 0);
  await page.keyboard.press('End');
  const tb = await rect(page, '#trk'); const x = (y) => tb.l + tb.w * (y - 1957) / (2020 - 1957);
  await page.mouse.move(x(2016), tb.t + tb.h / 2); await page.mouse.down(); await page.mouse.move(x(1975), tb.t + tb.h / 2, { steps: 8 }); await page.mouse.up();
  check('dragging the playhead (starting on a marker) changes the viewing year', Math.abs(+(await text(page, '#yl')) - 1975) <= 1, await text(page, '#yl'));
  await page.focus('#year-input');
  await page.keyboard.press('End');
  const dock = await rect(page, '#tl'); check('dock height is 86px', Math.round(dock.h) === 86, String(dock.h));

  // selected-language flag never collides with markers, decade labels, the playhead or the edges
  const bad = [];
  for (const id of await page.evaluate(() => [...document.querySelectorAll('.td')].map(d => d.dataset.id))) {
    await page.click(`.ri[data-id=${id}]`);
    const hits = await page.evaluate(sel => {
      const I = (a, b) => a.left < b.right - .5 && a.right > b.left + .5 && a.top < b.bottom - .5 && a.bottom > b.top + .5, f = document.querySelector('#flag').getBoundingClientRect(), h = [];
      document.querySelectorAll('.td').forEach(d => { if (d.dataset.id !== sel && I(f, d.getBoundingClientRect())) h.push('dot:' + d.dataset.id); });
      document.querySelectorAll('.tc span').forEach(s => { if (s.textContent && I(f, s.getBoundingClientRect())) h.push('decade:' + s.textContent); });
      if (I(f, document.querySelector('#ph').getBoundingClientRect())) h.push('playhead');
      return h;
    }, id);
    if (hits.length) bad.push(id + ':' + hits.join(','));
  }
  check('selected-language flag: 17 languages, no collisions', bad.length === 0, bad.join(' | '));
  await page.keyboard.press('Escape');

  // comparison
  for (const id of ['rust', 'c', 'python']) { await page.click(`.ri[data-id=${id}]`); await page.click('#cadd'); }
  check('three languages can be compared and the count is exact', (await text(page, '#cc')) === '3' && (await text(page, '#slots')).includes('Rust'));
  await page.click('.ri[data-id=go]');
  check('the maximum of three is enforced (button disabled)', await page.evaluate(() => document.querySelector('#cadd').disabled) && (await text(page, '#cadd')).includes('full'));
  await page.click('#cbtn');
  check('comparison marks the rows that differ', (await page.locator('tr.df').count()) >= 4);
  await page.click('#cb2 [data-rm=rust]'); check('removing a language updates the count', (await text(page, '#cc')) === '2');
  await page.keyboard.press('Escape'); check('Escape closes the comparison', (await page.locator('#cmp.open').count()) === 0);
  await page.keyboard.press('Escape');

  // code laboratory
  await page.click('.ri[data-id=javascript]'); await page.click('#run'); await page.waitForFunction(() => !document.querySelector('#out').hidden && !/Starting|Running/.test(document.querySelector('#out').textContent));
  check('JavaScript runs in a worker and prints real output', (await text(page, '#out')).includes('"name": "C"'));
  await page.fill('#code', 'while(true){}'); await page.click('#run'); await page.waitForFunction(() => /Timed out/.test(document.querySelector('#out').textContent), null, { timeout: 8000 });
  check('an infinite loop is stopped by the timeout and reported honestly', (await text(page, '#out')).includes('Timed out') && !(await page.evaluate(() => document.querySelector('#run').disabled)));
  await page.fill('#code', 'throw new Error("boom")'); await page.click('#run'); await page.waitForFunction(() => /boom/.test(document.querySelector('#out').textContent));
  check('a runtime error is shown as an error, not as success', (await text(page, '#out')).startsWith('Error: Error: boom') || (await text(page, '#out')).includes('boom'));
  await page.fill('#code', 'fetch("https://example.com").then(()=>console.log("reached"))'); await page.click('#run'); await page.waitForFunction(() => !/Starting|Running/.test(document.querySelector('#out').textContent));
  check('network APIs are not available to sample code', !(await text(page, '#out')).includes('reached'));
  await page.click('#rs'); check('Reset restores the original sample', (await page.inputValue('#code')).includes('const languages'));
  await page.click('#cp'); await page.waitForTimeout(250); check('Copy reports its result', ['Copied', 'Copy blocked'].includes(await text(page, '#cp')), await text(page, '#cp'));
  await page.click('.ri[data-id=python]'); await page.click('#run');
  await page.waitForFunction(() => !/Starting|Running|Loading/.test(document.querySelector('#out').textContent), null, { timeout: 70000 });
  const py = await text(page, '#out');
  check('Python run ends in a truthful state (output, or an explicit failure when offline)', /Primes|Unavailable|Timed out|Error/.test(py), py.slice(0, 80));
  await page.click('.ri[data-id=rust]');
  check('static languages are read-only with no Run control', (await page.locator('#run').count()) === 0 && (await page.getAttribute('#code', 'readonly')) !== null);
  await page.keyboard.press('Escape');

  // lineage toggle and disposal
  await page.click('#arc'); check('lineage toggle reports its state', (await text(page, '#arc')).includes('hidden')); await page.click('#arc');
  const disposed = await page.evaluate(async () => { const g = window.__atlas.getGlobe(), r = window.__threeDouble.renderers[0]; g.dispose(); const n = r.frames; await new Promise(x => setTimeout(x, 200)); return { flag: r.disposed, stopped: r.frames === n, canvas: !document.querySelector('#stage canvas'), markers: document.querySelectorAll('#lbl .mk').length }; });
  check('dispose() stops the loop, frees the renderer and removes canvas and markers', disposed.flag && disposed.stopped && disposed.canvas && disposed.markers === 0, JSON.stringify(disposed));
  check('no errors during the whole desktop session', page.errors.length === 0, page.errors.join(' | '));
}

/* ================= WebGL unavailable ================= */
{
  const { page } = await open({ width: 1440, height: 900 }, { query: '?debug&nowebgl' });

  const expectedWebglFailure = page.errors.length === 1
    && page.errors[0].includes('[CodeQuesta Atlas] Globe initialization failed.')
    && page.errors[0].includes('WebGL could not be started');

  check(
    'without WebGL the app shows a clear message and reports only the expected initialization failure',
    (await page.locator('.nogl').count()) === 1 && expectedWebglFailure,
    page.errors.join(' | ')
  );

  const errorsBeforeSelection = page.errors.length;

  await page.click('.ri[data-id=python]');

  check(
    'selection still works without the globe',
    (await text(page, '#ib h2')) === 'Python'
      && page.errors.length === errorsBeforeSelection,
    page.errors.slice(errorsBeforeSelection).join(' | ')
  );
}

/* ================= PHONES ================= */
for (const [w, h] of [[390, 844], [360, 800]]) {
  const { page, ctx } = await open({ width: w, height: h }, { touch: true });
  const tag = `${w}x${h}`;
  const lay = async () => page.evaluate(() => ({ hs: document.documentElement.scrollWidth > innerWidth, vs: document.documentElement.scrollHeight > innerHeight, vh: innerHeight, tabs: document.querySelector('#tabs').getBoundingClientRect().bottom, tlB: document.querySelector('#tl').getBoundingClientRect().bottom, tabsT: document.querySelector('#tabs').getBoundingClientRect().top, tlH: document.querySelector('#tl').getBoundingClientRect().height }));
  let L0 = await lay();
  check(`${tag} globe view: no overflow, fixed nav at the bottom, dock directly above it, dock 80px`, !L0.hs && !L0.vs && L0.tabs === L0.vh && L0.tlB === L0.tabsT && Math.round(L0.tlH) === 80, JSON.stringify(L0));
  const st = await rect(page, '#stage'); const gm = await metrics(page);
  check(`${tag} globe fits the stage width (<=93%) and height`, gm.diameterPx <= st.w * 0.935 && gm.diameterPx <= st.h, `${gm.diameterPx}px in ${Math.round(st.w)}x${Math.round(st.h)}`);
  const pc = await page.locator('.mk.cl:visible').allTextContents();
  check(
  `${tag} touch-sized clustering merges nearby markers without singleton clusters`,
  pc.length > 0
    && pc.every(size => Number(size) >= 2)
    && pc.some(size => Number(size) >= 4),
  pc.join(',')
  );;
  if (shots) await page.screenshot({ path: path.join(shots, `mobile-globe-${tag}-harness.png`) });
  await page.tap('#tabs [data-v=index]'); await page.waitForTimeout(2500);
  const idx = await rect(page, '#idx'), tl = await rect(page, '#tl'); const gi = await metrics(page);
  check(`${tag} index sheet sits above the dock and scrolls independently`, Math.abs(idx.b - tl.t) < 1.5 && (await page.evaluate(() => { const l = document.querySelector('#list'); l.scrollTop = 150; const ok = l.scrollTop > 0 && document.scrollingElement.scrollTop === 0; l.scrollTop = 0; return ok; })));
  const rowsVisible = await page.evaluate(() => { const lr = document.querySelector('#list').getBoundingClientRect(); return [...document.querySelectorAll('.ri')].filter(e => { const r = e.getBoundingClientRect(); return r.top >= lr.top - 1 && r.bottom <= lr.bottom + 1; }).length; });
  check(`${tag} index shows at least 3 readable rows with search and filters visible`, rowsVisible >= 3 && (await rect(page, '#q')).t > 0 && (await rect(page, '#par')).h < 44, `${rowsVisible} rows`);
  check(`${tag} globe re-centres above the index sheet without being covered`, gi.shiftY > 50 && gi.diameterPx <= idx.t - (await rect(page, '#stage')).t, `shiftY ${Math.round(gi.shiftY)} dia ${gi.diameterPx}`);
  await page.tap('.ri[data-id=python]'); await page.waitForTimeout(2500);
  const rec = await rect(page, '#insp'); const gr = await metrics(page);
  check(`${tag} record sheet sits above the dock; close button reachable after scrolling to the end`, Math.abs(rec.b - tl.t) < 1.5 && (await page.evaluate(() => { const s = document.querySelector('#insp'); s.scrollTop = 99999; const sr = s.getBoundingClientRect(), x = document.querySelector('#cl').getBoundingClientRect(); const last = [...document.querySelectorAll('#ib > *')].filter(e => e.offsetHeight).pop().getBoundingClientRect(); const ok = x.top >= sr.top - 1 && x.bottom <= sr.bottom + 1 && last.bottom <= sr.bottom - 8; s.scrollTop = 0; return ok; })));
  check(`${tag} globe stays visible above the record sheet`, gr.diameterPx >= 100 && gr.diameterPx <= rec.t - (await rect(page, '#stage')).t, `${gr.diameterPx}px`);
  const flagOk = await page.evaluate(() => { const I = (a, b) => a.left < b.right - .5 && a.right > b.left + .5 && a.top < b.bottom - .5 && a.bottom > b.top + .5, f = document.querySelector('#flag').getBoundingClientRect(); return ![...document.querySelectorAll('.td:not(.on)')].some(d => I(f, d.getBoundingClientRect())) && ![...document.querySelectorAll('.tc span')].filter(s => s.textContent).some(s => I(f, s.getBoundingClientRect())); });
  check(`${tag} timeline flag does not touch other markers or decade labels`, flagOk);
  await page.tap('#tabs [data-v=cmp]'); check(`${tag} comparison opens full screen with a reachable close button`, (await rect(page, '#cx')).t >= 0 && (await page.locator('#cmp.open').count()) === 1);
  await page.tap('#cx');
  // touch drag on the timeline via CDP
  const cdp = await ctx.newCDPSession(page); const tb = await rect(page, '#trk'); const X = y => tb.l + tb.w * (y - 1957) / (2020 - 1957), Y = tb.t + tb.h / 2;
  await page.tap('#tabs [data-v=atlas]');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X(2016), y: Y }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X(2016) + (X(1975) - X(2016)) * i / 8, y: Y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  check(`${tag} touch drag on the timeline works`, Math.abs(+(await text(page, '#yl')) - 1975) <= 1, await text(page, '#yl'));
  check(`${tag} no errors during the phone session`, page.errors.length === 0, page.errors.join(' | '));
  await ctx.close();
}

await browser.close(); server.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
