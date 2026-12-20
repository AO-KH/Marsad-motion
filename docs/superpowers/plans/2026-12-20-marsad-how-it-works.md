# How Marsad Works Film Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build, render, check and deliver the 60.5 s campaign film "How Marsad works" (`films/marsad-how-it-works/`):
five chapters in the main theme, joined by a step strip and a light, ending on the capsule.

**Architecture:** One film folder in the repo's established pattern (`film.json`, `film.js`, `film.css`), assembled
by `tools/make_demo.py` into `build/marsad-how-it-works-16x9.html`. `film.js` is a pure function of t built on the
48 s film's helpers (`films/style-jupiter/film.js`). Every beat the builder chooses lives in one timing table `TM`,
exposed as `window.TIMING`. A Playwright script, `films/marsad-how-it-works/check.js`, seeks the built page and
asserts the spec's rules: it holds the spec's fixed values itself and reads only builder-chosen beats from
`window.TIMING`. `make_pages.py` derives the blanked page bases. Rendering, QA and delivery use the repo's own
`build_demo.sh`, `tools/fast_ranges.py` and `tools/qa.py`.

**Tech Stack:** the repo's HTML/JS film engine (`engine/engine.js`, the `M.*` API in `DEMOS.md` §5) and film kit
(`films/kit/kit.js`); Playwright with the preinstalled Chromium (checks, `render_mb.js`); Python 3 with Pillow and
NumPy (page bases, `tools/qa.py`); ffmpeg (`tools/film_audio.py`).

**Spec:** `docs/superpowers/specs/2026-12-20-marsad-how-it-works-design.md` (approved by the user: «أبدا»). Read it
with this plan. Where both are silent, `CLAUDE.md`, `MOTION-GUIDE.md` and `.claude/skills/marsad-campaign/` govern.

## Global Constraints

- 1920 × 1080, 30 fps, 16:9 only. The final is rendered with motion blur (`SUB=4`), its fast moves again with 16
  samples; QA prints `RESULT PASS` (pulse ≤ 1.15, shake 0, −14 ± 1.5 LUFS, true peak ≤ −1 dBTP); the MP4 is < 29 MB.
- The main theme's exact values (`.claude/skills/marsad-campaign/references/main-theme.md`): stage `#06050E` with dust,
  lenses with the rim palette `RIM`, `jt` type in Inter 500 white, grey words for the problem, gradient words
  `#DE0DFF → #F29BFF → #FFD9FA` for the payoff, real pages as 3D plates with glowing rims, the mark with its own glow.
- No overshoot anywhere: the mark lands with `0.86 + 0.14·ez.dec(p)`. Ignore main-theme.md's "3% overshoot" line.
  Punches are 1.5%, at k24 and k104 only. No shake, whip, spin, or anything pulsing on the beat.
- English first; a natural Arabic sentence under every line in IBM Plex Sans Arabic 500 (`'PlexAR'`), ≥ 36 px, ≤ 7
  words. Western digits only. Each line holds ≥ 3 s from its first word appearing, its Arabic ≥ 1.3 s once it has
  appeared, as the approved films measure it (`references/quality-bar.md`); every line is also fully formed for
  ≥ 1 s. Exception: the end's transitional "Book your demo." keeps the approved 48 s film's timing, and the CTA then
  holds ≥ 2.5 s in `.jbook`.
- Truth: only live features and the app's own text; "Sample data · بيانات تجريبية" on screen through the app shots
  (k32–96); source tiles from `K.SOURCES` only, never `K.TILES`; the map is a 2D page plate; the film never says "AI".
- Banned in any on-screen text: real time, executed, purchase order, forecast, sovereign, PDPL, unhackable,
  blockchain, certified, "how it works", "step(s)", and their Arabic (الوقت الفعلي، أمر شراء، تنبؤ، سيادي، كيف يعمل،
  الخطوة، الخطوات، الذكاء الاصطناعي).
- Music: `{"file": "fit/lightbeats-joyful-rhythm-walk-funk.mp3", "bpm": 115, "downbeat": 0.538,
  "edit": [[0,16],[8,16],[16,48],[64,96],[48,64],[64,76]], "fade_out": 2.4, "true_peak": -3}`, never stretched.
  Film beat k is at `M.B(k)` = k × 60/115 s.
- Sound: exactly the six `sfx` entries of spec §5.7 with `"sfx_level": -23`. Nothing on clicks, typing, chips, the
  strip or the thread. No voice.
- A plate or part is never shown larger than its capture: on-screen width ≤ app width × image px per app px
  (2 for `films/app-pages/pages/`, 5 for `films/style-jupiter/pages/` and the passport crops).
- Each part that lifts sits flush over its own slot in a page base with that slot blanked, and leaves it empty.
- End: "Book your demo · احجز عرضك التجريبي", marsadnasl.com, footer "NASL TECHNOLOGIES · RIYADH".
- Git: never commit `out/`, `frames/`, `build/`, `style_audit/`. Every commit message ends with these two lines:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and
  `Claude-Session: https://claude.ai/code/session_01UmV821ZVuqPCNbkVRpTqpR`. Push to `main` of AO-KH/Marsad-motion
  after each task (`git push origin main`, retry up to 4 times with backoff on network errors).
- Don't edit the film's files while its final render runs.

## Review Focus

1. **A line collides with the sample-data label or the strip, or runs past the safe area** (long English lines at
   the top of app shots). Expect every line inside x 54–1866 and clear of both. Test: `layout` group, Task 7.
2. **"Odoo" jumps to the wrong end of its Arabic line** (bidi). Expect it at the right, the start of the RTL line.
   Test: `c12` group, Task 4.
3. **A plate or part is blown up past its capture**, which softens the app's text (a 2× file row coming forward).
   Expect every image element within its pixel size. Test: `scale` group, Task 1.
4. **The thread's head drifts off its target while the plate moves.** Expect the head on the part as it arrives
   and on the pill as it lands, moving one way. Test: `thread` group, Task 7.
5. **Something from the chapters leaks into the end, or the end isn't fully formed on the last frame.** Expect the
   capsule, mark, BOOK line and footer fully visible at the last frame and no strip, thread, label or plate after
   k98. Test: `c5end` group, Task 6.

---

## File structure

| File | Role |
|---|---|
| `films/marsad-how-it-works/film.json` | title, duration, format, music, effects |
| `films/marsad-how-it-works/film.js` | the whole film, in fixed sections: header · constants and `TM` · layers · helpers · hook/problem/turn · chapters 1–2 · chapters 3–4 · chapter 5, breath, end · strip and thread · punches and `M.start()` |
| `films/marsad-how-it-works/film.css` | the 48 s film's styles plus `.hw-*` (strip, thread, outlines) |
| `films/marsad-how-it-works/check.js` | the film's checks (Playwright), by group |
| `films/marsad-how-it-works/make_pages.py` | derives `pages/` from the captures; `--check` verifies them |
| `films/marsad-how-it-works/pages/` | `monitors-base.png`, `decisions-base.png`, `passport-base.png`, `passport-seal.png` |
| `Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4` | the delivered film |
| `Videos/README.md`, `HANDOFF.md` | the delivery records |

