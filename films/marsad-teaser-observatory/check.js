/* Checks for the Marsad teaser "The Observatory" (Playwright). Build first: python3 tools/make_demo.py marsad-teaser-observatory
   usage: node films/marsad-teaser-observatory/check.js [--format 9x16|16x9] [group ...]   (default: both formats, every group)
          node films/marsad-teaser-observatory/check.js --fast --format 9x16|16x9   (the speed scan's frame ranges, for the finals)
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
const LAYOUT = { '16x9': { MK: [960, 500] }, '9x16': { MK: [540, 880] } };
const eq = (a, b) => assert.deepStrictEqual(a, b);
const ok = (c, m) => assert.ok(c, m);
const longestRun = bools => { let best = 0, run = 0; for (const b of bools) { run = b ? run + 1 : 0; if (run > best) best = run; } return best; };
const offBeat = k => Math.abs(k - Math.round(k));                          // how far beat k is from the nearest beat, in beats
const segDist = (x, y, [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(x - ax - u * vx, y - ay - u * vy); };
// two segments cross (ends that touch do not count)
const crosses = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

// the user's changes (2026-12-20): «شيل الكلام ابغاها تصير رمزيه», no text at all; «وابغاك توضح ال ontology والترابط
// إذا مرصد شاف التغيير»: once Marsad holds the changed light the ontology draws out of it (five records, eight more,
// the links between them), then gathers into the mark on the strongest kick, and the mark holds alone to the end
const T = { sky: { in: [0, 4.5] }, blink: { peaks: [7.5, 8.25, 10.5, 11.25, 13.5, 14.25, 16.5, 17.25], steady: [19, 20] },
  flare: { out: [20.5, 22.5] }, aur: { rise: [13, 19] }, meteor: { in: 16, at: 19 }, con: { at: 20, step: 0.5, each: 1.25 },
  out: { at: [24, 24.5], each: 0.75 }, web: { at: [25, 25.5], each: 0.75 }, mark: { hit: 28, land: [28, 29.5] },
  end: { gather: [[28, 29], [28.5, 29.5]], fade: [28, 30], dip: [29, 33] } };
const SPEC = {
  music: { file: 'fit/marsad-teaser-music.wav', bpm: 158.66, downbeat: 0.028, start: 4.44, fade_in: 1.5, fade_out: 1.6, true_peak: -3 },
  // one soft swoosh as the shooting star lands; the effects are levelled as one stem (sfx_level), so with a single effect that
  // level alone sets it: -35 LUFS puts its peak about 16 dB under the music there («قلل من صوت ال whoosh», 2026-12-21)
  sfx: [{ type: 'swoosh', beat: 19, seed: 71, dur: 0.9, rise: 0.7, f0: 400, f1: 2400, f2: 700, body: 0.35, pan0: 0, pan1: 0, width: 0.4 }],
  sfx_level: -35,
  timing: T,
  onto: { spokes: 5, children: 8, cross: 6 },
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
};

/* ---------------- config, no UI, no text, safe area (Task 1) ---------------- */
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 15); eq(j.formats, ['9x16', '16x9']); eq(j.music, SPEC.music); eq(j.sfx, SPEC.sfx); eq(j.sfx_level, SPEC.sfx_level);
});
check('config', 'page', async (page, fmt) => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm, DEMO.phase, window.CUTS, window.TIMING, M.W, M.H]), [15, SPEC.music.bpm, PH, [], SPEC.timing, ...SIZE[fmt]]);
});
check('noui', 'no app image, plate or cursor', async page => {        // Review Focus 5
  const bad = await sweep(page, 0, LAST, 0.25, () => [...document.querySelectorAll('*')].filter(e => __vis(e) > 0.01 && (
    /pages\//.test(getComputedStyle(e).backgroundImage) || (e.tagName === 'IMG' && !/assets_logo_m\.png$/.test(e.src)) ||
    e.matches('.rx-part, .rx-sub, .jp-cursor, .jp-shot'))).map(e => e.className || e.tagName));
  eq(bad.flat(), []);
});
check('notext', 'no text on screen at any time, in the page or on the canvas', async page => {
  const txt = await sweep(page, 0, LAST, 0.1, () => [...document.querySelectorAll('body *')]
    .filter(e => e.children.length === 0 && e.textContent.trim() && __vis(e) > 0.01).map(e => (e.className || e.tagName) + ': ' + e.textContent.trim().slice(0, 40)));
  eq([...new Set(txt.flat())], []);
  eq(await page.evaluate(() => window.__canvasText), 0);
});
check('layout', 'the mark inside the safe area', async (page, fmt) => {   // Review Focus 1
  const [x0, y0, x1, y1] = SAFE[fmt];
  const out = await sweep(page, 0, LAST, 0.1, () => [...document.querySelectorAll('.tz-mark')].filter(e => __vis(e) > 0.05)
    .map(e => { const b = e.getBoundingClientRect(); return [e.className, b.left, b.top, b.right, b.bottom]; }));
  ok(out.flat().length > 0, 'no mark');
  eq(out.flat().filter(([, l, t, r, b]) => l < x0 - 0.5 || t < y0 - 0.5 || r > x1 + 0.5 || b > y1 + 0.5), []);
});

