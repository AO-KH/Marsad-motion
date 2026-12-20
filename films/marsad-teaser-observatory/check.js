/* Checks for the Marsad teaser "The Observatory" (Playwright). Build first: python3 tools/make_demo.py marsad-teaser-observatory
   usage: node films/marsad-teaser-observatory/check.js [--format 9x16|16x9] [group ...]   (default: both formats, every group)
   Fixed values come from the spec and the plan (SPEC). Everything that moves on the canvas is a pure function of t on
   window.SKY, so these checks read the same numbers the painter draws. */
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.resolve(DIR, '..', '..');
const SLUG = 'marsad-teaser-observatory';
// the music of the user's clip (2026-12-20): 158.66 BPM, a downbeat at 0.028 s in the track, played from 4.44 s, so the
// film's first downbeat is at (0.028 - 4.44) mod one bar = 0.12601 s
const PH = 0.12601, MB = 60 / 158.66;
const B = k => PH + k * MB;
const LAST = 15 - 1 / 30;
const SIZE = { '16x9': [1920, 1080], '9x16': [1080, 1920] };
const SAFE = { '16x9': [54, 54, 1866, 1026], '9x16': [90, 250, 990, 1520] };      // x0, y0, x1, y1
const LAYOUT = { '16x9': { MK: [960, 500], conBand: [300, 700] }, '9x16': { MK: [540, 880], conBand: [520, 1090] } };
const eq = (a, b) => assert.deepStrictEqual(a, b);
const ok = (c, m) => assert.ok(c, m);
const longestRun = bools => { let best = 0, run = 0; for (const b of bools) { run = b ? run + 1 : 0; if (run > best) best = run; } return best; };

const T = { sky: { in: [0, 4.5] }, blink: { peaks: [7.5, 8.25, 10.5, 11.25, 13.5, 14.25, 16.5, 17.25], steady: [19, 20] },
  line1: { at: 7.5, out: 16 }, ring: { in: 13, rest: 19 }, con: { at: 20, step: 0.6, each: 1.25 },
  line2: { at: 20, out: 28.5 }, mark: { hit: 24, land: [24, 25.5] }, end: { url: 28, fade: [24, 26] } };
const SPEC = {
  music: { file: 'fit/marsad-teaser-music.wav', bpm: 158.66, downbeat: 0.028, start: 4.44, fade_in: 1.5, fade_out: 1.6, true_peak: -3 },
  sfx: [{ type: 'swoosh', beat: 19, gain: -19, seed: 71, dur: 0.9, rise: 0.7, f0: 400, f1: 2400, f2: 700, body: 0.35, pan0: 0, pan1: 0, width: 0.4 }],
  timing: T,
  copy: { l1: { en: 'Something just changed.', g: [], d: [], ar: 'شيء تغيّر للتو.', k0: T.line1.at, k1: T.line1.out },
          l2: { en: 'Marsad saw it.', g: ['saw', 'it.'], d: [], ar: 'مرصد رآه.', k0: T.line2.at, k1: T.line2.out } },
  banned: ['real time', 'executed', 'purchase order', 'forecast', 'sovereign', 'pdpl', 'unhackable', 'blockchain', 'certified',
    'how it works', 'step', 'steps', 'ai', 'الوقت الفعلي', 'أمر شراء', 'تنبؤ', 'سيادي', 'كيف يعمل', 'الخطوة', 'الخطوات', 'الذكاء الاصطناعي'],
};

const checks = [];
const check = (group, name, fn) => checks.push({ group, name, fn });

