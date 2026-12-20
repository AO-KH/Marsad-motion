# Marsad Teaser "The Observatory" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 15 s Marsad teaser with no UI: a sky of the company's data, one light that changes, a ring of light that catches it, a constellation, then the Marsad mark and marsadnasl.com — 9:16 first, plus a 16:9 copy, rendered, QA'd and delivered.

**Architecture:** One film folder `films/marsad-teaser-observatory/` for the repo's demo engine. `film.js` renders both formats (`M.FORMAT`, `M.W`, `M.H`, `M.pick`); everything that moves on the canvas is a pure function of t exposed on `window.SKY`, so the painter and the checks read the same numbers. A Playwright `check.js` runs every check in both formats.

**Tech Stack:** HTML/CSS/JS on `engine/engine.js` (`tools/make_demo.py`, `render_mb.js`, `build_demo.sh`), Playwright + Chromium for the checks, ffmpeg and `tools/qa.py` for QA.

**Spec:** `docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md`

**Start:** only after the "How Marsad works" film is delivered (the user's order).

## Global Constraints

- 15.0 s, 30 fps. Formats `9x16` (1080 × 1920) and `16x9` (1920 × 1080) from the same `film.js`. Final renders with motion blur (`SUB=4`); fast moves again with 16 samples, from a per-frame speed scan (ranges end-excluded); QA prints `RESULT PASS` (pulse ≤ 1.15, shake 0, −14 ± 1.5 LUFS, true peak ≤ −1 dBTP) for each format; each MP4 < 29 MB.
- No UI of any kind: no image from `films/app-pages/`, any `pages/` folder or app capture; no plate, dialog, chart, table or cursor. The only image is the mark (`assets_logo_m.png`, at the repo root, which the built pages reach through their `<base href="../">`).
- The main theme's exact values (`.claude/skills/marsad-campaign/references/main-theme.md`): stage `#06050E` with dust, the ring drawn with the 48 s film's `ring()` (main-theme.md gives rings the `RING` palette, the transparent-bodied member of the `RIM` family the spec names), `jt` type in Inter 500 white, gradient words `#DE0DFF → #F29BFF → #FFD9FA`, the mark with its own glow (the 48 s film's `mark()`). No overshoot anywhere: the mark lands with `0.86 + 0.14·ez.dec(p)`; ignore main-theme.md's "3% overshoot" line. No punch (the spec allows at most one; none keeps the mark's landing free of any overshoot on screen). Everything eases; nothing pulses on the beat; no shake, whip, spin or flash. No HUD frames, radar sweeps, scrolling code, scanning grids or glitch (the spec's anti-goals); the ring is the only lens-like shape, and it has a job: it catches the light.
- English first; a natural Arabic sentence under every line in IBM Plex Sans Arabic 500 (`'PlexAR'`), ≥ 36 px. Each line holds ≥ 3 s from its first word, its Arabic ≥ 1.3 s; every line is fully formed for ≥ 1 s.
- Copy, exactly: line 1 "Something just changed." · «شيء تغيّر للتو.»; line 2 "Marsad saw it." (gradient on "saw it.") · «مرصد رآه.»; end: marsadnasl.com and "NASL TECHNOLOGIES · RIYADH". No "Book your demo".
- Banned in any on-screen text: real time, executed, purchase order, forecast, sovereign, PDPL, unhackable, blockchain, certified, "how it works", "step(s)", AI, and their Arabic (الوقت الفعلي، أمر شراء، تنبؤ، سيادي، كيف يعمل، الخطوة، الخطوات، الذكاء الاصطناعي).
- Safe areas: 9:16 text and mark inside x 90–990, y 250–1520 (social apps cover the rest); 16:9 inside a 54 px margin.
- Music: `{"file": "fit/lilyj-other-world.mp3", "bpm": 140, "downbeat": 0.615, "start": 0, "fade_out": 1.6, "true_peak": -3}` (Lily J, "Other World", Mixkit free licence, the user's pick «6» on 2026-12-20; in `fit/CREDITS.md`), never stretched and not edited: the film plays the track from 0 s. Film beat k is at `M.B(k)` = 0.615 + k × 60/140 s (`DEMO.phase` 0.615, a bar line). Measured 2026-12-20, per beat: the first swell under k−1–3 (−35.5 → −24.6 dB at k2, 1.47 s); silence k6–9 (down to −48.6 dB); the second swell k10–15 (−34.5 → −27.8 dB at k13); silence k16–19 (down to −51.5 dB at k19); the hit on k20 (9.19 s: −12.1 dB, bass 39 dB, the strongest onset so far), full from there to the end.
- Sound: one soft synthesized swoosh peaking as the ring settles (film beat 15): `{"type": "swoosh", "beat": 15, "gain": -10, "seed": 71, "dur": 0.9, "rise": 0.7, "f0": 400, "f1": 2400, "f2": 700, "body": 0.35, "pan0": 0, "pan1": 0, "width": 0.4}` (`tools/film_audio.py` puts its accent on the beat), `"sfx_level": -23`; nothing on the blinks, the lines or the text. No voice.
- Git: never commit `out/`, `frames/`, `build/`, `style_audit/`. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01UmV821ZVuqPCNbkVRpTqpR`. Push to `main` of AO-KH/Marsad-motion after each task (retry up to 4 times with backoff on network errors).

## Review Focus

1. The vertical cut seen in a social app: lines, mark, URL and footer must stay inside x 90–990, y 250–1520 whenever visible, or an app's buttons cover them — `layout` check, Task 1, both formats.
2. The odd light's blink must read as "something changed", never as a pulse on the music — `blink` check (every peak off the beat), Task 2, plus QA's pulse in Task 5.
3. The ring and the mark must arrive at rest: no overshoot, no bounce, no creep afterwards — `ring` (Task 3) and `mark` (Task 4) checks.
4. The constellation must stay attached to its lights while they drift, and never cross the text — `constellation` check (its lights inside a band clear of the lines and the URL), Task 3.
5. Nothing from the app and no banned word may appear — `noui` and `banned` checks, Task 1, sweep the whole film.

## File structure

- `films/marsad-teaser-observatory/film.json` — title, duration, formats, music, sfx.
- `films/marsad-teaser-observatory/film.js` — header comment, `TM`, `LAY`, `window.SKY`, the painters, the text.
- `films/marsad-teaser-observatory/film.css` — a copy of `films/style-jupiter/film.css` (its fixed `width:1920px` and `top:976px` are overridden per format in film.js).
- `films/marsad-teaser-observatory/check.js` — the check harness and the checks.

## Timing (`TM` in film.js, `window.TIMING = TM`: exactly these keys and values, equal to `SPEC.timing` in check.js)

Film beats at 140 BPM (one beat = 0.42857 s), counted from the downbeat at 0.615 s: B(k) = 0.615 + 0.42857·k. `window.CUTS = []` (one continuous shot).

| Key | Value | Seconds |
|---|---|---|
| `sky.in` | [-1, 3] | lights fade in with the first swell, 0.19–1.90 |
| `blink.peaks` | [5.5, 6.25, 8.5, 9.25, 11.5, 12.25, 13.75] | 2.97–6.51, in pairs, through the silence and the second swell; each ≥ 0.2 beat off the beat |
| `blink.steady` | [15, 16] | the odd light eases to a steady 1.0 as the ring rests, 7.04–7.47 |
| `line1` | {at: 5.5, out: 13} | 2.97–6.19 |
| `ring` | {in: 10, rest: 15} | glides with the second swell, 4.90–7.04, at rest after |
| `con` | {at: 16, step: 0.6, each: 1.25} | five lines in the silence, 7.47–9.04 |
| `line2` | {at: 16, out: 24} | 7.47–10.90: in the silence, then over the landing |
| `mark` | {hit: 20, land: [20, 21.5]} | 9.19–9.83 |
| `end` | {url: 24, fade: [20, 22]} | URL and footer from 10.90 to the last frame (3.5 s at full); the constellation fades 9.19–10.04 |

## Layout (`LAY = M.pick(L16, L916)`; check.js holds the same numbers in `LAYOUT`)

| | 16:9 | 9:16 |
|---|---|---|
| `MK` (the odd light, the ring, the mark) | [960, 500] | [540, 880] |
| `ringR` at rest / `markW` | 64 / 230 | 72 / 300 |
| `ringStart` (radius ×1.5 there) | MK + [−420, 260] | MK + [−300, 520] |
| `con`: the five constellation lights, offsets from MK | [−380, −110], [−230, 150], [170, 170], [350, −40], [60, −175] | [−330, −170], [−200, 170], [190, 150], [340, −60], [50, −300] |
| `conBand`: y range the constellation lights stay in | [300, 700] | [520, 1090] |
| lines: `lineY` (top of the block) / `en` / `ar` size | 110 / 76 / 40 | 330 / 62 / 40 |
| `urlY` (capsule centre) / `footY` | 720 / 1000 | 1120 / 1450 |

## Hooks the checks rely on (element contract)

- `window.SKY = {LIGHTS, ODD, CON, lightAt(i, t) → {x, y, b}, ringAt(t) → {x, y, r, a}, linesAt(t) → [{i, j, p, a}]}`, pure functions of t (no seek needed). `ODD` is the index of the odd light, fixed at `MK`; `CON` the indices of the five constellation lights.
- The two lines are `jt()` elements, found by their English words. The mark is `.jmark.tz-mark` in `TXT`; the URL capsule `.jcap.tz-url`; the footer `.jft.tz-foot`.

---

### Task 1: Scaffold, settings and the check harness

**Files:**
- Create: `films/marsad-teaser-observatory/film.json`, `film.js`, `film.css`, `check.js`

**Interfaces:**
- Produces (film.js): `TM`, `window.TIMING`, `window.CUTS = []`, `LAY`; layers `BGL = M.layer('under')`, `TXT = M.layer('over')`;
  a stage canvas of `M.W × M.H` in `BGL` with one painter track that clears to `#06050E`, runs the registered painters
  in order, then `dust(t, 0.5)`; `paint(k0, k1, fn)` registers `fn(t)` to run each frame while `B(k0) ≤ t ≤ B(k1)`.
  Helpers copied from `films/style-jupiter/film.js` (its lines 50–171: `B, ez, P, st, lerp, f1, f2, f3, dec, io, show,
  inShot, NS, sv, svgLayer, GLOW, RIM, RING, lens, ring, haze, dust, jt, mark`), changed only where they assume
  1920 × 1080: the canvas, `svgLayer` and `GLOW` use `M.W × M.H`, `DUST` spreads over `M.W × M.H`, `jt`'s default width
  is `M.W − x`. Nothing else from that film.
- Produces (check.js): `node films/marsad-teaser-observatory/check.js [--format 9x16|16x9] [group …]` (default: both
  formats, every group) after `python3 tools/make_demo.py marsad-teaser-observatory`; prints `PASS <fmt> <group>/<name>`
  or `FAIL <fmt> <group>/<name>: <why>`; exits 1 on any FAIL. A copy of `films/marsad-how-it-works/check.js`'s harness
  (`check`, `at`, `sweep`, `PAGE_HELPERS` with `__vis` and `__words`, `eq`, `ok`, `longestRun`, `DIR`, `ROOT`), with:
  `PH = 0.615`, `MB = 60 / 140`, `B = k => PH + k * MB`; `check(group, name, fn)` where `fn(page, fmt)`; `sweep` also sets `window.__t` to each
  sample time before calling its function; the runner loops over the formats, opening
  `build/marsad-teaser-observatory-<fmt>.html` at viewport `SIZE[fmt]`. Constants:
  `SIZE = {'16x9': [1920, 1080], '9x16': [1080, 1920]}`, `SAFE = {'16x9': [54, 54, 1866, 1026], '9x16': [90, 250, 990, 1520]}`
  (x0, y0, x1, y1), `LAYOUT` (each format's `MK` and `conBand` from the layout table), `LAST = 15 - 1/30`, and `SPEC`:

```js
const T = { sky: { in: [-1, 3] }, blink: { peaks: [5.5, 6.25, 8.5, 9.25, 11.5, 12.25, 13.75], steady: [15, 16] },
  line1: { at: 5.5, out: 13 }, ring: { in: 10, rest: 15 }, con: { at: 16, step: 0.6, each: 1.25 },
  line2: { at: 16, out: 24 }, mark: { hit: 20, land: [20, 21.5] }, end: { url: 24, fade: [20, 22] } };
const SPEC = {
  music: { file: 'fit/lilyj-other-world.mp3', bpm: 140, downbeat: 0.615, start: 0, fade_out: 1.6, true_peak: -3 },
  sfx: [{ type: 'swoosh', beat: 15, gain: -10, seed: 71, dur: 0.9, rise: 0.7, f0: 400, f1: 2400, f2: 700, body: 0.35, pan0: 0, pan1: 0, width: 0.4 }],
  timing: T,
  copy: { l1: { en: 'Something just changed.', g: [], d: [], ar: 'شيء تغيّر للتو.', k0: T.line1.at, k1: T.line1.out },
          l2: { en: 'Marsad saw it.', g: ['saw', 'it.'], d: [], ar: 'مرصد رآه.', k0: T.line2.at, k1: T.line2.out } },
  banned: ['real time', 'executed', 'purchase order', 'forecast', 'sovereign', 'pdpl', 'unhackable', 'blockchain', 'certified',
    'how it works', 'step', 'steps', 'ai', 'الوقت الفعلي', 'أمر شراء', 'تنبؤ', 'سيادي', 'كيف يعمل', 'الخطوة', 'الخطوات', 'الذكاء الاصطناعي'],
};
```

- [ ] **Step 1: Write the failing checks** (groups `config`, `noui`, `banned`, `layout`)

```js
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 15); eq(j.formats, ['9x16', '16x9']); eq(j.music, SPEC.music); eq(j.sfx, SPEC.sfx); eq(j.sfx_level, -23);
});
check('config', 'page', async (page, fmt) => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm, DEMO.phase, window.CUTS, window.TIMING, M.W, M.H]), [15, 140, 0.615, [], SPEC.timing, ...SIZE[fmt]]);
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
```

- [ ] **Step 2: Run them to see them fail**

Run: `node films/marsad-teaser-observatory/check.js config noui banned layout`
Expected: FAIL (no build file, no `film.json`).

- [ ] **Step 3: Write `film.json`, `film.css` and the `film.js` scaffold**

`film.json`: title "Marsad — Teaser, The Observatory (15 s, no UI)", duration 15, formats ["9x16", "16x9"], the music
block and the sfx cue verbatim from the Global Constraints, `sfx_level` −23. `film.css`: copy `films/style-jupiter/film.css`.
`film.js`: a header comment (the spec's film table and the Global Constraints in a few lines), then `TM`, `LAY`, the
layers, the canvas, `paint` and the helpers above, then `M.start()`.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-teaser-observatory && node films/marsad-teaser-observatory/check.js config noui banned layout`
Expected: `PASS` × 10 (5 checks × 2 formats; `layout` passes trivially until text exists).

- [ ] **Step 5: Commit and push**

```bash
git add films/marsad-teaser-observatory
git commit -m "Marsad teaser: scaffold the film, its settings and its checks"   # plus the two trailer lines
git push origin main
```

---

### Task 2: The sky, the odd light and line 1 (k−1 to k16)

**Files:**
- Modify: `films/marsad-teaser-observatory/film.js`, `films/marsad-teaser-observatory/check.js`

**Interfaces:**
- Consumes: Task 1's `TM`, `LAY`, `paint`, `jt`, harness, `SPEC`.
- Produces: `window.SKY.LIGHTS` (about 240 `{x, y, z, s, ph, vx, vy}` from `M.mulberry(2026)` over `M.W × M.H`, depth
  z ∈ [0.3, 1]), with `SKY.ODD` (one light at `LAY.MK`, z 1, vx = vy = 0) and `SKY.CON` (five lights at
  `LAY.MK + LAY.con[n]`, z 0.9, drift ≤ 0.05 px per frame); `SKY.lightAt(i, t) → {x, y, b}` with b ∈ [0, 1]; the
  painter `paint(-1.5, 34, drawSky)` (t from 0 to 15 s); line 1; `lineChecks(key)` in check.js.

- [ ] **Step 1: Write the failing checks** (groups `sky`, `blink`, `l1`)

```js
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
  ok(b.filter((_, i) => ts[i] >= B(T.steady[1])).every(v => Math.abs(v - 1) <= 0.001), 'not steady at 1.0');
});
lineChecks('l1');
```

`lineChecks(key)`: copy the How-it-works harness's (it finds the `.jt` whose English words are `SPEC.copy[key].en` and
asserts its gradient and grey words, its Arabic, Arabic ≥ 36 px and ≤ 7 words, shown ≥ 3 s, fully formed ≥ 1 s, Arabic
≥ 1.3 s, and nothing shown outside `[B(k0), B(k1)]`), with its 60.5 s end replaced by 15 and its `'end'` exception removed.

- [ ] **Step 2: Run them to see them fail**

Run: `node films/marsad-teaser-observatory/check.js sky blink l1`
Expected: FAIL (`window.SKY` undefined).

- [ ] **Step 3: Implement the sky, the blink and line 1**

- The lights: size `s · z`, colour from white to `#F29BFF` by depth, each twinkling slowly
  (b = base · (0.85 + 0.15 · sin(2πt / period + ph)), period 3–7 s), all ramping in with `dec(t, B(TM.sky.in[0]), B(TM.sky.in[1]))`.
- The odd light doesn't twinkle: b = max(0.55 + 0.45 · blink(t), lerp(0.55, 1, ez.dec(P(t, B(TM.blink.steady[0]), B(TM.blink.steady[1]))))), times the
  ramp, where blink(t) rises to 1 in 0.08 s and decays in 0.35 s around each `B(TM.blink.peaks[i])`; drawn in the
  gradient colours with a small `haze` that grows with b.
- Line 1: `jt({at: B(TM.line1.at), out: B(TM.line1.out), fade: [B(TM.line1.out) - 0.6, B(TM.line1.out)], y: LAY.lineY,
  size: LAY.en, arSize: LAY.ar, words: ['Something', 'just', 'changed.'], ar: 'شيء تغيّر للتو.'})`.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-teaser-observatory && node films/marsad-teaser-observatory/check.js`
Expected: all PASS in both formats.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-teaser-observatory 2,5.5,8.5,11.5,13.75 --beats --cols 5 --width 360` (it renders both formats)
Expected: a dark sky that reads as depth, not noise; the odd light findable within a second; line 1 in the upper area.

- [ ] **Step 6: Commit and push** — "Marsad teaser: the sky, the odd light and the first line"

---

### Task 3: The ring, the constellation and line 2 (k10 to k24)

**Files:**
- Modify: `films/marsad-teaser-observatory/film.js`, `films/marsad-teaser-observatory/check.js`

**Interfaces:**
- Consumes: `SKY.lightAt`, `SKY.ODD`, `SKY.CON`, `lineChecks`, `LAY`, `TM`.
- Produces: `SKY.ringAt(t) → {x, y, r, a}`; `SKY.linesAt(t) → [{i: ODD, j: CON[n], p, a}]`, always five entries,
  p ∈ [0, 1] how far line n is drawn, a = 1 (Task 4 fades it); line 2.

- [ ] **Step 1: Write the failing checks** (groups `ring`, `constellation`, `l2`)

```js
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
```

The painter draws each line from `lightAt(i, t)` to `lightAt(j, t)` every frame, so the lines follow their lights by
construction; the check guards the indices, the order, the timing and the band.

- [ ] **Step 2: Run them to see them fail**

Run: `node films/marsad-teaser-observatory/check.js ring constellation l2`
Expected: FAIL (`ringAt` undefined).

- [ ] **Step 3: Implement the ring, the lines and line 2**

- Ring: position from `LAY.MK + LAY.ringStart` to `LAY.MK` with `ez.sin(P(t, B(TM.ring.in), B(TM.ring.rest)))`; radius
  from 1.5 × `LAY.ringR` to `LAY.ringR` with `ez.dec` over the same beats; a = `dec(t, B(TM.ring.in), B(TM.ring.in + 1))`;
  drawn with the theme's `ring(x, y, r, a)`; constant from `TM.ring.rest`.
- Lines: line n draws over `[B(TM.con.at + TM.con.step·n), B(TM.con.at + TM.con.step·n + TM.con.each)]` with `ez.ioC`, 1.5 px, a gradient stroke with the `GLOW`
  filter's softness; its far light's b rises by 0.3 as the line's p goes from 0.8 to 1.
- Line 2: `jt({at: B(TM.line2.at), out: B(TM.line2.out), fade: [B(TM.line2.out) - 0.5, B(TM.line2.out)], y: LAY.lineY,
  size: LAY.en, arSize: LAY.ar, words: ['Marsad', {t: 'saw', g: 1}, {t: 'it.', g: 1}], ar: 'مرصد رآه.'})`.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-teaser-observatory && node films/marsad-teaser-observatory/check.js`
Expected: all PASS in both formats.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-teaser-observatory 10,12.5,15,16.5,18,19.5 --beats --cols 6 --width 300`
Expected: the ring glides calmly and settles; the constellation reads as one shape around the steady light; line 2
stays clear of the ring and the lines in both formats.

- [ ] **Step 6: Commit and push** — "Marsad teaser: the ring, the constellation and the second line"

---

### Task 4: The mark and the end card (k20 to the end)

**Files:**
- Modify: `films/marsad-teaser-observatory/film.js`, `films/marsad-teaser-observatory/check.js`

**Interfaces:**
- Consumes: `SKY.ringAt`, `SKY.linesAt`, `LAY`, `TM`, `mark()`.
- Produces: `.jmark.tz-mark`, `.jcap.tz-url`, `.jft.tz-foot` in `TXT`; the lines' fade `a` in `linesAt`.

- [ ] **Step 1: Write the failing checks** (groups `mark`, `end`)

```js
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
```

- [ ] **Step 2: Run them to see them fail**

Run: `node films/marsad-teaser-observatory/check.js mark end`
Expected: FAIL (no `.tz-mark`).

- [ ] **Step 3: Implement the mark and the end**

- From `TM.mark.hit` the ring's radius eases (`ez.dec`) to half of `LAY.markW` and its alpha to 0 over
  `[B(TM.mark.hit), B(TM.mark.hit + 1)]`, while the mark (`mark(TXT, LAY.markW)` plus the class `tz-mark`, centred on `MK`)
  fades in over the same beats and scales `0.86 + 0.14·ez.dec(P(t, B(TM.mark.land[0]), B(TM.mark.land[1])))`, with its
  glow as in the 48 s film. No punch.
- The lines' `a` eases from 1 to 0 over `[B(TM.end.fade[0]), B(TM.end.fade[1])]`, and every other light dims to 60 % over the same beats; a soft
  `haze` behind the mark.
- The URL capsule (the 48 s film's `.jcap` with "marsadnasl.com", class `tz-url`, centred at `[M.W / 2, LAY.urlY]`) and
  the footer (`.jft` "NASL TECHNOLOGIES&nbsp;&nbsp;·&nbsp;&nbsp;RIYADH", class `tz-foot`, width `M.W`, top `LAY.footY`)
  fade in over `[B(TM.end.url), B(TM.end.url) + 0.6]` and hold to the last frame.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-teaser-observatory && node films/marsad-teaser-observatory/check.js`
Expected: all PASS in both formats.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-teaser-observatory 19.5,20,20.5,21.5,24,30 --beats --cols 6 --width 300`
Expected: the ring folds into the mark with no jump; the end card matches the main theme's end; nothing sits in the
9:16 areas social apps cover.

- [ ] **Step 6: Commit and push** — "Marsad teaser: the mark and the end card"

---

### Task 5: Render and QA, both formats

**Files:**
- Modify: `films/marsad-teaser-observatory/check.js` (the `--fast` mode)
- Read only: `out/marsad-teaser-observatory-9x16.mp4`, `out/marsad-teaser-observatory-16x9.mp4` (none committed)

**Interfaces:**
- Produces: two MP4s with `RESULT PASS`; per format `out/teaser-<fmt>-fast.txt` (the speed scan) and
  `out/teaser-<fmt>-union.txt` (the 16-sample ranges run).

- [ ] **Step 1: Add `--fast`** — `node check.js --format <fmt> --fast` prints, comma-separated with the end excluded
  (`a-b`), every frame f where something visible moves ≥ 8 px between t = f/30 and (f + 1)/30: the ring's centre or
  radius (`ringAt`), each line's moving end (`linesAt`), and the rects of `.jt .w`, `.tz-mark`, `.tz-url`; each frame
  padded by 2 on both sides, overlaps merged.

- [ ] **Step 2: Progress stills**

Run: `node films/marsad-teaser-observatory/check.js && python3 tools/stills.py marsad-teaser-observatory 2,6,10,12.5,15,17.5,20.5,30 --beats --cols 4 --width 480`
Copy the full-size still of each moment, per format, to `/tmp/claude-0/s/806201151592/scratchpad/teaser-progress/`
(`9x16-01-sky.png` …); the controller sends them to the user and doesn't wait.

- [ ] **Step 3: The finals**

For each format: `SUB=4 JOBS=6 ./build_demo.sh marsad-teaser-observatory <fmt>` (in the background; check its log every
few minutes); then the union of `node films/marsad-teaser-observatory/check.js --format <fmt> --fast` and the ranges
`python3 tools/fast_ranges.py marsad-teaser-observatory --format <fmt>` detects (without `--run`); if the union isn't
empty, ONE `python3 tools/fast_ranges.py marsad-teaser-observatory --format <fmt> --ranges <union> --run` (it re-renders
those frames, re-encodes and re-muxes). Save both lists under `out/`.

- [ ] **Step 4: QA**

For each format: `python3 tools/qa.py out/marsad-teaser-observatory-<fmt>.mp4 --slug marsad-teaser-observatory`
Expected: `RESULT PASS`; `stat -c %s` < 29000000; 15.0 s by `ffprobe`. Look at every frame of each
`style_audit/marsad-teaser-observatory-<fmt>-sheet.png`.

---

### Task 6: Deliver

**Files:**
- Create: `Videos/Marsad/Campaigns/Marsad Platform - Teaser, The Observatory (15s, 9x16).mp4` and `… (15s, 16x9).mp4`
- Modify: `Videos/README.md` (a row in the Marsad campaigns table, in its existing format), `HANDOFF.md` (a row: story,
  music edit, cue, QA numbers per format, 16-sample ranges)

- [ ] **Step 1: Copy the QA'd files** and compare `md5sum` of each copy with its `out/` file. Expected: the sums match.
- [ ] **Step 2: Write the rows.**
- [ ] **Step 3: Commit and push** — `git add films/marsad-teaser-observatory "Videos/Marsad/Campaigns/Marsad Platform - Teaser, The Observatory (15s, 9x16).mp4" "Videos/Marsad/Campaigns/Marsad Platform - Teaser, The Observatory (15s, 16x9).mp4" Videos/README.md HANDOFF.md`, message "Marsad teaser: The Observatory, rendered and QA'd". Expected: `git rev-parse HEAD` equals `git rev-parse origin/main`.
- [ ] **Step 4: Stage for sending** — copy both MP4s to `/tmp/claude-0/s/806201151592/scratchpad/deliver/` and put in the
  report what the delivery message needs (QA numbers per format, the two lines, the spec's "My calls"). The controller
  sends the files and writes the message to the user, in Arabic.
