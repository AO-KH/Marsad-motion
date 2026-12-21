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
// إذا مرصد شاف التغيير»: once Marsad holds the changed light the ontology draws out of it, then gathers into the mark on
// the strongest kick, and the mark holds alone to the end; (2026-12-21) with their reference clip, «ابغى شي قريب من هذا»
// and «بنفسجي»: a shooting star swoops in trailing ribbons and glitter, loops, dives into the light and bursts there, and
// the web is radial (sixteen links out of the light, eight children further out, thirty-two links between records)
const T = { sky: { in: [0, 4.5] }, blink: { peaks: [7.5, 8.25, 10.5, 11.25, 13.5, 14.25, 16.5, 17.25], steady: [19, 20] },
  flare: { out: [20.5, 22.5] }, aur: { rise: [13, 19] }, meteor: { in: 10, at: 19, trail: 2 }, burst: { at: 19, grow: 1.5, fade: [19.5, 22] },
  con: { at: 20, step: 0.125 }, out: { at: 24, step: 0.0625 }, web: { at: 25, step: 0.03125, each: 0.5 }, mark: { hit: 28, land: [28, 29.5] },
  end: { gather: [[28, 29], [28.5, 29.5]], fade: [28, 30], dip: [29, 33] } };
const SPEC = {
  music: { file: 'fit/marsad-teaser-music.wav', bpm: 158.66, downbeat: 0.028, start: 4.44, fade_in: 1.5, fade_out: 1.6, true_peak: -3 },
  // one soft swoosh as the shooting star lands; the effects are levelled as one stem (sfx_level), so with a single effect that
  // level alone sets it: -35 LUFS puts its peak about 16 dB under the music there («قلل من صوت ال whoosh», 2026-12-21)
  sfx: [{ type: 'swoosh', beat: 19, seed: 71, dur: 0.9, rise: 0.7, f0: 400, f1: 2400, f2: 700, body: 0.35, pan0: 0, pan1: 0, width: 0.4 }],
  sfx_level: -35,
  timing: T,
  onto: { spokes: 16, children: 8, cross: 32 },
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
// (the lights' own motion, the camera's slow push towards the odd light, is checked under depth)
check('sky', 'lights fill the frame; the odd light and the records stay put', async (page, fmt) => {
  const r = await page.evaluate(() => { const S = window.SKY, n = S.LIGHTS.length, con = [];
    for (const i of [...S.CON, ...S.OUT]) for (const t of [2, 7, 12]) { const a = S.lightAt(i, t), c = S.lightAt(i, t + 1 / 30);
      con.push(Math.hypot(c.x - a.x, c.y - a.y)); }
    const o0 = S.lightAt(S.ODD, 0.5), o1 = S.lightAt(S.ODD, 14.5);
    return { n, maxCon: Math.max(...con), odd: [o0.x, o0.y, o1.x, o1.y],
      dark0: Math.max(...S.LIGHTS.map((_, i) => S.lightAt(i, 0).b)) }; });
  ok(r.n >= 200); ok(r.maxCon <= 0.05, 'the records drift ' + r.maxCon);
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
// the user's realistic reference (2026-12-21, «شف هذا كيف واقعي», option 1): white stars on a near-black sky, so the
// aurora stays (their call, 2026-12-20) but much fainter, at most 0.38 where it was up to 0.95
check('stars', 'the sky\'s lights are white, blue-white or warm like the reference, never tinted lavender', async page => {
  // each light at least 0.45 bright at 5 s over dark sky (the aurora tints what is over it): its brightest pixel within
  // 2 px; lavender or pink shows as a green deficit (green the lowest channel by 4 or more)
  const c = await at(page, 5, () => { const { L, w, h, cv } = __luma(), d = cv.getContext('2d').getImageData(0, 0, w, h).data, S = window.SKY;
    const own = new Set([S.ODD, ...S.CON, ...S.OUT]), out = [];
    S.LIGHTS.forEach((_, i) => { if (own.has(i)) return; const p = S.lightAt(i, 5); if (p.b < 0.45) return;
      const X = Math.round(p.x), Y = Math.round(p.y); if (X < 8 || Y < 8 || X >= w - 8 || Y >= h - 8) return;
      if (Math.max(...[[-7, 0], [7, 0], [0, -7], [0, 7]].map(([dx, dy]) => L[(Y + dy) * w + X + dx])) > 22) return;
      let best = -1, bi = -1; for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) if (L[y * w + x] > best) { best = L[y * w + x]; bi = 4 * (y * w + x); }
      out.push(Math.min(d[bi], d[bi + 2]) - d[bi + 1] >= 4 ? 1 : 0); });
    return out; });
  ok(c.length >= 25, 'bright lights over dark sky: ' + c.length);
  const tinted = c.filter(v => v).length;
  ok(tinted <= 0.2 * c.length, `${tinted} of ${c.length} bright lights are tinted lavender or pink`);
});
check('aurora', 'the purple aurora stays, much fainter: it fades in, flows slowly and never flashes', async (page, fmt) => {
  const a = await sweep(page, 0, LAST, 1 / 30, () => window.SKY.auroraAt(window.__t).a);
  const top = Math.max(...a);
  ok(a[0] < 0.02, 'lit at t = 0'); ok(top >= 0.22 && top <= 0.38, 'the aurora at its fullest: ' + top.toFixed(3));
  ok(a.slice(1).every((v, i) => Math.abs(v - a[i]) <= 0.02), 'jumps by more than 0.02 in a frame');
  // the aurora at its fullest, alone: half a beat before the shooting star lands (the burst's violet bubble and the
  // web's violet glow are not the aurora; the cross is between blinks)
  const cover = await at(page, B(T.meteor.at - 0.5), () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 2] > d[i + 1] + 14 && d[i] > d[i + 1] + 6) n++; return n / (d.length / 16); });
  ok(cover >= 0.05 && cover <= 0.7, 'purple covers ' + (100 * cover).toFixed(0) + ' % of the frame');
});
check('aurora', 'the night is near black like the reference (its median luma 9)', async page => {
  // the stage canvas's median and 90th-percentile luma: as the sky settles, with the aurora at its fullest, and with the
  // web whole
  for (const t of [5, B(T.meteor.at - 0.5), B(27)]) {
    const [med, p90] = await at(page, t, () => { const { L } = __luma(), s = []; for (let i = 0; i < L.length; i += 13) s.push(L[i]);
      s.sort((a, b) => a - b); return [s[s.length >> 1], s[Math.floor(0.9 * s.length)]]; });
    ok(med <= 14, `the sky's median luma at ${t.toFixed(2)} s: ${med.toFixed(1)}`);
    ok(p90 <= 40, `the sky's 90th-percentile luma at ${t.toFixed(2)} s: ${p90.toFixed(1)}`);
  }
});