// seek to t and run fn(arg) in the page (window.__t = t)
const at = async (page, t, fn, arg) => page.evaluate(([t, src, arg]) => { window.SEEK(t); window.__t = t; return (0, eval)('(' + src + ')')(arg); }, [t, fn.toString(), arg]);
// seek t0, t0+step, … up to t1 and run fn(arg) at each, in one call (window.__t = each time); returns the results
const sweep = async (page, t0, t1, step, fn, arg) => page.evaluate(([t0, t1, step, src, arg]) => {
  const f = (0, eval)('(' + src + ')'), out = [];
  for (let i = 0; t0 + i * step <= t1 + 1e-9; i++) { const t = t0 + i * step; window.SEEK(t); window.__t = t; out.push(f(arg)); }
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

/* ---------------- config, no UI, banned words, safe area (Task 1) ---------------- */
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 15); eq(j.formats, ['9x16', '16x9']); eq(j.music, SPEC.music); eq(j.sfx, SPEC.sfx); eq(j.sfx_level, -23);
});
check('config', 'page', async (page, fmt) => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm, DEMO.phase, window.CUTS, window.TIMING, M.W, M.H]), [15, SPEC.music.bpm, PH, [], SPEC.timing, ...SIZE[fmt]]);
  ok(await page.evaluate(() => document.fonts.check("500 40px PlexAR") && document.fonts.check("500 76px Inter")));
});
check('noui', 'no app image, plate or cursor', async page => {        // Review Focus 5
  const bad = await sweep(page, 0, LAST, 0.25, () => [...document.querySelectorAll('*')].filter(e => __vis(e) > 0.01 && (
    /pages\//.test(getComputedStyle(e).backgroundImage) || (e.tagName === 'IMG' && !/assets_logo_m\.png$/.test(e.src)) ||
    e.matches('.rx-part, .rx-sub, .jp-cursor, .jp-shot'))).map(e => e.className || e.tagName));
  eq(bad.flat(), []);
});
check('banned', 'no banned word on screen', async page => {           // Review Focus 5
  const txt = (await sweep(page, 0, LAST, 0.25, () => [...document.querySelectorAll('body *')]
    .filter(e => e.children.length === 0 && __vis(e) > 0.01).map(e => e.textContent).join(' '))).join(' ').toLowerCase();
  for (const w of SPEC.banned) ok(/[a-z]/.test(w) ? !new RegExp('\\b' + w + '\\b').test(txt) : !txt.includes(w), w);
});
check('layout', 'text and mark inside the safe area', async (page, fmt) => {   // Review Focus 1
  const [x0, y0, x1, y1] = SAFE[fmt];
  const out = await sweep(page, 0, LAST, 0.1, () => [...document.querySelectorAll('.jt .en, .jt .ar, .tz-mark, .tz-url, .tz-foot')]
    .filter(e => __vis(e) > 0.05).map(e => { let b = e.getBoundingClientRect();
      if (!e.matches('.tz-mark, .tz-url')) { const r = document.createRange(); r.selectNodeContents(e); b = r.getBoundingClientRect(); }
      return [e.className, b.left, b.top, b.right, b.bottom]; }));
  eq(out.flat().filter(([, l, t, r, b]) => l < x0 - 0.5 || t < y0 - 0.5 || r > x1 + 0.5 || b > y1 + 0.5), []);
});

/* ---------------- lines: one .jt per line; its emphasis; its Arabic; its holds; its window ---------------- */
function lineChecks(key) {
  check(key, 'line ' + key, async page => {
    const L = SPEC.copy[key];
    const r = await sweep(page, B(L.k0) - 0.5, Math.min(B(L.k1) + 0.5, LAST), 1 / 30, en => {
      const e = [...document.querySelectorAll('.jt')].find(j => __words(j) === en); if (!e) return null;
      const ws = [...e.querySelectorAll('.en .w')], ar = e.querySelector('.ar');
      return { g: ws.filter(w => w.classList.contains('g')).map(w => w.textContent.trim()),
               d: ws.filter(w => w.classList.contains('dim')).map(w => w.textContent.trim()),
               ar: ar.textContent, arPx: parseFloat(getComputedStyle(ar).fontSize), arOn: __vis(ar),
               enMax: __vis(e) * Math.max(...ws.map(w => +getComputedStyle(w).opacity)),
               enMin: __vis(e) * Math.min(...ws.map(w => +getComputedStyle(w).opacity)) };
    }, L.en);
    ok(r.some(Boolean), 'line not found');  const s = r.find(Boolean);
    eq(s.g, L.g || []); eq(s.d, L.d || []); eq(s.ar, L.ar);
    ok(L.ar.split(/\s+/).length <= 7); ok(s.arPx >= 36);
    const times = r.map((x, i) => B(L.k0) - 0.5 + i / 30);
    const shown = r.map(x => !!x && x.enMax > 0.05), full = r.map(x => !!x && x.enMin >= 0.95), arShown = r.map(x => !!x && x.arOn > 0.05);
    ok(longestRun(shown) / 30 >= 3.0, 'shown < 3 s'); ok(longestRun(full) / 30 >= 1.0, 'never formed for 1 s');
    ok(longestRun(arShown) / 30 >= 1.3, 'Arabic < 1.3 s');
    ok(times.every((t, i) => !(shown[i] || arShown[i]) || (t >= B(L.k0) - 1e-3 && t <= B(L.k1) + 1e-3)), 'outside its segment');
  });
}

