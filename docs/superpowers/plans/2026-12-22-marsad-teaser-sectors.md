# Marsad teaser version 2 ("The Observatory" over the sectors) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A 19.44 s teaser, 9:16 and 16:9: four realistic night scenes of the sectors (farms, factories, city, business district) crossed by the shooting star, a tilt up into the sky, then version 1's space ending unchanged.

**Architecture:** A new film `films/marsad-teaser-sectors`, a copy of version 1 (`films/marsad-teaser-observatory`, commit 6678ec7) that runs version 1's code on its own clock 4.44 s late (the music now plays from 0 s, version 1 played it from 4.44 s), with a sectors layer drawn on top of version 1's canvas until the tilt ends. The scenes are generated images (Magnific, the client's free plan) graded and upscaled offline into `assets/`; the shooting star in them is drawn with version 1's train model.

**Tech Stack:** the repo's engine (`engine/engine.js`), `tools/make_demo.py`, `build_demo.sh`, `tools/fast_ranges.py`, Playwright checks, Python/PIL for the assets, Magnific `images_generate`.

**Spec:** `docs/superpowers/specs/2026-12-22-marsad-teaser-sectors-design.md`

## Global Constraints

- Version 1 (`films/marsad-teaser-observatory`, its videos and docs) is not changed.
- No text, labels or claims anywhere; the sectors are shown, never named.
- Scenes: realistic night, Saudi feel: centre-pivot farms in the desert; an industrial city's lights; Riyadh's streets; towers like a financial district's. No real landmark named in a prompt; no image kept with legible or garbled lettering, melted structure or a cartoon look.
- The shooting star is version 1's: white head, thin tapering lavender train, no halo; it crosses every scene left to right, in the same direction.
- Music: `fit/marsad-teaser-music.wav` from 0 s, 158.66 BPM, downbeat 0.028 s; version 1's beat k is version 2's engine beat k + 12, and version 1's time t is version 2's t + 4.44 s. Not licensed: organic posts only.
- Sound: version 1's one swoosh only, at engine beat 31, at version 1's level (`sfx_level` -35).
- Cuts on the bar lines: farms from engine beat 0, factories 4, city 8, business district 12; the tilt up from 16 to 22; version 1's shooting star comes in at 22 (8.35 s).
- QA as every film: pulse ≤ 1.15, shake 0, -14 ± 1.5 LUFS, true peak ≤ -1 dBTP; 1080p 30 fps.

## Review Focus

1. Generated images with AI artefacts (lettering on signs, melted towers, warped pivots) reaching the film: each kept image is looked at full size before grading (Task 1, Step 4).
2. The star reading as four different stars: same head, train and direction in every scene, leaving right before each cut and coming in left after it (Task 3 test `one star`).
3. A seam or an empty band where the towers' sky meets version 1's sky during the tilt: the photo stays opaque below its feathered top until the tilt has moved it by TILT − PAN0.y, so no sky beyond version 1's laid-out sky is ever on screen (Task 3 test `the tilt`).
4. Version 1's ending drifting from the approved cut: version 1's 32 checks run on version 2 with the sectors hidden and the clock shifted (Task 2).
5. The 9:16 scene losing its skyline or the star's path under a phone's interface: every path stays inside version 1's 9:16 safe area (90, 250, 990, 1520) (Task 3 test `paths`).

---

### Task 1: The four scenes, in both formats

**Files:**
- Create: `films/marsad-teaser-sectors/assets/{farms,factories,city,towers}-{16x9,9x16}.jpg`, `films/marsad-teaser-sectors/ASSETS.md`
- Create: `tools/grade_scene.py` (grade and upscale one generated image)

**Interfaces:**
- Produces: eight JPEGs, 16:9 ones 2074×1166 and 9:16 ones 1166×2074 (8 % over the frame, for the push and the tilt); per image in `ASSETS.md` the prompt, the seed and the skyline: the highest y (in the final frame's pixels) of anything that is not sky, and the sky band the star may cross.
- `python3 tools/grade_scene.py <in> <out> --format 16x9|9x16`: Lanczos upscale to the size above, shadows to black (luma under 12 → 0), a cool, slightly violet cast in the shadows only, a light unsharp mask; prints the sky band's median luma.

- [ ] **Step 1:** Generate the 16:9 scenes first, two variants each (`images_generate`, mode auto, 16:9, count 2): a wide night photograph, horizon across the middle, a large dark clear sky in the upper half. Prompts name the place and the light only: centre-pivot farms in the Saudi desert under moonlight with a few farm lights; a petrochemical industrial city lit at night in flat desert; Riyadh at night, wide streets lit warm orange, low buildings, a few towers far off; a cluster of modern glass towers of a financial district in a desert city at night.
- [ ] **Step 2:** For each sector keep the better variant; generate its 9:16 version with the kept image as an image reference (count 2), keep the better. At most 20 images in all (the free day).
- [ ] **Step 3:** Write `tools/grade_scene.py`; grade all eight. Expected: each prints a sky median luma ≤ 20.
- [ ] **Step 4:** Look at each graded image at full size: no lettering, no melted or doubled structures, no cartoon look; measure each skyline and write `ASSETS.md`. Tile the eight into one sheet and send it to the client.
- [ ] **Step 5:** Commit the assets, `ASSETS.md` and the tool.

### Task 2: Version 1 inside version 2

**Files:**
- Create: `films/marsad-teaser-sectors/{film.js,film.css,film.json,check.js,DECISIONS.md}` (copies of version 1's, then changed)

**Interfaces:**
- Produces: `TOFF = 4.44` and `K0 = 12` at the top of `film.js`; version 1's code runs on `t - TOFF` (wrap `M.track` before version 1's code: `const track2 = M.track; M.track = fn => track2(t => fn(t - TOFF));`), with `const B = k => M.B(k + K0) - TOFF` and every `DEMO.duration` read as `DEMO.duration - TOFF`; `window.SECTORS_OFF` (boolean, read every frame) hides the sectors layer; `track2` registers version 2's own painters on the real clock.
- `film.json`: duration 19.44, title "Marsad — Teaser, The Observatory over the sectors (19 s, no UI)", music start 0, fade_in 0.4, fade_out 1.6, the swoosh at beat 31, `sfx_level` -35.

- [ ] **Step 1:** Copy version 1's four files; in `check.js` set `SLUG`, `LAST = 19.44 - 1/30`, and run every version 1 check on version 1's clock: `seek(t)` goes to `t + TOFF` with `window.SECTORS_OFF = true`, and version 1's `B` stays `0.12601 + k·MB`. Add `check('v2', 'version 1 runs 4.44 s late, unchanged')`: SKY's meteor, camera and tree positions at version 1 times 3, 5, 7.31, 9.5 and 12 s equal version 1's page's at the same times within 0.5 px.
- [ ] **Step 2:** Build and run before the clock change. Expected: FAIL (`v2` and most timed checks).
- [ ] **Step 3:** Make the `film.js` and `film.json` changes above.
- [ ] **Step 4:** Run `node films/marsad-teaser-sectors/check.js`. Expected: all version 1 checks and `v2` PASS in both formats.
- [ ] **Step 5:** Commit.

### Task 3: The sectors layer, the stars and the tilt

**Files:**
- Modify: `films/marsad-teaser-sectors/film.js`, `films/marsad-teaser-sectors/check.js`

**Interfaces:**
- Consumes: Task 1's assets and skylines, Task 2's `track2`, `TOFF`, `SECTORS_OFF`.
- Produces: `LAY.scenes` per format: `[{img, k0, k1, push:[s0,s1], pan:[dx0,dx1], path:[[x0,y0],[x1,y1]]}]`; `LAY.tilt` (9:16 864 px, 16:9 486 px); `window.SECT = {sceneAt(t), starAt(t), photoAt(t)}` for the checks: `sceneAt` gives the scene index or -1, `starAt` the head and train (version 1's `trainAt` shape), `photoAt` the photo's offset, scale and opacity.
- Version 1's `camAt` gains the tilt: before engine beat 16 its y is lowered by TILT, eased back (`ez.ioC`) to version 1's value by beat 22.

- [ ] **Step 1:** Write the checks (group `sectors`): `scenes` (each photo loaded, at full opacity from its beat to the next, in the order farms, factories, city, towers; black at frame 0, the farms in by 0.4 s); `one star` (in each scene a head comes in beyond the left edge after the cut, leaves beyond the right edge before the next, on a straight line at one speed, its direction within 10° of the others, the same head and train as version 1's); `paths` (each path above its image's skyline by 40 px or more and inside the safe area in 9:16); `the tilt` (sky and photo move down together, the photo opaque below its feather until it has moved TILT − PAN0.y, gone by beat 22, no screen row showing sky beyond version 1's laid-out sky); `space` (no photo after beat 22; version 1's star comes in at beat 22); and in `notext`/`noui`, the scenes' four `<img>` allowed by class `sc-img`.
- [ ] **Step 2:** Run them. Expected: FAIL (no sectors layer).
- [ ] **Step 3:** Build the layer: hidden `<img class="sc-img">` per scene (so the renderer waits for them), drawn on `g` after version 1's painters and the dust; the push and pan per scene (`ez.sin` over the scene); the stars with version 1's train model on each path; the tilt and the photo's fade and feather (240 px).
- [ ] **Step 4:** Run every check, both formats. Expected: all PASS.
- [ ] **Step 5:** Commit.

### Task 4: Stills, render and QA

- [ ] **Step 1:** `python3 tools/stills.py marsad-teaser-sectors 0.3,1,2,3.4,4.8,6.5,7.6,8.4,10,11.8,14,16,19.3 --formats 9x16,16x9 --cols 7`; look at them; send both sheets to the client.
- [ ] **Step 2:** `SUB=4 JOBS=6 ./build_demo.sh marsad-teaser-sectors <fmt>` for each format, then `python3 tools/fast_ranges.py marsad-teaser-sectors --format <fmt> --run` (it finds the fast frames itself). Expected: RESULT PASS in both.
- [ ] **Step 3:** Look at frames of the finished videos around every cut, the star in each scene and the tilt.

### Task 5: Deliver

- [ ] **Step 1:** Copy to `Videos/Marsad/Campaigns/Marsad Platform - Teaser, The Observatory over the Sectors (19s, 9x16).mp4` and `(19s, 16x9).mp4`; add a row to `Videos/README.md` and to `HANDOFF.md`; write `films/marsad-teaser-sectors/DECISIONS.md` (every ruling, with its cost if wrong); note the unlicensed music and that the images are generated.
- [ ] **Step 2:** Run the whole check suite once more; commit by path; push to main; send both videos.