/* ---------------- the sky and the odd light (Task 2) ---------------- */
check('sky', 'lights fill the frame and drift slowly; the odd light stays put', async (page, fmt) => {
  const r = await page.evaluate(() => { const S = window.SKY, n = S.LIGHTS.length, step = [], con = [];
    for (let i = 0; i < n; i++) for (const t of [2, 7, 12]) { const a = S.lightAt(i, t), c = S.lightAt(i, t + 1 / 30);
      (S.CON.includes(i) || S.OUT.includes(i) ? con : step).push(Math.hypot(c.x - a.x, c.y - a.y)); }
    const o0 = S.lightAt(S.ODD, 0.5), o1 = S.lightAt(S.ODD, 14.5);
    return { n, maxStep: Math.max(...step), maxCon: Math.max(...con), odd: [o0.x, o0.y, o1.x, o1.y],
      dark0: Math.max(...S.LIGHTS.map((_, i) => S.lightAt(i, 0).b)) }; });
  ok(r.n >= 200); ok(r.maxStep <= 0.3, 'drift ' + r.maxStep); ok(r.maxCon <= 0.05, 'the records drift ' + r.maxCon);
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
check('aurora', 'a purple aurora fades in and flows slowly and never flashes', async (page, fmt) => {
  const a = await sweep(page, 0, LAST, 1 / 30, () => window.SKY.auroraAt(window.__t).a);
  ok(a[0] < 0.02, 'lit at t = 0'); ok(Math.max(...a) >= 0.5, 'too faint: ' + Math.max(...a));
  ok(a.slice(1).every((v, i) => Math.abs(v - a[i]) <= 0.02), 'jumps by more than 0.02 in a frame');
  // the aurora at its fullest, as the constellation starts
  const cover = await at(page, B(T.con.at), () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 2] > d[i + 1] + 14 && d[i] > d[i + 1] + 6) n++; return n / (d.length / 16); });
  ok(cover >= 0.15 && cover <= 0.7, 'purple covers ' + (100 * cover).toFixed(0) + ' % of the frame');
});