/* ---------------- the sky, the odd light, line 1 (Task 2) ---------------- */
check('sky', 'lights fill the frame and drift slowly; the odd light stays put', async (page, fmt) => {
  const r = await page.evaluate(() => { const S = window.SKY, n = S.LIGHTS.length, step = [], con = [];
    for (let i = 0; i < n; i++) for (const t of [2, 7, 12]) { const a = S.lightAt(i, t), c = S.lightAt(i, t + 1 / 30);
      (S.CON.includes(i) ? con : step).push(Math.hypot(c.x - a.x, c.y - a.y)); }
    const o0 = S.lightAt(S.ODD, 0.5), o1 = S.lightAt(S.ODD, 14.5);
    return { n, maxStep: Math.max(...step), maxCon: Math.max(...con), odd: [o0.x, o0.y, o1.x, o1.y],
      dark0: Math.max(...S.LIGHTS.map((_, i) => S.lightAt(i, 0).b)) }; });
  ok(r.n >= 200); ok(r.maxStep <= 0.3, 'drift ' + r.maxStep); ok(r.maxCon <= 0.05, 'constellation drift ' + r.maxCon);
  eq(r.odd, [...LAYOUT[fmt].MK, ...LAYOUT[fmt].MK]); ok(r.dark0 < 0.02, 'lit at t = 0');
});
check('blink', 'the odd light blinks off the beat, then holds steady', async page => {   // Review Focus 2
  const T = SPEC.timing.blink, t0 = B(T.peaks[0] - 1);
  const b = await sweep(page, t0, B(T.steady[1] + 2), 1 / 30, () => window.SKY.lightAt(window.SKY.ODD, window.__t).b);
  const ts = b.map((_, i) => t0 + i / 30);
  const peaks = ts.filter((t, i) => i > 0 && i < b.length - 1 && b[i] > b[i - 1] && b[i] >= b[i + 1] && t < B(T.steady[0]));
  eq(peaks.length, T.peaks.length);
  peaks.forEach((t, i) => {
    ok(Math.abs(t - B(T.peaks[i])) <= 1 / 30 + 1e-6, 'peak ' + i + ' at ' + t);
    const k = (t - PH) / MB; ok(Math.abs(k - Math.round(k)) >= 0.2 - 1 / 30 / MB, 'peak ' + i + ' on the beat');
  });
  // a rhythm unlike the others (the spec): no two blinks at the same place in the bar, so the pattern never locks to it
  const pos = peaks.map(t => (((t - PH) / MB) % 4 + 4) % 4);
  pos.forEach((p, i) => pos.forEach((q, j) => { const d = Math.abs(p - q);
    if (j > i) ok(Math.min(d, 4 - d) >= 0.15, 'blinks ' + i + ' and ' + j + ' at the same place in the bar'); }));
  ok(b.filter((_, i) => ts[i] >= B(T.steady[1])).every(v => Math.abs(v - 1) <= 0.001), 'not steady at 1.0');
});
lineChecks('l1');

