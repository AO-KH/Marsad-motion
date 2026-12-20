/* Checks for "How Marsad works" (Playwright). Build first: python3 tools/make_demo.py marsad-how-it-works
   usage: node films/marsad-how-it-works/check.js [group ...]      (default: all)
          node films/marsad-how-it-works/check.js --print-cuts     (window.CUTS as seconds, for tools/qa.py)
   Fixed values come from the spec (SPEC); only builder-chosen beats are read from window.TIMING. */
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.resolve(DIR, '..', '..');
const PAGE = path.join(ROOT, 'build', 'marsad-how-it-works-16x9.html');
const B = k => k * 60 / 115;
const eq = (a, b) => assert.deepStrictEqual(a, b);
const ok = (c, m) => assert.ok(c, m);
const longestRun = bools => { let best = 0, run = 0; for (const b of bools) { run = b ? run + 1 : 0; if (run > best) best = run; } return best; };

// the spec's fixed values (§5.1, §5.7). Task 3 adds SPEC.copy.
const SPEC = {
  music: { file: 'fit/lightbeats-joyful-rhythm-walk-funk.mp3', bpm: 115, downbeat: 0.538,
    edit: [[0, 16], [8, 16], [16, 48], [64, 96], [48, 64], [64, 76]], fade_out: 2.4, true_peak: -3 },
  sfx: [
    { type: 'swoosh', beat: 24, gain: -3, seed: 61, dur: 1.4, rise: 0.75, f1: 4200, body: 0.6, pan0: 0, pan1: 0, width: 0.55 },
    { file: 'fit/sfx/cinematic-start-dsm.wav', beat: 24, gain: -4 },
    { type: 'swoosh', beat: 57, gain: -6, seed: 64, f1: 3000, body: 0.6, pan0: 0.3, pan1: -0.3 },
    { type: 'swoosh', beat: 87, gain: -6, seed: 67, f1: 3000, body: 0.7, f2: 1200, pan0: -0.3, pan1: 0.3 },
    { type: 'swoosh', beat: 104, gain: -2, seed: 69, dur: 1.4, rise: 0.75, f1: 4200, body: 0.6, pan0: 0, pan1: 0, width: 0.55 },
    { file: 'fit/sfx/cinematic-wake-dsm.wav', beat: 104, gain: -2 },
  ],
  cuts: [32, 38, 44, 50, 56, 62, 70, 76, 84, 90, 96, 104],
};

const checks = [];
const check = (group, name, fn) => checks.push({ group, name, fn });

// seek to t and run fn(arg) in the page
const at = async (page, t, fn, arg) => page.evaluate(([t, src, arg]) => { window.SEEK(t); return (0, eval)('(' + src + ')')(arg); }, [t, fn.toString(), arg]);
// seek t0, t0+step, … up to t1 and run fn(arg) at each, in one call; returns the results
const sweep = async (page, t0, t1, step, fn, arg) => page.evaluate(([t0, t1, step, src, arg]) => {
  const f = (0, eval)('(' + src + ')'), out = [];
  for (let i = 0; t0 + i * step <= t1 + 1e-9; i++) { window.SEEK(t0 + i * step); out.push(f(arg)); }
  return out;
}, [t0, t1, step, fn.toString(), arg]);

// helpers installed in the page
const PAGE_HELPERS = () => {
  window.__vis = el => {
    if (!el) return 0;
    let o = 1;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity);
    }
    return o;
  };
  window.__words = el => el ? [...el.querySelectorAll('.en .w')].map(w => w.textContent).join(' ') : '';
};

/* ---------------- config, cuts, label, scale (Task 1) ---------------- */
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 60.5); eq(j.formats, ['16x9']); eq(j.music, SPEC.music);
  eq(j.sfx, SPEC.sfx); eq(j.sfx_level, -23);
});
check('config', 'page', async page => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm]), [60.5, 115]);
  ok(await page.evaluate(() => document.fonts.check('500 40px PlexAR') && document.fonts.check('500 76px Inter')));
});
check('cuts', 'on the beats', async page => {
  const ks = (await page.evaluate(() => window.CUTS)).map(c => c * 115 / 60);
  ok(ks.every(k => Math.abs(k - Math.round(k)) < 1e-6));
  eq(ks.map(Math.round), SPEC.cuts);
});
check('label', 'sample data through the app shots', async page => {
  const v = await sweep(page, B(31), B(97), 0.25, () => __vis(document.querySelector('.rx-label')));
  v.forEach((x, i) => {
    const t = B(31) + i * 0.25;
    if (t >= B(32) + 0.1 && t <= B(96) - 0.1) ok(x >= 0.9, `label hidden at ${t.toFixed(2)} s`);
    if (t < B(32) - 0.1 || t > B(96) + 0.6) ok(x < 0.02, `label shown at ${t.toFixed(2)} s`);
  });
});
check('scale', 'no image past its capture', async page => {      // Review Focus 3
  const bad = await sweep(page, 0, 60.5, 0.1, () => [...document.querySelectorAll('[data-ppx]')]
    .filter(e => __vis(e) > 0.01 && e.getBoundingClientRect().width > e.dataset.w * e.dataset.ppx * 1.04)
    .map(e => e.style.backgroundImage));
  eq(bad.flat(), []);
});

/* ---------------- runner ---------------- */
(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('file://' + PAGE);
  await page.waitForFunction('typeof window.SEEK === "function"');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(PAGE_HELPERS);
  if (args.includes('--print-cuts')) {
    console.log((await page.evaluate(() => window.CUTS)).map(c => c.toFixed(3)).join(','));
    await browser.close(); return;
  }
  const groups = args.length ? args : ['all'];
  let fails = 0;
  for (const c of checks) {
    if (!groups.includes('all') && !groups.includes(c.group)) continue;
    try { await c.fn(page); console.log(`PASS ${c.group}/${c.name}`); }
    catch (e) { fails++; console.log(`FAIL ${c.group}/${c.name}: ${String(e.message).split('\n')[0]}`); }
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