/* ---------------- depth: the camera moves slowly in towards the odd light (2026-12-21, option 1) ---------------- */
// like the reference, the sky has real depth: the whole time, the lights, the glowing stars, the star clusters and the
// dust stream straight out from the odd light, the nearer the faster, never faster than 2.5 px a frame (no warp); the
// fine stars, the Milky Way, the aurora, the odd light and the records are at infinity and stay put.
// SKY.GLOBS and globAt(n, t) {x, y, s (its scale)}; SKY.DUST and dustAt(n, t) {x, y, a}; LIGHTS, DATA, GLOBS carry z
// (0 far to 1 near)
check('depth', 'the lights, glowing stars, clusters and dust stream out from the odd light, the nearer the faster', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK, [W, H] = SIZE[fmt];
  const r = await page.evaluate(([mx, my, W, H]) => { const S = window.SKY, own = new Set([S.ODD, ...S.CON, ...S.OUT]), dt = 1 / 30;
    const items = [], out = { fast: [], bad: [], count: {}, lights: {} };
    S.LIGHTS.forEach((L, i) => { if (!own.has(i)) items.push(['light', i, t => S.lightAt(i, t), L.z]); });
    S.DATA.forEach((d, i) => items.push(['data', i, t => S.dataAt(i, t), d.z]));
    (S.GLOBS || []).forEach((c, i) => items.push(['glob', i, t => S.globAt(i, t), c.z]));
    (S.DUST || []).forEach((d, i) => items.push(['dust', i, t => S.dustAt(i, t), 1]));
    for (const [k] of items) out.count[k] = (out.count[k] || 0) + 1;
    for (const t of [1, 7, 14]) { const rel = [];
      for (const [kind, i, f, z] of items) { const a = f(t), b = f(t + dt), ra = Math.hypot(a.x - mx, a.y - my), st = Math.hypot(b.x - a.x, b.y - a.y);
        if (a.x < -20 || a.x > W + 20 || a.y < -20 || a.y > H + 20) continue;
        if (st > 2.5) out.fast.push([kind, i, t, +st.toFixed(2)]);
        if (ra >= 60) { const c = ((b.x - a.x) * (a.x - mx) + (b.y - a.y) * (a.y - my)) / ((st * ra) || 1);
          if (st <= 1e-6 || c < Math.cos(2 * Math.PI / 180)) out.bad.push([kind, i, t, +st.toFixed(4), +c.toFixed(3)]);
          if (kind === 'light') rel.push([z, (Math.hypot(b.x - mx, b.y - my) - ra) / (ra * dt), st]); } }
      out.lights[t] = rel; }
    return out; }, [mx, my, W, H]);
  ok((r.count.glob || 0) >= 2, 'no star clusters'); ok((r.count.dust || 0) >= 100, 'dust: ' + (r.count.dust || 0));
  ok(r.fast.length === 0, 'faster than 2.5 px a frame: ' + JSON.stringify(r.fast.slice(0, 4)));
  ok(r.bad.length === 0, 'not streaming straight out from the odd light: ' + JSON.stringify(r.bad.slice(0, 4)));
  const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
  for (const t of [1, 7, 14]) { const L = r.lights[t].sort((a, b) => a[0] - b[0]), q = L.length >> 2;
    ok(L.length >= 140, `lights on screen at ${t} s: ${L.length}`);
    const far = med(L.slice(0, q).map(v => v[1])), near = med(L.slice(-q).map(v => v[1]));
    ok(near >= 2.5 * far, `the near lights barely faster than the far ones at ${t} s (${near.toFixed(4)} against ${far.toFixed(4)} a second)`);
    const half = med(L.slice(L.length >> 1).map(v => v[2]));
    ok(half >= 0.12, `the camera hardly moves at ${t} s: the nearer half of the lights move ${half.toFixed(3)} px a frame`); }
});
check('depth', 'two or three star clusters like the reference, dense and white, clear of the odd light, the web, the glowing stars and the mark', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK, [W, H] = SIZE[fmt], T = SPEC.timing;
  const g = await page.evaluate(() => { const S = window.SKY, P = i => [S.LIGHTS[i].x, S.LIGHTS[i].y], ts = [];
    for (let t = 0; t <= 14.99; t += 0.25) ts.push(t);
    return { globs: (S.GLOBS || []).map((c, n) => ({ n: c.stars, R: c.R, path: ts.map(t => { const q = S.globAt(n, t); return [t, q.x, q.y, q.s]; }) })),
      data: S.DATA.map((d, i) => ts.map(t => { const p = S.dataAt(i, t); return [p.x, p.y, Math.max(d.R, d.spike)]; })),
      nodes: S.NODES.map(n => P(n.i)), links: S.LINKS.map(l => [P(l.i), P(l.j)]) }; });
  ok(g.globs.length >= 2 && g.globs.length <= 3, 'clusters: ' + g.globs.length);
  const MW2 = (fmt === '9x16' ? 300 : 230) / 2, MH2 = MW2 * 1637 / 2145;
  g.globs.forEach((c, n) => {
    ok(c.n >= 250, `cluster ${n} is thin: ${c.n} stars`); ok(c.R >= 30 && c.R <= 90, `cluster ${n}'s radius: ${c.R}`);
    const [, x0, y0] = c.path[0]; ok(x0 - c.R >= 0 && x0 + c.R <= W && y0 - c.R >= 0 && y0 + c.R <= H, `cluster ${n} starts off the frame`);
    c.path.forEach(([t, x, y, s], i) => { const R = c.R * s;
      ok(Math.hypot(x - mx, y - my) >= 260 + R, `cluster ${n} near the odd light at ${t}`);
      ok(Math.abs(x - mx) >= MW2 + R + 30 || Math.abs(y - my) >= MH2 + R + 30, `cluster ${n} under the mark at ${t}`);
      if (t >= B(T.con.at) - 0.5 && t <= B(T.end.fade[1])) {
        ok(g.nodes.every(([nx, ny]) => Math.hypot(x - nx, y - ny) >= 60 + R), `cluster ${n} on a record at ${t}`);
        ok(g.links.every(([a, b]) => segDist(x, y, a, b) >= 40 + R), `cluster ${n} on a link at ${t}`); }
      ok(g.data.every(p => Math.hypot(p[i][0] - x, p[i][1] - y) >= R + p[i][2] + 10), `a glowing star in cluster ${n} at ${t}`); }); });
  // as drawn at 5 s: each shows at least 30 separate points of light within its radius, white (median chroma 0.12 at
  // most). A point's own light is its pixel less the sky behind it (each channel's median over its 5 x 5 border), so an
  // aurora cloud behind a cluster does not count as the cluster's colour
  const seen = await at(page, 5, () => { const { w, h, cv } = __luma(), d = cv.getContext('2d').getImageData(0, 0, w, h).data, S = window.SKY, pts = __stars(40);
    const own = (x, y) => { const i = 4 * (y * w + x), bd = [0, 1, 2].map(() => []);
      for (let k = -2; k <= 2; k++) for (const [dx, dy] of [[k, -2], [k, 2], ...(k > -2 && k < 2 ? [[-2, k], [2, k]] : [])]) { const j = 4 * ((y + dy) * w + x + dx); for (let c = 0; c < 3; c++) bd[c].push(d[j + c]); }
      return [0, 1, 2].map(c => Math.max(0, d[i + c] - bd[c].sort((a, b) => a - b)[8])); };
    return (S.GLOBS || []).map((c, n) => { const q = S.globAt(n, 5), R = c.R * q.s, inside = pts.filter(([x, y]) => Math.hypot(x - q.x, y - q.y) <= R);
      const ch = inside.map(([x, y]) => { const v = own(x, y), a = Math.max(...v), b = Math.min(...v); return (a - b) / (a || 1); }).sort((a, b) => a - b);
      return [inside.length, ch.length ? +ch[ch.length >> 1].toFixed(3) : 1]; }); });
  ok(seen.length >= 2 && seen.every(([n, c]) => n >= 30 && c <= 0.12), 'the clusters as drawn (points of light, median chroma): ' + JSON.stringify(seen));
});