/* ---------------- the user's sky (2026-12-20): stars like their reference clip, and a purple aurora over them ---------------- */
// the stage canvas's luma (0-255) as a Float32Array, read in the page; stars: points over the sky's median + th, each
// brighter than its 8 neighbours and at least 25 over the mean of its 5 x 5 border (a point of light, not the top of a
// smooth cloud: flat or quantised patches of the aurora tie with their neighbours and rise slowly)
const CANVAS_HELPERS = () => {
  window.__luma = () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    const L = new Float32Array(cv.width * cv.height); for (let i = 0; i < L.length; i++) L[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2];
    return { L, w: cv.width, h: cv.height, cv }; };
  window.__stars = th => { const { L, w, h } = __luma(), s = [...L].filter((_, i) => i % 97 === 0).sort((a, b) => a - b), bg = s[s.length >> 1], out = [];
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x, v = L[i]; if (v < bg + th) continue;
      if (!(v > L[i - 1] && v > L[i + 1] && v > L[i - w] && v > L[i + w] && v > L[i - w - 1] && v > L[i - w + 1] && v > L[i + w - 1] && v > L[i + w + 1])) continue;
      let b = 0; for (let k = -2; k <= 2; k++) b += L[i - 2 * w + k] + L[i + 2 * w + k] + (k > -2 && k < 2 ? L[i + k * w - 2] + L[i + k * w + 2] : 0);
      if (v - b / 16 >= 25) out.push([x, y]); }
    return out; };
  // the mean canvas luma behind an element's text (its client rect mapped onto the canvas)
  window.__behind = el => { const { L, w, cv } = __luma(), c = cv.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(el);
    const b = r.getBoundingClientRect(), k = cv.width / c.width; let s = 0, n = 0;
    for (let y = Math.max(0, Math.round((b.top - c.top) * k)); y < Math.min(cv.height, Math.round((b.bottom - c.top) * k)); y++)
      for (let x = Math.max(0, Math.round((b.left - c.left) * k)); x < Math.min(w, Math.round((b.right - c.left) * k)); x++) { s += L[y * w + x]; n++; }
    return n ? s / n : 0; };
};
check('stars', 'dense and fine like the reference, the odd light still clear', async (page, fmt) => {
  // the reference (scaled to 1080 x 1920): about 2,700-4,000 stars over the sky + 90 and 1,500-3,000 over + 130
  const [mx, my] = LAYOUT[fmt].MK;
  // the field is counted at 5 s; the odd light's clearing on the first frame from 5 s with its flare off (its own light
  // would lift the dim stars round it)
  const r = await at(page, 5, ([mx, my]) => { const near = (x, y) => Math.hypot(x - mx, y - my) < 80;
    const vis = __stars(90), out = { vis: vis.length, bright: __stars(130).length };
    let t = 5; while (window.SKY.crossAt(t).a >= 0.01 && t < 14) t += 1 / 30;
    window.SEEK(t); out.clear = __stars(90).filter(([x, y]) => near(x, y) && Math.hypot(x - mx, y - my) > 10).length;
    out.dark0 = (window.SEEK(0), __stars(40).length); return out; }, [mx, my]);
  ok(r.vis >= 2000 && r.vis <= 6000, 'stars over +90: ' + r.vis); ok(r.bright >= 800, 'stars over +130: ' + r.bright);
  ok(r.clear === 0, r.clear + ' bright stars crowd the odd light'); ok(r.dark0 === 0, 'stars lit at t = 0');
});
check('stars', 'the sky is still painted on the last frame', async page => {
  // the painters run while B(k0) <= t <= B(k1), k in beats: at a faster tempo a fixed end beat stops short of 15 s
  const n = await at(page, LAST, () => __stars(60).length);
  ok(n >= 500, 'stars over +60 on the last frame: ' + n);
});
check('aurora', 'a purple aurora fades in and flows slowly, never flashes, and keeps the lines legible', async (page, fmt) => {
  const a = await sweep(page, 0, LAST, 1 / 30, () => window.SKY.auroraAt(window.__t).a);
  ok(a[0] < 0.02, 'lit at t = 0'); ok(Math.max(...a) >= 0.5, 'too faint: ' + Math.max(...a));
  ok(a.slice(1).every((v, i) => Math.abs(v - a[i]) <= 0.02), 'jumps by more than 0.02 in a frame');
  // the aurora at its fullest, as the constellation starts
  const cover = await at(page, B(T.con.at), () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 2] > d[i + 1] + 14 && d[i] > d[i + 1] + 6) n++; return n / (d.length / 16); });
  ok(cover >= 0.15 && cover <= 0.7, 'purple covers ' + (100 * cover).toFixed(0) + ' % of the frame');
  for (const [key, t] of [['l1', (B(T.line1.at) + B(T.line1.out)) / 2], ['l2', (B(T.line2.at) + B(T.line2.out)) / 2]]) {
    const v = await at(page, t, en => __behind([...document.querySelectorAll('.jt')].find(j => __words(j) === en).querySelector('.en')), SPEC.copy[key].en);
    ok(v <= 45, `behind ${key}: luma ${v.toFixed(1)}`);
  }
  const f = await at(page, LAST, () => __behind(document.querySelector('.tz-foot')));
  ok(f <= 40, 'behind the footer: luma ' + f.toFixed(1));
});

