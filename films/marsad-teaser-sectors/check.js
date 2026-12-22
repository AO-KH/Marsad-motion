/* Checks for the Marsad teaser, version 2: "The Observatory" over the sectors (Playwright). Build first:
     python3 tools/make_demo.py marsad-teaser-sectors   (and, for the v2 group, python3 tools/make_demo.py marsad-teaser-observatory)
   usage: node films/marsad-teaser-sectors/check.js [--format 9x16|16x9] [group ...]   (default: both formats, every group)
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
// place: compared with version 1's own build, pixel for pixel (every 101st) and the mark's box. From k22, where space
// begins, it must match with the sectors on as well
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
    for (const t of [0.1, 3, B2(22) - TOFF + 0.001, 5, 7.31, 9.5, 12, LAST]) {
      const a = await p1.evaluate(([t, src]) => { window.SEEK(t); return (0, eval)('(' + src + ')')(); }, [t, grab.toString()]);
      for (const off of t + TOFF >= B2(22) ? [true, false] : [true]) {
        await page.evaluate(off => { window.SECTORS_OFF = off; }, off);
        const b = await at(page, t + TOFF, grab), how = `(the sectors ${off ? 'off' : 'on'})`;          // this check runs on version 2's clock
        const diff = a.px.reduce((m, v, i) => Math.max(m, Math.abs(v - b.px[i])), 0);
        ok(diff <= 2, `the canvas at version 1's ${t.toFixed(2)} s differs from version 1's by ${diff} levels ${how}`);
        if (a.mark) a.mark.forEach((v, k) => ok(Math.abs(v - b.mark[k]) <= 0.5, `the mark at ${t.toFixed(2)} s is not where version 1 has it ${how}`));
      }
    }
  } finally { await p1.close(); await page.evaluate(() => { window.SECTORS_OFF = false; }); }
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

/* ---------------- the sectors (Task 3): version 2's clock, the sectors on ---------------- */
// each scene's skyline in frame px at rest: the highest point of anything that is not sky, per 120 px across the frame,
// measured on the graded pictures (films/marsad-teaser-sectors/ASSETS.md), then corrected by eye where the edge is as dark
// as the sky (hills, an unlit chimney, roofs); and the moons of the two farm scenes
const SKYLINE = {
  '16x9': { farms: [518, 518, 518, 530, 530, 530, 530, 530, 510, 437, 437, 467, 479, 487, 510, 512],
    factories: [895, 817, 750, 645, 690, 489, 664, 499, 640, 640, 705, 841, 862, 659, 852, 895],
    city: [825, 823, 823, 825, 828, 808, 812, 825, 812, 815, 824, 829, 834, 836, 830, 830],
    towers: [996, 996, 996, 961, 1000, 1000, 963, 822, 656, 561, 905, 990, 1001, 1016, 1038, 1042] },
  '9x16': { farms: [1268, 1270, 1265, 1263, 1208, 1186, 1167, 1167, 1195], factories: [1450, 1500, 1242, 1252, 1233, 1435, 1505, 1500, 1652],
    city: [1290, 1285, 1270, 1227, 1255, 1255, 1255, 1260, 1290], towers: [1657, 1666, 1671, 1521, 1357, 1261, 1698, 1668, 1694] } };