/* ---------------- the data, scattered like the user's second clip (2026-12-20), over the stars, which stay ---------------- */
// «غير هذي وخلها نجوم مضيئة» (2026-12-20): the data's streaks, chips, shelves and columns became glowing stars
check('data', 'the stars stay; the data is glowing stars over them, scattered clear of the odd light and the web', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK;
  // (they now move with the camera, so their clearance holds along their paths while the web is up; their speed is
  // checked under depth)
  const T = SPEC.timing;
  const r = await page.evaluate(([t0, t1]) => { const S = window.SKY, at = i => [S.LIGHTS[i].x, S.LIGHTS[i].y], ts = [];
    for (let t = t0; t <= t1 + 1e-9; t += 0.25) ts.push(t);
    return { lights: S.LIGHTS.length, clusters: (S.CLUSTERS || []).length, data: S.DATA.map(d => [d.kind, d.x, d.y, d.r, d.R, d.spike, d.z]),
      path: S.DATA.map((_, i) => ts.map(t => { const p = S.dataAt(i, t); return [p.x, p.y]; })),
      nodes: S.NODES.map(n => at(n.i)), links: S.LINKS.map(l => [at(l.i), at(l.j)]) }; }, [B(T.con.at) - 0.5, B(T.end.fade[1])]);
  ok(r.lights >= 240, 'stars removed: ' + r.lights);
  eq(r.clusters, 0);
  const n = r.data.length; ok(n >= 70, 'glowing stars: ' + n);
  ok(r.data.every(d => d[0] === 'star'), 'not a glowing star: ' + (r.data.find(d => d[0] !== 'star') || [])[0]);
  ok(r.data.every(([, , , c, R]) => c >= 1 && c <= 3 && R >= 4 && R <= 16 && R >= 3 * c), 'a core or halo out of range');
  // spikes on a few of the brightest only, as on a photograph's brightest stars (the reference has none)
  const sp = r.data.filter(d => d[5] > 0);
  ok(sp.length >= 0.04 * n && sp.length <= 0.15 * n && sp.every(d => d[5] >= 6 && d[5] <= 26 && d[6] >= 0.7), `spikes on ${sp.length} of ${n}`);
  ok(r.data.every((a, i) => r.data.every((b, j) => j <= i || Math.hypot(a[1] - b[1], a[2] - b[2]) >= 30)), 'two glowing stars in a clump');
  const ext = d => Math.max(d[4], d[5]);
  ok(r.data.every(d => Math.hypot(d[1] - mx, d[2] - my) >= 90 + ext(d)), 'a glowing star in the odd light\'s clear field');
  ok(r.nodes.length === SPEC.onto.spokes + SPEC.onto.children && r.data.every((d, i) => r.path[i].every(([x, y]) => r.nodes.every(c => Math.hypot(x - c[0], y - c[1]) >= 50 + ext(d)))), 'a glowing star on a record');
  ok(r.data.every((d, i) => r.path[i].every(([x, y]) => r.links.every(([a, b]) => segDist(x, y, a, b) >= 24 + ext(d)))), 'a glowing star on a link');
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

/* ---------------- the shooting star and the burst (2026-12-21) ---------------- */
// the user's changes: «ابغى اغير الدائره اخليها شهاب», the ring became a shooting star; then, with a reference clip,
// «ابغى شي قريب من هذا» and «بنفسجي»: the star swoops in trailing twisting ribbons and sparkling dust, loops once, dives
// into the odd light and bursts there, in Marsad's purples. meteorAt(t) {x, y, a, glow, trail (the arc length of its
// trail), tx, ty (its trail's far end)}; GLITTER and glitterAt(n, t) {x, y, a}; burstAt(t) {a, r (the shockwave's
// radius), core}; SPARKS and sparkAt(n, t) {x, y, a}
check('meteor', 'a shooting star swoops in from beyond the frame, loops once, and dives into the odd light', async (page, fmt) => {   // Review Focus 3
  const T = SPEC.timing.meteor, [W, H] = SIZE[fmt];
  ok(await page.evaluate(() => typeof window.SKY.meteorAt === 'function'), 'no shooting star');
  const s = await sweep(page, B(T.in) - 0.5, B(T.at + T.trail) + 0.2, 1 / 30, () => { const S = window.SKY, t = window.__t, m = S.meteorAt(t), o = S.lightAt(S.ODD, t);
    return [t, m.a, m.x, m.y, m.trail, Math.hypot(m.x - o.x, m.y - o.y), m.glow]; });
  ok(s.filter(([t]) => t < B(T.in)).every(([, a]) => a < 0.01), 'visible before its beat');
  const fly = s.filter(([t]) => t >= B(T.in) && t <= B(T.at)), last = fly[fly.length - 1];
  // from beyond the frame, at full strength from its beat; once in, it stays in the frame
  const [, , x0, y0, , , gl] = fly[0];
  ok(x0 + gl < 0 || y0 + gl < 0 || x0 - gl > W || y0 - gl > H, 'starts inside the frame');
  ok(fly.every(([, a]) => a >= 0.99), 'fades in instead of coming in');
  const inF = fly.findIndex(([, , x, y]) => x - gl >= 0 && y - gl >= 0 && x + gl <= W && y + gl <= H);
  ok(inF > 0 && fly.slice(inF).every(([, , x, y]) => x >= 0 && y >= 0 && x <= W && y <= H), 'leaves the frame once in');
  // it loops: its path crosses itself
  const P = fly.map(([, , x, y]) => [x, y]);
  let loop = false; for (let i = 0; i + 1 < P.length && !loop; i++) for (let j = i + 2; j + 1 < P.length; j++) if (crosses(P[i], P[i + 1], P[j], P[j + 1])) { loop = true; break; }
  ok(loop, 'no loop');
  // a shooting star's pace: in already moving (≥ 20 px a frame), never faster than 60, slowing into the light
  const steps = fly.slice(1).map((f, i) => Math.hypot(f[2] - fly[i][2], f[3] - fly[i][3]));
  ok(steps[0] >= 20, `starts from rest (${steps[0].toFixed(1)} px)`);
  ok(Math.max(...steps) <= 60, `too fast (${Math.max(...steps).toFixed(1)} px a frame)`);
  ok(steps[steps.length - 1] <= 2, `still moving fast as it lands (${steps[steps.length - 1].toFixed(1)} px)`);
  ok(last[5] < 1, 'not on the light');
  // a long trail while it flies (≥ 300 px from a second in to half a second before it lands), drawn into the light
  // a trail's length after it lands; the star itself spent a beat after landing
  ok(fly.filter(([t]) => t >= B(T.in) + 1 && t <= B(T.at) - 0.5).every(f => f[4] >= 300), 'a short trail');
  ok(s.filter(([t]) => t >= B(T.at + T.trail)).every(f => f[4] <= 2), 'the trail lingers');
  ok(s.filter(([t]) => t >= B(T.at + 1)).every(([, a]) => a < 0.01), 'still there a beat after landing');
});
check('meteor', 'it sheds glitter along its path, each speck gone within a second, all of it soon after it lands', async page => {
  const T = SPEC.timing.meteor;
  ok(await page.evaluate(() => Array.isArray(window.SKY.GLITTER) && typeof window.SKY.glitterAt === 'function'), 'no glitter');
  const r = await page.evaluate(([t0, t1, t2]) => { const S = window.SKY, path = [], first = [];
    for (let t = t0; t <= t1 + 1e-9; t += 1 / 30) { const m = S.meteorAt(t); path.push([m.x, m.y]); }
    let early = 0, late = 0;
    for (let n = 0; n < S.GLITTER.length; n++) { let f = null;
      for (let t = t0 - 0.5; t <= t2 + 1e-9; t += 1 / 30) { const q = S.glitterAt(n, t);
        if (q.a > 0.01) { if (t < t0) early++; if (t >= t2) late++; if (!f) f = [q.x, q.y]; } }
      first.push(f); }
    return { n: S.GLITTER.length, path, first, early, late }; }, [B(T.in), B(T.at), B(T.at + 3)]);
  ok(r.n >= 120, 'only ' + r.n + ' specks');
  eq([r.early, r.late], [0, 0]);
  const off = r.first.map(f => f ? Math.min(...r.path.slice(1).map((b, i) => segDist(f[0], f[1], r.path[i], b))) : Infinity);
  ok(off.every(d => d <= 60), 'a speck born away from the path: ' + Math.max(...off).toFixed(0) + ' px');
});
check('meteor', 'as it lands the light bursts: a shockwave grows and fades, sparks fly out and fade', async (page, fmt) => {
  const T = SPEC.timing.burst, [W, H] = SIZE[fmt];
  ok(await page.evaluate(() => typeof window.SKY.burstAt === 'function' && Array.isArray(window.SKY.SPARKS)), 'no burst');
  const s = await sweep(page, B(T.at) - 0.3, B(T.fade[1]) + 0.2, 1 / 30, () => { const b = window.SKY.burstAt(window.__t); return [window.__t, b.a, b.r, b.core]; });
  ok(s.filter(([t]) => t < B(T.at)).every(([, a, , c]) => a === 0 && c === 0), 'bursts before the star lands');
  const grow = s.filter(([t]) => t >= B(T.at) && t <= B(T.at + T.grow)), R = s[s.length - 1][2];
  grow.slice(1).forEach((f, i) => ok(f[2] >= grow[i][2] - 1e-6 && f[2] <= R + 1e-6, 'the shockwave shrinks or grows past its size'));
  ok(s.filter(([t]) => t > B(T.at + T.grow)).every(f => Math.abs(f[2] - R) < 1e-6), 'the shockwave still grows after its beats');
  ok(R >= 0.25 * Math.min(W, H) && R <= 0.45 * Math.min(W, H), `the shockwave's size (${R.toFixed(0)} px)`);
  ok(s.filter(([t]) => t >= B(T.fade[1])).every(([, a, , c]) => a < 0.01 && c < 0.01), 'the burst lingers');
  const sp = await page.evaluate(([t0, t1]) => { const S = window.SKY, o = S.lightAt(S.ODD, t0), out = [];
    for (let n = 0; n < S.SPARKS.length; n++) { const v = []; for (let t = t0; t <= t1; t += 1 / 30) { const q = S.sparkAt(n, t); v.push([q.a, Math.hypot(q.x - o.x, q.y - o.y)]); } out.push(v); }
    return out; }, [B(T.at), B(T.fade[1]) + 0.2]);
  ok(sp.length >= 100, 'only ' + sp.length + ' sparks');
  sp.forEach((v, n) => { v.slice(1).forEach((f, i) => { if (f[0] > 0.01) ok(f[1] >= v[i][1] - 1e-6, `spark ${n} flies back in`); });
    ok(v[v.length - 1][0] < 0.01, `spark ${n} lingers`); });
});
// where the ring sat round the light (radius 72 in 9:16, 64 in 16:9), once the links are out and the cross and the
// burst have gone: the sky's own level, between the links (an old ring's rim stood 60 or more above it)
check('meteor', 'no ring round the odd light', async (page, fmt) => {
  const R = { '9x16': 72, '16x9': 64 }[fmt];
  const d = await at(page, B(23), R => { const { L, w, h, cv } = __luma(), k = cv.width / window.STAGE_W, S = window.SKY, t = window.__t, o = S.lightAt(S.ODD, t);
    const lum = (x, y) => { x = Math.round(x * k); y = Math.round(y * k); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const spokes = S.CON.map(i => { const q = S.lightAt(i, t); return Math.atan2(q.y - o.y, q.x - o.x); });
    const rim = [], bg = [];
    for (let a = 0; a < 360; a += 1) { const r = a * Math.PI / 180;
      if (spokes.some(v => Math.abs(Math.atan2(Math.sin(r - v), Math.cos(r - v))) < 7 * Math.PI / 180)) continue;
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
// one speed: the beats each link of a wave takes per pixel it runs, the same for every link (within 1 %)
const lengths = (page, idx, L) => page.evaluate(([idx, L]) => { const S = window.SKY;
  return idx.map(n => Math.hypot(S.LIGHTS[L[n].j].x - S.LIGHTS[L[n].i].x, S.LIGHTS[L[n].j].y - S.LIGHTS[L[n].i].y)); }, [idx, L]);
check('ontology', 'from the breakdown, sixteen links sweep out of the odd light, one every eighth of a beat, all at one speed', async page => {
  const T = SPEC.timing.con, g = await graph(page), sp = g.L.map((_, n) => n).filter(n => g.L[n].lv === 1);
  eq(sp.length, SPEC.onto.spokes);
  ok(sp.every(n => g.L[n].i === g.ODD), 'a spoke not from the odd light');
  eq(sp.map(n => g.L[n].j), g.CON);
  sp.forEach((n, m) => eq(g.L[n].k0, T.at + T.step * m));
  const d = await lengths(page, sp, g.L), rate = sp.map((n, m) => g.L[n].each / d[m]);
  ok(Math.max(...rate) / Math.min(...rate) <= 1.01, 'the spokes run at different speeds');
  // a wave, never a flash: at most five records light within any 0.1 s
  const arr = sp.map(n => B(g.L[n].k0 + g.L[n].each)).sort((a, b) => a - b);
  ok(arr.every((t, i) => i < 5 || t - arr[i - 5] > 0.1), 'records light in a clump');
  await drawsOnItsBeats(page, sp, g.L);
});
check('ontology', 'on the bass return, a child lights further out along each inner record\'s spoke', async page => {
  const T = SPEC.timing, g = await graph(page), ch = g.L.map((_, n) => n).filter(n => g.L[n].lv === 2);
  eq(ch.length, SPEC.onto.children);
  ok(ch.every(n => g.CON.includes(g.L[n].i)), 'a child not from a record of the spokes');
  eq(ch.map(n => g.L[n].j).sort((a, b) => a - b), [...g.OUT].sort((a, b) => a - b));        // each child reached once
  ch.forEach((n, m) => { const l = g.L[n]; eq(l.k0, T.out.at + T.out.step * m);
    ok(arrival(g, l.i) <= l.k0, 'link ' + n + ' leaves its record before that record is lit'); });
  eq(Math.min(...ch.map(n => g.L[n].k0)), 24);                                                // the bass comes back on k24
  const d = await lengths(page, ch, g.L), sd = await lengths(page, g.L.map((_, n) => n).filter(n => g.L[n].lv === 1), g.L);
  const r0 = g.L.filter(l => l.lv === 1).map((l, m) => l.each / sd[m])[0];
  ok(ch.every((n, m) => Math.abs(g.L[n].each / d[m] / r0 - 1) <= 0.01), 'the children run at another speed');
  // along the spoke: the child, its record and the odd light in a line (within 2 degrees)
  const ang = await page.evaluate(([idx, L, ODD]) => { const S = window.SKY, P = i => [S.LIGHTS[i].x, S.LIGHTS[i].y];
    return idx.map(n => { const [ox, oy] = P(ODD), [ax, ay] = P(L[n].i), [bx, by] = P(L[n].j);
      const u = Math.atan2(ay - oy, ax - ox), v = Math.atan2(by - ay, bx - ax); return Math.abs(Math.atan2(Math.sin(u - v), Math.cos(u - v))) * 180 / Math.PI; }); }, [ch, g.L, g.ODD]);
  ok(ang.every(a => a <= 2), 'a child off its spoke: ' + ang.map(a => a.toFixed(1)).join(' '));
  await drawsOnItsBeats(page, ch, g.L);
});
check('ontology', 'then the records link round the light, each link once both its records are lit', async page => {
  const T = SPEC.timing, g = await graph(page), cr = g.L.map((_, n) => n).filter(n => g.L[n].lv === 3), recs = [...g.CON, ...g.OUT];
  eq(cr.length, SPEC.onto.cross);
  const key = l => [Math.min(l.i, l.j), Math.max(l.i, l.j)].join('-');
  ok(new Set(g.L.map(key)).size === g.L.length, 'two links join the same records');
  cr.forEach((n, m) => { const l = g.L[n];
    ok(recs.includes(l.i) && recs.includes(l.j) && l.i !== l.j, 'link ' + n + ' not between two records');
    eq([l.k0, l.each], [T.web.at + T.web.step * m, T.web.each]);
    ok(arrival(g, l.i) <= l.k0 && arrival(g, l.j) <= l.k0, 'link ' + n + ' starts before its records are lit'); });
  ok(cr.some(n => g.CON.includes(g.L[n].i) && g.CON.includes(g.L[n].j)), 'no link between two records of the spokes');
  ok(cr.some(n => g.OUT.includes(g.L[n].i) !== g.OUT.includes(g.L[n].j)), 'no link from a child to a record of the spokes');
  await drawsOnItsBeats(page, cr, g.L);
});
check('ontology', 'every record lights as a star as its link reaches it, without overshoot, and goes on the hit', async page => {
  const T = SPEC.timing, g = await graph(page), t0 = B(T.con.at) - 0.5;
  eq(g.N.map(n => n.i), [...g.CON, ...g.OUT]);
  const R1 = g.N.filter(n => n.lv === 1).map(n => n.R), R2 = g.N.filter(n => n.lv === 2).map(n => n.R);
  ok(R1.length === 16 && R2.length === 8 && R1.every(R => R >= 8 && R <= 14) && R2.every(R => R >= 6 && R <= 10) && Math.min(...R1) > Math.max(...R2), 'the records\' sizes');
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
  // the records over their whole time on screen, with their glow and 12 px round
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
// the user's realistic reference (2026-12-21, option 1): the web as its constellation, thin lavender-white lines between
// white stars (no lenses), with small stars along its strokes
check('ontology', 'the links are thin white lines and the records white stars, and they stand out from the sky', async page => {   // Review Focus 2
  const r = await at(page, B(27), () => { const { L, w, h, cv } = __luma(), d = cv.getContext('2d').getImageData(0, 0, w, h).data, S = window.SKY, t = window.__t;
    const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const chroma = (x, y) => { x = Math.round(x); y = Math.round(y); const i = 4 * (y * w + x), a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]); return (a - b) / (a || 1); };
    const rad = i => { const m = S.NODES.findIndex(n => n.i === i); return m < 0 ? S.HUB : S.NODES[m].R; };
    const lines = [];
    for (const l of S.LINKS) { const o = S.lightAt(l.i, t), f = S.lightAt(l.j, t), dd = Math.hypot(f.x - o.x, f.y - o.y), ux = (f.x - o.x) / dd, uy = (f.y - o.y) / dd;
      const a0 = rad(l.i) + 5, a1 = dd - rad(l.j) - 5;
      for (const k of [0.2, 0.35, 0.65, 0.8]) { const e = a0 + (a1 - a0) * k, x = o.x + ux * e, y = o.y + uy * e;
        const qs = [-1.5, -0.5, 0.5, 1.5], vs = qs.map(q => lum(x - uy * q, y + ux * q)), top = Math.max(...vs), qt = qs[vs.indexOf(top)];
        const bg = [-14, -12, -10, 10, 12, 14].map(q => lum(x - uy * q, y + ux * q)).sort((a, b) => a - b), base = (bg[2] + bg[3]) / 2;
        const width = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(q => lum(x - uy * q, y + ux * q) > base + 25).length;
        lines.push([top - base, width, chroma(x - uy * qt, y + ux * qt)]); } }
    const stars = S.NODES.map((n, m) => { const q = S.nodeAt(m, t), ring = (rd, k) => { const v = []; for (let a = 0; a < k; a++) v.push(lum(q.x + rd * Math.cos(2 * Math.PI * a / k), q.y + rd * Math.sin(2 * Math.PI * a / k))); return v; };
      const mean = v => v.reduce((a, b) => a + b, 0) / v.length, bg = ring(q.R + 12, 16).sort((a, b) => a - b);
      let core = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) core = Math.max(core, lum(q.x + x, q.y + y));
      return [core - (bg[7] + bg[8]) / 2, mean(ring(0.3 * q.R, 24)), mean(ring(0.6 * q.R, 24)), mean(ring(0.95 * q.R, 24))]; });
    return { lines, stars }; });
  const n = r.lines.length, med = [...r.lines.map(v => v[0])].sort((a, b) => a - b)[n >> 1];
  const good = r.lines.filter(v => v[0] >= 30).length, thin = r.lines.filter(v => v[1] <= 3).length, white = r.lines.filter(v => v[2] <= 0.3).length;
  ok(good >= 0.85 * n, `the links stand out at ${good} of ${n} points (median ${med.toFixed(0)})`);
  ok(thin >= 0.85 * n, `the links are thin at only ${thin} of ${n} points`);
  ok(white >= 0.85 * n, `the links are white at only ${white} of ${n} points`);
  ok(r.stars.every(v => v[0] >= 120), 'a record\'s star is dim: ' + r.stars.map(v => v[0].toFixed(0)).join(' '));
  ok(r.stars.every(([, a, b, c]) => a > b && b > c), 'a record has a rim (a lens, not a star): ' + JSON.stringify(r.stars.filter(([, a, b, c]) => !(a > b && b > c)).slice(0, 3).map(v => v.map(Math.round))));
});
// SKY.LINKSTARS [{link (its index in LINKS), u (how far along its drawn stroke)}] and linkStarAt(n, t) {x, y, a}
check('ontology', 'small stars sit along the spokes and the children\'s links, like the reference\'s constellation', async page => {
  const T = SPEC.timing, g = await graph(page);
  const ls = await page.evaluate(() => (window.SKY.LINKSTARS || []).map(s => [s.link, s.u]));
  eq(ls.length, SPEC.onto.spokes + SPEC.onto.children);
  ok(ls.every(([l, u]) => g.L[l].lv < 3 && u >= 0.3 && u <= 0.7), 'a small star off the spokes and the children\'s links, or near their ends');
  eq([...new Set(ls.map(([l]) => l))].length, ls.length);
  const t0 = B(T.con.at) - 0.2;
  const s = await sweep(page, t0, B(T.end.fade[1]), 1 / 30, () => { const S = window.SKY, t = window.__t, ln = S.linesAt(t);
    return S.LINKSTARS.map((q, n) => { const p = S.linkStarAt(n, t), l = ln[q.link], a = S.lightAt(l.i, t), b = S.lightAt(l.j, t);
      return [p.x, p.y, p.a, l.p * (1 - l.r), a.x, a.y, b.x, b.y]; }); });
  ls.forEach(([, u], n) => { let lit = -1;
    s.forEach((f, i) => { const t = t0 + i / 30, [x, y, a, v, ax, ay, bx, by] = f[n];
      if (a > 0.01) { ok(v >= u - 1e-9, `small star ${n} shows before its stroke reaches it (${t.toFixed(2)})`);
        ok(segDist(x, y, [ax, ay], [bx, by]) <= 0.5, `small star ${n} off its link (${t.toFixed(2)})`); }
      if (lit < 0 && v >= u) lit = t;
      if (lit >= 0 && t >= lit + 0.2 && t < B(T.mark.hit)) ok(a >= 0.9, `small star ${n} not lit at ${t.toFixed(2)}`);
      if (i > 0) ok(Math.abs(a - s[i - 1][n][2]) <= 0.35, `small star ${n} jumps at ${t.toFixed(2)}`); });
    ok(lit >= 0, `small star ${n} never lit`); ok(s[s.length - 1][n][2] < 0.01, `small star ${n} still there when the web has gathered`); });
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
        const snap = t => { window.SEEK(t); const m = S.meteorAt(t), b = S.burstAt(t);
          return { met: m.a > 0.01 ? [m.x, m.y] : null, rib: m.trail > 1 ? [m.tx, m.ty] : null, bur: b.a > 0.01 ? [b.r] : null,
            ends: S.linesAt(t).map(({ i, j, p, r, a }) => { const v = p * (1 - r); if (a <= 0.01 || v <= 0) return null; const o = S.lightAt(i, t), f = S.lightAt(j, t);
              return [o.x + (f.x - o.x) * v, o.y + (f.y - o.y) * v]; }),
            rects: [...document.querySelectorAll('.tz-mark')].map(e => { if (__vis(e) <= 0.01) return null;
              const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }) }; };
        const mv = (a, b) => (a && b) ? Math.max(...a.map((v, k) => Math.abs(v - b[k]))) : 0;
        let prev = snap(0);
        for (let f = 0; f < N; f++) { const next = snap((f + 1) / FPS);
          const d = Math.max(mv(prev.met, next.met), mv(prev.rib, next.rib), mv(prev.bur, next.bur), ...prev.ends.map((e, k) => mv(e, next.ends[k])), ...prev.rects.map((r, k) => mv(r, next.rects[k])));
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