/* ---------------- the data, scattered like the user's second clip (2026-12-20), over the stars, which stay ---------------- */
// «غير هذي وخلها نجوم مضيئة» (2026-12-20): the data's streaks, chips, shelves and columns became glowing stars
check('data', 'the stars stay; the data is glowing stars over them, scattered clear of the odd light and the constellation', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK;
  const r = await page.evaluate(() => { const S = window.SKY;
    return { lights: S.LIGHTS.length, clusters: (S.CLUSTERS || []).length, data: S.DATA.map(d => [d.kind, d.x, d.y, d.r, d.R, d.spike]),
      con: S.CON.map(i => [S.LIGHTS[i].x, S.LIGHTS[i].y]),
      step: Math.max(...S.DATA.map((_, i) => { const a = S.dataAt(i, 7), b = S.dataAt(i, 7 + 1 / 30); return Math.hypot(b.x - a.x, b.y - a.y); })) }; });
  ok(r.lights >= 240, 'stars removed: ' + r.lights);
  eq(r.clusters, 0);
  const n = r.data.length; ok(n >= 70, 'glowing stars: ' + n);
  ok(r.data.every(d => d[0] === 'star'), 'not a glowing star: ' + (r.data.find(d => d[0] !== 'star') || [])[0]);
  ok(r.data.every(([, , , c, R]) => c >= 1 && c <= 3 && R >= 4 && R <= 16 && R >= 3 * c), 'a core or halo out of range');
  ok(r.data.filter(d => d[5] > 0).length >= 0.2 * n && r.data.every(d => d[5] === 0 || (d[5] >= 6 && d[5] <= 26)), 'spikes');
  ok(r.data.every((a, i) => r.data.every((b, j) => j <= i || Math.hypot(a[1] - b[1], a[2] - b[2]) >= 30)), 'two glowing stars in a clump');
  const ext = d => Math.max(d[4], d[5]);
  const seg = (x, y, [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(x - ax - u * vx, y - ay - u * vy); };
  ok(r.data.every(d => Math.hypot(d[1] - mx, d[2] - my) >= 90 + ext(d)), 'a glowing star in the odd light\'s clear field');
  ok(r.data.every(d => r.con.every(c => Math.hypot(d[1] - c[0], d[2] - c[1]) >= 50 + ext(d) && seg(d[1], d[2], [mx, my], c) >= 24 + ext(d))),
    'a glowing star on the constellation');
  ok(r.step <= 0.3, 'drift ' + r.step);
});
check('data', 'the glowing stars twinkle slowly and glint a few at a time, never on the beat', async page => {
  const s = await sweep(page, 0, LAST, 1 / 30, () => { const S = window.SKY; return S.DATA.map((_, i) => S.dataAt(i, window.__t).b); });
  ok(s[0].every(b => b < 0.02), 'glowing stars lit at t = 0');
  const jumps = s.slice(1).map((f, i) => f.filter((b, k) => Math.abs(b - s[i][k]) > 0.15).length);
  ok(Math.max(...jumps) <= 8, 'up to ' + Math.max(...jumps) + ' glowing stars jump in one frame');
  const G = await page.evaluate(() => window.SKY.DATA.map(d => d.glints));
  ok(G.every(g => g.length <= 2), 'a glowing star glints more than twice');
  const all = G.flat(); ok(all.length >= 30, 'glints: ' + all.length);
  ok(all.every(t => { const k = (t - PH) / MB; return Math.abs(k - Math.round(k)) >= 0.15; }), 'a glint on the beat');
});
check('data', 'the glowing stars glow, a bright core in a soft halo, clear of the text and the mark', async (page, fmt) => {
  const T = SPEC.timing, hit = [];
  // clear of every text box and the mark, with their reach and 10 px round (the lines at their middles; the URL,
  // footer and mark on the last frame)
  const sets = [];
  for (const [key, t] of [['l1', (B(T.line1.at) + B(T.line1.out)) / 2], ['l2', (B(T.line2.at) + B(T.line2.out)) / 2]])
    sets.push([t, await at(page, t, en => { const e = [...document.querySelectorAll('.jt')].find(j => __words(j) === en), r = document.createRange();
      return [...e.querySelectorAll('.en, .ar')].map(p => { r.selectNodeContents(p); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }); }, SPEC.copy[key].en)]);
  // (the footer is a full-width block: its text is measured with a Range)
  sets.push([LAST, await at(page, LAST, () => { const r = document.createRange(), q = s => document.querySelector(s); r.selectNodeContents(q('.tz-foot'));
    return [q('.tz-url').getBoundingClientRect(), r.getBoundingClientRect(), q('.tz-mark').getBoundingClientRect()].map(b => [b.left, b.top, b.right, b.bottom]); })]);
  for (const [t, boxes] of sets) {
    const ps = await at(page, t, () => window.SKY.DATA.map((d, i) => { const p = window.SKY.dataAt(i, window.__t); return [p.x, p.y, Math.max(d.R, d.spike)]; }));
    ps.forEach(([x, y, e], i) => { const bx = boxes.findIndex(([a0, b0, a1, b1]) => x + e > a0 - 10 && x - e < a1 + 10 && y + e > b0 - 10 && y - e < b1 + 10);
      if (bx >= 0) hit.push([+t.toFixed(2), i, Math.round(x), Math.round(y), Math.round(e), boxes[bx].map(Math.round)]); });
  }
  ok(hit.length === 0, 'too near the text or the mark: ' + JSON.stringify(hit.slice(0, 6)));
  // at 5 s each one shows a bright core and a soft halo over the sky around it
  const g = await at(page, 5, () => { const { L, w, h, cv } = __luma(), k = cv.width / window.STAGE_W, S = window.SKY;
    const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const ring = (x, y, rad, m) => { const v = []; for (let a = 0; a < m; a++) v.push(lum(x + rad * Math.cos(2 * Math.PI * a / m), y + rad * Math.sin(2 * Math.PI * a / m))); return v; };
    return S.DATA.map((d, i) => { const p = S.dataAt(i, 5); let bx = p.x * k, by = p.y * k, best = -1;
      for (let y = Math.round(p.y * k) - 5; y <= Math.round(p.y * k) + 5; y++) for (let x = Math.round(p.x * k) - 5; x <= Math.round(p.x * k) + 5; x++) { const v = lum(x, y); if (v > best) { best = v; bx = x; by = y; } }
      const bg = ring(bx, by, (d.R + 12) * k, 16).sort((a, b) => a - b)[8], halo = ring(bx, by, 0.45 * d.R * k, 8).reduce((a, b) => a + b, 0) / 8;
      return [best - bg, halo - bg]; }); });
  const glow = g.filter(([c, hl]) => c >= 50 && hl >= 5).length;
  ok(glow >= 0.85 * g.length, 'glowing: ' + glow + ' of ' + g.length);
});
check('data', 'the odd light flares in a thin cross while it holds, clear of the text, and folds into the mark', async (page, fmt) => {
  const T = SPEC.timing;
  const s = await sweep(page, 0, LAST, 1 / 30, () => { const c = window.SKY.crossAt(window.__t);
    return [window.__t, c.a, c.h, c.v, window.SKY.lightAt(window.SKY.ODD, window.__t).b]; });
  // dark while the odd light rests: until its first blink starts to lift it above its rest (0.55)
  const onset = s.find(x => x[4] > 0.56)[0];
  ok(onset > B(T.blink.peaks[0]) - 0.5 && s.filter(([t]) => t < onset).every(([, a]) => a < 0.01), 'a cross before the first blink');
  const held = s.filter(([t]) => t >= B(T.blink.steady[1]) && t < B(T.mark.hit));
  ok(held.length > 0 && held.every(([, a, h]) => a >= 0.9 && h >= 0.2 * SIZE[fmt][0]), 'no full cross while the light holds');
  ok(s.filter(([t]) => t >= B(T.mark.hit + 1)).every(([, a]) => a < 0.01), 'the cross outlives the hit');
  ok(s.slice(1).every((x, i) => Math.abs(x[1] - s[i][1]) <= 0.35), 'the cross jumps');
  // it flares with each blink and peaks with the light, so off the beat: one peak per blink, each on its blink's frame
  const cp = s.filter((x, i) => i > 0 && i < s.length - 1 && x[0] < B(T.blink.steady[0]) && x[1] > 0.01 && x[1] > s[i - 1][1] && x[1] >= s[i + 1][1]).map(([t]) => t);
  eq(cp.length, T.blink.peaks.length);
  cp.forEach((t, i) => { const k = (t - PH) / MB;
    ok(Math.abs(t - B(T.blink.peaks[i])) <= 1 / 30 + 1e-6, 'the cross peaks apart from its blink: ' + t.toFixed(3));
    ok(Math.abs(k - Math.round(k)) >= 0.2 - 1 / 30 / MB, 'the cross peaks on the beat: ' + t.toFixed(3)); });
  // its upper arm stops 40 px short of line 2's text, which is on screen while it holds
  const gap = await at(page, B(T.con.at + 1), ([en, my]) => { const e = [...document.querySelectorAll('.jt')].find(j => __words(j) === en);
    const r = document.createRange(); let bottom = 0;
    for (const p of e.querySelectorAll('.en, .ar')) { r.selectNodeContents(p); bottom = Math.max(bottom, r.getBoundingClientRect().bottom); }
    return my - window.SKY.crossAt(window.__t).v - bottom; }, [SPEC.copy.l2.en, LAYOUT[fmt].MK[1]]);
  ok(gap >= 40, 'the cross reaches the text: gap ' + gap.toFixed(0));
  const v = await at(page, B(T.con.at + 1), en => __behind([...document.querySelectorAll('.jt')].find(j => __words(j) === en).querySelector('.en')), SPEC.copy.l2.en);
  ok(v <= 45, 'behind l2 while the cross holds: luma ' + v.toFixed(1));
});