/* ---------------- the data, scattered like the user's second clip (2026-12-20), over the stars, which stay ---------------- */
// «غير هذي وخلها نجوم مضيئة» (2026-12-20): the data's streaks, chips, shelves and columns became glowing stars
check('data', 'the stars stay; the data is glowing stars over them, scattered clear of the odd light and the web', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK;
  const r = await page.evaluate(() => { const S = window.SKY, at = i => [S.LIGHTS[i].x, S.LIGHTS[i].y];
    return { lights: S.LIGHTS.length, clusters: (S.CLUSTERS || []).length, data: S.DATA.map(d => [d.kind, d.x, d.y, d.r, d.R, d.spike]),
      nodes: S.NODES.map(n => at(n.i)), links: S.LINKS.map(l => [at(l.i), at(l.j)]),
      step: Math.max(...S.DATA.map((_, i) => { const a = S.dataAt(i, 7), b = S.dataAt(i, 7 + 1 / 30); return Math.hypot(b.x - a.x, b.y - a.y); })) }; });
  ok(r.lights >= 240, 'stars removed: ' + r.lights);
  eq(r.clusters, 0);
  const n = r.data.length; ok(n >= 70, 'glowing stars: ' + n);
  ok(r.data.every(d => d[0] === 'star'), 'not a glowing star: ' + (r.data.find(d => d[0] !== 'star') || [])[0]);
  ok(r.data.every(([, , , c, R]) => c >= 1 && c <= 3 && R >= 4 && R <= 16 && R >= 3 * c), 'a core or halo out of range');
  ok(r.data.filter(d => d[5] > 0).length >= 0.2 * n && r.data.every(d => d[5] === 0 || (d[5] >= 6 && d[5] <= 26)), 'spikes');
  ok(r.data.every((a, i) => r.data.every((b, j) => j <= i || Math.hypot(a[1] - b[1], a[2] - b[2]) >= 30)), 'two glowing stars in a clump');
  const ext = d => Math.max(d[4], d[5]);
  ok(r.data.every(d => Math.hypot(d[1] - mx, d[2] - my) >= 90 + ext(d)), 'a glowing star in the odd light\'s clear field');
  ok(r.nodes.length === 13 && r.data.every(d => r.nodes.every(c => Math.hypot(d[1] - c[0], d[2] - c[1]) >= 50 + ext(d))), 'a glowing star on a record');
  ok(r.data.every(d => r.links.every(([a, b]) => segDist(d[1], d[2], a, b) >= 24 + ext(d))), 'a glowing star on a link');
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
check('data', 'the glowing stars glow, a bright core in a soft halo, clear of the mark', async (page, fmt) => {
  // clear of the mark, with their reach and 10 px round, on the last frame
  const box = await at(page, LAST, () => { const b = document.querySelector('.tz-mark').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
  const ps = await at(page, LAST, () => window.SKY.DATA.map((d, i) => { const p = window.SKY.dataAt(i, window.__t); return [p.x, p.y, Math.max(d.R, d.spike)]; }));
  const [a0, b0, a1, b1] = box, hit = ps.map(([x, y, e], i) => [i, Math.round(x), Math.round(y), e])
    .filter(([, x, y, e]) => x + e > a0 - 10 && x - e < a1 + 10 && y + e > b0 - 10 && y - e < b1 + 10);
  ok(hit.length === 0, 'too near the mark: ' + JSON.stringify(hit.slice(0, 6)));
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
check('data', 'the odd light flares in a thin cross with each blink and as the shooting star lands in it, then gives way to the links', async (page, fmt) => {
  const T = SPEC.timing;
  const s = await sweep(page, 0, LAST, 1 / 30, () => { const c = window.SKY.crossAt(window.__t);
    return [window.__t, c.a, c.h, c.v, window.SKY.lightAt(window.SKY.ODD, window.__t).b]; });
  // dark while the odd light rests: until its first blink starts to lift it above its rest (0.55)
  const onset = s.find(x => x[4] > 0.56)[0];
  ok(onset > B(T.blink.peaks[0]) - 0.5 && s.filter(([t]) => t < onset).every(([, a]) => a < 0.01), 'a cross before the first blink');
  const held = s.filter(([t]) => t >= B(T.blink.steady[1]) && t < B(T.flare.out[0]));
  ok(held.length > 0 && held.every(([, a, h]) => a >= 0.9 && h >= 0.2 * SIZE[fmt][0]), 'no full cross while the light holds');
  const out = s.filter(([t]) => t >= B(T.flare.out[0]) && t <= B(T.flare.out[1]));
  ok(out.slice(1).every((x, i) => x[1] <= out[i][1] + 1e-9), 'the cross comes back as it gives way');
  ok(s.filter(([t]) => t >= B(T.flare.out[1])).every(([, a]) => a < 0.01), 'the cross outlives the first links');
  ok(s.slice(1).every((x, i) => Math.abs(x[1] - s[i][1]) <= 0.35), 'the cross jumps');
  // it flares with each blink and peaks with the light, so off the beat: one peak per blink, each on its blink's frame
  const cp = s.filter((x, i) => i > 0 && i < s.length - 1 && x[0] < B(T.blink.steady[0]) && x[1] > 0.01 && x[1] > s[i - 1][1] && x[1] >= s[i + 1][1]).map(([t]) => t);
  eq(cp.length, T.blink.peaks.length);
  cp.forEach((t, i) => { const k = (t - PH) / MB;
    ok(Math.abs(t - B(T.blink.peaks[i])) <= 1 / 30 + 1e-6, 'the cross peaks apart from its blink: ' + t.toFixed(3));
    ok(Math.abs(k - Math.round(k)) >= 0.2 - 1 / 30 / MB, 'the cross peaks on the beat: ' + t.toFixed(3)); });
});

/* ---------------- the shooting star (2026-12-21) ---------------- */
// the user's change: «ابغى اغير الدائره اخليها شهاب», the ring becomes a shooting star. From its beat it falls from
// beyond the frame on a straight line, streaking with a tail that follows its speed, and slows into the odd light on
// beat 19 (the swoosh's), where it is spent within a beat; no ring holds the light, and none folds into the mark
check('meteor', 'a shooting star falls from beyond the frame and comes to rest in the odd light', async (page, fmt) => {   // Review Focus 3
  const T = SPEC.timing.meteor, [W, H] = SIZE[fmt];
  ok(await page.evaluate(() => typeof window.SKY.meteorAt === 'function'), 'no shooting star');
  const s = await sweep(page, B(T.in) - 0.5, B(T.at + 2), 1 / 30, () => { const S = window.SKY, t = window.__t, m = S.meteorAt(t), o = S.lightAt(S.ODD, t);
    return [t, m.a, m.x, m.y, m.tail, m.ux, m.uy, Math.hypot(m.x - o.x, m.y - o.y), m.glow]; });
  ok(s.filter(([t]) => t < B(T.in)).every(([, a]) => a < 0.01), 'visible before its beat');
  const fly = s.filter(([t]) => t >= B(T.in) && t <= B(T.at)), last = fly[fly.length - 1];
  // from beyond the frame: on its beat the head, its glow included, is outside the frame, at full strength from then
  const [, , x0, y0, , , , , gl] = fly[0];
  ok(x0 + gl < 0 || y0 + gl < 0 || x0 - gl > W || y0 - gl > H, 'starts inside the frame');
  ok(fly.every(([, a]) => a >= 0.99), 'fades in instead of falling in');
  // it falls: a straight line, down the frame, every step nearer the light
  const [, , xa, ya] = fly[0], [, , xb, yb] = last, len = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / len, uy = (yb - ya) / len;
  ok(Math.max(...fly.map(([, , x, y]) => segDist(x, y, [xa, ya], [xb, yb]))) <= 0.5, 'not a straight line');
  ok(yb > ya, 'does not fall');
  fly.slice(1).forEach((f, i) => { ok(f[3] >= fly[i][3] - 1e-6, 'rises on the way'); ok(f[7] <= fly[i][7] + 1e-6, 'distance one way'); });
  // a streak: its tail lies back along its path, long while it is fast (≥ 250 px), shrinking as it slows, in as it lands
  ok(fly.every(([, , , , , mx, my]) => Math.abs(mx - ux) < 1e-3 && Math.abs(my - uy) < 1e-3), 'the tail does not lie along its path');
  ok(fly[0][4] >= 250, `a short tail (${fly[0][4].toFixed(0)} px)`);
  fly.slice(1).forEach((f, i) => ok(f[4] <= fly[i][4] + 1e-6, 'the tail grows'));
  ok(last[4] <= 2, 'the tail is still out as it lands');
  // a shooting star's pace, slowing into the light: in already moving (≥ 20 px a frame), never faster than 56 px a
  // frame, and almost still as it lands
  const steps = fly.slice(1).map((f, i) => Math.hypot(f[2] - fly[i][2], f[3] - fly[i][3]));
  ok(steps[0] >= 20, `starts from rest (${steps[0].toFixed(1)} px)`);
  ok(Math.max(...steps) <= 56, `too fast (${Math.max(...steps).toFixed(1)} px a frame)`);
  ok(steps[steps.length - 1] <= 2, `still moving fast as it lands (${steps[steps.length - 1].toFixed(1)} px)`);
  ok(last[7] < 1, 'not on the light');
  // spent: a beat after landing it has sunk into the light
  ok(s.filter(([t]) => t >= B(T.at + 1)).every(([, a]) => a < 0.01), 'still there a beat after landing');
});
// where the ring sat round the light (radius 72 in 9:16, 64 in 16:9), once the five links are out and the cross has
// gone: the sky's own level, between the links (an old ring's rim stood 60 or more above it)
check('meteor', 'no ring round the odd light', async (page, fmt) => {
  const R = { '9x16': 72, '16x9': 64 }[fmt];
  const d = await at(page, B(23), R => { const { L, w, h, cv } = __luma(), k = cv.width / window.STAGE_W, S = window.SKY, t = window.__t, o = S.lightAt(S.ODD, t);
    const lum = (x, y) => { x = Math.round(x * k); y = Math.round(y * k); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const spokes = S.CON.map(i => { const q = S.lightAt(i, t); return Math.atan2(q.y - o.y, q.x - o.x); });
    const rim = [], bg = [];
    for (let a = 0; a < 360; a += 5) { const r = a * Math.PI / 180;
      if (spokes.some(v => Math.abs(Math.atan2(Math.sin(r - v), Math.cos(r - v))) < 14 * Math.PI / 180)) continue;
      rim.push(Math.max(...[-2, -1, 0, 1, 2].map(q => lum(o.x + (R + q) * Math.cos(r), o.y + (R + q) * Math.sin(r)))));
      bg.push(lum(o.x + (R + 16) * Math.cos(r), o.y + (R + 16) * Math.sin(r))); }
    const med = v => [...v].sort((a, b) => a - b)[v.length >> 1];
    return med(rim) - med(bg); }, R);
  ok(d < 12, `a ring round the light (its rim ${d.toFixed(0)} above the sky)`);
});
/* ---------------- the ontology (2026-12-20): once the shooting star lands in the changed light, its links draw out ---------------- */
// the page's web: LINKS [{i, j, lv, k0, each}] (lv 1 from the odd light, 2 from one of its five records to a record further
// out, 3 between two records), NODES [{i, lv, R, k}] (the records, CON then OUT; k the beat their link reaches them);
// linesAt(t) [{i, j, lv, p, r, a}] (p drawn, r drawn back, a its alpha), nodeAt(n, t) {x, y, R, open, bloom, a}
const graph = page => page.evaluate(() => { const S = window.SKY;
  return { L: S.LINKS.map(l => ({ ...l })), N: S.NODES.map(n => ({ ...n })), ODD: S.ODD, CON: [...S.CON], OUT: [...S.OUT] }; });
const arrival = (g, j) => { const l = g.L.find(l => l.lv < 3 && l.j === j); return l.k0 + l.each; };
// each link draws from B(k0) (p > 0 from that frame) and is whole at B(k0 + each) (p = 1 from that frame)
async function drawsOnItsBeats(page, idx, L) {
  const t0 = Math.min(...idx.map(n => B(L[n].k0))) - 0.3, t1 = Math.max(...idx.map(n => B(L[n].k0 + L[n].each))) + 0.3;
  const s = await sweep(page, t0, t1, 1 / 30, idx => { const ls = window.SKY.linesAt(window.__t); return idx.map(n => ls[n].p); }, idx);
  idx.forEach((n, m) => { const first = s.findIndex(f => f[m] > 0), whole = s.findIndex(f => f[m] === 1);
    ok(first >= 0 && Math.abs(t0 + first / 30 - B(L[n].k0)) <= 1 / 30 + 1e-6, `link ${n} starts at ${(t0 + first / 30).toFixed(3)}, not ${B(L[n].k0).toFixed(3)}`);
    ok(whole >= 0 && Math.abs(t0 + whole / 30 - B(L[n].k0 + L[n].each)) <= 1 / 30 + 1e-6, `link ${n} whole at ${(t0 + whole / 30).toFixed(3)}`); });
}
check('ontology', 'from the breakdown, five links from the odd light to five records, one every half beat', async page => {
  const T = SPEC.timing.con, g = await graph(page), sp = g.L.map((_, n) => n).filter(n => g.L[n].lv === 1);
  eq(sp.length, SPEC.onto.spokes);
  ok(sp.every(n => g.L[n].i === g.ODD), 'a link of the first wave not from the odd light');
  eq(sp.map(n => g.L[n].j), g.CON);
  sp.forEach((n, m) => { eq([g.L[n].k0, g.L[n].each], [T.at + T.step * m, T.each]);
    ok(offBeat(T.at + T.step * m + T.each) >= 0.2, 'link ' + m + ' reaches its record on the beat'); });
  await drawsOnItsBeats(page, sp, g.L);
});
check('ontology', 'on the bass return, links from those five reach eight more records', async page => {
  const T = SPEC.timing, g = await graph(page), ch = g.L.map((_, n) => n).filter(n => g.L[n].lv === 2);
  eq(ch.length, SPEC.onto.children);
  ok(ch.every(n => g.CON.includes(g.L[n].i)), 'a link to an outer record not from one of the five');
  eq(ch.map(n => g.L[n].j).sort((a, b) => a - b), [...g.OUT].sort((a, b) => a - b));        // each outer record reached once
  ch.forEach(n => { const l = g.L[n];
    ok(T.out.at.includes(l.k0) && l.each === T.out.each, 'link ' + n + ' off its beats: ' + l.k0);
    ok(arrival(g, l.i) <= l.k0, 'link ' + n + ' leaves its record before that record is lit');
    ok(offBeat(l.k0 + l.each) >= 0.2, 'link ' + n + ' reaches its record on the beat'); });
  eq(Math.min(...ch.map(n => g.L[n].k0)), 24);                                                // the bass comes back on k24
  await drawsOnItsBeats(page, ch, g.L);
});
check('ontology', 'then the records link to each other, each link once both its records are lit', async page => {
  const T = SPEC.timing, g = await graph(page), cr = g.L.map((_, n) => n).filter(n => g.L[n].lv === 3), recs = [...g.CON, ...g.OUT];
  eq(cr.length, SPEC.onto.cross);
  const key = l => [Math.min(l.i, l.j), Math.max(l.i, l.j)].join('-');
  ok(new Set(g.L.map(key)).size === g.L.length, 'two links join the same records');
  cr.forEach(n => { const l = g.L[n];
    ok(recs.includes(l.i) && recs.includes(l.j) && l.i !== l.j, 'link ' + n + ' not between two records');
    ok(T.web.at.includes(l.k0) && l.each === T.web.each, 'link ' + n + ' off its beats: ' + l.k0);
    ok(arrival(g, l.i) <= l.k0 && arrival(g, l.j) <= l.k0, 'link ' + n + ' starts before its records are lit');
    ok(offBeat(l.k0 + l.each) >= 0.2, 'link ' + n + ' arrives on the beat'); });
  ok(cr.some(n => g.CON.includes(g.L[n].i) && g.CON.includes(g.L[n].j)), 'no link between two of the five');
  ok(cr.some(n => g.OUT.includes(g.L[n].i) && g.OUT.includes(g.L[n].j)), 'no link between two outer records');
  await drawsOnItsBeats(page, cr, g.L);
});
check('ontology', 'every record opens as a small lens as its link reaches it, without overshoot, and closes on the hit', async page => {
  const T = SPEC.timing, g = await graph(page), t0 = B(T.con.at) - 0.5;
  eq(g.N.map(n => n.i), [...g.CON, ...g.OUT]);
  const R1 = g.N.filter(n => n.lv === 1).map(n => n.R), R2 = g.N.filter(n => n.lv === 2).map(n => n.R);
  ok(R1.length === 5 && R2.length === 8 && R1.every(R => R >= 9 && R <= 14) && R2.every(R => R >= 6 && R <= 10) && Math.min(...R1) > Math.max(...R2), 'lens sizes');
  const s = await sweep(page, t0, B(T.end.fade[1]), 1 / 30, () => window.SKY.NODES.map((_, n) => { const q = window.SKY.nodeAt(n, window.__t); return [q.open, q.a]; }));
  g.N.forEach((n, m) => { const tA = B(arrival(g, n.i));
    eq(n.k, arrival(g, n.i));
    s.forEach((f, i) => { const t = t0 + i / 30, [o, a] = f[m];
      if (t < tA - 0.1) ok(o === 0, `record ${m} opens before its link reaches it (${t.toFixed(2)})`);
      if (t >= tA + 0.5 && t < B(T.mark.hit)) ok(o === 1 && a === 1, `record ${m} not open at ${t.toFixed(2)}`);
      if (i > 0 && t < B(T.mark.hit)) ok(o >= s[i - 1][m][0] && o <= 1, `record ${m} overshoots or shrinks at ${t.toFixed(2)}`);
      if (i > 0) ok(Math.abs(o * a - s[i - 1][m][0] * s[i - 1][m][1]) <= 0.35, `record ${m} jumps at ${t.toFixed(2)}`); });
    ok(s[s.length - 1][m][1] < 0.01, `record ${m} still there when the web has gathered`); });
});
check('ontology', 'the web is whole for 1.5 beats before the hit, then draws back into the centre on it, the outer links first', async page => {
  const T = SPEC.timing, t0 = B(26);
  const s = await sweep(page, t0, B(T.end.fade[1]), 1 / 30, () => window.SKY.linesAt(window.__t).map(l => [l.lv, l.p, l.r, l.a]));
  s.forEach((f, i) => { const t = t0 + i / 30;
    if (t >= B(T.mark.hit - 1.5) && t < B(T.mark.hit)) ok(f.every(([, p, r, a]) => p === 1 && r === 0 && a === 1), 'the web not whole at ' + t.toFixed(2));
    if (t < B(T.mark.hit)) ok(f.every(([, , r]) => r === 0), 'drawing back before the hit');
    if (i > 0) ok(f.every(([, , r], n) => r >= s[i - 1][n][2]), 'a link comes back out at ' + t.toFixed(2));
    const spoke = Math.max(...f.filter(([lv]) => lv === 1).map(([, , r]) => r)), outer = Math.min(...f.filter(([lv]) => lv > 1).map(([, , r]) => r));
    ok(outer >= spoke, 'a link from the odd light draws back before the outer links at ' + t.toFixed(2));
    if (t >= B(T.end.gather[1][1])) ok(f.every(([, , r, a]) => r === 1 || a < 0.01), 'a link left at ' + t.toFixed(2)); });
  ok(s.some(f => f.some(([, , r]) => r > 0 && r < 1)), 'nothing draws back');
});
check('ontology', 'the web stays inside the safe area, clear of the mark and of other stars, and no two links cross', async (page, fmt) => {   // Review Focus 1, 4
  const [x0, y0, x1, y1] = SAFE[fmt], T = SPEC.timing;
  // the records over their whole time on screen, with their lens and 12 px round
  const pos = await sweep(page, B(T.con.at), B(T.end.fade[1]), 0.25, () => window.SKY.NODES.map((_, m) => { const q = window.SKY.nodeAt(m, window.__t); return [q.x, q.y, q.R]; }));
  const outside = pos.flat().filter(([x, y, R]) => x - R - 12 < x0 || x + R + 12 > x1 || y - R - 12 < y0 || y + R + 12 > y1);
  ok(outside.length === 0, 'a record leaves the safe area: ' + JSON.stringify(outside.slice(0, 3).map(v => v.map(Math.round))));
  // clear of the mark's box (it lands as the records close)
  const mk = await at(page, LAST, () => { const b = document.querySelector('.tz-mark').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
  ok(pos.flat().every(([x, y, R]) => x + R + 16 < mk[0] || x - R - 16 > mk[2] || y + R + 16 < mk[1] || y - R - 16 > mk[3]), 'a record under the mark');
  // the links at k27, the web whole: none crosses another, none runs over a record that is not one of its two
  const w = await at(page, B(27), () => { const S = window.SKY, P = i => { const q = S.lightAt(i, window.__t); return [q.x, q.y]; };
    return { L: S.LINKS.map(l => [l.i, l.j, P(l.i), P(l.j)]), N: S.NODES.map((n, m) => [n.i, ...P(n.i), S.nodeAt(m, window.__t).R]) }; });
  w.L.forEach(([i, j, a, b], n) => w.L.forEach(([k, l, c, d], m) => { if (m > n && ![k, l].some(v => v === i || v === j)) ok(!crosses(a, b, c, d), `links ${n} and ${m} cross`); }));
  w.L.forEach(([i, j, a, b], n) => w.N.forEach(([k, x, y, R]) => { if (k !== i && k !== j) ok(segDist(x, y, a, b) >= R + 10, `link ${n} runs over record ${k}`); }));
  // no other light within 36 px of a record while the web is up, no bright fine star within 26 px of one
  const crowd = await page.evaluate(([t0, t1]) => { const S = window.SKY, own = new Set([S.ODD, ...S.CON, ...S.OUT]), out = [];
    for (const n of S.NODES) { const L = S.LIGHTS[n.i];
      for (let i = 0; i < S.LIGHTS.length; i++) if (!own.has(i)) for (let t = t0; t <= t1; t += 0.5) { const a = S.lightAt(i, t), b = S.lightAt(n.i, t);
        if (Math.hypot(a.x - b.x, a.y - b.y) < 36) { out.push(['light', n.i, i, +t.toFixed(1)]); break; } }
      for (const f of S.FIELD) if (f.b > 0.18 && Math.hypot(f.x + 0.5 - L.x, f.y + 0.5 - L.y) < 26) out.push(['fine star', n.i, f.x, f.y]); }
    return out; }, [B(T.meteor.at), B(T.end.fade[1])]);
  eq(crowd, []);
});
check('ontology', 'the links and lenses stand out from the sky behind them', async page => {   // Review Focus 2
  const r = await at(page, B(27), () => { const { L, w, h } = __luma(), S = window.SKY, t = window.__t;
    const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const rad = i => { const m = S.NODES.findIndex(n => n.i === i); return m < 0 ? S.HUB : S.NODES[m].R; };
    const lines = [];
    for (const l of S.LINKS) { const o = S.lightAt(l.i, t), f = S.lightAt(l.j, t), d = Math.hypot(f.x - o.x, f.y - o.y), ux = (f.x - o.x) / d, uy = (f.y - o.y) / d;
      const a0 = rad(l.i) + 5, a1 = d - rad(l.j) - 5;
      for (const k of [0.2, 0.35, 0.5, 0.65, 0.8]) { const e = a0 + (a1 - a0) * k, x = o.x + ux * e, y = o.y + uy * e;
        const top = Math.max(...[-1.5, -0.5, 0.5, 1.5].map(q => lum(x - uy * q, y + ux * q)));
        const bg = [-14, -12, -10, 10, 12, 14].map(q => lum(x - uy * q, y + ux * q)).sort((a, b) => a - b);
        lines.push(top - (bg[2] + bg[3]) / 2); } }
    const lenses = S.NODES.map((n, m) => { const q = S.nodeAt(m, t), ring = (rd, k) => { const v = []; for (let a = 0; a < k; a++) v.push(lum(q.x + rd * Math.cos(2 * Math.PI * a / k), q.y + rd * Math.sin(2 * Math.PI * a / k))); return v; };
      const bg = ring(q.R + 12, 16).sort((a, b) => a - b); return Math.max(...ring(0.95 * q.R, 24)) - (bg[7] + bg[8]) / 2; });
    return { lines, lenses }; });
  const good = r.lines.filter(c => c >= 30).length, med = [...r.lines].sort((a, b) => a - b)[r.lines.length >> 1];
  ok(good >= 0.85 * r.lines.length, `the links stand out at ${good} of ${r.lines.length} points (median ${med.toFixed(0)})`);
  ok(r.lenses.every(c => c >= 40), 'a lens lost in the sky: ' + r.lenses.map(c => c.toFixed(0)).join(' '));
});

/* ---------------- the mark, alone to the end (Task 4) ---------------- */
check('mark', 'the odd light becomes the mark, landing without overshoot', async (page, fmt) => {   // Review Focus 3
  const T = SPEC.timing.mark;
  const s = await sweep(page, B(T.hit) - 0.5, LAST, 1 / 30, () => { const m = document.querySelector('.tz-mark'), r = m.getBoundingClientRect();
    return [window.__t, __vis(m), r.width, (r.left + r.right) / 2, (r.top + r.bottom) / 2, window.SKY.lightAt(window.SKY.ODD, window.__t).b]; });
  ok(s.filter(([t]) => t < B(T.hit) - 1e-6).every(([, v]) => v < 0.01), 'the mark shows before the hit');
  const w = s.filter(([t]) => t >= B(T.hit)).map(x => x[2]), wEnd = w[w.length - 1];
  w.slice(1).forEach((x, i) => ok(x >= w[i] - 1e-6 && x <= wEnd + 1e-6, 'overshoot or shrink at sample ' + i));
  const z = s[s.length - 1]; ok(Math.hypot(z[3] - LAYOUT[fmt].MK[0], z[4] - LAYOUT[fmt].MK[1]) <= 2, 'off MK');
  ok(s.filter(([t]) => t >= B(T.hit + 1)).every(x => x[5] < 0.01), 'the odd light is still there');
});
check('end', 'the mark alone holds to the last frame; the web and the odd light have gone into it, the shooting star long spent', async page => {
  const T = SPEC.timing;
  const s = await sweep(page, B(T.mark.hit), LAST, 1 / 30, () => { const S = window.SKY, t = window.__t;
    return [t, __vis(document.querySelector('.tz-mark')), Math.max(...S.linesAt(t).map(l => l.p * (1 - l.r) * l.a)),
      Math.max(...S.NODES.map((_, n) => S.nodeAt(n, t).open * S.nodeAt(n, t).a)), S.meteorAt(t).a, S.lightAt(S.ODD, t).b]; });
  ok(s.filter(([, m]) => m >= 0.99).length / 30 >= 2.5, 'held < 2.5 s');
  ok(s[s.length - 1][1] >= 0.99, 'not on the last frame');
  ok(s.filter(([t]) => t >= B(T.end.fade[1])).every(x => x[2] < 0.01 && x[3] < 0.01 && x[4] < 0.01 && x[5] < 0.01), 'the web, the shooting star or the odd light is still there');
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
      await page.addInitScript(() => { window.__canvasText = 0; const C = CanvasRenderingContext2D.prototype;
        for (const k of ['fillText', 'strokeText']) { const f = C[k]; C[k] = function (...a) { window.__canvasText++; return f.apply(this, a); }; } });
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
        const snap = t => { window.SEEK(t); const m = S.meteorAt(t);
          return { met: m.a > 0.01 ? [m.x, m.y, m.x - m.ux * m.tail, m.y - m.uy * m.tail] : null,
            ends: S.linesAt(t).map(({ i, j, p, r, a }) => { const v = p * (1 - r); if (a <= 0.01 || v <= 0) return null; const o = S.lightAt(i, t), f = S.lightAt(j, t);
              return [o.x + (f.x - o.x) * v, o.y + (f.y - o.y) * v]; }),
            rects: [...document.querySelectorAll('.tz-mark')].map(e => { if (__vis(e) <= 0.01) return null;
              const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }) }; };
        const mv = (a, b) => (a && b) ? Math.max(...a.map((v, k) => Math.abs(v - b[k]))) : 0;
        let prev = snap(0);
        for (let f = 0; f < N; f++) { const next = snap((f + 1) / FPS);
          const d = Math.max(mv(prev.met, next.met), ...prev.ends.map((e, k) => mv(e, next.ends[k])), ...prev.rects.map((r, k) => mv(r, next.rects[k])));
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