One `film.js` per film is the repo's pattern (`make_demo.py` loads exactly one). Tasks edit disjoint sections of it.

## The timing table (`TM` in film.js, `window.TIMING = TM`)

Spec-fixed values are marked ★; the rest are this plan's defaults. A default may move by up to a beat after the
stills review, in the same commit as any check that reads it.

| Key | Value (film beats) |
|---|---|
| `hook` | ★ k0–10. Line in at k0.875, fade k9.3–9.9 |
| `problem` | ★ k10–24. Chat in k10.3, out k21.75; line in k10.9, fade k21.97–22.76; WAITING steps every 1.125 beats from k12.8125 to k21.8125; ★ gather k22–24, one drifter per 16th |
| `turn` | ★ k24–32. Mark lands k24; hero from k25.3 to k32; pills light one per 8th from k28 (k28, 28.5, 29, 29.5, 30); shrink into the strip k30.5–32 |
| `ch[0]` | ★ k32–44 · cut k38 · thread arrives k33 · descent k42–43 · light k43–44 |
| `ch[1]` | ★ k44–56 · cut k50 · arrives k45 · descent k54–55 · light k55–56 |
| `ch[2]` | ★ k56–70 · cut k62 · arrives ★k57 (card lift, whoosh) · evidence k63, 64, 65, 66 · descent k68–69 · light k69–70 |
| `ch[3]` | ★ k70–84 · cut k76 · arrives k71 · presses: dialog on k73, done on k78 · descent k82–83 · light k83–84 |
| `ch[4]` | ★ k84–96 · cut k90 · arrives k85 · press: passport on ★k87 (whoosh), rise k87–88.5 · seal lifts k91–92 · descent k94–95 |
| `breath` | ★ k96–104. All pills lit k96; strip out k97–98; line in k96.5, fade k103–103.75 |
| `end` | ★ k104–116, the 48 s film's end with K = k104 |

`TM.ch[i]` is `{n, k0, k1, cut, arrive, out}` where `out` is the descent's first beat. `TM.press` is
`[{at:73, target:'approve'}, {at:78, target:'confirm'}, {at:87, target:'passport'}]`: the press happens 0.15 s
before `B(at)`, and the result shows from `B(at)`.

`window.CUTS` = `B(k)` for k in 32, 38, 44, 50, 56, 62, 70, 76, 84, 90, 96, 104.

## Hooks the checks rely on (element contract)

| Selector | Meaning |
|---|---|
| `#hw-mark` | the turn's mark (`.jmark`); its inline `transform` carries `scale(<n>)` |
| `.jh`, `.jh .ar` | the hero "Marsad / changes that." |
| `.ch-card .q` | the team chat's question |
| `.k-tile`, `.jf` | the drifting tiles and file chips |
| `[data-ppx][data-w]` | every element drawn from a capture: image px per app px, width in app px |
| `[data-thread-in="n"]`, `[data-thread-out="n"]` | chapter n's thread target, and the part it descends from |
| `[data-press="approve\|confirm\|passport"]`, `[data-result="…"]` | a cursor target and the result it shows |
| `.jp-cur` | the cursor; its tip is 10 px right and 5 px down of its box's top-left |
| `.hw-outline[data-label]` | the map highlights (chapter 1, shot B) |
| `.hw-evidence[data-i="1..4"]` | the card's evidence outlines (chapter 3, shot B) |
| `#hw-strip`, `.hw-pill` (`.n`, `.en`, `.ar`; classes `on`, `past`), `#hw-strip .lt` | the strip, its pills, its light |
| `#hw-thread`, `#hw-thread-head` | the thread's SVG path and head |
| `.rx-label` | the sample-data label |
| `.jcap`, `.jmk`, `.jbook`, `.jft` | the end card |

---

### Task 1: Scaffold, settings and the check harness

**Files:**
- Create: `films/marsad-how-it-works/film.json`, `films/marsad-how-it-works/film.js`,
  `films/marsad-how-it-works/film.css`, `films/marsad-how-it-works/check.js`

**Interfaces:**
- Produces (film.js):
  - `T(k) → seconds` (= `M.B(k)`); `TM` and `window.TIMING` (the table above); `window.CUTS`.
  - Layers, created in this order so later ones paint on top: `BGL=M.layer()`, `SCN=M.layer()`,
    `THR=M.layer('over')`, `STR=M.layer('over')`, `TXT=M.layer('over')`.
  - `IMG_APP='films/app-pages/pages/'`, `IMG_SJ='films/style-jupiter/pages/'`, `IMG_OWN='films/marsad-how-it-works/pages/'`.
  - `plate(parent, src, w, h, k, {cls='rx-part', r=0, ppx}) → HTMLElement` and
    `over(pl, src, [x,y,w,h], [px,py], k, cls='rx-sub', ppx) → HTMLElement`: the 48 s film's helpers, except that
    `src` is a full repo-relative path (or null for `over`) and, when `src` is set, they set `data-ppx` and `data-w`.
  - `shot(k0, k1) → {el, d3}`: a `.jp-shot` in `SCN` holding a `.jp-3d`, shown only for t in [T(k0), T(k1)).
  - `paint(k0, k1, fn)`: registers `fn(t)` to draw on the stage canvas for t in [T(k0), T(k1)). One canvas track
    clears to `#06050E`, runs the painters in registration order, then draws `dust(t, 1)`.
  - Unchanged from the 48 s film (copy its lines 50–171): `B, S8, S16, S32, ez, P, st, lerp, FQ, f1, f2, f3, dec,
    io, inc, T3, show, inShot, glowRim, CURSVG, sv, svgLayer, GLOW, RIM, RIM_G, RIM_B, RING, mixPal, mixGlow, lens,
    ring, haze, dust, orbits, jt, mark`. Drop `shieldRings`, `SC`, `SR` and everything from its line 173 on.
  - `SAMPLE`: the `.rx-label` "Sample data · بيانات تجريبية" in `TXT`, visible for t in [T(32), T(96)).