/* ---------------- the ring, the constellation, line 2 (Task 3) ---------------- */
check('ring', 'glides in and comes to rest around the odd light', async page => {   // Review Focus 3
  const T = SPEC.timing.ring;
  const s = await sweep(page, B(T.in) - 0.5, B(SPEC.timing.mark.hit), 1 / 30, () => { const S = window.SKY, t = window.__t, r = S.ringAt(t), o = S.lightAt(S.ODD, t);
    return [t, r.a, Math.hypot(r.x - o.x, r.y - o.y), r.r, r.x, r.y]; });
  ok(s.filter(([t]) => t < B(T.in)).every(([, a]) => a < 0.01), 'visible before its beat');
  const glide = s.filter(([t]) => t >= B(T.in) && t <= B(T.rest));
  glide.slice(1).forEach((x, i) => { ok(x[2] <= glide[i][2] + 1e-6, 'distance one way'); ok(x[3] <= glide[i][3] + 1e-6, 'radius one way'); });
  const [p, q] = glide.slice(-2);
  ok(q[2] < 1, 'not on the light'); ok(Math.hypot(q[4] - p[4], q[5] - p[5]) <= 1, 'still moving when it arrives');
  const rest = s.filter(([t]) => t >= B(T.rest) && t < B(SPEC.timing.mark.hit));
  ok(rest.every(x => x[3] === rest[0][3] && x[4] === rest[0][4] && x[5] === rest[0][5]), 'creeps after rest');
});
check('constellation', 'five lines from the odd light, one after another, clear of the text', async (page, fmt) => {   // Review Focus 4
  const T = SPEC.timing.con, t0 = B(T.at) - 0.5, [y0, y1] = LAYOUT[fmt].conBand;
  const s = await sweep(page, t0, B(SPEC.timing.mark.hit), 1 / 30, () => { const S = window.SKY, t = window.__t;
    return S.linesAt(t).map(({ i, j, p }) => [i === S.ODD && S.CON.includes(j), p, S.lightAt(j, t).y]); });
  ok(s.every(f => f.length === 5 && f.every(([own]) => own)), 'five lines from the odd light to the constellation');
  const first = [0, 1, 2, 3, 4].map(n => s.findIndex(f => f[n][1] > 0));
  first.slice(1).forEach((x, i) => ok(x > first[i], 'drawn one after another'));
  first.forEach((x, n) => ok(Math.abs(t0 + x / 30 - B(T.at + T.step * n)) <= 1 / 30 + 1e-6, 'line ' + n + ' starts late or early'));
  ok(s[Math.ceil((B(T.at + T.step * 4 + T.each) - t0) * 30)].every(([, p]) => p === 1), 'not all drawn');
  ok(s.flat().every(([, , y]) => y >= y0 && y <= y1), 'a constellation light leaves its band');
});
lineChecks('l2');