const MOON = { '16x9': [1440, 216], '9x16': [1029, 946] };
const SECTORS = ['farms', 'factories', 'city', 'towers'], CUTS2 = [4, 8, 12], TILT2 = [16, 22];
const sect = async page => ok(await page.evaluate(() => typeof window.SECT === 'object' && window.SECT !== null), 'no sectors layer (window.SECT)');
check('sectors', 'four scenes, a bar each, cut on the bar lines: farms, factories, city, towers, whole between the cuts', async (page, fmt) => {
  await sect(page);
  const r = await page.evaluate(() => { const S = window.SECT, per = [];
    for (let f = 0; f < 583; f++) { const t = f / 30, p = S.photoAt(t); per.push([t, S.sceneAt(t), p ? p.a : 0]); }
    return { per, order: S.SC.map(s => s.n), cuts: window.CUTS,
      imgs: [...document.querySelectorAll('img.sc-img')].map(i => [i.complete && i.naturalWidth > 0, i.src.split('/').pop()]) }; });
  eq(r.order, SECTORS); eq(r.imgs, SECTORS.map(n => [true, `${n}-${fmt}.jpg`]));
  eq(r.cuts.map(c => +c.toFixed(4)), CUTS2.map(k => +B2(k).toFixed(4)));      // sub-frames never reach across a cut
  eq(r.per[0][2], 0, 'not black on the first frame');
  for (const [t, i, a] of r.per) {
    const want = t < B2(4) ? 0 : t < B2(8) ? 1 : t < B2(12) ? 2 : t < B2(TILT2[1]) ? 3 : -1;     // the towers through the tilt
    ok(i === want, `scene ${i} at ${t.toFixed(2)} s, not ${want}`);
    if (t >= 0.4 && t < B2(TILT2[0])) ok(a === 1, `the scene is not whole at ${t.toFixed(2)} s (${a})`);
  }
}, false);
check('sectors', 'one shooting star crosses each scene: in at the left on its cut, out at the right on the next, straight, at one speed, version 1\'s star', async (page, fmt) => {
  await sect(page);
  const [W] = SIZE[fmt];
  const r = await page.evaluate(T1 => { const S = window.SECT, K = window.SKY, run = [];
    for (let i = 0; i < S.PASS.length; i++) { const q = S.PASS[i], pts = [];
      for (let k = 0; k <= 40; k++) { const t = q.t0 + (q.t1 - q.t0) * k / 40, m = S.passAt(i, t); pts.push([t, m.x, m.y, m.a, m.b, m.glow]); }
      const tr = S.passTrain(i, (q.t0 + q.t1) / 2), len = tr.length > 1 ? Math.hypot(tr[tr.length - 1][0] - tr[0][0], tr[tr.length - 1][1] - tr[0][1]) : 0;
      run.push({ t0: q.t0, t1: q.t1, pts, len, w: tr.map(p => p[2]), v: tr.map(p => p[3]) }); }
    const m1 = K.meteorAt(T1), t1 = K.trainAt(T1);      // version 1's star mid-flight, burning in full
    return { run, v1: { glow: m1.glow, len: Math.hypot(t1[t1.length - 1][0] - t1[0][0], t1[t1.length - 1][1] - t1[0][1]), w0: t1[0][2] } }; }, B(16));
  eq(r.run.length, 4);
  const ang = [];
  r.run.forEach((q, i) => {
    ok(Math.abs(q.t0 - B2(4 * i)) < 1e-6 && Math.abs(q.t1 - B2(4 * i + 4)) < 1e-6, `scene ${i}: the star's time is not its bar`);
    const P = q.pts, [, xa, ya] = P[0], [, xb, yb] = P[P.length - 1], L = Math.hypot(xb - xa, yb - ya);
    ok(xa + P[0][5] <= 0 && xb - P[P.length - 1][5] >= W, `scene ${i}: it does not come in at the left and go out at the right`);
    ok(xb > xa && yb > ya, `scene ${i}: it does not fly right and down`);
    P.forEach(([, x, y]) => ok(Math.abs((x - xa) * (yb - ya) - (y - ya) * (xb - xa)) / L <= 0.5, `scene ${i}: not straight`));
    const st = P.slice(1).map((p, k) => Math.hypot(p[1] - P[k][1], p[2] - P[k][2])), mean = st.reduce((a, b) => a + b) / st.length;
    ok(st.every(d => Math.abs(d - mean) <= 0.01 * mean), `scene ${i}: not one speed`);
    ok(P.every(p => p[3] === 1 && p[4] >= 0.9), `scene ${i}: it dims`);
    ok(P.every(p => Math.abs(p[5] - r.v1.glow) < 1e-6), `scene ${i}: its glow is not version 1's`);
    ok(Math.abs(q.len - r.v1.len) <= 0.1 * r.v1.len, `scene ${i}: its train is ${q.len.toFixed(0)} px, version 1's ${r.v1.len.toFixed(0)}`);
    ok(q.w.every((w, k) => k === 0 || w <= q.w[k - 1] + 1e-9) && q.v.every((v, k) => k === 0 || v <= q.v[k - 1] + 1e-9) && Math.abs(q.w[0] - r.v1.w0) < 0.3,
      `scene ${i}: its train does not taper and fade from version 1's width`);
    ang.push(Math.atan2(yb - ya, xb - xa) * 180 / Math.PI);
  });
  ok(Math.max(...ang) - Math.min(...ang) <= 10, 'its direction changes from scene to scene: ' + ang.map(a => a.toFixed(0)).join(', '));
}, false);
check('sectors', 'the camera flies slowly forward with depth: the sky stays, the ground comes nearer, the nearest fastest', async (page, fmt) => {
  await sect(page);
  const [W, H] = SIZE[fmt];
  const r = await page.evaluate(([W, H]) => { const S = window.SECT, out = [], cv = document.querySelector('.jp-stage canvas'), c = document.createElement('canvas'), x = c.getContext('2d');
    ok(typeof S.at === 'function', 'no depth (SECT.at)');
    function ok(v, m) { if (!v) throw new Error(m); }
    [...document.querySelectorAll('img.sc-img')].forEach((im, i) => {
      const k = S.SC[i].k, t = S.B2(k[0]) + 0.85 * (S.B2(k[1]) - S.B2(k[0])), p = S.photoAt(t), d = S.L2.depth[S.SC[i].n], top = d.n[0][0], w = im.naturalWidth, h = im.naturalHeight, ox = (w - W) / 2, oy = (h - H) / 2;
      c.width = w; c.height = h; x.drawImage(im, 0, 0); const A = x.getImageData(0, 0, w, h).data;
      window.SEEK(t); const B = cv.getContext('2d').getImageData(0, 0, W, H).data;
      const lum = (D, w, X, Y) => { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = 4 * ((Y + b) * w + X + a); s += 0.2126 * D[q] + 0.7152 * D[q + 1] + 0.0722 * D[q + 2]; } return s / 9; };
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pts = [];
      for (let q = 0; q < 6000; q++) { const X = 20 + Math.floor(rnd() * (W - 40)), Y = Math.floor(top + 30 + rnd() * (H - top - 60)), m = [lum(A, w, X + ox, Y + oy), lum(A, w, X + ox + 5, Y + oy), lum(A, w, X + ox, Y + oy + 5)];
        pts.push([Math.abs(m[0] - m[1]) + Math.abs(m[0] - m[2]), X, Y, m[0]]); }
      pts.sort((a, b) => b[0] - a[0]);                                            // the 200 places with the most contrast: a wrong place shows
      const moved = [], still = [], near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(() => []);      // near: 1 px off its place, each way
      for (const [, X, Y, v] of pts.slice(0, 200)) { const [X1, Y1] = S.at(i, X, Y, p.u); if (X1 < 5 || X1 > W - 6 || Y1 > H - 6) continue;
        const x1 = Math.round(X1), y1 = Math.round(Y1);
        moved.push(Math.abs(lum(B, W, x1, y1) - v)); still.push(Math.abs(lum(B, W, X, Y) - v)); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], z) => near[z].push(Math.abs(lum(B, W, x1 + a, y1 + b) - v))); }
      const med = a => a.sort((p, q) => p - q)[a.length >> 1];
      const flow = []; for (let Y = top; Y <= H; Y += 20) flow.push(S.at(i, d.v[0], Y, 1)[1] - Y);
      out.push({ n: S.SC[i].n, sky: Math.max(...[[0, 0], [W, 0], [W / 2, top - 1], [W, top - 1]].map(([X, Y]) => { const q = S.at(i, X, Y, 1); return Math.hypot(q[0] - X, q[1] - Y); })),
        most: Math.max(...flow.map(Math.abs)), h: d.v[1], top, flow, u0: S.photoAt(S.B2(k[0]) + 0.001).u, u1: S.photoAt(S.B2(k[1]) - 0.001).u, moved: med(moved), still: med(still), near: Math.min(...near.map(med)), count: moved.length }); });
    return out; }, [W, H]);
  for (const q of r) {
    ok(q.sky < 1e-6, `${q.n}: the sky moves with the ground (${q.sky.toFixed(1)} px)`);
    ok(Math.abs(q.u0) < 0.01 && Math.abs(q.u1 - 1) < 0.01, `${q.n}: the camera's way is not one bar long (${q.u0} to ${q.u1})`);
    ok(q.most >= 0.012 * H && q.most <= 0.05 * H, `${q.n}: the ground or the buildings move ${q.most.toFixed(0)} px at most in their bar`);     // felt, and calm
    const g = q.flow.filter((_, k) => q.top + 20 * k >= q.h);                      // below the horizon: down the frame, ever faster
    ok(g.every((v, k) => v >= -1e-6 && (k === 0 || v > g[k - 1])), `${q.n}: the ground does not come nearer the lower it is`);
    ok(q.count > 80 && q.moved < 0.8 * q.near && q.moved <= 0.5 * q.still, `${q.n}: the picture on screen is not the asset moved with depth (off by ${q.moved.toFixed(1)} levels where it should be, ${q.near.toFixed(1)} a pixel beside it, ${q.still.toFixed(1)} where it was)`);
  }
}, false);
check('sectors', 'after the last scene, where no cut follows, the star flies on until its train has left the frame, with the tilting sky', async (page, fmt) => {
  await sect(page);
  const [W] = SIZE[fmt];
  const r = await page.evaluate(() => { const S = window.SECT, q = S.PASS[3], out = [];
    for (let f = Math.floor(q.t1 * 30) - 2; f < q.t1 * 30 + 60; f++) { const t = f / 30, m = S.passAt(3, t), tr = S.passTrain(3, t).filter(p => p[3] > 0.02);
      out.push([t, m.a, m.x, tr.length ? Math.min(...tr.map(p => p[0])) : 1e9, m.dy ?? 0, S.photoAt(t).dy]); }
    return out; });
  const drawn = r.filter(q => q[1] > 0), last = drawn[drawn.length - 1];
  ok(last[3] >= W, `its train is still at x ${last[3].toFixed(0)} when it stops being drawn (${last[0].toFixed(2)} s)`);
  for (const [t, , , , dy, sky] of drawn) ok(Math.abs(dy - sky) < 0.01, `at ${t.toFixed(2)} s it does not move with the sky`);
}, false);
check('sectors', 'its path clears each skyline by 40 px or more, the moon by 90, and in 9:16 the phone\'s interface', async (page, fmt) => {
  await sect(page);
  const [W, H] = SIZE[fmt], [, y0, , y1] = SAFE['9x16'];
  const r = await page.evaluate(() => { const S = window.SECT, out = [];
    for (let i = 0; i < 4; i++) { const q = S.PASS[i]; for (let f = Math.ceil(q.t0 * 30); f / 30 <= q.t1; f++) { const t = f / 30, m = S.passAt(i, t); out.push([i, m.x, m.y, S.photoAt(t).u]); } }
    return out.map(([i, x, y, u]) => [i, x, y, u]); });
  const tops = await page.evaluate(([r, SKY, names, W]) => r.map(([i, x, , u]) => { const b = SKY[names[i]];      // the skyline above x at that moment, as the depth moves it
    let top = Infinity; for (let k = 0; k < b.length; k++) { const y = b[k], a = window.SECT.at(i, k * 120, y, u), z = window.SECT.at(i, Math.min(W, k * 120 + 120), y, u); if (x >= a[0] - 1 && x <= z[0] + 1) top = Math.min(top, a[1]); }
    return top; }), [r, SKYLINE[fmt], SECTORS, W]);
  for (const [j, [i, x, y]] of r.entries()) {
    if (x < 0 || x > W) continue;
    const top = tops[j];
    ok(y <= top - 40, `${SECTORS[i]}: at x ${x.toFixed(0)} the star is at y ${y.toFixed(0)}, the skyline at ${top.toFixed(0)}`);
    if (fmt === '9x16') ok(y >= y0 && y <= y1, `${SECTORS[i]}: at y ${y.toFixed(0)} it is under the phone's interface`);
    if (i === 0) ok(Math.hypot(x - MOON[fmt][0], y - MOON[fmt][1]) >= 90, `farms: it runs into the moon at (${x.toFixed(0)}, ${y.toFixed(0)})`);
  }
}, false);
check('sectors', 'the camera rises from the towers: the photo and version 1\'s sky move down together, slowly in and out, with no gap', async (page, fmt) => {
  await sect(page);
  const H = SIZE[fmt][1];
  const r = await page.evaluate(([a, z, spire]) => { const S = window.SECT, per = [];
    for (let f = Math.ceil(a * 30); f / 30 <= z; f++) { const t = f / 30, p = S.photoAt(t); per.push([t, p ? S.at(3, 0, spire, p.u)[1] : 0, p ? p.dy : 0, p ? p.a : 0, S.skyDY(t), p ? p.fe : 0]); }
    return { per, T: S.TILT, PAN: S.PAN0[1], AH: S.AH, AY: S.AY }; }, [B2(12), B2(TILT2[1]) + 1 / 30, Math.min(...SKYLINE[fmt].towers)]);
  const { T, PAN, AH, AY } = r, end = B2(TILT2[1]) - 1e-9;
  let prev = null;
  for (const [t, tip, dy, a, sky, F] of r.per) {
    if (t < B2(TILT2[0])) { eq([dy, sky], [0, -T], `it moves before the tilt (${t.toFixed(2)} s)`); }
    else if (t < end) { ok(Math.abs(dy - sky - T) < 0.01, `the photo and the sky do not move together at ${t.toFixed(2)} s`); }
    else { ok(a === 0 && sky === 0, `the photo is still there or the sky still shifted at ${t.toFixed(2)} s`); }
    if (prev && t < end) { const d = dy - prev; ok(d >= -1e-6 && d <= 0.0175 * H, `the tilt moves ${d.toFixed(1)} px in one frame at ${t.toFixed(2)} s`); }
    prev = t < end ? dy : null;
    if (t < end) {
      const skyEnd = H + PAN + sky, solid = -AY + F + dy, bottom = AH - AY + dy;   // version 1's sky covers down to skyEnd
      if (skyEnd < H) ok(a === 1 && solid <= skyEnd && bottom >= H, `a gap at the bottom at ${t.toFixed(2)} s (sky to ${skyEnd.toFixed(0)}, photo solid from ${solid.toFixed(0)})`);
      ok(a === 1 || tip + dy >= H, `the towers dissolve in view at ${t.toFixed(2)} s (the spire's tip at ${(tip + dy).toFixed(0)}, the photo at ${(100 * a).toFixed(0)} %)`);
    }
  }
  const e = r.per.filter(([t]) => t >= B2(TILT2[0]) && t < end).map(x => x[2]);
  ok(e[1] - e[0] < 2 && T - e[e.length - 1] < 2, 'it does not start and end at rest');
}, false);
check('sectors', 'the pictures leave the sky to the one star (no streak of their own) and their ground is bright enough to read', async (page, fmt) => {
  await sect(page);
  const [W, H] = SIZE[fmt];
  const r = await page.evaluate(([W, H, SKY, MOON]) => [...document.querySelectorAll('img.sc-img')].map((im, i) => {
    const w = im.naturalWidth, h = im.naturalHeight, ox = (w - W) / 2, oy = (h - H) / 2, n = window.SECT.SC[i].n, cv = document.createElement('canvas');
    cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, w, h).data, Y = new Float32Array(w * h);
    for (let k = 0; k < w * h; k++) Y[k] = 0.2126 * d[4 * k] + 0.7152 * d[4 * k + 1] + 0.0722 * d[4 * k + 2];
    const top = X => { const b = SKY[n]; return oy + b[Math.max(0, Math.min(b.length - 1, Math.floor((X - ox) / 120)))]; };     // the skyline, picture px
    const S = new Float64Array((w + 1) * (h + 1));                                      // summed area, for each point's local mean
    for (let y = 0; y < h; y++) { let row = 0; for (let X = 0; X < w; X++) { row += Y[y * w + X]; S[(y + 1) * (w + 1) + X + 1] = S[y * (w + 1) + X + 1] + row; } }
    const mean = (X, y, r) => { const a = Math.max(0, X - r), b = Math.min(w, X + r + 1), c = Math.max(0, y - r), e = Math.min(h, y + r + 1);
      return (S[e * (w + 1) + b] - S[c * (w + 1) + b] - S[e * (w + 1) + a] + S[c * (w + 1) + a]) / ((b - a) * (e - c)); };
    const on = new Uint8Array(w * h), ground = [];
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const t = top(X), v = Y[y * w + X];
      if (y < t - 12) { if (v - mean(X, y, 12) > 6 && !(i === 0 && Math.hypot(X - ox - MOON[0], y - oy - MOON[1]) < 130)) on[y * w + X] = 1; }
      else if (y > t && (X + y) % 7 === 0) ground.push(v); }
    ground.sort((a, b) => a - b);
    const streaks = [];                                                                 // bright runs, joined across gaps of 6 px (a dotted trail is one)
    for (let k = 0; k < w * h; k++) if (on[k] === 1) { const st = [k], pts = []; on[k] = 2;
      while (st.length) { const q = st.pop(), qx = q % w, qy = (q - qx) / w; pts.push([qx, qy]);
        for (let yy = Math.max(0, qy - 6); yy <= Math.min(h - 1, qy + 6); yy++) for (let xx = Math.max(0, qx - 6); xx <= Math.min(w - 1, qx + 6); xx++) if (on[yy * w + xx] === 1) { on[yy * w + xx] = 2; st.push(yy * w + xx); } }
      if (pts.length < 10) continue;
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length; let xx = 0, yy = 0, xy = 0;
      for (const [a, b] of pts) { xx += (a - mx) ** 2; yy += (b - my) ** 2; xy += (a - mx) * (b - my); }
      const th = 0.5 * Math.atan2(2 * xy, xx - yy), u = pts.map(([a, b]) => (a - mx) * Math.cos(th) + (b - my) * Math.sin(th)), v = pts.map(([a, b]) => (b - my) * Math.cos(th) - (a - mx) * Math.sin(th));
      const L = Math.max(...u) - Math.min(...u), T = Math.max(1, Math.max(...v) - Math.min(...v));
      if (L >= 20 && L / T >= 4) streaks.push(`${L.toFixed(0)} px at (${mx.toFixed(0)}, ${my.toFixed(0)})`); }
    return { n, streaks, p75: ground[Math.floor(0.75 * ground.length)] };
  }), [W, H, SKYLINE[fmt], MOON[fmt]]);
  const bad = r.filter(q => q.streaks.length).map(q => `${q.n}: ${q.streaks.join(', ')}`);
  ok(!bad.length, 'a streak in the picture itself: ' + bad.join('; '));
  for (const q of r) ok(q.p75 >= 28, `${q.n}: the ground is too dark (its 75th percentile luma is ${q.p75.toFixed(0)}, under 28)`);
}, false);
/* the final review's findings (2026-12-22): these four look at the canvas, or at the whole of the depth map, not at the numbers the film draws from */
check('sectors', 'the shooting star is on screen in every scene: a white head where it should be, its train behind it, dark sky beside them', async page => {
  await sect(page);
  const r = await page.evaluate(() => { const S = window.SECT, x = document.querySelector('.jp-stage canvas').getContext('2d'), out = [];
    const lum = (X, Y) => { const d = x.getImageData(Math.round(X) - 1, Math.round(Y) - 1, 3, 3).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); return m; };
    for (let i = 0; i < 4; i++) for (const w of [0.15, 0.35, 0.55, 0.75, 0.92]) { const q = S.PASS[i], t = q.t0 + w * (q.t1 - q.t0); window.SEEK(t);
      const m = S.passAt(i, t), L = Math.hypot(q.p1[0] - q.p0[0], q.p1[1] - q.p0[1]), ux = (q.p1[0] - q.p0[0]) / L, uy = (q.p1[1] - q.p0[1]) / L, X = m.x - 60 * ux, Y = m.y + m.dy - 60 * uy;
      out.push([S.SC[i].n, t, lum(m.x, m.y + m.dy), lum(X, Y), Math.min(lum(X - 30 * uy, Y + 30 * ux), lum(X + 30 * uy, Y - 30 * ux))]); }
    return out; });
  for (const [n, t, head, train, sky] of r) {
    ok(head >= 240, `${n}: no white head on screen at ${t.toFixed(2)} s (luma ${head.toFixed(0)})`);
    ok(train >= sky + 20, `${n}: no train on screen at ${t.toFixed(2)} s (luma ${train.toFixed(0)} on a sky of ${sky.toFixed(0)})`); }
}, false);
check('sectors', 'as the camera rises, version 1\'s sky moves with the photo on every frame, and the light that changed blinks in it as bright and whole as in version 1', async (page, fmt) => {
  await sect(page);
  const [mx, my] = LAYOUT[fmt].MK, peaks = T.blink.peaks.map(k => B(k) + TOFF).filter(t => t < B2(TILT2[1]));
  eq(peaks.length, 2, 'its first two blinks fall in the tilt');
  const r = await page.evaluate(([mx, my, peaks, a, z, TOFF]) => { const S = window.SECT, x = document.querySelector('.jp-stage canvas').getContext('2d'), P = S.PAN0;
    const lum = (X, Y) => { const d = x.getImageData(Math.round(X) - 1, Math.round(Y) - 1, 3, 3).data; let m = 0; for (let i = 0; i < d.length; i += 4) m = Math.max(m, 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); return m; };
    const read = Y => [[0, 0], [0, -120], [0, -80], [0, 80], [0, 120], [-120, 0], [120, 0]].map(([dx, dy]) => lum(mx + P[0] + dx, Y + dy));
    const move = []; for (let f = Math.ceil(a * 30); f / 30 < z; f++) { const t = f / 30; move.push([t, window.SKY.camAt(t - TOFF)[1], P[1] - S.TILT + S.photoAt(t).dy]); }
    const blinks = peaks.map(t => { window.SECTORS_OFF = true; window.SEEK(t); const v1 = read(my + P[1]); window.SECTORS_OFF = false; window.SEEK(t); return [t, v1, read(my + P[1] - S.TILT + S.photoAt(t).dy)]; });
    return { move, blinks }; }, [mx, my, peaks, B2(TILT2[0]), B2(TILT2[1]), TOFF]);
  for (const [t, sky, photo] of r.move) ok(Math.abs(sky - photo) < 0.01, `at ${t.toFixed(2)} s the sky is ${(sky - photo).toFixed(0)} px off the photo's movement`);
  const at = ['its core', '120 px up', '80 px up', '80 px down', '120 px down', '120 px left', '120 px right'], bad = [];
  for (const [t, v1, v2] of r.blinks) v1.forEach((v, k) => { if (v2[k] < 0.85 * v) bad.push(`${at[k]} ${v2[k].toFixed(0)}, not ${v.toFixed(0)} (${t.toFixed(2)} s)`); });
  ok(!bad.length, 'the light is partly hidden: ' + bad.join('; '));
}, false);
check('sectors', 'what stands upright stays upright: the depth leans nothing by more than 4 degrees, from the skyline down', async (page, fmt) => {
  await sect(page);
  const r = await page.evaluate(([W, H, SKY]) => window.SECT.SC.map((s, i) => { const u = i === 3 ? 1.35 : 1, b = SKY[s.n]; let m = [0, 0, 0];      // at the end of its flight (the towers fly on into the tilt)
    for (let X = 0; X <= W; X += 40) for (let Y = b[Math.min(b.length - 1, Math.floor(X / 120))]; Y + 10 <= H; Y += 10) {
      const a = window.SECT.at(i, X, Y, u), c = window.SECT.at(i, X, Y + 10, u), d = Math.abs(Math.atan2(c[0] - a[0], c[1] - a[1])) * 180 / Math.PI; if (d > m[0]) m = [d, X, Y]; }
    return [s.n, ...m]; }), [...SIZE[fmt], SKYLINE[fmt]]);
  const bad = r.filter(q => q[1] > 4).map(([n, d, x, y]) => `${n} ${d.toFixed(1)} degrees at (${x}, ${y})`);
  ok(!bad.length, 'an upright leans: ' + bad.join('; '));
}, false);
check('sectors', 'the two skies are one as the camera rises: the towers\' sky is version 1\'s dark violet at its top, and the stars thin out down half the frame', async (page, fmt) => {
  await sect(page);
  const [W, H] = SIZE[fmt];
  const r = await page.evaluate(([W, H, t]) => { const S = window.SECT, med = d => [0, 1, 2].map(c => { const v = []; for (let i = c; i < d.length; i += 4 * 13) v.push(d[i]); return v.sort((a, b) => a - b)[v.length >> 1]; });
    const im = document.querySelectorAll('img.sc-img')[3], c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = Math.round(0.12 * im.naturalHeight); const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const photo = med(x.getImageData(0, 0, c.width, c.height).data);
    window.SEEK(t); const space = med(document.querySelector('.jp-stage canvas').getContext('2d').getImageData(0, 0, W, H).data);
    return { photo, space, F: S.L2.feather }; }, [W, H, B2(TILT2[1]) + 0.05]);
  ok(r.photo.every((v, k) => Math.abs(v - r.space[k]) <= 2.5), `the photo's sky is ${r.photo.join(', ')} at its top, version 1's ${r.space.join(', ')}`);
  ok(r.F >= 0.5 * H, `the stars stop within ${r.F} px of the photo's top`);
}, false);
check('sectors', 'the moon over the farms is round', async (page, fmt) => {
  await sect(page);
  const [w, h] = await page.evaluate(([W, H, [mx, my]]) => { const im = document.querySelector('img.sc-img'), ox = (im.naturalWidth - W) / 2, oy = (im.naturalHeight - H) / 2, c = document.createElement('canvas'); c.width = c.height = 100;
    const x = c.getContext('2d'); x.drawImage(im, mx + ox - 50, my + oy - 50, 100, 100, 0, 0, 100, 100); const d = x.getImageData(0, 0, 100, 100).data, L = [];
    for (let i = 0; i < d.length; i += 4) L.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
    const top = Math.max(...L), xs = [], ys = []; L.forEach((v, i) => { if (v > 0.6 * top) { xs.push(i % 100); ys.push(Math.floor(i / 100)); } });
    return [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1]; }, [...SIZE[fmt], MOON[fmt]]);
  ok(w >= 20 && w <= 60 && w / h >= 0.93 && w / h <= 1.07, `it is ${w} px wide and ${h} px tall`);
}, false);
check('sectors', 'space is version 1: no photo and no sector star from k22 on', async page => {
  await sect(page);
  const out = await page.evaluate(ts => { const grab = () => { const cv = document.querySelector('.jp-stage canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, o = [];
      for (let i = 0; i < d.length; i += 4 * 97) o.push(d[i], d[i + 1], d[i + 2]); return o; };
    return ts.map(t => { window.SECTORS_OFF = false; window.SEEK(t); const a = grab(); window.SECTORS_OFF = true; window.SEEK(t); const b = grab(); window.SECTORS_OFF = false;
      return a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0); }); }, [B2(22) + 0.001, B2(22.5), 9, 11.75, 14, LAST2]);
  eq(out, [0, 0, 0, 0, 0, 0]);
}, false);
check('sectors', 'no text and no app image over the sectors', async page => {
  const bad = await sweep(page, 0, B2(22), 0.1, () => [...document.querySelectorAll('body *')].filter(e => __vis(e) > 0.01 && (
    (e.children.length === 0 && e.textContent.trim()) || (e.tagName === 'IMG' && !/assets_logo_m\.png$/.test(e.src)))).map(e => e.className || e.tagName));
  eq([...new Set(bad.flat())], []); eq(await page.evaluate(() => window.__canvasText), 0);
}, false);

/* ---------------- runner ---------------- */
(async () => {
  const args = process.argv.slice(2);
  const fi = args.indexOf('--format');
  const formats = fi >= 0 ? [args[fi + 1]] : ['9x16', '16x9'];
  const groups = args.filter((a, i) => !a.startsWith('--') && !(fi >= 0 && i === fi + 1));
  if (formats.some(f => !SIZE[f])) { console.error('unknown format: ' + formats.join(' ')); process.exit(2); }
  const browser = BROWSER = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium', args: ['--allow-file-access-from-files'] });     // the pictures are local files: without this the canvas cannot be read back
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
      await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 15000 });
      await page.evaluate(PAGE_HELPERS);
      await page.evaluate(CANVAS_HELPERS);
      await page.evaluate(TOFF => { const S = window.SEEK; window.__V1 = false; window.SEEK = t => S(window.__V1 ? t + TOFF : t); }, TOFF);
    } catch (e) { loadErr = String(e.message).split('\n')[0]; }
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