- Produces (check.js):
  - CLI `node films/marsad-how-it-works/check.js [group …]` (default `all`) after
    `python3 tools/make_demo.py marsad-how-it-works`; prints `PASS <group>/<name>` or `FAIL <group>/<name>: <why>`,
    exits 1 on any FAIL. `--print-cuts` prints `window.CUTS` as comma-separated seconds (3 decimals) for `qa.py`.
  - `check(group, name, async page => {...})`: registers a check; it fails by throwing.
  - `at(page, t, fn, arg)` and `sweep(page, t0, t1, step, fn, arg) → any[]`: seek with `window.SEEK(t)` and run `fn`
    in the page; `sweep` loops inside one `page.evaluate` call, for speed.
  - In the page: `__vis(el)` (product of computed opacities up to `body`, 0 if any ancestor has `display:none` or
    `visibility:hidden`) and `__words(jtEl)` (its `.en .w` texts joined by single spaces).
  - `eq(a, b)` (`assert.deepStrictEqual`), `ok(cond, msg)` (`assert.ok`), `longestRun(bools) → number` (the longest
    run of `true`), `DIR` (the film's folder).
  - `B(k)`, `SPEC` (the spec's fixed values: music, sfx and cuts; Task 3 adds `SPEC.copy`). Viewport 1920 × 1080, Chromium from
    `process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'`, `await document.fonts.ready` before checking.

- [ ] **Step 1: Write the failing checks** (groups `config`, `cuts`, `label`, `scale`)

```js
check('config', 'film.json', async () => {
  const j = JSON.parse(fs.readFileSync(path.join(DIR, 'film.json'), 'utf8'));
  eq(j.duration, 60.5); eq(j.formats, ['16x9']); eq(j.music, SPEC.music);
  eq(j.sfx, SPEC.sfx); eq(j.sfx_level, -23);            // SPEC.sfx: the six entries of spec §5.7, verbatim
});
check('config', 'page', async page => {
  eq(await page.evaluate(() => [DEMO.duration, DEMO.bpm]), [60.5, 115]);
  ok(await page.evaluate(() => document.fonts.check("500 40px PlexAR") && document.fonts.check("500 76px Inter")));
});
check('cuts', 'on the beats', async page => {
  const ks = (await page.evaluate(() => window.CUTS)).map(c => c * 115 / 60);
  ok(ks.every(k => Math.abs(k - Math.round(k)) < 1e-6));
  eq(ks.map(Math.round), [32, 38, 44, 50, 56, 62, 70, 76, 84, 90, 96, 104]);
});
check('label', 'sample data through the app shots', async page => {
  const v = await sweep(page, B(31), B(97), 0.25, () => __vis(document.querySelector('.rx-label')));
  v.forEach((x, i) => { const t = B(31) + i * 0.25; if (t >= B(32) + 0.1 && t <= B(96) - 0.1) ok(x >= 0.9); if (t < B(32) - 0.1 || t > B(96) + 0.6) ok(x < 0.02); });
});
check('scale', 'no image past its capture', async page => {      // Review Focus 3
  const bad = await sweep(page, 0, 60.5, 0.1, () => [...document.querySelectorAll('[data-ppx]')]
    .filter(e => __vis(e) > 0.01 && e.getBoundingClientRect().width > e.dataset.w * e.dataset.ppx * 1.04)
    .map(e => e.style.backgroundImage));
  eq(bad.flat(), []);
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `node films/marsad-how-it-works/check.js config cuts label scale`
Expected: FAIL (the build file and `film.json` don't exist yet).

- [ ] **Step 3: Write `film.json`, `film.css`, and the `film.js` scaffold**

`film.json`: the title "Marsad — How Marsad works (60 s, main theme)", `duration` 60.5, `formats` ["16x9"], the music
block above, the six sfx entries and `sfx_level` −23. `film.css`: copy `films/style-jupiter/film.css`. `film.js`: the
header comment first (the spec's §5.2 beat sheet, the Global Constraints, the truth list of §5.8), then the
constants, `TM`, `window.CUTS`, layers, helpers and `SAMPLE` listed above, then `M.start()`. No shots yet.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js config cuts label scale`
Expected: `PASS` × 5 (`scale` passes trivially until plates exist).

- [ ] **Step 5: Look at a still**

Run: `python3 tools/stills.py marsad-how-it-works 1,30 --cols 2 --width 960`
Expected: `style_audit/marsad-how-it-works-16x9_1.png` is the near-black stage with dust; at 30 s the sample label
shows top left.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: scaffold the film, its settings and its checks"   # plus the two trailer lines
git push origin main
```

---

### Task 2: The page bases

**Files:**
- Create: `films/marsad-how-it-works/make_pages.py`, `films/marsad-how-it-works/pages/` (four PNGs)

**Interfaces:**
- Produces: `IMG_OWN + 'monitors-base.png'` (2880 × 1610, the rule row blanked), `'decisions-base.png'` (2880 ×
  1610, the card blanked), `'passport-base.png'` (3360 × 5530, the seal blanked), `'passport-seal.png'` (3150 × 318,
  the seal at 5×).
- Consumes: `films/app-pages/pages/{monitors,decisions}.png` (dpr 2), `films/style-jupiter/pages/passport-modal.png`
  (dpr 5; the modal's top-left is app px (384, 79)), boxes from both `shots.json` files.

- [ ] **Step 1: Write the failing check** (`make_pages.py --check`, prints PASS/FAIL lines, exits 1 on failure)

For each base: it exists at the size above; outside its slot padded by 2 px it equals its source exactly; inside the
slot (inset 4 px) every channel's extrema span ≤ 2 and match, within 3, the median colour of a 3 px ring just outside
the padded slot.
Slots in source pixels:
- monitors: `monitors.rule` {33, 372.5, 1118, 61} × 2 → (66, 745, 2302, 867)
- decisions: `decisions.card` {32, 476, 1120, 206} × 2 → (64, 952, 2304, 1364)
- passport: seal {405, 193, 630, 63.5} minus the modal's (384, 79), × 5 → (105, 570, 3255, 888)

Also: `passport-seal.png` equals `passport-modal.png` cropped at (105, 570, 3255, 888); and the existing
`films/app-pages/pages/projects-base.png` differs from `projects.png` only inside f1–f4 (×2), each slot uniform
(this was measured: uniform rgb(11,10,18), so the Projects base needs no new file).

- [ ] **Step 2: Run it to see it fail**

Run: `python3 films/marsad-how-it-works/make_pages.py --check`
Expected: FAIL, the four files are missing.

- [ ] **Step 3: Implement `blank(src, box_px, out)` and `crop(src, box_px, out)` in `make_pages.py`**

`blank` fills the slot, padded 2 px, with the ring's median colour; running the script without `--check` writes all
four files.

- [ ] **Step 4: Run and check**

Run: `python3 films/marsad-how-it-works/make_pages.py && python3 films/marsad-how-it-works/make_pages.py --check`
Expected: every line PASS. Open the three bases and see empty slots in the page's own colour.

- [ ] **Step 5: Commit and push**

```bash
git add films/marsad-how-it-works/make_pages.py films/marsad-how-it-works/pages
git commit -m "How Marsad works: page bases with the lifting parts' slots blanked"
git push origin main
```

---

### Task 3: Hook, problem and turn (k0–32)

**Files:**
- Modify: `films/marsad-how-it-works/film.js` (section hook/problem/turn), `film.css` (`.ch-card .q` in Arabic)
- Test: `films/marsad-how-it-works/check.js` (groups `copy`, `intro`, `hook`, `problem`)

**Interfaces:**
- Consumes: Task 1's helpers, `paint`, `TM.hook/problem/turn`.
- Produces: `MK = {x:960, y:540}` (where the mark lands), `#hw-mark`, `.jh`. In check.js:
  `lineChecks(key)` registers the standard line checks for `SPEC.copy[key]`, for Tasks 4–6 to call.

- [ ] **Step 1: Write the failing checks**

`SPEC.copy` holds, per key: `en` (words joined by spaces), `g` and `d` (the gradient and grey words, in order), `ar`,
and the window `[k0, k1]`:

| key | en | g / d | ar | window |
|---|---|---|---|---|
| hook | Your company's data is everywhere. | d: is everywhere. | بيانات شركتك مبعثرة في كل مكان. | 0–10 |
| problem | When you need a quick answer, your system makes you wait. | d: your system makes you wait. | حين تحتاج إجابة سريعة، يجعلك نظامك تنتظر. | 10–24 |
| c1 | Odoo, your files, your chats. One map. | g: One map. | Odoo وملفاتك ومحادثاتك… في خريطة واحدة. | 32–44 |
| c2 | You set the rules. Marsad watches. | g: Marsad watches. | أنت تضع القواعد… ومرصد يراقب. | 44–56 |
| c3 | What Marsad finds becomes a decision. With its evidence. | g: With its evidence. | ما يرصده مرصد يصبح قراراً… مع دليله. | 56–70 |
| c4 | Approve or reject. Your call. | g: Your call. | وافق أو ارفض… والقرار لك. | 70–84 |
| c5 | Every decision, sealed in its Decision Passport. | g: Decision Passport. | وكل قرار يُختم في جواز القرار. | 84–96 |
| breath | Marsad watches. You decide. | g: You decide. | مرصد يراقب. وأنت تقرّر. | 96–104 |
| end | Book your demo. | — | احجز عرضك التجريبي. | 104–116 |

```js
function lineChecks(key) {   // one .jt per line; its emphasis; its Arabic; its holds; its window
  check(key, 'line ' + key, async page => {
    const L = SPEC.copy[key];
    const r = await sweep(page, B(L.k0) - 0.5, Math.min(B(L.k1) + 0.5, 60.5), 1 / 30, en => {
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
    if (key !== 'end') { ok(longestRun(shown) / 30 >= 3.0, 'shown < 3 s'); ok(longestRun(full) / 30 >= 1.0, 'never formed for 1 s');
                         ok(longestRun(arShown) / 30 >= 1.3, 'Arabic < 1.3 s'); }
    ok(times.every((t, i) => !(shown[i] || arShown[i]) || (t >= B(L.k0) - 1e-3 && t <= B(L.k1) + 1e-3)), 'outside its segment');
  });
}
lineChecks('hook'); lineChecks('problem');
check('copy', 'no banned words, headings or Arabic-Indic digits', async page => {
  const txt = await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT,
    { acceptNode: n => n.parentElement.closest('script,style') ? 2 : 1 }); let s = ''; while (w.nextNode()) s += w.currentNode.data + '\n'; return s; });
  ok(!/real[- ]?time|executed|purchase order|forecast|sovereign|PDPL|unhackable|blockchain|certified|how it works|\bsteps?\b|\bAI\b/i.test(txt));
  ok(!/الوقت الفعلي|أمر شراء|تنبؤ|سيادي|كيف يعمل|الخطوة|الخطوات|الذكاء الاصطناعي/.test(txt));
  ok(!/[\u0660-\u0669\u06F0-\u06F9]/.test(txt));
});
check('intro', 'the mark lands without overshoot', async page => {
  const s = await sweep(page, B(23.5), B(28), 1 / 120, () => { const m = document.querySelector('#hw-mark');
    const v = /scale\(([\d.]+)\)/.exec(m.style.transform); return __vis(m) > 0.01 && v ? +v[1] : null; });
  ok(s.filter(v => v != null).every(v => v <= 1.0001));
  const i0 = Math.round((B(24) - B(23.5)) * 120), land = s.slice(i0, i0 + 90).filter(v => v != null);   // the 0.75 s landing
  ok(land.every((v, i) => i === 0 || v >= land[i - 1] - 1e-6));           // later it may shrink as it rises (48 s film)
});
check('intro', 'hero, chat and tiles', async page => {
  const h = await at(page, B(27), () => { const j = document.querySelector('.jh');
    return { v: __vis(j), t: j.textContent, ar: j.querySelector('.ar').textContent }; });
  ok(h.v >= 0.95); ok(h.t.includes('Marsad') && h.t.includes('changes that.')); eq(h.ar, 'مرصد يغيّر المعادلة.');
  const c = await at(page, B(16), () => { const q = document.querySelector('.ch-card .q'); return [q.textContent, __vis(q)]; });
  eq(c[0], 'وين وصل مخزون فرع الرياض؟'); ok(c[1] >= 0.95);
  const tiles = await at(page, B(4), () => [...document.querySelectorAll('.k-tile')].map(e => e.textContent));
  ok(tiles.length >= 6 && tiles.every(s => !/SAP|Salesforce|Oracle|Shopify|QuickBooks/.test(s)));
  const chips = await at(page, B(4), () => [...document.querySelectorAll('.jf')].map(e => e.textContent.trim()));
  eq(chips.sort(), ['invoices_q3.xlsx', 'sales_by_branch_q3.csv', 'ملخص مبيعات الربع الثالث.pdf', 'طلبات واتساب — سبتمبر'].sort());
  const gone = await at(page, B(24) + 0.05, () => [...document.querySelectorAll('.k-tile,.jf')].map(__vis));
  ok(gone.every(v => v < 0.05));                                     // all gathered into the mark as it lands on k24
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js copy intro hook problem`
Expected: FAIL on the lines, the mark and the hero (nothing is drawn yet); `copy` may already pass.

- [ ] **Step 3: Implement the section, adapting the 48 s film's k0–24 code (its lines 173–261)**

- Hook and problem on one shot `shot(0, 24)`: the three lenses and the drifters, with `K.tile(K.SOURCES[i])` for
  i = 0–5 and the four file chips above (the Arabic chips set `direction: rtl`); the lenses turn grey with `mixPal`
  through the problem.
- The grey chat as in the 48 s film, re-timed to `TM.problem`, with the Arabic question in `.q` (`'PlexAR'` 36 px,
  `direction: rtl`); typing dots at 2.3 Hz; WAITING steps on `FQ` at `TM.problem`'s beats.
- The gather k22–24: one drifter per 16th on curved paths (`ez.inC`), shrinking to 0.3, fading in its last 20%.
- The turn: the mark lands on k24 at `MK` with scale `t < T(24) ? 0.86 : 0.86 + 0.14 * dec(t, T(24), T(24) + 0.7)`
  in `#hw-mark`'s inline transform, the glow blooms and a lens bursts out of it, orbits fade in; the hero `.jh` from
  k25.3 to k32 with «مرصد يغيّر المعادلة.», in the 48 s film's layout (it ends at y ≈ 770; Task 7 puts the pills under
  it at y ≈ 840); `M.punch(T(24), {amp: 0.015})`.
- Lines: `jt` hook `{at:B(0.875), out:B(9.9), y:432, size:84, fade:[B(9.3),B(9.9)]}`; problem `{cls:'left', x:130,
  w:900, at:B(10.9), out:B(22.76), y:318, size:60, step:S16*1.5, arSize:36, fade:[B(21.97),B(22.76)]}` with the
  48 s film's words.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js config cuts label scale copy intro hook problem`
Expected: all PASS.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-how-it-works 2,6,9,14,18,22.6,23.8,24.6,26,28.5 --cols 5 --width 384`
Expected: the hook's tiles and files adrift in depth; the grey chat with the Arabic question; the gather; the mark
landing with its own glow (no disc); the hero. Go through `references/quality-bar.md` on the full-size stills and
fix what fails before going on.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: the hook, the wait, the gather and the turn"
git push origin main
```

---

### Task 4: Chapters 1 and 2: Connect, Watch (k32–56)

**Files:**
- Modify: `films/marsad-how-it-works/film.js` (section chapters 1–2), `film.css` (`.hw-outline`)
- Test: `check.js` (groups `c1`, `c2`, `c12`)

**Interfaces:**
- Consumes: `shot`, `plate`, `over`, `paint`, `jt`, `TM.ch[0..1]`, `IMG_APP`, `IMG_OWN`, `lineChecks`.
- Produces: `[data-thread-in="1"]` (the sales_by_branch_q3.csv row; find its fN by looking at
  `projects-f1…f4.png`), `[data-thread-out="1"]` (the «متاجر الواحة» outline), `[data-thread-in="2"]` (the rule
  row), `[data-thread-out="2"]` (the bell panel).

- [ ] **Step 1: Write the failing checks**

```js
lineChecks('c1'); lineChecks('c2');
check('c12', 'Odoo starts its Arabic line', async page => {          // Review Focus 2
  const r = await at(page, B(40), () => { const ar = [...document.querySelectorAll('.jt .ar')].find(a => a.textContent.startsWith('Odoo'));
    const tn = ar.firstChild, all = document.createRange(), odoo = document.createRange();
    all.selectNodeContents(ar); odoo.setStart(tn, 0); odoo.setEnd(tn, 4);
    return [getComputedStyle(ar).direction, all.getBoundingClientRect().right, odoo.getBoundingClientRect().right]; });
  eq(r[0], 'rtl'); ok(Math.abs(r[1] - r[2]) <= 2);
});
check('c12', 'the real pages', async page => {
  const bg = (t) => at(page, t, () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  const a = await bg(B(35)); ok(a.includes('projects-base.png'));
  ok(['projects-f1.png', 'projects-f2.png', 'projects-f3.png', 'projects-f4.png'].every(f => a.includes(f)));
  ok((await bg(B(41))).includes('map.png'));
  const m = await bg(B(47)); ok(m.includes('monitors-base.png') && m.includes('monitors-rule.png'));
  ok((await bg(B(52.5))).includes('monitors-bell-pop.png'));
});
check('c12', 'the map lights its neighbours one per 8th', async page => {
  const want = ['INV-2291', 'INV-2318', 'طلب توريد عاجل — متاجر الواحة', 'عقد توريد سنوي — متاجر الواحة'];
  for (let i = 0; i < 4; i++) {
    const v = await at(page, B(40 + 0.5 * i) + 0.3, l => __vis(document.querySelector(`.hw-outline[data-label="${l}"]`)), want[i]);
    ok(v >= 0.9);
    const before = await at(page, B(40 + 0.5 * i) - 0.05, l => __vis(document.querySelector(`.hw-outline[data-label="${l}"]`)), want[i]);
    ok(before < 0.1);
  }
  ok(await at(page, B(39.5) + 0.3, () => __vis(document.querySelector('.hw-outline[data-label="متاجر الواحة"]'))) >= 0.9);
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js c1 c2 c12`
Expected: FAIL (no chapter 1–2 elements).

- [ ] **Step 3: Implement chapters 1–2** (spec §5.4, timing from `TM.ch[0..1]`)

- Ch1 A `shot(32, 38)`: `projects-base.png` plate (2×, k ≤ 1.3 stage px per app px) swings in from the side, turned
  and far, then near (k32–34); the four file parts (`projects-f1…f4.png`, `over` at their boxes, flush) lift one per
  8th from k33 with `translateZ`, the plate having `transform-style: preserve-3d`.
- Ch1 B `shot(38, 44)`: `map.png` as a tilted plate flying over; an SVG inside the plate (so it tilts with it) runs
  the link highlight to «متاجر الواحة» (k38.5–39.5), and `.hw-outline` glows on the four neighbours at k40, 40.5, 41,
  41.5. Measure the nodes' boxes on `map.png`; nothing lifts out of the map.
- Ch2 A `shot(44, 50)`: `monitors-base.png` swings in (k44–46); the rule part `monitors-rule.png` lifts and glows on
  k45.
- Ch2 B `shot(50, 56)`: a closer framing of the page's top; `monitors-bell-pop.png` (`over` at {66, 60, 384, 145},
  ppx 2) drops from the bell {66, 12, 40, 40} (k50.5–51.5) and settles at ≤ 768 px wide.