/* ---------------- the mark and the end card (Task 4) ---------------- */
check('mark', 'the ring becomes the mark, landing without overshoot', async (page, fmt) => {   // Review Focus 3
  const T = SPEC.timing.mark;
  const s = await sweep(page, B(T.hit) - 0.5, LAST, 1 / 30, () => { const m = document.querySelector('.tz-mark'), r = m.getBoundingClientRect();
    return [window.__t, __vis(m), r.width, (r.left + r.right) / 2, (r.top + r.bottom) / 2, window.SKY.ringAt(window.__t).a]; });
  ok(s.filter(([t]) => t < B(T.hit) - 1e-6).every(([, v]) => v < 0.01), 'the mark shows before the hit');
  const w = s.filter(([t]) => t >= B(T.hit)).map(x => x[2]), wEnd = w[w.length - 1];
  w.slice(1).forEach((x, i) => ok(x >= w[i] - 1e-6 && x <= wEnd + 1e-6, 'overshoot or shrink at sample ' + i));
  const z = s[s.length - 1]; ok(Math.hypot(z[3] - LAYOUT[fmt].MK[0], z[4] - LAYOUT[fmt].MK[1]) <= 2, 'off MK');
  ok(s.filter(([t]) => t >= B(T.hit + 1)).every(x => x[5] < 0.01), 'the ring is still there');
});
check('end', 'URL and footer hold to the last frame', async page => {
  const T = SPEC.timing.end;
  const s = await sweep(page, B(SPEC.timing.mark.hit), LAST, 1 / 30, () => [window.__t, __vis(document.querySelector('.tz-url')),
    __vis(document.querySelector('.tz-foot')), Math.max(...window.SKY.linesAt(window.__t).map(l => l.p * l.a))]);
  ok(s.filter(([t]) => t < B(T.url) - 1e-6).every(([, u, f]) => u < 0.01 && f < 0.01), 'URL or footer before its beat');
  ok(s.filter(([, u, f]) => u >= 0.99 && f >= 0.99).length / 30 >= 2.5, 'held < 2.5 s');
  const z = s[s.length - 1]; ok(z[1] >= 0.99 && z[2] >= 0.99, 'not on the last frame');
  ok(s.filter(([t]) => t >= B(T.fade[1])).every(x => x[3] < 0.01), 'the constellation is still there');
});

