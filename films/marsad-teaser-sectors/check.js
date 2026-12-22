/* Checks for the Marsad teaser, version 2: "The Observatory" over the sectors (Playwright). Build first:
     python3 tools/make_demo.py marsad-teaser-sectors   (and, for the v2 group, python3 tools/make_demo.py marsad-teaser-observatory)
   usage: node films/marsad-teaser-sectors/check.js [--format 9x16|16x9] [group ...]   (default: both formats, every group)
          node films/marsad-teaser-sectors/check.js --fast --format 9x16|16x9   (the speed scan's frame ranges, for the finals)
   Version 2 is version 1 (films/marsad-teaser-observatory, commit 6678ec7) played 4.44 s (12 beats) late, the music now
   from its start, with the four sectors before it. Version 1's checks are kept as they are and run on version 1's clock:
   for them the page's SEEK adds TOFF and the sectors layer is off (window.SECTORS_OFF), so each still proves what it did.
   The new checks (config, v2 and the sectors') run on version 2's own clock. Fixed values come from the spec and the
   plan (SPEC). Everything that moves on the canvas is a pure function of t on window.SKY (version 1's, on its clock) and
   window.SECT (the sectors', on version 2's), so these checks read the same numbers the painter draws. */
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const ROOT = path.resolve(DIR, '..', '..');
const SLUG = 'marsad-teaser-sectors';
// the music of the user's clip (2026-12-20): 158.66 BPM, a downbeat at 0.028 s in the track, played from 4.44 s, so the
// film's first downbeat is at (0.028 - 4.44) mod one bar = 0.12601 s
// version 1's clock (its checks below keep it): B, PH and LAST are version 1's, and the harness's SEEK adds TOFF for them
const PH = 0.12601, MB = 60 / 158.66;
const B = k => PH + k * MB;
const LAST = 15 - 1 / 30;
// version 2's clock: the music from its start (its first downbeat at 0.028 s), version 1 12 beats (4.44 s) late
const TOFF = 4.44, K0 = 12, PH2 = 0.028, DUR2 = 19.44;
const B2 = k => PH2 + k * MB;
const LAST2 = DUR2 - 1 / 30;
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
// إذا مرصد شاف التغيير»: once Marsad holds the changed light the ontology comes out of it, then goes back into the mark
// on the strongest kick, and the mark holds alone to the end. (2026-12-22) With a photograph of a meteor: «حط الشهاب
// واقعي بعد، وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه أشياء مثل الأنمي كذا هاله», «الشكل الهندسي ... ما يكون
// في شكل هندسي كذا واضح كذا غريب ... ومو لازم إنك تقفل الدائرة» and «الكاميرا تمشي مع الشهاب بطريقة معينة إلى ما توصل
// النجمة ويطلع من النجمة نجوم جنبها وتترابط بدون ما يتقفل، بحيث إنه بعدين تروح ويجي علامة مرصد كذا مكانها»: a real
// shooting star, straight across the sky, which the camera turns with until it goes out in the odd light; then stars
// come out of the light and link as an open tree, and go back into it as the mark takes its place
const T = { sky: { in: [0, 4.5] }, blink: { peaks: [7.5, 8.25, 10.5, 11.25, 13.5, 14.25, 16.5, 17.25], steady: [19, 20] },
  aur: { rise: [13, 19] }, cam: { move: [10, 19] }, meteor: { in: 10, at: 19, out: 19.9 }, tree: { at: 20, bass: 24, whole: 27 },
  mark: { hit: 28, land: [28, 29.5] }, end: { fold: [[28.5, 29.5], [28.25, 29.15], [28, 28.9]], fade: [28, 30], dip: [29, 33] } };
const SPEC = {
  // version 2 plays the track from its start (version 1 from 4.44 s), so it comes in over 0.4 s, not 1.5
  music: { file: 'fit/marsad-teaser-music.wav', bpm: 158.66, downbeat: 0.028, start: 0, fade_in: 0.4, fade_out: 1.6, true_peak: -3 },
  // one soft swoosh as the shooting star lands; the effects are levelled as one stem (sfx_level), so with a single effect that
  // level alone sets it: -35 LUFS puts its peak about 16 dB under the music there («قلل من صوت ال whoosh», 2026-12-21)
  sfx: [{ type: 'swoosh', beat: 31, seed: 71, dur: 0.9, rise: 0.7, f0: 400, f1: 2400, f2: 700, body: 0.35, pan0: 0, pan1: 0, width: 0.4 }],
  sfx_level: -35,
  timing: T,
  // the tree: how many stars come out of the light, in three generations (end.fold is per generation, the first last)
  tree: { min: 9, max: 16 },
};