- Lines: `jt` c1 and c2 at `y:40`, `size:50`, `arSize:38`, `at: B(k0 + 0.5)`, `out: B(k1)`, `fade:[B(k1-1), B(k1)]`.
- Lenses behind the plates with `paint` (the builder composes each shot).

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js all`
Expected: every check PASS (later groups don't exist yet).

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-how-it-works 16.8,17.8,19,20.5,21.5,23.2,24.2,26.5,27.5,28.8 --cols 5 --width 384`
Expected: each page in perspective with a glowing rim; the file rows and the rule row lifting with empty slots
behind them; the map's highlights on the right nodes; the bell panel readable. Fix against quality-bar.md.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: chapters 1 and 2, Connect and Watch"
git push origin main
```

---

### Task 5: Chapters 3 and 4: Recommend, Approve (k56–84)

**Files:**
- Modify: `film.js` (section chapters 3–4), `film.css` (`.hw-evidence`)
- Test: `check.js` (groups `c3`, `c4`, `c34`)

**Interfaces:**
- Consumes: Task 1's helpers, `IMG_SJ` (`decisions-card.png` 5600 × 1030, `confirm-dialog.png` 2240 × 1610,
  `done-dialog.png` 2240 × 550; boxes in its `shots.json`), `IMG_OWN + 'decisions-base.png'`, `TM.ch[2..3]`,
  `TM.press`.
- Produces: `[data-thread-in="3"]` (the card, shot A), `[data-thread-out="3"]` (the «ثقة 80%» outline),
  `[data-thread-in="4"]` (the «موافقة» button over the card), `[data-thread-out="4"]` (the done dialog),
  `[data-press="approve"]`/`[data-result="approve"]` (the button / the confirm dialog),
  `[data-press="confirm"]`/`[data-result="confirm"]` (the dialog's «تأكيد الموافقة» / the done dialog).

- [ ] **Step 1: Write the failing checks**

```js
lineChecks('c3'); lineChecks('c4');
check('c34', 'the decision and its evidence, one per beat', async page => {
  const bg = await at(page, B(58), () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  ok(bg.includes('decisions-base.png') && bg.includes('decisions-card.png'));
  for (let i = 1; i <= 4; i++) {
    const v = (t) => at(page, t, n => __vis(document.querySelector(`.hw-evidence[data-i="${n}"]`)), i);
    ok(await v(B(62 + i) - 0.05) < 0.1); ok(await v(B(62 + i) + 0.3) >= 0.9);
  }
});
async function pressCheck(page, p) {      // the press lands 0.15 s before its beat; the result shows from the beat
  const hit = await at(page, B(p.at) - 0.15, w => { const c = [...document.querySelectorAll('.jp-cur')].find(e => __vis(e) > 0.5);
    const r = c.getBoundingClientRect(), b = document.querySelector(`[data-press="${w}"]`).getBoundingClientRect();
    const x = r.left + 10, y = r.top + 5; return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; }, p.target);
  ok(hit, 'cursor off ' + p.target);
  const res = (t) => at(page, t, w => __vis(document.querySelector(`[data-result="${w}"]`)), p.target);
  ok(await res(B(p.at) - 0.05) < 0.05); ok(await res(B(p.at) + 0.3) >= 0.5);
}
check('c34', 'presses on approve and confirm', async page => {
  const press = await page.evaluate(() => window.TIMING.press);
  for (const p of press.filter(p => p.target !== 'passport')) await pressCheck(page, p);
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js c3 c4 c34`
Expected: FAIL.

- [ ] **Step 3: Implement chapters 3–4** (spec §5.4; the 48 s film's decide code, its lines 359–407, is the model)

- Ch3 A `shot(56, 62)`: `decisions-base.png` (2×) swings in on k56; the 5× card (`IMG_SJ + 'decisions-card.png'`,
  ppx 5) sits flush in its slot, then lifts and comes forward on k57 as the thread arrives (the k57 whoosh).
  If the card moves left to right on screen, flip the k57 whoosh's `pan0`/`pan1` in `film.json` and `SPEC.sfx`
  together (spec §5.7: it pans the way its picture moves).
- Ch3 B `shot(62, 70)`: the card alone, large and nearly flat, a bright lens behind it if it reads better (then
  `SAMPLE` takes `.lt`); `.hw-evidence` outlines over the card's own text: 1 the rule in the description, 2 «3 كائن
  متأثر», 3 the reason line, 4 «ثقة 80%», lit on k63, 64, 65, 66. No words added.
- Ch4 A `shot(70, 76)`: the card settles flat; the cursor (`CURSVG`) reaches «موافقة» {53, 497, 106.7, 38} and
  presses 0.15 s before k73; the confirm dialog rises over the dimmed card from k73.
- Ch4 B `shot(76, 84)`: closer on the dialog; the press on «تأكيد الموافقة» {521, 506.5, 153.1, 44} 0.15 s before k78;
  the done dialog with the app's green glow from k78.
- Lines c3 and c4 as in Task 4, with c3's words broken after "decision." (`'\n'`).

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js all`
Expected: every check PASS.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-how-it-works 29.4,30,31,33,34,35,37,38.2,40.2,41.2,43 --cols 4 --width 480`
Expected: the card lifting from an empty slot; the evidence lit in order over the card's own text; the cursor's tip
on each button at its press; the dialog and the green success. Fix against quality-bar.md.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: chapters 3 and 4, Recommend and Approve"
git push origin main
```

---

### Task 6: Chapter 5, the breath and the end (k84–116)

**Files:**
- Modify: `film.js` (section chapter 5, breath, end)
- Test: `check.js` (groups `c5`, `breath`, `end`, `c5end`)

**Interfaces:**
- Consumes: Task 1's helpers, `IMG_SJ + 'after-card.png'` (5×), `IMG_OWN + 'passport-base.png'` and
  `'passport-seal.png'` (5×), `TM.ch[4]`, `TM.breath`, `TM.end`, `pressCheck` from Task 5.
- Produces: `[data-thread-in="5"]` (the «جواز القرار» button), `[data-thread-out="5"]` (the seal),
  `[data-press="passport"]`/`[data-result="passport"]` (the button / the passport plate), `.jcap`, `.jmk`, `.jbook`,
  `.jft`.

- [ ] **Step 1: Write the failing checks**

```js
lineChecks('c5'); lineChecks('breath'); lineChecks('end');
check('c5end', 'the passport and its seal', async page => {
  const press = (await page.evaluate(() => window.TIMING.press)).find(p => p.target === 'passport');
  eq(press.at, 87); await pressCheck(page, press);
  const bg = await at(page, B(92.5), () => [...document.querySelectorAll('[data-ppx]')].filter(e => __vis(e) > 0.5)
    .map(e => e.style.backgroundImage.split('/').pop().replace(/["')]/g, '')));
  ok(bg.includes('passport-base.png') && bg.includes('passport-seal.png'));
});
check('c5end', 'the last frame', async page => {                   // Review Focus 5
  const f = await at(page, 60.5 - 1 / 30, () => ({
    end: ['.jcap', '.jmk', '.jbook', '.jft'].map(s => __vis(document.querySelector(s))),
    url: document.querySelector('.jcap').textContent.trim(),
    book: document.querySelector('.jbook').textContent, ftr: document.querySelector('.jft').textContent.replace(/\s+/g, ' ') }));
  ok(f.end.slice(0, 3).every(v => v >= 0.95) && f.end[3] >= 0.5);   // the footer settles at 0.55, as approved
  eq(f.url, 'marsadnasl.com'); ok(f.book.includes('Book your demo') && f.book.includes('احجز عرضك التجريبي'));
  eq(f.ftr, 'NASL TECHNOLOGIES · RIYADH');
  const leak = await sweep(page, B(98), 60.5, 0.1, () =>
    [...document.querySelectorAll('[data-ppx], #hw-strip, #hw-thread, .rx-label')].filter(e => __vis(e) > 0.02).length);
  ok(leak.every(n => n === 0));
  const book = await sweep(page, B(104), 60.5, 1 / 30, () => __vis(document.querySelector('.jbook')));
  ok(book.filter(v => v >= 0.95).length / 30 >= 2.5);              // quality-bar: the end holds 2.5 s or more
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js c5 breath end c5end`
Expected: FAIL.

- [ ] **Step 3: Implement chapter 5, the breath and the end**

- Ch5 A `shot(84, 90)`: `after-card.png` with «موافق»; the cursor presses «جواز القرار» {53, 497, 106.7, 38} 0.15 s
  before k87; `passport-base.png` (a cream page, `.rx-pass`, ppx 5, 672 × 1106 app px) rises in perspective k87–88.5
  (the k87 whoosh, panned the way the passport moves, as for k57; keep the «التبرير» row soft if the camera lingers
  there).
- Ch5 B `shot(90, 96)`: the seal part `passport-seal.png` (630 × 63.5 app px, ppx 5, flush in its slot) lifts the
  furthest of anything in the film on k91–92 and glows green from k92.
- Breath: `lens(960, 2600, 1650)` at 0.55; `jt` breath `{at:B(96.5), out:B(104), y:352, size:84, arSize:44,
  fade:[B(103), B(103.75)]}`.
- End: the 48 s film's lines 478–494 with K = `T(104)`: every `B(80 + x)` there becomes `T(104 + x)`, the jt
  "Book your demo." included; `M.punch(T(104), {amp: 0.015})`.
- Line c5 as in Task 4, broken after "its" (`'\n'`), so "Decision Passport." stands alone in the gradient.

- [ ] **Step 4: Build and run the checks**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js all`
Expected: every check PASS.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-how-it-works 44,45.4,46.2,46.6,47.5,48.3,49.5,51,53.5,55,57,58.5,60.45 --cols 5 --width 384`
Expected: the passport rising as a cream page in perspective; the seal lifted furthest, glowing green; the breath's
horizon lens; the capsule bloom, shrink and the full end card on the last frame. Fix against quality-bar.md.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: chapter 5, the breath and the end"
git push origin main
```

---

### Task 7: The step strip and the thread (k28–98)

**Files:**
- Modify: `film.js` (section strip and thread, registered after every shot's track), `film.css` (`.hw-strip`,
  `.hw-pill`, `.hw-thread`)
- Test: `check.js` (groups `strip`, `thread`, `layout`)

**Interfaces:**
- Consumes: `STR`, `THR`, `TM`, the `data-thread-in/out` targets of Tasks 4–6, `svgLayer`, `GLOW`.
- Produces: `#hw-strip` with five `.hw-pill` (`.n`, `.en`, `.ar`), `#hw-strip .lt`, `#hw-thread`, `#hw-thread-head`.

- [ ] **Step 1: Write the failing checks**

```js
const PILLS = [['1', 'Connect', 'الربط'], ['2', 'Watch', 'المراقبة'], ['3', 'Recommend', 'التوصية'], ['4', 'Approve', 'الموافقة'], ['5', 'Seal', 'الختم']];
const pills = () => [...document.querySelectorAll('#hw-strip .hw-pill')].map(p => ({
  on: p.classList.contains('on'), past: p.classList.contains('past'), r: p.getBoundingClientRect().toJSON(),
  t: [p.querySelector('.n').textContent, p.querySelector('.en').textContent, p.querySelector('.ar').textContent],
  px: [parseFloat(getComputedStyle(p.querySelector('.en')).fontSize), parseFloat(getComputedStyle(p.querySelector('.ar')).fontSize)] }));
check('strip', 'words and sizes', async page => {
  const p = await at(page, B(36), pills); eq(p.map(x => x.t), PILLS); ok(p.every(x => x.px[1] >= x.px[0]));
});
check('strip', 'when it shows', async page => {
  const v = (t) => at(page, t, () => __vis(document.querySelector('#hw-strip')));
  ok(await v(B(27.9)) < 0.02); ok(await v(B(36)) >= 0.95); ok(await v(B(98) + 0.05) < 0.02);
});
check('strip', 'the turn: lit one per 8th, then into the foot', async page => {
  for (let i = 0; i < 5; i++) { ok(!(await at(page, B(28 + 0.5 * i) - 0.05, pills))[i].on); ok((await at(page, B(28 + 0.5 * i) + 0.05, pills))[i].on); }
  const s = await at(page, B(32) + 0.05, () => document.querySelector('#hw-strip').getBoundingClientRect().toJSON());
  ok(s.bottom <= 1026 + 1 && s.bottom >= 960 && Math.abs((s.left + s.right) / 2 - 960) <= 4 && s.left >= 54 && s.right <= 1866);
  const u = await at(page, B(30.2), () => document.querySelector('#hw-strip').getBoundingClientRect().toJSON());
  ok(u.left >= 54 && u.right <= 1866 && u.top >= 780, 'turn state off the safe area or over the hero');
});
check('strip', 'the current step per chapter', async page => {
  const ch = (await page.evaluate(() => window.TIMING.ch));
  for (const c of ch) { const p = await at(page, B((c.k0 + c.k1) / 2), pills);
    p.forEach((x, i) => { eq(x.on, i === c.n - 1); eq(x.past, i < c.n - 1); }); }
  ok((await at(page, B(96.5), pills)).every(x => x.on));
});
check('strip', 'the light runs only in each chapter\'s last beat', async page => {
  for (const k of [44, 56, 70, 84]) { const lt = (t) => at(page, t, () => __vis(document.querySelector('#hw-strip .lt')));
    ok(await lt(B(k - 0.5)) >= 0.5); ok(await lt(B(k - 3)) < 0.05); }
});
check('thread', 'on its targets, one way', async page => {      // Review Focus 4
  const ch = await page.evaluate(() => window.TIMING.ch);
  const headAnd = ([sel, i]) => { const hd = document.querySelector('#hw-thread-head'), h = hd.getBoundingClientRect();
    const t = sel ? document.querySelectorAll(sel)[i].getBoundingClientRect().toJSON() : null;
    return { x: (h.left + h.right) / 2, y: (h.top + h.bottom) / 2, v: __vis(hd), t }; };
  const inside = (p, m) => p.x >= p.t.left - m && p.x <= p.t.right + m && p.y >= p.t.top - m && p.y <= p.t.bottom + m;
  for (const c of ch) {
    ok(inside(await at(page, B(c.arrive), headAnd, [`[data-thread-in="${c.n}"]`, 0]), 24), `head off target ${c.n}`);
    ok(inside(await at(page, B(c.out + 1), headAnd, ['#hw-strip .hw-pill', c.n - 1]), 12), `head off pill ${c.n}`);
    const up = (await sweep(page, B(c.k0) + 0.02, B(c.arrive), 1 / 30, headAnd, [null])).filter(h => h.v > 0.5);
    const down = (await sweep(page, B(c.out), B(c.out + 1), 1 / 30, headAnd, [null])).filter(h => h.v > 0.5);
    ok(up.every((h, i) => i === 0 || h.y <= up[i - 1].y + 0.5), `rise ${c.n} not one way`);
    ok(down.every((h, i) => i === 0 || h.y >= down[i - 1].y - 0.5), `descent ${c.n} not one way`);
    ok((await at(page, B(c.arrive + 2), headAnd, [null])).v < 0.05, `thread lingers ${c.n}`);
  }
});
check('layout', 'lines clear of the label and the strip, inside the safe area', async page => {   // Review Focus 1
  const bad = await sweep(page, 0, 60.5, 0.1, () => {
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const shown = s => [...document.querySelectorAll(s)].filter(e => __vis(e) > 0.05).map(e => e.getBoundingClientRect());
    const tr = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };  // the text, not its block
    const lines = [...document.querySelectorAll('.jt .en .w, .jt .ar, .jh .big.m, .jh .sm, .jh .ar')]
      .filter(e => __vis(e) > 0.05).map(tr);
    const others = [...shown('.rx-label'), ...shown('#hw-strip')];
    return lines.filter(l => l.left < 54 || l.right > 1866 || others.some(o => hit(l, o))).length;
  });
  ok(bad.every(n => n === 0));
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js strip thread layout`
Expected: FAIL (no strip, no thread); `layout` may pass.

- [ ] **Step 3: Implement the strip and the thread**

- Strip (`#hw-strip` in `STR`): five pills in a row joined by a thin line, each `.n` + `.en` + `.ar`, Inter and
  `'PlexAR'` 500 at 22 px both, pill height 50, the main theme's chip `rgba(22,13,40,0.82)` with a glowing edge;
  `on` fills with the brand gradient and glows, `past` keeps a lit edge, others grey.
  - Turn state: centred under the hero at y ≈ 840, scale 1.25 (inside x 54–1866), hidden before k28, pills `on` one
    per 8th from k28.
  - k30.5–32: eases to the foot (bottom at 1026, centred); from k32 its classes follow `TM.ch`; all `on` on k96;
    fades k97–98.
  - `.lt`: a bright head running along the line from pill n to n + 1 during `[k1 − 1, k1]` of chapters 1–4.
- Thread (`#hw-thread` path and `#hw-thread-head` in an `svgLayer` in `THR`, the `GLOW` filter): gradient stroke
  `#DE0DFF → #F29BFF → #FFD9FA`, bright head.
  - Rise `[k0, arrive]`: from the top of pill n to the centre of `[data-thread-in=n]`, revealed with
    `stroke-dasharray`, eased (`ez.ioC`); the tail then catches up so the line is gone by `arrive + 1`.
  - Descent `[out, out + 1]`: from `[data-thread-out=n]` down to pill n, eased; the strip light takes over.
  - Positions: each frame, read the target's `getBoundingClientRect()` and the thread layer's own rect in the same
    track call, and map to stage px with `(r.left − L.left) × 1920 / L.width` (the camera's drift and punch cancel).
    Register this track after every shot's track (MID tracks run in registration order).

- [ ] **Step 4: Build and run every check**

Run: `python3 tools/make_demo.py marsad-how-it-works && node films/marsad-how-it-works/check.js all`
Expected: every check PASS. If `layout` fails on a line, break it with `'\n'` or bring its size down to ≥ 44 px.

- [ ] **Step 5: Look at the stills**

Run: `python3 tools/stills.py marsad-how-it-works 15,16,16.9,17.2,22.2,22.7,29.3,35.9,43.6,49.8 --cols 5 --width 384`
Expected: the pills under the hero, then small at the foot; the thread rising from the lit pill into the part and
descending back; the light running pill to pill. No heading anywhere. Fix against quality-bar.md.

- [ ] **Step 6: Commit and push**

```bash
git add films/marsad-how-it-works
git commit -m "How Marsad works: the step strip and the thread that joins the chapters"
git push origin main
```

---

### Task 8: Render and QA

**Files:**
- Read only: `out/marsad-how-it-works-16x9.mp4`, `style_audit/` (none committed)

**Interfaces:**
- Consumes: the finished film folder; `check.js all` passing.
- Produces: `out/marsad-how-it-works-16x9.mp4` with `RESULT PASS`, and the list of 16-sample frame ranges for
  Task 9.

- [ ] **Step 1: The stills review and the progress update**

Run: `node films/marsad-how-it-works/check.js all && python3 tools/stills.py marsad-how-it-works --beats --cols 6 --width 320`
Expected: all PASS; every still meets `references/quality-bar.md` at full size. Then copy about eight key stills (one
per segment) to `/tmp/claude-0/s/806201151592/scratchpad/hiw-progress/` and list them in the report; the controller
sends them to the user as a progress note and doesn't wait for a reply.

- [ ] **Step 2: The draft**

Run: `SUB=1 JOBS=6 ./build_demo.sh marsad-how-it-works 16x9`
Expected: `out/marsad-how-it-works-16x9.mp4`, 60.5 s. Watch the contact sheet and the timing in motion; fix and
re-run `check.js all` before going on.

- [ ] **Step 3: The final**

Run: `SUB=4 JOBS=6 ./build_demo.sh marsad-how-it-works 16x9`, then `python3 tools/fast_ranges.py marsad-how-it-works --run`
Expected: the fast ranges re-rendered with 16 samples. If the detected list misses any of these, run again with
`--ranges` for them (frame = round(k × 15.6522)): 344-407 (gather, burst), 501-532, 689-720, 877-908, 1096-1127,
1315-1346 (chapter swings and the card lift), 1362-1393 (passport), 1424-1448 (seal), 1628-1690 (capsule).

- [ ] **Step 4: Audio and QA**

Run: `ONLY=audio ./build_demo.sh marsad-how-it-works 16x9 && python3 tools/qa.py out/marsad-how-it-works-16x9.mp4 --slug marsad-how-it-works --cuts "$(node films/marsad-how-it-works/check.js --print-cuts)"`
Expected: `RESULT PASS` (pulse ≤ 1.15, shake 0, −14 ± 1.5 LUFS, true peak ≤ −1 dBTP), and the MP4 under 29 MB
(`stat -c %s`). Open `style_audit/marsad-how-it-works-16x9-sheet.png` and look at every frame of it.

---

### Task 9: Deliver

**Files:**
- Create: `Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4`
- Modify: `Videos/README.md` (a row in the Marsad campaigns table, in its existing format), `HANDOFF.md` (a row:
  story, edit, cues, QA numbers, 16-sample frame ranges, renderings)

**Interfaces:**
- Consumes: Task 8's MP4 and its QA output and frame ranges.

- [ ] **Step 1: Check the copy is the QA'd file**

Run: `cp out/marsad-how-it-works-16x9.mp4 "Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4" && md5sum out/marsad-how-it-works-16x9.mp4 "Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4"`
Expected: the two sums match. `git check-ignore` prints nothing for the Videos path (it is tracked).

- [ ] **Step 2: Write the records**

The `Videos/README.md` row and the `HANDOFF.md` row as listed above. The renderings are spec §5.8's drawn list.

- [ ] **Step 3: Commit and push**

```bash
git add films/marsad-how-it-works "Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4" Videos/README.md HANDOFF.md
git commit -m "How Marsad works: the 60 s film, rendered and QA'd"
git push origin main
```
Expected: `git status` clean for these paths; `git rev-parse HEAD` equals `git rev-parse origin/main`.

- [ ] **Step 4: Send and report**

Copy the MP4 to `/tmp/claude-0/s/806201151592/scratchpad/deliver/` and put in the report what the delivery message
needs: QA's numbers, the renderings (spec §5.8), the new lines and the strip's words, and what the client still has
to settle (spec §10). The controller sends the file and writes the message to the user, in Arabic.