/* ---------------- runner ---------------- */
(async () => {
  const args = process.argv.slice(2);
  const fi = args.indexOf('--format');
  const formats = fi >= 0 ? [args[fi + 1]] : ['9x16', '16x9'];
  const groups = args.filter((a, i) => !a.startsWith('--') && !(fi >= 0 && i === fi + 1));
  if (formats.some(f => !SIZE[f])) { console.error('unknown format: ' + formats.join(' ')); process.exit(2); }
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
  let fails = 0;
  for (const fmt of formats) {
    const [w, h] = SIZE[fmt];
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const file = path.join(ROOT, 'build', `${SLUG}-${fmt}.html`);
    let loadErr = null;
    try {
      if (!fs.existsSync(file)) throw new Error(`no ${path.relative(ROOT, file)} (run tools/make_demo.py ${SLUG} first)`);
      await page.goto('file://' + file);
      await page.waitForFunction('typeof window.SEEK === "function"', null, { timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(PAGE_HELPERS);
      await page.evaluate(CANVAS_HELPERS);
    } catch (e) { loadErr = String(e.message).split('\n')[0]; }
    if (args.includes('--fast')) {     // the speed scan for the finals: frames where something visible moves ≥ 8 px
      if (loadErr) { console.error(loadErr); process.exit(1); }
      const fast = await page.evaluate(([FPS, N]) => {
        const S = window.SKY, out = [];
        const snap = t => { window.SEEK(t); const r = S.ringAt(t);
          return { ring: r.a > 0.01 ? [r.x, r.y, r.r] : null,
            ends: S.linesAt(t).map(({ i, j, p, a }) => { if (a <= 0.01 || p <= 0) return null; const o = S.lightAt(i, t), f = S.lightAt(j, t);
              return [o.x + (f.x - o.x) * p, o.y + (f.y - o.y) * p]; }),
            rects: [...document.querySelectorAll('.jt .w, .tz-mark, .tz-url')].map(e => { if (__vis(e) <= 0.01) return null;
              const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }) }; };
        const mv = (a, b) => (a && b) ? Math.max(...a.map((v, k) => Math.abs(v - b[k]))) : 0;
        let prev = snap(0);
        for (let f = 0; f < N; f++) { const next = snap((f + 1) / FPS);
          const d = Math.max(mv(prev.ring, next.ring), ...prev.ends.map((e, k) => mv(e, next.ends[k])), ...prev.rects.map((r, k) => mv(r, next.rects[k])));
          if (d >= 8) out.push(f);
          prev = next; }
        return out;
      }, [30, 450]);
      const rs = [];
      for (const f of fast) { const a = Math.max(0, f - 2), b = Math.min(450, f + 3);
        if (rs.length && a <= rs[rs.length - 1][1]) rs[rs.length - 1][1] = Math.max(rs[rs.length - 1][1], b); else rs.push([a, b]); }
      console.log(rs.map(([a, b]) => `${a}-${b}`).join(','));
      await browser.close(); return;
    }
    for (const c of checks) {
      if (groups.length && !groups.includes(c.group)) continue;
      try {
        if (loadErr && c.fn.length > 0) throw new Error(loadErr);      // checks that need the page
        await c.fn(page, fmt); console.log(`PASS ${fmt} ${c.group}/${c.name}`);
      } catch (e) { fails++; console.log(`FAIL ${fmt} ${c.group}/${c.name}: ${String(e.message).split('\n')[0]}`); }
    }
    await page.close();
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