const checks = [];
// v1: the check is version 1's, run on version 1's clock (SEEK + TOFF, the sectors off); the new ones pass false
const check = (group, name, fn, v1 = true) => checks.push({ group, name, fn, v1 });
let BROWSER = null;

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
  eq(j.duration, DUR2); eq(j.formats, ['9x16', '16x9']); eq(j.music, SPEC.music); eq(j.sfx, SPEC.sfx); eq(j.sfx_level, SPEC.sfx_level);
}, false);
check('config', 'page', async (page, fmt) => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm, DEMO.phase, window.TIMING, M.W, M.H]), [DUR2, SPEC.music.bpm, PH2, SPEC.timing, ...SIZE[fmt]]);
}, false);
/* ---------------- version 1 inside version 2 (Task 2) ---------------- */
// version 1's own canvas at its time t is version 2's at t + TOFF with the sectors off, and its mark lands in the same
// place: compared with version 1's own build, pixel for pixel (every 101st) and the mark's box
check('v2', 'version 1 runs 4.44 s late, unchanged', async (page, fmt) => {
  const file = path.join(ROOT, 'build', `marsad-teaser-observatory-${fmt}.html`);
  ok(fs.existsSync(file), 'no build of version 1: python3 tools/make_demo.py marsad-teaser-observatory');
  const p1 = await BROWSER.newPage({ viewport: { width: SIZE[fmt][0], height: SIZE[fmt][1] } });
  try {
    await p1.goto('file://' + file); await p1.waitForFunction('typeof window.SEEK === "function"'); await p1.evaluate(() => document.fonts.ready);
    const grab = () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, out = [];
      for (let i = 0; i < d.length; i += 4 * 101) out.push(d[i], d[i + 1], d[i + 2]);
      const m = document.querySelector('.tz-mark'), b = m ? m.getBoundingClientRect() : null;
      return { px: out, mark: b ? [b.left, b.top, b.right, b.bottom] : null }; };
    for (const t of [0.1, 3, 5, 7.31, 9.5, 12, LAST]) {
      const a = await p1.evaluate(([t, src]) => { window.SEEK(t); return (0, eval)('(' + src + ')')(); }, [t, grab.toString()]);
      const b = await at(page, t + TOFF, grab);          // this check runs on version 2's clock
      const diff = a.px.reduce((m, v, i) => Math.max(m, Math.abs(v - b.px[i])), 0);
      ok(diff <= 2, `the canvas at version 1's ${t} s differs from version 1's (by ${diff} levels)`);
      if (a.mark) a.mark.forEach((v, k) => ok(Math.abs(v - b.mark[k]) <= 0.5, `the mark at ${t} s is not where version 1 has it`));
    }
  } finally { await p1.close(); }
}, false);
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
check('sky', 'lights fill the sky; the odd light turns with the camera; the tree\'s stars hold still once out', async (page, fmt) => {
  const T = SPEC.timing;
  const r = await page.evaluate(([t0, t1]) => { const S = window.SKY, held = [];
    for (const n of S.NODES) for (const t of [t0, (t0 + t1) / 2, t1 - 0.05]) { const a = S.lightAt(n.i, t), c = S.lightAt(n.i, t + 1 / 30);
      held.push(Math.hypot(c.x - a.x, c.y - a.y)); }
    const odd = [0.5, 3, 5, 6.5, 9, 14.5].map(t => { const o = S.lightAt(S.ODD, t), c = S.camAt(t); return [o.x - c[0], o.y - c[1]]; });
    return { n: S.LIGHTS.length, held: Math.max(...held), odd, dark0: Math.max(...S.LIGHTS.map((_, i) => S.lightAt(i, 0).b)) }; }, [B(T.tree.whole), B(T.mark.hit)]);
  ok(r.n >= 200); ok(r.held <= 0.05, 'the tree\'s stars drift once out: ' + r.held);
  r.odd.forEach(([x, y], k) => ok(Math.hypot(x - LAYOUT[fmt].MK[0], y - LAYOUT[fmt].MK[1]) <= 0.01, `the odd light is not where the camera puts it (${k})`));
  ok(r.dark0 < 0.02, 'lit at t = 0');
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
  // the field is counted at 2 s, the sky in and the camera still (a turning camera smears the fine stars, as it should);
  // the odd light's clearing, round where it is on screen, on the first frame from 2 s with its flare off
  const r = await at(page, 2, () => { const S = window.SKY;
    const vis = __stars(90), out = { vis: vis.length, bright: __stars(130).length };
    let t = 2; while (S.crossAt(t).a >= 0.01 && t < 14) t += 1 / 30;
    window.SEEK(t); const o = S.lightAt(S.ODD, t);
    out.clear = __stars(90).filter(([x, y]) => { const d = Math.hypot(x - o.x, y - o.y); return d < 80 && d > 10; }).length;
    out.dark0 = (window.SEEK(0), __stars(40).length); return out; });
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
    const own = new Set([S.ODD, ...S.NODES.map(n => n.i)]), out = [];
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
  // the aurora at its fullest, alone: half a beat before the shooting star goes out in the light (the tree's violet
  // glow is not the aurora; the cross is between blinks)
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
// fine stars, the Milky Way, the aurora, the odd light and the tree are at infinity. The camera's turn with the shooting
// star (2026-12-22, checked under camera) shifts the whole sky alike, so it is taken out first.
// SKY.GLOBS and globAt(n, t) {x, y, s (its scale)}; SKY.DUST and dustAt(n, t) {x, y, a}; LIGHTS, DATA, GLOBS carry z
// (0 far to 1 near); camAt(t) [x, y], the turn's shift of the sky on screen
const DEPTH_T = [1, B(14.5), 7, 14];                 // still, the turn at its fastest, near its end, and still again
check('depth', 'the lights, glowing stars, clusters and dust stream out from the odd light, the nearer the faster', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK, [W, H] = SIZE[fmt];
  const r = await page.evaluate(([mx, my, W, H, ts]) => { const S = window.SKY, own = new Set([S.ODD, ...S.NODES.map(n => n.i)]), dt = 1 / 30;
    const items = [], out = { fast: [], bad: [], count: {}, lights: {} };
    S.LIGHTS.forEach((L, i) => { if (!own.has(i)) items.push(['light', i, t => S.lightAt(i, t), L.z]); });
    S.DATA.forEach((d, i) => items.push(['data', i, t => S.dataAt(i, t), d.z]));
    (S.GLOBS || []).forEach((c, i) => items.push(['glob', i, t => S.globAt(i, t), c.z]));
    (S.DUST || []).forEach((d, i) => items.push(['dust', i, t => S.dustAt(i, t), 1]));
    for (const [k] of items) out.count[k] = (out.count[k] || 0) + 1;
    for (const t of ts) { const rel = [], c0 = S.camAt(t), c1 = S.camAt(t + dt);
      for (const [kind, i, f, z] of items) { const p = f(t), q = f(t + dt);
        if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) continue;
        const a = { x: p.x - c0[0], y: p.y - c0[1] }, b = { x: q.x - c1[0], y: q.y - c1[1] };
        const ra = Math.hypot(a.x - mx, a.y - my), st = Math.hypot(b.x - a.x, b.y - a.y);
        if (st > 2.5) out.fast.push([kind, i, t, +st.toFixed(2)]);
        if (ra >= 60) { const c = ((b.x - a.x) * (a.x - mx) + (b.y - a.y) * (a.y - my)) / ((st * ra) || 1);
          if (st <= 1e-6 || c < Math.cos(2 * Math.PI / 180)) out.bad.push([kind, i, t, +st.toFixed(4), +c.toFixed(3)]);
          if (kind === 'light') rel.push([z, (Math.hypot(b.x - mx, b.y - my) - ra) / (ra * dt), st]); } }
      out.lights[t] = rel; }
    return out; }, [mx, my, W, H, DEPTH_T]);
  ok((r.count.glob || 0) >= 2, 'no star clusters'); ok((r.count.dust || 0) >= 100, 'dust: ' + (r.count.dust || 0));
  ok(r.fast.length === 0, 'faster than 2.5 px a frame: ' + JSON.stringify(r.fast.slice(0, 4)));
  ok(r.bad.length === 0, 'not streaming straight out from the odd light: ' + JSON.stringify(r.bad.slice(0, 4)));
  const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
  for (const t of DEPTH_T) { const L = r.lights[t].sort((a, b) => a[0] - b[0]), q = L.length >> 2;
    ok(L.length >= 140, `lights on screen at ${t.toFixed(2)} s: ${L.length}`);
    const far = med(L.slice(0, q).map(v => v[1])), near = med(L.slice(-q).map(v => v[1]));
    ok(near >= 2.5 * far, `the near lights barely faster than the far ones at ${t.toFixed(2)} s (${near.toFixed(4)} against ${far.toFixed(4)} a second)`);
    const half = med(L.slice(L.length >> 1).map(v => v[2]));
    ok(half >= 0.12, `the camera hardly moves at ${t.toFixed(2)} s: the nearer half of the lights move ${half.toFixed(3)} px a frame`); }
});
check('depth', 'two or three star clusters like the reference, dense and white, clear of the odd light, the tree, the glowing stars and the mark', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK, [W, H] = SIZE[fmt], T = SPEC.timing;
  const g = await page.evaluate(() => { const S = window.SKY, P = i => [S.LIGHTS[i].x, S.LIGHTS[i].y], ts = [];
    for (let t = 0; t <= 14.99; t += 0.25) ts.push(t);
    return { globs: (S.GLOBS || []).map((c, n) => ({ n: c.stars, R: c.R, path: ts.map(t => { const q = S.globAt(n, t), o = S.lightAt(S.ODD, t); return [t, q.x, q.y, q.s, o.x, o.y]; }) })),
      data: S.DATA.map((d, i) => ts.map(t => { const p = S.dataAt(i, t); return [p.x, p.y, Math.max(d.R, d.spike)]; })),
      nodes: S.NODES.map(n => P(n.i)), links: S.LINKS.map(l => [P(l.i), P(l.j)]) }; });
  ok(g.globs.length >= 2 && g.globs.length <= 3, 'clusters: ' + g.globs.length);
  const MW2 = (fmt === '9x16' ? 300 : 230) / 2, MH2 = MW2 * 1637 / 2145;
  g.globs.forEach((c, n) => {
    ok(c.n >= 250, `cluster ${n} is thin: ${c.n} stars`); ok(c.R >= 30 && c.R <= 90, `cluster ${n}'s radius: ${c.R}`);
    const [, x0, y0] = c.path[0]; ok(x0 - c.R >= 0 && x0 + c.R <= W && y0 - c.R >= 0 && y0 + c.R <= H, `cluster ${n} starts off the frame`);
    c.path.forEach(([t, x, y, s, ox, oy], i) => { const R = c.R * s;
      ok(Math.hypot(x - ox, y - oy) >= 260 + R, `cluster ${n} near the odd light at ${t}`);
      if (t >= B(T.mark.hit) - 1) ok(Math.abs(x - mx) >= MW2 + R + 30 || Math.abs(y - my) >= MH2 + R + 30, `cluster ${n} under the mark at ${t}`);
      if (t >= B(T.tree.at) - 0.5 && t <= B(T.end.fade[1])) {
        ok(g.nodes.every(([nx, ny]) => Math.hypot(x - nx, y - ny) >= 60 + R), `cluster ${n} on a star of the tree at ${t}`);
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
check('data', 'the stars stay; the data is glowing stars over them, scattered clear of the odd light and the tree', async (page, fmt) => {
  const [mx, my] = LAYOUT[fmt].MK;
  // (they move with the camera, so their clearance holds along their paths while the tree is out; their speed is
  // checked under depth)
  const T = SPEC.timing;
  const r = await page.evaluate(([t0, t1]) => { const S = window.SKY, at = i => [S.LIGHTS[i].x, S.LIGHTS[i].y], ts = [];
    for (let t = t0; t <= t1 + 1e-9; t += 0.25) ts.push(t);
    return { lights: S.LIGHTS.length, clusters: (S.CLUSTERS || []).length, data: S.DATA.map(d => [d.kind, d.x, d.y, d.r, d.R, d.spike, d.z]),
      path: S.DATA.map((_, i) => ts.map(t => { const p = S.dataAt(i, t); return [p.x, p.y]; })),
      nodes: S.NODES.map(n => at(n.i)), links: S.LINKS.map(l => [at(l.i), at(l.j)]) }; }, [B(T.tree.at) - 0.5, B(T.end.fade[1])]);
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
  ok(r.nodes.length >= SPEC.tree.min && r.data.every((d, i) => r.path[i].every(([x, y]) => r.nodes.every(c => Math.hypot(x - c[0], y - c[1]) >= 50 + ext(d)))), 'a glowing star on a star of the tree');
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
  // at 5 s each one on screen (the camera is turning, so part of the sky is off it) shows a bright core and a soft
  // halo over the sky around it
  const g = await at(page, 5, () => { const { L, w, h, cv } = __luma(), k = cv.width / window.STAGE_W, S = window.SKY;
    const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const ring = (x, y, rad, m) => { const v = []; for (let a = 0; a < m; a++) v.push(lum(x + rad * Math.cos(2 * Math.PI * a / m), y + rad * Math.sin(2 * Math.PI * a / m))); return v; };
    return S.DATA.map((d, i) => { const p = S.dataAt(i, 5), e = (d.R + 14) * k; if (p.x * k < e || p.y * k < e || p.x * k > w - e || p.y * k > h - e) return null;
      let bx = p.x * k, by = p.y * k, best = -1;
      for (let y = Math.round(p.y * k) - 5; y <= Math.round(p.y * k) + 5; y++) for (let x = Math.round(p.x * k) - 5; x <= Math.round(p.x * k) + 5; x++) { const v = lum(x, y); if (v > best) { best = v; bx = x; by = y; } }
      const bg = ring(bx, by, (d.R + 12) * k, 16).sort((a, b) => a - b)[8], halo = ring(bx, by, 0.45 * d.R * k, 8).reduce((a, b) => a + b, 0) / 8;
      return [best - bg, halo - bg]; }).filter(Boolean); });
  const glow = g.filter(([c, hl]) => c >= 50 && hl >= 5).length;
  ok(g.length >= 50, 'glowing stars on screen at 5 s: ' + g.length);
  ok(glow >= 0.85 * g.length, 'glowing: ' + glow + ' of ' + g.length);
});
// «ولا تحط عليه أشياء مثل الأنمي كذا هاله» (2026-12-22): the cross is the odd light's own, with each blink; as the
// shooting star goes out in the light it no longer swells into a lens flare there, the light simply holds bright
check('data', 'the odd light flares in a thin cross with each blink and only then; as the shooting star goes out in it, it holds bright', async (page, fmt) => {
  const T = SPEC.timing;
  const s = await sweep(page, 0, LAST, 1 / 30, () => { const c = window.SKY.crossAt(window.__t);
    return [window.__t, c.a, c.h, c.v, window.SKY.lightAt(window.SKY.ODD, window.__t).b]; });
  // dark while the odd light rests: until its first blink starts to lift it above its rest (0.55)
  const onset = s.find(x => x[4] > 0.56)[0];
  ok(onset > B(T.blink.peaks[0]) - 0.5 && s.filter(([t]) => t < onset).every(([, a]) => a < 0.01), 'a cross before the first blink');
  ok(s.filter(([t]) => t >= B(T.blink.steady[0])).every(([, a]) => a < 0.01), 'a cross as the shooting star goes out in the light, or after');
  ok(s.slice(1).every((x, i) => Math.abs(x[1] - s[i][1]) <= 0.35), 'the cross jumps');
  // it flares with each blink and peaks with the light, so off the beat: one peak per blink, each on its blink's frame
  const cp = s.filter((x, i) => i > 0 && i < s.length - 1 && x[0] < B(T.blink.steady[0]) && x[1] > 0.01 && x[1] > s[i - 1][1] && x[1] >= s[i + 1][1]).map(([t]) => t);
  eq(cp.length, T.blink.peaks.length);
  cp.forEach((t, i) => { const k = (t - PH) / MB;
    ok(Math.abs(t - B(T.blink.peaks[i])) <= 1 / 30 + 1e-6, 'the cross peaks apart from its blink: ' + t.toFixed(3));
    ok(Math.abs(k - Math.round(k)) >= 0.2 - 1 / 30 / MB, 'the cross peaks on the beat: ' + t.toFixed(3)); });
});

/* ---------------- the shooting star (2026-12-22): a real one, like the user's photograph ---------------- */
// «حط الشهاب واقعي بعد، وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه أشياء مثل الأنمي كذا هاله ومدري إيش. خلي
// الشهاب حقيقة كذا كأنه قاعد يمشي بطريقة يعني صحيحة»: in from beyond the frame, straight across the sky at one speed,
// brightening as it comes; a small white head and a thin tail that tapers and fades behind it along its own path; it goes
// out in the odd light with a small soft flare. No loop, ribbons, glitter, lens star, burst, shockwave, rays or sparks.
// meteorAt(t) {x, y (its head on screen), a (its alpha), b (its brightness, over 1 in its flare), glow (its head's glow
// radius, px), trail (its visible tail's length on screen, px), tx, ty (the tail's far end on screen)}
check('meteor', 'a real shooting star: in from beyond the frame on its beat, straight across the sky at one speed, out in the odd light on k19', async (page, fmt) => {   // Review Focus 3
  const T = SPEC.timing.meteor, [W, H] = SIZE[fmt];
  ok(await page.evaluate(() => typeof window.SKY.meteorAt === 'function' && typeof window.SKY.camAt === 'function'), 'no shooting star, or no camera');
  const s = await sweep(page, B(T.in) - 0.5, B(T.out) + 0.3, 1 / 30, () => { const S = window.SKY, t = window.__t, m = S.meteorAt(t), o = S.lightAt(S.ODD, t), c = S.camAt(t);
    return [t, m.a, m.x, m.y, m.x - c[0], m.y - c[1], Math.hypot(m.x - o.x, m.y - o.y), m.glow, m.b]; });
  ok(s.filter(([t]) => t < B(T.in) - 1e-6).every(([, a]) => a < 0.01), 'visible before its beat');
  const fly = s.filter(([t]) => t >= B(T.in) && t <= B(T.at)), [, , x0, y0, , , , gl] = fly[0];
  ok(x0 + gl < 0 || y0 + gl < 0 || x0 - gl > W || y0 - gl > H, 'starts inside the frame');
  ok(fly.every(([, a]) => a >= 0.99), 'fades in instead of coming in');
  // straight across the sky (its head on screen less the camera's turn): every point within 0.5 px of one line
  const [, , , , ax, ay] = fly[0], [, , , , bx, by] = fly[fly.length - 1], L = Math.hypot(bx - ax, by - ay);
  const off = fly.map(f => Math.abs((f[4] - ax) * (by - ay) - (f[5] - ay) * (bx - ax)) / L);
  ok(Math.max(...off) <= 0.5, 'its path bends: ' + Math.max(...off).toFixed(2) + ' px off a line');
  // one speed across the sky (within 2 %), a real meteor's pace (8 to 40 px a frame)
  const v = fly.slice(1).map((f, i) => Math.hypot(f[4] - fly[i][4], f[5] - fly[i][5])), vm = v.reduce((a, b) => a + b, 0) / v.length;
  ok(v.every(x => Math.abs(x / vm - 1) <= 0.02), `its speed changes across the sky: ${Math.min(...v).toFixed(1)} to ${Math.max(...v).toFixed(1)} px a frame`);
  ok(vm >= 8 && vm <= 40, 'its pace: ' + vm.toFixed(1) + ' px a frame');
  // nearer the odd light every frame, and in the frame from when it is first wholly in until it goes out
  ok(fly.slice(1).every((f, i) => f[6] < fly[i][6]), 'it turns away from the light');
  const inF = fly.findIndex(([, , x, y]) => x - gl >= 0 && y - gl >= 0 && x + gl <= W && y + gl <= H);
  ok(inF > 0 && fly.slice(inF).every(([, , x, y]) => x >= 0 && y >= 0 && x <= W && y <= H), 'leaves the frame once in');
  const land = await at(page, B(T.at), () => { const S = window.SKY, t = window.__t, m = S.meteorAt(t), o = S.lightAt(S.ODD, t); return Math.hypot(m.x - o.x, m.y - o.y); });
  ok(land <= 0.5, 'not on the light on k' + T.at + ': ' + land.toFixed(1) + ' px');
  // it brightens as it comes, and goes out in the light within a beat; its tail fades soon after
  const b0 = fly[0][8], top = Math.max(...fly.map(f => f[8]));
  ok(b0 <= 0.6 && top >= 0.95, `its light: ${b0.toFixed(2)} as it comes in, ${top.toFixed(2)} at most`);
  ok(s.filter(([t]) => t >= B(T.out)).every(([, a]) => a < 0.01), 'its head still there on k' + T.out);
  const tail = await at(page, B(22.5), () => window.SKY.meteorAt(window.__t).trail);
  ok(tail <= 2, 'its tail lingers: ' + tail.toFixed(0) + ' px on k22.5');
});
check('meteor', 'a small white head and a thin tail that tapers and fades behind it, on its own path; no ribbons, glitter, burst or sparks', async (page, fmt) => {
  const T = SPEC.timing.meteor;
  const gone = await page.evaluate(() => ['ribbonsAt', 'glitterAt', 'burstAt', 'sparkAt', 'streakAt', 'GLITTER', 'SPARKS', 'RAYS'].filter(k => k in window.SKY));
  eq(gone, []);
  // as drawn, at three points of its flight (each clear of the odd light's blinks): its head's glow at most 30 px, and
  // 2.2 glows out ahead of it and to either side the sky is back to its own level (no halo); its tail on the line it
  // flew, a thin streak by the head, narrowing and dimming behind it
  for (const k of [12.5, 15.8, 18.2]) {
    const r = await at(page, B(k), T0 => { const { L, w, h } = __luma(), S = window.SKY, t = window.__t, m = S.meteorAt(t), c = S.camAt(t);
      const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
      const patch = (x, y) => { const v = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) v.push(lum(x + dx, y + dy)); v.sort((a, b) => a - b); return v[12]; };
      const dx = m.x - m.tx, dy = m.y - m.ty, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;   // from the tail's end to the head
      // the profile across the train s behind the head: its peak over the sky and how many px stand 20 over it; the
      // least of five readings close together (s ± 6 %), so a star the train crosses does not count as the train
      const prof1 = s => { const x = m.x - ux * s, y = m.y - uy * s, v = [];
        for (let q = -12; q <= 12; q++) v.push(lum(x - uy * q, y + ux * q));
        const bg = [...v.slice(0, 4), ...v.slice(-4)].sort((a, b) => a - b)[3];
        return [Math.max(...v) - bg, v.filter(x => x > bg + 20).length]; };
      const prof = s => { const r = [-0.06, -0.03, 0, 0.03, 0.06].map(e => prof1(s * (1 + e))); return [Math.min(...r.map(v => v[0])), Math.min(...r.map(v => v[1]))]; };
      const dirs = [[ux, uy], [-uy, ux], [uy, -ux]];
      // the head and the tail's end with the camera's turn taken out, against the line of its flight from its beat
      const m0 = (window.SEEK(T0), S.meteorAt(T0)), c0 = S.camAt(T0); window.SEEK(t);
      const line = (x, y) => { const px = m.x - c[0], py = m.y - c[1], qx = m0.x - c0[0], qy = m0.y - c0[1], L = Math.hypot(px - qx, py - qy);
        return Math.abs((x - qx) * (py - qy) - (y - qy) * (px - qx)) / L; };
      return { glow: m.glow, trail: m.trail, tailOff: line(m.tx - c[0], m.ty - c[1]), near: prof(25), mid: prof(0.45 * m.trail), far: prof(0.85 * m.trail),
        around: dirs.map(([a, b]) => patch(m.x + a * 2.2 * m.glow, m.y + b * 2.2 * m.glow)), sky: dirs.map(([a, b]) => patch(m.x + a * 4 * m.glow, m.y + b * 4 * m.glow)) }; }, B(T.in) + 1 / 30);
    ok(r.glow <= 30, `its head's glow at k${k}: ${r.glow}`);
    ok(r.trail >= 150, `a short tail at k${k}: ${r.trail.toFixed(0)} px`);
    ok(r.tailOff <= 0.5, `its tail off its path at k${k}: ${r.tailOff.toFixed(2)} px`);
    ok(r.near[0] >= 40 && r.near[1] <= 10, `by the head the tail is not a thin bright streak at k${k}: ${JSON.stringify(r.near)}`);
    ok(r.mid[1] <= r.near[1] && r.far[1] <= r.mid[1], `the tail does not taper at k${k}: ${r.near[1]} ${r.mid[1]} ${r.far[1]} px`);
    ok(r.mid[0] < r.near[0] && r.far[0] < r.mid[0], `the tail's light does not fall off behind the head at k${k}: ${r.near[0].toFixed(0)} ${r.mid[0].toFixed(0)} ${r.far[0].toFixed(0)}`);
    r.around.forEach((v, i) => ok(v <= r.sky[i] + 12, `a halo round its head at k${k}: ${v.toFixed(0)} against the sky's ${r.sky[i].toFixed(0)}`));
  }
});
check('meteor', 'it goes out in the odd light with a small soft flare: no burst, no shockwave, no ring', async page => {
  const T = SPEC.timing.meteor;
  // the mean luma of the sky 70-300 px round the light, half a beat before the star goes out in it and through its
  // flare: never more than 4 above (a burst, a shockwave or a ring lifts it)
  const ring = t => at(page, t, () => { const { L, w, h } = __luma(), S = window.SKY, o = S.lightAt(S.ODD, window.__t), v = [];
    for (let r = 70; r <= 300; r += 5) for (let a = 0; a < 360; a += 2) { const th = a * Math.PI / 180, x = Math.round(o.x + r * Math.cos(th)), y = Math.round(o.y + r * Math.sin(th));
      if (x >= 0 && y >= 0 && x < w && y < h) v.push(L[y * w + x]); }
    return v.reduce((a, b) => a + b, 0) / v.length; });
  const before = await ring(B(T.at - 0.5));
  for (const k of [19.05, 19.2, 19.4, 19.7]) { const v = await ring(B(k)); ok(v <= before + 4, `light round the odd light as the star goes out (k${k}): ${v.toFixed(1)} against ${before.toFixed(1)}`); }
  const fl = await sweep(page, B(T.at) - 0.2, B(T.out) + 0.2, 1 / 30, () => window.SKY.meteorAt(window.__t).glow);
  ok(Math.max(...fl) <= 60, 'its flare\'s glow: ' + Math.max(...fl).toFixed(0) + ' px');
});

/* ---------------- the camera (2026-12-22): it turns with the shooting star until it goes out in the light ---------------- */
// «مفروض إن الكاميرا تمشي مع الشهاب بطريقة معينة إلى ما توصل النجمة»: from the shooting star's beat the camera turns
// with it, from rest to rest, and comes to rest on the odd light as the star goes out in it; still before and after (the
// slow push in, under depth, goes on the whole time). camAt(t) [x, y]: how far the turn shifts the sky on screen
check('camera', 'the camera turns with the shooting star from its beat and comes to rest on the odd light as it goes out', async (page, fmt) => {
  const T = SPEC.timing, [W, H] = SIZE[fmt];
  const s = await sweep(page, 0, LAST, 1 / 30, () => { const S = window.SKY, t = window.__t, c = S.camAt(t), m = S.meteorAt(t);
    return [t, c[0], c[1], m.x - c[0], m.y - c[1]]; });
  const [a0, a1] = T.cam.move.map(B), before = s.filter(([t]) => t <= a0), after = s.filter(([t]) => t >= a1), move = s.filter(([t]) => t >= a0 && t <= a1);
  const c0 = before[0];
  ok(before.every(f => f[1] === c0[1] && f[2] === c0[2]), 'the camera moves before the shooting star comes in');
  ok(Math.hypot(c0[1], c0[2]) >= 0.15 * Math.min(W, H), 'the camera hardly turns: ' + Math.hypot(c0[1], c0[2]).toFixed(0) + ' px');
  ok(Number.isInteger(c0[1]) && Number.isInteger(c0[2]), 'the still camera sits between pixels');   // the fine stars crisp
  ok(after.every(f => f[1] === 0 && f[2] === 0), 'the camera still moves after the star goes out');
  // from rest to rest, at most 10 px a frame, no jolt (its speed changes by at most 0.6 px a frame from one frame to the next)
  const v = move.slice(1).map((f, i) => [f[1] - move[i][1], f[2] - move[i][2]]), sp = v.map(([x, y]) => Math.hypot(x, y));
  ok(Math.max(...sp) <= 10, 'too fast: ' + Math.max(...sp).toFixed(1) + ' px a frame');
  ok(sp[0] <= 1 && sp[sp.length - 1] <= 1, 'it starts or stops with a jolt');
  ok(v.slice(1).every((x, i) => Math.hypot(x[0] - v[i][0], x[1] - v[i][1]) <= 0.6), 'a jolt in the turn');
  // with the star: the sky slides back against its flight (within 3 degrees), so the camera follows it
  const e = move[move.length - 1], b = move[0], mv = [e[3] - b[3], e[4] - b[4]], cv = [e[1] - b[1], e[2] - b[2]];
  const cos = -(mv[0] * cv[0] + mv[1] * cv[1]) / (Math.hypot(...mv) * Math.hypot(...cv));
  ok(cos >= Math.cos(3 * Math.PI / 180), 'the camera does not turn with the shooting star: ' + (Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI).toFixed(1) + ' degrees off');
});
check('camera', 'the whole sky turns with it: the fine stars on the canvas move with the camera, not with the frame', async page => {
  const r = await at(page, B(14.5), () => { const { L, w, h } = __luma(), S = window.SKY, c = S.camAt(window.__t);
    const px = (x, y) => (x >= 0 && y >= 0 && x < w && y < h) ? L[y * w + x] : 0;
    const lift = (x, y) => { const X = Math.round(x), Y = Math.round(y); let top = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) top = Math.max(top, px(X + dx, Y + dy));
      const v = []; for (let k = -4; k <= 4; k++) for (const [dx, dy] of [[k, -4], [k, 4], [-4, k], [4, k]]) v.push(px(X + dx, Y + dy)); v.sort((a, b) => a - b); return top - v[v.length >> 1]; };
    const pts = S.FIELD.filter(f => f.b > 0.8).map(f => [f.x + 0.5 + c[0], f.y + 0.5 + c[1], f.x + 0.5, f.y + 0.5])
      .filter(([x, y, a, b]) => Math.min(x, a) > 12 && Math.min(y, b) > 12 && Math.max(x, a) < w - 12 && Math.max(y, b) < h - 12).slice(0, 300);
    return { cam: c, v: pts.map(([x, y, a, b]) => [lift(x, y), lift(a, b)]) }; });
  ok(Math.hypot(...r.cam) >= 20, 'the camera is not turning on k14.5');
  const moved = r.v.filter(([a]) => a >= 25).length, stayed = r.v.filter(([, b]) => b >= 25).length;
  ok(r.v.length >= 50 && moved >= 0.7 * r.v.length && stayed <= 0.3 * r.v.length, `the fine stars do not turn with the camera: ${moved} of ${r.v.length} where it puts them, ${stayed} where they were`);
});

/* ---------------- the tree (2026-12-22): stars come out of the changed light and link, an open tree ---------------- */
// «لما يوصل للنجمة اللي بالنص ويتشكل، الشكل الهندسي أبغاه يطلع بطريقة أفضل، ما يكون في شكل هندسي كذا واضح كذا غريب ...
// أهم شيء في نجوم تترابط بلينك ريليشنز، ومو لازم إنك تقفل الدائرة» and «ويطلع من النجمة نجوم جنبها وتترابط بدون ما
// يتقفل، بحيث إنه بعدين تروح ويجي علامة مرصد كذا مكانها»: once the shooting star has gone out in the light, stars come
// out of it and settle beside it, more come out of those, each joined to the one it came out of: an open tree, never a
// wheel or a ring. On the hit they go back in, the outer ones first, and the mark takes the light's place.
// NODES [{i (its light), parent (the light it comes out of), lv (1 out of the odd light, 2 out of those, 3), R, k (the
// beat it starts out), each (beats to settle), x, y (where it settles)}]; LINKS [{i (the parent), j (the star), lv, k0,
// each}]; nodeAt(m, t) {x, y, R, out (0-1, how far out), back (0-1, how far back in), open, bloom, a}; linesAt(t) [{i, j,
// lv, a, x0, y0, x1, y1}] (each link as drawn, a = 0 when it is not)
const tree = page => page.evaluate(() => { const S = window.SKY;
  return { N: S.NODES.map(n => ({ ...n })), L: S.LINKS.map(l => ({ ...l })), ODD: S.ODD, X: S.LIGHTS[S.ODD].x, Y: S.LIGHTS[S.ODD].y, HUB: S.HUB }; });
check('ontology', 'an open tree out of the odd light: three generations, each star out of one other, no loop, nothing even round the light', async page => {
  const T = SPEC.timing, g = await tree(page);
  ok(g.N.length >= SPEC.tree.min && g.N.length <= SPEC.tree.max, 'stars in the tree: ' + g.N.length);
  eq(g.L.length, g.N.length);
  const node = i => g.N.find(n => n.i === i), lvOf = i => i === g.ODD ? 0 : (node(i) || { lv: -9 }).lv;
  g.N.forEach((n, m) => { const ls = g.L.filter(l => l.j === n.i);
    eq(ls.length, 1); eq(ls[0].i, n.parent); eq([ls[0].lv, ls[0].k0, ls[0].each], [n.lv, n.k, n.each]);
    ok(lvOf(n.parent) === n.lv - 1, `star ${m} is not one generation on from the star it comes out of`);
    if (n.lv > 1) ok(node(n.parent).k + node(n.parent).each <= n.k + 1e-9, `star ${m} comes out before the star it comes out of has settled`); });
  eq([...new Set(g.N.map(n => n.lv))].sort(), [1, 2, 3]);
  eq(Math.min(...g.N.map(n => n.k)), T.tree.at);
  eq(Math.min(...g.N.filter(n => n.lv === 2).map(n => n.k)), T.tree.bass);
  ok(Math.max(...g.N.map(n => n.k + n.each)) <= T.tree.whole + 1e-9, 'the tree is not whole by k' + T.tree.whole);
  // not a wheel: the first stars unevenly round the light, links of different lengths, and an open side (a 40-degree
  // sector round the light with no star of the tree in it)
  const pos = i => i === g.ODD ? [g.X, g.Y] : [node(i).x, node(i).y];
  const deg = n => Math.atan2(n.y - g.Y, n.x - g.X) * 180 / Math.PI, gapsOf = a => { a = [...a].sort((p, q) => p - q); return a.map((v, k) => (k + 1 < a.length ? a[k + 1] : a[0] + 360) - v); };
  const g1 = gapsOf(g.N.filter(n => n.lv === 1).map(deg));
  ok(g1.length >= 3 && Math.max(...g1) - Math.min(...g1) >= 25, 'the first stars sit evenly round the light: ' + g1.map(v => v.toFixed(0)).join(' '));
  // no straight line through the light (the user, 2026-12-22: «ما يكون في شكل هندسي كذا واضح كذا غريب»): no two of the
  // first stars within 25 degrees of opposite each other, which drew a cross through the light
  const d1 = g.N.filter(n => n.lv === 1).map(deg);
  d1.forEach((p, m) => d1.slice(m + 1).forEach(q => { const sep = Math.abs(((p - q) % 360 + 540) % 360 - 180);   // 0-180
    ok(180 - sep >= 25, `two of the first stars are ${sep.toFixed(0)} degrees apart round the light, a straight line through it (at ${p.toFixed(0)} and ${q.toFixed(0)} degrees)`); }));
  const len = g.L.map(l => { const [a, b] = pos(l.i), [c, d] = pos(l.j); return Math.hypot(c - a, d - b); });
  ok(Math.max(...len) / Math.min(...len) >= 1.4, 'the links are all of a length');
  ok(Math.max(...gapsOf(g.N.map(deg))) >= 40, 'the tree closes round the light');
});
check('ontology', 'each star comes out of the one before it, slowing into its place without overshoot, and holds there', async page => {
  const T = SPEC.timing, g = await tree(page), t0 = B(T.tree.at) - 0.2, t1 = B(T.mark.hit) - 1e-3;
  const s = await sweep(page, t0, t1, 1 / 30, () => { const S = window.SKY, t = window.__t;
    return S.NODES.map((n, m) => { const q = S.nodeAt(m, t), p = S.lightAt(n.parent, t); return [q.x, q.y, Math.hypot(q.x - p.x, q.y - p.y), q.a]; }); });
  const starts = [], ends = [];
  g.N.forEach((n, m) => { const tA = B(n.k), tZ = B(n.k + n.each), [px, py] = n.parent === g.ODD ? [g.X, g.Y] : (q => [q.x, q.y])(g.N.find(q => q.i === n.parent)), D = Math.hypot(n.x - px, n.y - py);
    starts.push(tA); ends.push(tZ);
    s.forEach((f, i) => { const t = t0 + i / 30, [x, y, r, a] = f[m];
      if (t < tA - 1e-6) ok(a === 0 && r <= 1e-6, `star ${m} out before its beat (${t.toFixed(2)})`);
      if (t > tZ + 1e-6) ok(a === 1 && Math.abs(x - n.x) <= 0.01 && Math.abs(y - n.y) <= 0.01, `star ${m} not settled at ${t.toFixed(2)}`);
      ok(r <= D + 1e-6, `star ${m} overshoots at ${t.toFixed(2)}`);
      if (i > 0) { const [qx, qy, qr] = s[i - 1][m];
        ok(r >= qr - 1e-6, `star ${m} goes back in while coming out (${t.toFixed(2)})`);
        ok(Math.hypot(x - qx, y - qy) <= 50, `star ${m} jumps ${Math.hypot(x - qx, y - qy).toFixed(0)} px at ${t.toFixed(2)}`); } }); });
  // a wave, never a burst: at most two stars start, and two settle, within any 0.1 s
  for (const v of [starts, ends]) { const w = [...v].sort((a, b) => a - b); ok(w.every((t, i) => i < 2 || t - w[i - 2] > 0.1), 'three stars at once: ' + w.map(t => t.toFixed(2)).join(' ')); }
});
check('ontology', 'each link joins a star to the one it came out of, edge to edge, while both are there', async page => {
  const T = SPEC.timing;
  const s = await sweep(page, B(T.tree.at), B(T.end.fade[1]), 1 / 15, () => { const S = window.SKY, t = window.__t, rad = i => i === S.ODD ? S.HUB : S.NODES.find(n => n.i === i).R;
    return S.linesAt(t).map(l => { if (l.a <= 0.01) return null; const p = S.lightAt(l.i, t), q = S.lightAt(l.j, t), d = Math.hypot(q.x - p.x, q.y - p.y);
      const off = (x, y) => Math.abs((x - p.x) * (q.y - p.y) - (y - p.y) * (q.x - p.x)) / (d || 1);
      return [off(l.x0, l.y0), off(l.x1, l.y1), Math.hypot(l.x0 - p.x, l.y0 - p.y) - rad(l.i) - 5, Math.hypot(l.x1 - q.x, l.y1 - q.y) - rad(l.j) - 5]; }); });
  const drawn = s.flat().filter(Boolean), bad = drawn.filter(v => !v.every(Number.isFinite) || v[0] > 0.5 || v[1] > 0.5 || Math.abs(v[2]) > 0.5 || Math.abs(v[3]) > 0.5);
  ok(drawn.length > 50, 'hardly a link drawn: ' + drawn.length);
  ok(bad.length === 0, 'a link off its two stars: ' + JSON.stringify(bad.slice(0, 3).map(v => v.map(x => +x.toFixed(2)))));
});
check('ontology', 'the tree is whole for a beat before the hit, then goes back into the light, the outer stars first, and is gone as the mark comes', async page => {
  const T = SPEC.timing, g = await tree(page), t0 = B(T.tree.whole), t1 = B(T.end.fade[1]) + 0.2;
  const s = await sweep(page, t0, t1, 1 / 30, () => { const S = window.SKY, t = window.__t;
    return { n: S.NODES.map((n, m) => { const q = S.nodeAt(m, t), p = S.lightAt(n.parent, t); return [Math.hypot(q.x - p.x, q.y - p.y), q.a, q.back]; }), l: S.linesAt(t).map(l => l.a) }; });
  const first = {};
  s.forEach(({ n, l }, i) => { const t = t0 + i / 30;
    if (t < B(T.mark.hit)) ok(n.every(([, a, b]) => a === 1 && b === 0) && l.every(a => a === 1), 'the tree not whole at ' + t.toFixed(2));
    n.forEach(([r, a, b], m) => { if (b > 0 && first[m] === undefined) first[m] = t;
      if (i > 0) { ok(b >= s[i - 1].n[m][2] - 1e-9, `star ${m} comes back out at ${t.toFixed(2)}`); ok(r <= s[i - 1].n[m][0] + 1e-6, `star ${m} moves off its parent while going back at ${t.toFixed(2)}`); } });
    if (t >= B(T.end.fade[1])) ok(n.every(([, a]) => a < 0.01) && l.every(a => a < 0.01), 'the tree still there at ' + t.toFixed(2)); });
  ok(Object.keys(first).length === g.N.length, 'a star never goes back in');
  g.N.forEach((n, m) => { if (n.lv > 1) { const pm = g.N.findIndex(q => q.i === n.parent); ok(first[m] <= first[pm] + 1e-9, `star ${m} goes back in after the star it came out of`); } });
});
check('ontology', 'the tree stays inside the safe area and clear of the mark, no two links cross, none runs over another star', async (page, fmt) => {   // Review Focus 1, 4
  const [x0, y0, x1, y1] = SAFE[fmt], T = SPEC.timing;
  // the stars over their whole time on screen, with their glow and 12 px round
  const pos = await sweep(page, B(T.tree.at), B(T.end.fade[1]), 0.25, () => window.SKY.NODES.map((_, m) => { const q = window.SKY.nodeAt(m, window.__t); return [q.x, q.y, q.R, q.a]; }));
  const outside = pos.flat().filter(([x, y, R, a]) => a > 0.01 && (x - R - 12 < x0 || x + R + 12 > x1 || y - R - 12 < y0 || y + R + 12 > y1));
  ok(outside.length === 0, 'a star of the tree leaves the safe area: ' + JSON.stringify(outside.slice(0, 3).map(v => v.map(Math.round))));
  // clear of the mark's box while the tree is whole (the mark comes as its stars go back into the light)
  const mk = await at(page, LAST, () => { const b = document.querySelector('.tz-mark').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
  const whole = await at(page, B(T.tree.whole), () => window.SKY.NODES.map((_, m) => { const q = window.SKY.nodeAt(m, window.__t); return [q.x, q.y, q.R]; }));
  ok(whole.every(([x, y, R]) => x + R + 16 < mk[0] || x - R - 16 > mk[2] || y + R + 16 < mk[1] || y - R - 16 > mk[3]), 'a star of the tree under the mark');
  // the tree whole (k27.5): no two links cross, none runs over a star that is not one of its two
  const w = await at(page, B(27.5), () => { const S = window.SKY, P = i => { const q = S.lightAt(i, window.__t); return [q.x, q.y]; };
    return { L: S.LINKS.map(l => [l.i, l.j, P(l.i), P(l.j)]), N: [[S.ODD, ...P(S.ODD), S.HUB], ...S.NODES.map((n, m) => [n.i, ...P(n.i), S.nodeAt(m, window.__t).R])] }; });
  w.L.forEach(([i, j, a, b], n) => w.L.forEach(([k, l, c, d], m) => { if (m > n && ![k, l].some(v => v === i || v === j)) ok(!crosses(a, b, c, d), `links ${n} and ${m} cross`); }));
  w.L.forEach(([i, j, a, b], n) => w.N.forEach(([k, x, y, R]) => { if (k !== i && k !== j) ok(segDist(x, y, a, b) >= R + 10, `link ${n} runs over star ${k}`); }));
  // no other light within 36 px of a star of the tree while it is whole, no bright fine star within 26 px of one
  const crowd = await page.evaluate(([t0, t1]) => { const S = window.SKY, own = new Set([S.ODD, ...S.NODES.map(n => n.i)]), out = [];
    for (const n of S.NODES) {
      for (let i = 0; i < S.LIGHTS.length; i++) if (!own.has(i)) for (let t = t0; t <= t1; t += 0.25) { const a = S.lightAt(i, t);
        if (a.b > 0.004 && Math.hypot(a.x - n.x, a.y - n.y) < 36) { out.push(['light', n.i, i, +t.toFixed(1)]); break; } }
      for (const f of S.FIELD) if (f.b > 0.18 && Math.hypot(f.x + 0.5 - n.x, f.y + 0.5 - n.y) < 26) out.push(['fine star', n.i, f.x, f.y]); }
    return out; }, [B(T.tree.whole), B(T.mark.hit)]);
  eq(crowd, []);
});
// the user's realistic reference (2026-12-21, option 1): the links as its constellation, thin lavender-white lines between
// white stars (no lenses), with small stars along them
check('ontology', 'the links are thin white lines and the tree\'s stars white stars, and they stand out from the sky', async page => {   // Review Focus 2
  const r = await at(page, B(27.5), () => { const { L, w, h, cv } = __luma(), d = cv.getContext('2d').getImageData(0, 0, w, h).data, S = window.SKY, t = window.__t;
    const lum = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? L[y * w + x] : 0; };
    const chroma = (x, y) => { x = Math.round(x); y = Math.round(y); const i = 4 * (y * w + x), a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]); return (a - b) / (a || 1); };
    const lines = [];
    for (const l of S.linesAt(t)) { if (l.a < 0.99) continue; const dd = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), ux = (l.x1 - l.x0) / dd, uy = (l.y1 - l.y0) / dd;
      for (const k of [0.15, 0.25, 0.75, 0.85]) { const x = l.x0 + (l.x1 - l.x0) * k, y = l.y0 + (l.y1 - l.y0) * k;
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
  ok(n >= 30, 'links measured: ' + n);
  ok(good >= 0.85 * n, `the links stand out at ${good} of ${n} points (median ${med.toFixed(0)})`);
  ok(thin >= 0.85 * n, `the links are thin at only ${thin} of ${n} points`);
  ok(white >= 0.85 * n, `the links are white at only ${white} of ${n} points`);
  ok(r.stars.every(v => v[0] >= 120), 'a star of the tree is dim: ' + r.stars.map(v => v[0].toFixed(0)).join(' '));
  ok(r.stars.every(([, a, b, c]) => a > b && b > c), 'a star of the tree has a rim (a lens, not a star): ' + JSON.stringify(r.stars.filter(([, a, b, c]) => !(a > b && b > c)).slice(0, 3).map(v => v.map(Math.round))));
});
// SKY.LINKSTARS [{link (its index in LINKS), u (how far along its drawn line)}] and linkStarAt(n, t) {x, y, a}
check('ontology', 'small stars sit along the links of the first two generations, lit once the link is out, gone as it goes back', async page => {
  const T = SPEC.timing, g = await tree(page);
  const ls = await page.evaluate(() => (window.SKY.LINKSTARS || []).map(s => [s.link, s.u]));
  eq(ls.length, g.L.filter(l => l.lv < 3).length);
  ok(ls.every(([l, u]) => g.L[l].lv < 3 && u >= 0.3 && u <= 0.7), 'a small star off the first two generations\' links, or near their ends');
  eq([...new Set(ls.map(([l]) => l))].length, ls.length);
  const t0 = B(T.tree.at);
  const s = await sweep(page, t0, B(T.end.fade[1]), 1 / 30, () => { const S = window.SKY, t = window.__t, ln = S.linesAt(t);
    return S.LINKSTARS.map((q, n) => { const p = S.linkStarAt(n, t), l = ln[q.link]; return [p.x, p.y, p.a, l.a, l.x0, l.y0, l.x1, l.y1]; }); });
  ls.forEach(([li], n) => { const tZ = B(g.L[li].k0 + g.L[li].each);
    s.forEach((f, i) => { const t = t0 + i / 30, [x, y, a, la, ax, ay, bx, by] = f[n];
      if (t < tZ) ok(a === 0, `small star ${n} before its link is out (${t.toFixed(2)})`);
      if (a > 0.01) ok(la > 0 && segDist(x, y, [ax, ay], [bx, by]) <= 0.5, `small star ${n} off its link (${t.toFixed(2)})`);
      if (t >= tZ + 0.4 && t < B(T.mark.hit)) ok(a >= 0.9, `small star ${n} not lit at ${t.toFixed(2)}`);
      if (i > 0) ok(Math.abs(a - s[i - 1][n][2]) <= 0.35, `small star ${n} jumps at ${t.toFixed(2)}`); });
    ok(s[s.length - 1][n][2] < 0.01, `small star ${n} still there when the tree has gone`); });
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
check('end', 'the mark alone holds to the last frame; the tree and the odd light have gone into it, the shooting star long spent', async page => {
  const T = SPEC.timing;
  const s = await sweep(page, B(T.mark.hit), LAST, 1 / 30, () => { const S = window.SKY, t = window.__t;
    return [t, __vis(document.querySelector('.tz-mark')), Math.max(...S.linesAt(t).map(l => l.a)),
      Math.max(...S.NODES.map((_, n) => S.nodeAt(n, t).a)), S.meteorAt(t).a, S.lightAt(S.ODD, t).b]; });
  ok(s.filter(([, m]) => m >= 0.99).length / 30 >= 2.5, 'held < 2.5 s');
  ok(s[s.length - 1][1] >= 0.99, 'not on the last frame');
  ok(s.filter(([t]) => t >= B(T.end.fade[1])).every(x => x[2] < 0.01 && x[3] < 0.01 && x[4] < 0.01 && x[5] < 0.01), 'the tree, the shooting star or the odd light is still there');
});

/* ---------------- runner ---------------- */
(async () => {
  const args = process.argv.slice(2);
  const fi = args.indexOf('--format');
  const formats = fi >= 0 ? [args[fi + 1]] : ['9x16', '16x9'];
  const groups = args.filter((a, i) => !a.startsWith('--') && !(fi >= 0 && i === fi + 1));
  if (formats.some(f => !SIZE[f])) { console.error('unknown format: ' + formats.join(' ')); process.exit(2); }
  const browser = BROWSER = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });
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
      await page.evaluate(TOFF => { const S = window.SEEK; window.__V1 = false; window.SEEK = t => S(window.__V1 ? t + TOFF : t); }, TOFF);
    } catch (e) { loadErr = String(e.message).split('\n')[0]; }
    if (args.includes('--fast')) {     // the speed scan for the finals: frames where something visible moves ≥ 8 px
      if (loadErr) { console.error(loadErr); process.exit(1); }
      const fast = await page.evaluate(([FPS, N]) => {
        const S = window.SKY, out = [];
        const snap = t => { window.SEEK(t); const m = S.meteorAt(t);
          return { cam: S.camAt(t), met: m.a > 0.01 ? [m.x, m.y] : null, tail: m.trail > 1 ? [m.tx, m.ty] : null,
            nodes: S.NODES.map((_, k) => { const q = S.nodeAt(k, t); return q.a > 0.01 ? [q.x, q.y] : null; }),
            rects: [...document.querySelectorAll('.tz-mark')].map(e => { if (__vis(e) <= 0.01) return null;
              const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }) }; };
        const mv = (a, b) => (a && b) ? Math.max(...a.map((v, k) => Math.abs(v - b[k]))) : 0;
        let prev = snap(0);
        for (let f = 0; f < N; f++) { const next = snap((f + 1) / FPS);
          const d = Math.max(mv(prev.met, next.met), mv(prev.tail, next.tail), ...prev.nodes.map((e, k) => mv(e, next.nodes[k])), ...prev.rects.map((r, k) => mv(r, next.rects[k])));
          // the camera's turn moves every point of the sky: the fine stars need the finer blur from 2 px a frame
          if (d >= 8 || mv(prev.cam, next.cam) >= 2) out.push(f);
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
        if (!loadErr) await page.evaluate(v1 => { window.__V1 = v1; window.SECTORS_OFF = v1; }, c.v1);
        await c.fn(page, fmt); console.log(`PASS ${fmt} ${c.group}/${c.name}`);
      } catch (e) { fails++; console.log(`FAIL ${fmt} ${c.group}/${c.name}: ${String(e.message).split('\n')[0]}`); }
    }
    await page.close();
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
