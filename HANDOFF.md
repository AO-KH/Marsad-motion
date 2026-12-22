# MARSAD campaign film — handoff

Everything needed to continue the film lives in this repo: **AO-KH/Marsad-motion**, branch `main`. The
local copy is at `C:\Users\aomar\Desktop\Marsad motion`.

The project was split out of the Marsad product monorepo (`Mohammedx12/marsad`, folder
`marketing/campaign-film/` on branch `claude/sweet-carson-48mpkx`), with its history kept. Work here
from now on.

Read sections 1–4 before changing anything; section 7 lists what the client has asked for and rejected.

This file covers the two finished ads. For new product demo videos, see [`DEMOS.md`](DEMOS.md).

## 1. Where things stand

- **Latest delivered cut: v7** (2026-10-12, "apply this to all other videos", §18; in `Videos/Marsad/Campaigns/` as
  "Marsad Platform - Campaign Film, Website Style (63s, 16x9).mp4"): 63.0 s, 1920×1080, 30 fps, motion blur,
  H.264 + AAC 320k, QA PASS, −14.6 LUFS / −1.2 dBTP, 25.0 MB. The app window (S6/S7) and the assistant (S9) are the
  real app's screens from the client's new bilingual front end in dark mode, with sample data labelled; the
  lines and sources follow the feature catalogue; the motion follows the client's calm rules (no shake, lean,
  whip, spin or overshoot); the sound effects sit on the transitions only. Timing and music are v6's.
- **v6** (`marsad-film-final-v6.mp4`, sent in chat on 2026-09-25) was v5 with glass icons (section 7, item 10).
- **What it is:** a 63-second bilingual (EN/AR) ad for **Marsad**, the Arabic-first decision layer for Saudi companies by
  NASL Technologies. It uses the Marsad web app's light visual language with a purple glow layer and real
  app pages. The English voiceover is TTS (Kokoro, voice "Michael"). The music is SoundSurfer's "Stylish",
  fitted without time-stretch.
- **State of the edit:** every visual event, sound effect and voice phrase sits on the music's 94 BPM beat
  grid, and nothing pulses to the beat.
- `./build.sh` rebuilds v7 from this folder (v7 was rendered with it): about 20 minutes with motion blur, then QA.

## 2. Quick start

```bash
# from the repo root
npm install                        # playwright 1.63; uses the preinstalled Chromium at /opt/pw-browsers/chromium
./build.sh out/marsad-film.mp4     # ~20 min: audio stems → mix → loudnorm → 1890 motion-blurred frames → MP4 → QA
node render_ab.js film.html chk 11.6,25.0,39.1    # quick stills → style_audit/chk_<t>.png
node render_mb.js 4 film.html frames/film63-web-16x9 4 1160 1200 && python3 tools/blend.py frames/film63-web-16x9
                                   # re-render a frame range only (indices, 30 fps), then re-run build.sh's mux
```

Needs `ffmpeg`, `python3` with `numpy` (plus `Pillow` for `tools/`), and node 18+. The renderers use
`$CHROMIUM_PATH` if set, else the cloud image's Chromium, else Playwright's own browser.

**On Windows** (local copy at `C:\Users\aomar\Desktop\Marsad motion`):

1. Install Node 18+, Python 3 (`pip install numpy pillow`), and ffmpeg on your PATH.
2. In the folder, run `npm install` and then `npx playwright install chromium`.
3. From Git Bash, run `PYTHON=python bash build.sh`. WSL (Ubuntu) also works with the Linux commands
   above.

For a quick look without rendering, open `film.html` in Chrome, press F12, and type `SEEK(11.6)` in the
console to jump to any second.

Outputs (`out/`, `frames/`, `style_audit/`, `*.npy`, `fit/*.wav`) are gitignored.

## 3. Files

| Path | What it is |
|---|---|
| `film.html` | **The master source.** One deterministic page; all animation code lives here. |
| `site_kit.css`, `site_kit.js` | Rebuilt Marsad web-app UI kit (chrome, sidebar, Business Pulse and Decisions pages). `film.html` used it in S6/S7 up to v6; v7 shows the real app's pages (`films/app-pages/pages/`). |
| `site_pages/*.png`, `site_pages.html`, `render_pages.js` | 10 rebuilt app pages as stills, the wall behind the end card up to v6 (v7's wall is the real app's pages). `render_pages.js` regenerates them. |
| `assets_logo_m.png`, `assets_logo_wordmark_white.png`, `assets_logo_full_dark.png` | Logo mark, wordmark and full lockup. |
| `fonts/` | IBM Plex Sans Arabic (4 weights), Inter (variable), JetBrains Mono (variable). All OFL. |
| `audio_stems.py` | Sound design: synthesizes every SFX, places voice phrases on the grid and computes the ducking. Writes `stem_rh_*.npy`. |
| `mix_final.py` | Places the music track, mixes it with the stems and writes a WAV. |
| `vo/vo01..vo13.wav` | Voiceover takes. |
| `fit/stylish.mp3` | The music track, supplied by the client. |
| `render_mb.js` + `tools/blend.py`, `render_full.js`, `render_ab.js` | Frame renderers: motion-blurred (the finals since v7), plain (drafts), stills at given times. |
| `build.sh` | One-command rebuild, with QA (`tools/qa.py`). |
| `tools/pulse_check.py`, `tools/visual_sync.py` | Checks for beat pulsing and beat sync (section 9). |
| `tools/make_vo.py` | Regenerates voice takes. |
| `history/` | The patch chain that produced `film.html`, for reference only (see `history/README.md`). |

## 4. How `film.html` works

- **Deterministic rendering.** `window.SEEK(t)` draws time `t` (0–63 s). Nothing runs on timers or CSS
  animations. `render_full.js` calls `SEEK(i/30)` for i = 0…1889 and screenshots each frame as JPEG q95; since v7
  the final uses `render_mb.js`, which renders 4 sub-frames across a 180° shutter and blends them.
- **Order of the script:**
  - **Helpers:** `st` (set styles), `P(t,a,b)` (progress), and the easings in `ez` (`outC`, `inC`, `ioC`,
    `outE`, `prem`, `emph`, `dec`, `sin`). Also `enter()` / `exitDown()`, the `mulberry` PRNG, and the static
    builders (tiles, app window, graph).
  - **Canvases:** `drawBG` (background gradients, dot grid, dust) and `drawFX` (vignette and grain).
  - **Beat grid and camera:** the grid constants, the camera transition list `TR`, and `camState()` /
    `camera()`, which move `#cam` and apply motion blur and light sweeps.
  - **Logo burst and charge-up:** `ignition()` is the logo burst; `charge()` / `chargeTiles()` is the S3
    build-up.
  - **Scenes:** `scene1…scene10`, with `sceneUI` covering S6 and S7.
  - **Overlays:** `orb()` is the glowing orb that carries between scenes; `flash()` is the purple flash
    overlay.
  - **`SEEK`:** calls drawBG → scenes → orb → flash → ignition → charge → camera → final fade → drawFX.
- **Stage.** The stage is 1920×1080. Everything that moves with the camera is inside `#cam`. Scene divs are
  0×0 absolute boxes, so percentage transform-origins break on them; use px.
- **Scene table** (seconds; boundaries at `vbeat()` values sit exactly on the grid):
  `T={s1:[0,4.6], s2:[4.6,9.6], s3:[9.6,13.169], s4:[13.169,20.190], s5:[20.190,27.4], s6:[27.4,34.4],
  s7:[34.4,41.6], s8:[41.6,48.4], s9:[48.4,55.617], s10:[55.617,63.0]}`.
- **Camera moves** (`TR`), all on beats. For each entry, `a` is seconds before the beat, `b` seconds after.

  | Beat | Move |
  |---|---|
  | k1 | S1→S2 slide |
  | k9 | S2→S3 zoom through the orb |
  | k12 | Ignition: a soft 1.5 % swell + anticipation push-in (v7: no lean, no shake) |
  | k16 | S3→S4 pull-back, starting at k14.5 |
  | k26 | S4→S5 slide (a whip up to v6) |
  | k37 | S5→S6 zoom through the model into the app (a spin up to v6) |
  | k48 | — (v6's page nudge: since v7 the pages cross-fade inside the window) |
  | k59 | S7→S8 zoom out |
  | k70 | S8→S9 rise |
  | k81 | S9→S10 reveal on the drop |
  | k88 | Final punch (1.5 %) |

## 5. Music and the beat grid (read before retiming anything)

- **Track:** `fit/stylish.mp3` (SoundSurfer "Stylish"), 94.00 BPM, D minor. `build.sh` decodes it to
  48 kHz stereo `fit/stylish.wav`; the grid was measured on that decode.
- **Placement** (`mix_final.py`): the song starts at film 3.8725 s (film time = song time + 3.8725). There
  is one edit, at film 57.532 s: the song jumps from bar 19 to bar 25 (six whole bars, 12 ms crossfade).
  The grid stays continuous and the song's ending lands at the end of the film.
- **Grid:** `vbeat(k) = 9.0197 + 0.63832·(k−8)`, with downbeats at k ≡ 0 (mod 4). The inverse is
  `kOf(t)`. `S16 = MB/4` is a 16th note and `S8 = MB/2` an 8th.
  - Useful beats: k12 = 11.573 (ignition), k16 = 14.126, k55 = 39.021 (the click on «تأكيد الموافقة»),
    k81 = 55.617 (the drop), k88 = 60.085.
- **Sections:**

  | Beats | Film time (s) | Section |
  |---|---|---|
  | k0–k3 | 3.91–6.47 | Near-silent intro |
  | k4–k7 | 6.47–9.02 | Build (hats come in) |
  | k8–k71 | 9.02–49.87 | Full groove |
  | k72–k79 | 49.87–54.98 | Breakdown (quiet) |
  | k81 | 55.617 | The drop: end-card reveal |
  | k84 onward | 57.53–63 | Groove to the end, fade 61.7–62.95 |
- **Drum accents within a groove bar:** strongest on beat 1 and beat 4. Kicks fall on the "and" of 2 and of
  3; beat 3 is weak. Put big moments on beat 1 or 4, secondary ones on 2, 2+, 3+ or 4+.
- **Conventions used throughout:**
  - A hit (pop, entrance, click) starts exactly on a beat or an 8th. Staggered lists step in 16ths. Typing
    is one key per 32nd.
  - **Entrances use `ez.dec`** (decelerate, cubic-bezier(0,0,0.2,1)) or `ez.emph`, so the visible motion
    starts on the beat. `ez.prem` (slow start) is kept for exits and transitions; used on an entrance it
    looks about 0.1 s late.
  - **No pulsing.** Nothing may throb, breathe or flash in a loop to the beat; the client rejected it
    explicitly. `beatPulse()` was removed in v7 (`drawBG` keeps `bp=0`). Continuous motion (arc
    laps, orbits, drifts) and one-off hits (ignition burst, drop flash) are fine.
  - Every SFX is placed at the same grid time as its transition, and every voice phrase starts on a grid
    point. Section 6 lists them.

## 6. Timeline (beat map)

k = beat index. Times are the film times of those beats. This is v7 (2026-10-12, §18); v6's map is in git history.

- **S1, 0–4.6 (before the music):** the sources Marsad takes in (Odoo, Excel, Google Drive, WhatsApp, PDF, CSV,
  DOCX, ZIP) scatter as glass tiles. Caption "Your company's data is everywhere." VO1 starts at 0.95.
- **S2, 4.6–9.6: waiting chat.**
  - The question bubble pops on k1.5 (4.871).
  - The typing dots light in turn from k2.5, at their own pace (not the beat's), without bobbing.
  - The "WAITING · 00:47" counter steps once per beat from k3 to k8.
  - Caption on k4 (6.466), Arabic line on k4.5.
  - VO2 "And when you need a quick answer — your system makes you wait." starts on k3.5 (6.147).
- **S3, 9.6–13.169: charge-up and ignition.**
  - The eight source tiles spiral in with light trails and are absorbed on k10, 10.5, 11, 11.25, 11.5 and
    11.75; the orb grows a step with each (no kick). The last pair hits on k12, which triggers the burst.
  - A charge ring fills one step per absorb, energy streaks pull inward, a 1.25 s riser builds, and the
    camera pushes in (no lean).
  - **Ignition on k12 (11.573):** the M scales in and slows into its size (0.35 → 1.0 in 0.68 s, drawn 1.55× its
    original size; no overshoot); two shockwaves, 18 rays and 30 sparks fire; a soft 1.5 % camera swell (no
    shake) and the purple flash land on the beat with the thump.
  - The hold that follows has a slow push-in, a glint sweeping the M (12.19–12.79) and three orbiting dots.
  - Caption words rise in 16ths from k12.5 (EN) and k13 (AR). VO3 "Marsad changes that." starts on k12.5.
- **S4, 13.169–20.190: the loop.**
  - The glow arc does one lap per bar.
  - The nodes land with their words: CONNECT on k16 (14.126), UNIFY on k17.5 (15.084), MONITOR on k19
    (16.041), DECIDE («قرّر») on k20 (16.680).
  - Caption "Know. Watch. Decide." on k22 (17.956), Arabic «اعرف. راقب. قرّر.» on k22.5.
  - VO4 in phrases: "Connect." on k16, "Unify." on k17.5, "Monitor… and decide." on k19.
  - VO5, one word a beat: "Know." on k22, "Watch." on k23, "Decide." on k24.
- **S5, 20.190–27.4: data model.**
  - Four source chips (CSV, XLSX, PDF, ODOO) step in by 16ths from k26.
  - Six graph objects step in by 16ths from k29 (22.424); five links draw on in 8ths from k30.5.
  - The Marsad hub (M at 180 px) lands on k33 (24.978); spokes follow in 16ths from k33.5.
  - Caption "Every system. One living model." on k33.5, Arabic on k34. VO6 starts on k28 (21.786).
  - Everything contracts at 26.85–27.4 as the camera zooms through into the app (k37).
- **S6, 27.4–34.4: Business Pulse (نبض الأعمال), the real page.**
  - The window arrives on k37 on «لا توجد توصيات بعد»; the hand comes in on k38 and clicks «توليد توصيات» on k39.
  - The three recommendations (the page captured listed) fade in on k39.25. The window pushes in on them
    (k40–k41.75) and the first is rimmed in violet (k42–k46).
  - Caption "Operational recommendations — from your own numbers." on k40.5, Arabic on k41. VO7 starts on k39
    (28.808).
- **S7, 34.4–41.6: Decisions (القرارات), the real page.**
  - The page cross-fades in at 34.4. The window pushes in on the decision a monitoring rule raised, rimmed in
    violet on k51.
  - "Marsad watches." on k50.5 (Arabic k51), with VO8 on k51 (36.467).
  - The hand clicks «موافقة» on k53: the app's confirm dialog. It clicks «تأكيد الموافقة» on k55 (39.021):
    «تم بنجاح» (the app holds it 2 s; here 1).
  - "You decide." on k55.5 (Arabic k56), with VO9 on k55.5.
  - The card approved and the counts 5 / 1 on k56.75, the card rimmed in green (k57–k59). Nothing runs after
    the approval.
- **S8, 41.6–48.4: shield.**
  - The core M appears on k59.25; six rings snap in on 8ths from k60 (42.212), with the six live layers.
  - Caption "Built with personal-data masking and an audit trail." on k62.5, Arabic on k63; the grid caption
    on k64.
  - VO10: "Built with personal-data masking," on k62.5, "and an audit trail." on k65.5.
- **S9, 48.4–55.617: Ask in Arabic, the app's own assistant.**
  - The heading lands on k70, the sub-line on k70.5 and the thread panel on k71.
  - The question types into the app's field from k72 (49.872), two letters a 32nd, and is sent on k74.75;
    «المساعد يفكّر…» on k75; the answer on k76.25; its sources lit on k77.5.
  - VO11: "Ask in Arabic." on k71, "The answer comes from your own data." on k76.5.
- **S10, 55.617–63: end card.**
  - The end card sits over a tilted wall of the app's pages, in dark mode.
  - The M lands on the drop (k81) with the flash and the bloom.
  - The wordmark and VO12 "Marsad." on k82; "One operational nervous system." on k83.5; the tagline on k84,
    Arabic on k84.5.
  - The CTA "Book your demo · احجز عرضك التجريبي · marsadnasl.com" lands on k86, then VO13 "Book your demo at
    marsad nasl dot com." on k86.5. The footer follows on k87.
  - The final camera punch is on k88. The film fades to white from 61.7 to 62.95.
- **Sound effects:** whooshes on the scene transitions, the riser and thump on the ignition, the riser and bloom
  on the drop; nothing on what happens inside a scene (the client's rule for campaign films, 2026-09-30).

## 7. What the client asked for (keep these decisions)

In order:

1. **Keep the video as it is and change the styling only.** TikTok motion-graphics references
   (@limitless.media_, @nucman.fx) were for style, not structure. A 9:16 cutdown with an EDL was proposed
   and **rejected**; ask before proposing a re-cut.
2. **Follow the new website UI and show its pages.** This produced the light theme, the rebuilt app pages
   in S5–S7 and S9, and the page wall in S10.
3. **Add a glowed purple styling** (the glow layer).
4. **Fit the supplied track** (SoundSurfer "Stylish") to the film. It was fitted with no time-stretch, and
   the SFX were retuned to D minor.
5. **Transitions aligned with the video and music:** the beat-locked camera moves.
6. **Remove the "THE PROBLEM" and "HOW IT WORKS" labels and make the Marsad logo bigger** (M at 180 px in
   the graph hub, 120 px in the shield core).
7. **"When the logo appears the transition looks static":** fixed with the S3 charge-up and ignition burst.
8. **Align the rhythm between the video and music:** everything on the grid, as in sections 5 and 6.
9. **"It is pulsing, don't make it like that":** all beat-synced pulsing was removed. Do not bring back
   background flashes, logo or node kicks, or breathing loops.
10. **Glass icons.** The client asked for glassy icons in the 54 s film (section 12), then **"apply the glass to
   the first video"**. The source tiles (S1, and the tiles flying into the charge in S3) and the S5 source
   chips are frosted glass: `GLASS(col)` in `film.html`, styles in `<style id="glass">`. The app pages keep
   the site's own styling.
11. **"Apply this to all other videos"** (2026-10-12, §18): v7 shows the real app's screens from the new front end
   (dark mode, sample data labelled) in S6/S7 and S9 and on the end's wall, follows the feature catalogue, and
   follows the client's later rules (calm motion, no overshoot, effects on the transitions only, "Book your demo"
   and marsadnasl.com at the end).

## 8. Audio pipeline

- **`audio_stems.py`** (run with `VO=1`; without it you get a version with no voice):
  - Synthesizes every SFX with numpy. The generation is deterministic (seeded).
  - The score block starts at `# ---------------- SFX score` and places everything with `vb(k)`.
  - `VO_PLAN` lists `(take, phrase indices, film time of the first syllable)`. Phrases are found
    automatically as parts of a take separated by at least 0.18 s of silence; cuts fall mid-gap with 8 ms
    fades.
  - A ducking envelope is computed from voice activity, and the stems are written as `stem_rh_{sfx,vo,duck}.npy`.
  - The file still contains an old synthesized music bed multiplied by 0; ignore it.
- **`mix_final.py <stem prefix> <out.wav>`** places the music as described in section 5 and mixes:
  - The music bed sits 8.5 dB under speech RMS and ducks by (1 − 0.66·duck) under the voice, which leaves
    speech about 12 dB above the bed.
  - The mix fades from 61.7 to 63 s and is peak-limited at 0.89.
- **Mastering:** `build.sh` runs a two-pass `loudnorm` to −14 LUFS / −1.5 dBTP.
- **Voice:** Kokoro v0.19 speaker 6 ("Michael") through sherpa-onnx. `tools/make_vo.py` has the exact line
  texts and time budgets, plus the model download. After regenerating a line, check that its `VO_PLAN`
  phrase indices still match.

## 9. Verification

- **v7** was rendered with `./build.sh` here: QA PASS (shake 0), −14.6 LUFS, −1.2 dBTP, 25.0 MB.
- **v6** was rendered with `./build.sh` here. Its audio master is byte-identical to v5's (same md5), and
  `pulse_check.py` still reads 1.0×. A per-frame glow scan of the glass tiles and chips shows no flicker.
- **This rebuild:** `./build.sh` in this folder reproduced v5 (compared on 2026-09-25).
  - The audio mix and master are byte-identical.
  - The frames are visually identical. 1,674 of 1,890 are byte-identical.
  - The other 216 differ only by Chromium anti-aliasing noise on edges. Most are off by under 25 levels
    out of 255 on a few hundred pixels.
  - The largest single case is 1,460 pixels along the end-card logo's edges, invisible side by side.
- **`python3 tools/pulse_check.py frames`** gives the median ratio of the frame change right after each
  beat to the change in surrounding frames. 1.0 means no pulsing; v4 measured 12×, v5 measures 1.0×.
- **`python3 tools/visual_sync.py frames`** gives the share of element onsets that start within one frame
  of an 8th note. It counts local changes only and excludes camera moves.
  - Results: v3 19% (chance is about 21%), v5 56%.
  - Most of the rest are 16th and 32nd-note sequences, exits, and a one-frame detection lag on small
    elements.
- **Chat upload limit:** files over 30 MB are rejected. `build.sh` raises the crf until the MP4 is under 29 MB.

## 10. Editing tips

- Edit `film.html` directly. Express times as `vbeat(k)`, `S16` and `S8` rather than seconds.
- Sound effects go on scene transitions only, at the transition's `vb(k)` in `audio_stems.py` (the client's rule:
  the UI makes no sound). Voice timing lives in `VO_PLAN`.
- Preview with `render_ab.js` stills. For small fixes, re-render only the affected frame range with
  `render_mb.js 4 film.html frames/film63-web-16x9 4 <from> <to>` and `tools/blend.py`, and re-run the mux line
  from `build.sh`.
- Keep entrances on `ez.dec` or `ez.emph`. Do not add beat-synced loops.
- Glass elements: build them with `GLASS(col)`, which adds four layers — `.gk` opaque lavender base, `.gb`
  colour glow, `.gp` frosted pane (`backdrop-filter`), `.gs` gloss. Keep the `.gk` base. Without it the pane's
  backdrop depends on Chromium's *backdrop root*: whenever the element fades (opacity < 1) or the camera's
  motion blur puts a filter on `#cam`, the pane frosts only the glow, which doubles, so the glass flickers
  between vivid and faint. The 54 s v2 had this flicker on its Know/Watch/Decide icons.

## 11. Delivered versions (all sent in chat; not stored in the repo)

| Version | What changed |
|---|---|
| `marsad-film-site-v1.mp4` | Light site edition with real pages. |
| `marsad-film-site-glow.mp4` | Purple glow layer. |
| `marsad-film-site-glow-music.mp4` | "Stylish" track fitted. |
| `marsad-film-final.mp4` | Beat-locked transitions. |
| `marsad-film-final-v2.mp4` | Labels removed, bigger M. |
| `marsad-film-final-v3.mp4` | Dynamic logo reveal (charge-up and ignition). |
| `marsad-film-final-v4.mp4` | Rhythm lock (had beat pulsing). |
| `marsad-film-final-v5.mp4` | Rhythm lock without pulsing. |
| `marsad-film-final-v6.mp4` | Glass source tiles and chips, as in the 54 s film. |
| v7 (`Videos/Marsad/Campaigns/`, 2026-10-12) | The real app's screens on the new front end, the catalogue's lines and sources, the calm rules, effects on the transitions only, motion blur. **Current.** |

Earlier explorations (a dark-glass style pass, four synthesized music samples) are superseded.


## 12. Second film: "Know. Watch. Decide." (54 s)

This is a rebuild of an older 54-second dark "space" cut. The client asked for:
- the new light website style, like the 63-second film;
- the **same script and captions**;
- the **same music track**;
- **no voiceover**: music and captions only;
- no pulsing, as in section 7;
- after v3: **"make the pace a little slower and remove the icons shaking"**. The client chose *same length,
  calmer motion* (not a longer cut with slowed music). See "Calm pace" below.

Delivered cuts:

| Version | What changed |
|---|---|
| `marsad-54s-v1.mp4` | First cut. |
| `marsad-54s-v2.mp4` | Glass icons: source tiles, file chips, Know/Watch/Decide icons, glass seal. |
| `marsad-54s-v3.mp4` | The "? SOURCE UNKNOWN · المصدر غير معروف" tag is one pill again (it rendered as three boxes), and the glass no longer flickers (the `.gk` base, section 10). The Know/Watch/Decide icons keep v2's richer glow (`.kwd .kwdIcon .gb` at 0.78). |
| `marsad-54s-v4.mp4` | Calm pace, no shaking (below). Same music, length and storyboard. |
| `marsad-54s-v5.mp4` | 2026-10-12 (§18): the app's real screens, the catalogue's story, motion blur. **Current.** |

- **Build:** `./build54.sh out/marsad-54s.mp4` takes about 15 minutes: motion blur (4 samples a frame, 16 on the
  fast moves listed in `FAST`), then QA.
- **Source:** `film54_src/` holds `style.css`, `body.html` and `scenes.js`. `make_film54.py` combines them with
  engine pieces copied from `film.html` (helpers, source tiles, background, camera) into `film54.html`. Edit
  `film54_src/`, then rebuild. Don't edit `film54.html` by hand. The glass helpers (`GLASS`, `shade`,
  `tileHTML`) come from `film.html`, so both films share one glass tile; the glass CSS is per film.
- **Music:** `fit/music54.m4a` is the original track, copied out of the old cut without re-encoding. It is
  normalised to −14 LUFS at build time.
- **Beat grid:** 95.96 BPM. Beat k falls at `0.03 + 0.62525·k` seconds, and a bar is 2.501 s. In the code:
  `vbeat(k)`, `kOf(t)`, `S16`, `S8`, `S32`.

  | Beats | Time (s) | Section |
  |---|---|---|
  | k0–k15 | 0–10 | Quiet intro |
  | k16–k47 | 10–30 | Drums (groove) |
  | k48–k79 | 30–50 | Breakdown, with a hit on k64 (40.05 s) |
  | k80 | 50.05 | Drums return |
  | — | 52.4–54 | Fade |
- **Storyboard.** Each caption holds for 2 bars.

  | Time (s) | Caption | Scene |
  |---|---|---|
  | 0–5 | "Where did this number come from?" | A Q3 sales number (4,812,450) counts up, one value a frame, then a "source unknown" tag appears |
  | 5–10 | "Your data is everywhere." | The number shatters into 8 sources and 4 files; they land in the app's Projects page on 16ths (the files' rows, the departments and projects they feed lit) |
  | 10–15 | "Ask. See where it comes from." | The app's assistant: the question typed into its field on 32nds, «المساعد يفكّر…», its answer (1,247 invoices in Odoo, the uploaded file) with its three sources lit |
  | 15–20 | "It watches for you." | The monitoring rules: «مخزون منخفض — فرع الرياض» rimmed; its alert comes out of the bell |
  | 20–25 | "Decide. With its reasons." | The decision the rule raised; «موافقة» (k37), the confirm dialog with its reason field, «تأكيد الموافقة» (k40), «تم بنجاح» |
  | 25–30 | "Sealed. In its passport." | The card approved (5 / 1), «جواز القرار» (k44.5), the passport, its seal lit |
  | 30–35 | "And much more." | The window recedes into the wall of the app's pages |
  | 35–40 | "Know. Watch. Decide." | One word per 2 beats (k56, k58, k60); the words converge into the logo |
  | 40–54 | — | Logo ignition on k64 (it slows into its size), then wordmark, tagline, marsadnasl.com (k74) and "Book your demo · احجز عرضك التجريبي" (k76), held 3.5 s before the fade |
- **Focus track:** `FOCUS` in `scenes.js` pushes the app window in on the key moments, so the small UI text
  stays readable. A white band behind the captions keeps them legible over the zoomed window.
- **Calm pace (v4).** Keep these when editing:
  - No shaking: no `shake` camera moves, no rotation lean, no wiggles, no bobbing (the sources drift outward in a
    straight line), no overshoot (since v5 the logo slows into its size; v4's went 4% past, then settled).
  - No beat cuts in the camera: the zoom-through (k16), page nudges (k24, k32) and zoom-out (k48) jumped the
    zoom or position on the beat and were removed. The window's own grow/recede and 0.55 s page cross-fades
    carry those moments. Only the `rise` into Know/Watch/Decide keeps a cut, at a moment with nothing on screen.
  - Punches are small (1–2%) and swell in over 0.25 s (`at:0.25`; `camState` in `film.html` takes an optional
    `at`, default 0.05 s, so the 63 s film is unchanged).
  - Entrances run 0.6–1.0 s on `ez.dec`; no `ez.emph` pops. Focus glides take 1.6 beats (1 s) or more since v5.
  - Measured on the camera path (point 500 px from centre): rotation 0 (v3: ±0.8° with 29 reversals), peak
    speed 68 px/frame (v3: 162), frames with a jolt over 3 px 31 (v3: 107).

## 13. Third film: the Monitor film (13 s)

The film lives in `films/monitor/`, and its `README.md` covers the shot list, the build, the cuts, the music, and the
placeholders to replace before release. It is code-rendered with motion blur (`render.js` + `blend.py`) and has an
original score (`audio.py`).

Delivered versions:

- **v1**: the 9:16 Arabic master with the organic end card, plus stills of the organic and paid end cards (2026-09-25).
  Next, once the master is approved: 16:9 and 1:1 recompositions, the 6 s bumper, the English cut, and the paid cut.
- **v2** (2026-10-11, §18): every screen is the real app (`app/capture.js` → `pages/`), the Coffee film's story cut to
  13 s, with English and Arabic captions, effects on the transitions only and the "Book your demo" end. The English
  cuts are gone (every line is bilingual).

## 14. New campaign films (from 2026-09-28)

New brand and launch ads are no longer hand-built pages like `film.html` or `film54_src/`. They are built on the demo
engine, which already has the films' look, real app pages, the current end card, motion blur, review stills, the
edge checker and QA. Follow the `marsad-campaign` skill (`.claude/skills/marsad-campaign/`).

**Since 2026-09-30 the skill is based on the client's two approved films,** at their request ("i want it based on the
last two video the 48 second and the last one"): the 48 s film (`style-jupiter`) and the ontology film
(`ontology-main-theme`). It teaches Marsad's main theme (the look's values and code, the shots grammar and the
one-camera drawing, pages and parts in 3D, the funk track's tested edits for 30, 44, 48 and 60 s, whooshes on the
transitions only, the capsule end), keeps the client's rules and the quality bar, and ships a starter film
(`assets/starter/`: 30 s in the theme, builds as is). The older films in this section are history: use their looks
only when the client asks for them. The skill's earlier references (the 63 s film's anatomy, `fit/stylish.mp3`'s map,
the launch-style notes) are in git history up to commit 3c931dd.

- A film is a folder `films/<slug>/` with `film.json` (title, duration, `"formats": ["16x9"]`, music, and optional
  `vo` and `sfx`) and `film.js` (the timeline). `./build_demo.sh <slug>` builds it like a demo.
- `films/kit/` gives every film the eight famous source tiles (as in section 7's glass request), the Marsad mark and
  a big statement style. The engine adds `M.layer()` for scenes outside the app window and `M.punch()` (at most 2%).
- `tools/film_audio.py` speaks the voiceover with Kokoro "Michael" (the model folder `kokoro-en-v0_19/` is
  downloaded as in `tools/make_vo.py` and gitignored), places synthesized effects from `tools/sfx.py` on beats,
  ducks the music under the voice, limits the voice's consonant peaks, and normalises the whole mix to −14 LUFS /
  −2 dBTP (under −1 dBTP after AAC; `tools/qa.py` checks it on the MP4).
- `tools/sfx.py`'s `bloom` fades its chord; the copy in `audio_stems.py` (this film's) still stops dead at 57.8 s.

Films made this way:

| Film | Length | Notes |
|---|---|---|
| [`brand-together-30`](films/brand-together-30/film.js) | 30 s, 16:9 | The skill's test run and worked example (2026-09-28): the famous sources gather and connect into the mark, which flies into the app window's logo; Business Pulse, then Decisions approved in one click; the end card on the drop of "Stylish" (song beat 44 onwards). English voiceover (Michael), EN/AR captions, 16 effects. QA PASS, −14.1 LUFS, −1.8 dBTP. **Since 2026-10-11** on the new front end with the catalogue's fixes (§18): the catalogue's sources, "Marsad watches. You decide." for "Act on them in one click.", the app's own approve steps, effects on the transitions only (6). **To confirm with the client before use:** the new caption and voice copy, the staging (recommendations arriving, the spotlight, the mark flying into the logo), the end-card tagline, and the music licence for paid use |
| [`coffee-story-45`](films/coffee-story-45/film.js) | 45 s, 16:9 | "The story of one coffee" (2026-09-28), chosen from a brainstorm grounded in the Marsad User Manual v1.0: one product's object card; its links (order, customer, invoice, warehouse); orders taking its stock below its limit; the alert going out in the app, by email and on WhatsApp; the in-app alert flying into the window's bell; Decisions approved in one click; the product's history, kept 7 years; the end card on the drop of "Stylish" (song beat 20 onwards) with the tagline "Every product has a story. Marsad knows all of it." Captions only (EN/AR), 25 effects. QA PASS, −14.1 LUFS, −1.6 dBTP. **To confirm with the client before use:** the object card, links, order stream, alert chips and history card are film-space renderings of the manual's concepts, not app screens; the sample data (stock 240, limit 200, orders SO-4822 to SO-4829, the times, the approver shown as a role); the "Has invoice" link name; the bell badge 3 → 4; the callout's words; the new captions and tagline; and the music licence for paid use |
| [`coffee-launch`](films/coffee-launch/film.js) | 48 s, 16:9 | "The story of one coffee", launch cut (2026-09-28): the coffee story rebuilt in the grammar of the client's launch-video references (notes.apoorv.xyz/launch-videos, above all azatsol's omnipair and Logan K's AI Studio films; the notes were the campaign skill's `references/launch-style.md`, in git history up to commit 3c931dd). A dark purple mesh stage, kinetic bilingual type, the app's parts floating in 3D with glowing edges, a zoom-through from the card to its stock, one big cursor click on «موافقة», a logo and URL end card. New CC0 music: HoliznaCC0 "Movement" (96.67 BPM), cut to the picture with `edit`: its two-beat silence under "Every product has a story.", the logo on the hit after it. CC0 UI sounds (uisfx glass and cinematic), tuned to C minor. Credits in `fit/CREDITS.md`. QA PASS, −15.1 LUFS, −2.1 dBTP. **Since 2026-10-11** the real app's screens and the catalogue's fixes, and effects on the scene changes only (§18). **To confirm with the client before use:** the dark stage (a departure from the light house style), the invented sample data and renderings shared with `coffee-story-45`, the new lines ("One living model." is the 63 s film's), and that the new music suits them |
| [`film63-launch`](films/film63-launch/film.js) | 63 s, 16:9 | The 63 s launch film ("the first video", `film.html` v6), launch cut (2026-09-28): the same story and lines rebuilt in the launch-video grammar, as `coffee-launch` did for the coffee story. The eight famous source tiles scatter in depth; a team chat waits for an answer (a dull card, no glow); the tiles fly into the Marsad mark as the groove starts, and the camera flies through the mark's V; Connect, Unify, Monitor, Act; the Knowledge Map's objects and links build on a turning plane around the mark; Business Pulse's three recommendations, closing in on «مبني على بياناتك»; the Decisions counters and card with one click on «موافقة» (approved 0 → 1); the six defence layers; the Assistant answering an Arabic question from the data; "One operational nervous system." through the music's two-beat silence; the logo on the hit after it (55.9 s), marsadnasl.com and "Book your demo". No voiceover: the lines are on screen. Music: HoliznaCC0 "Movement" (CC0), `edit` `[[16, 96], [128, 150]]`. **v3 (current):** v1's picture and music, with sound effects only on the scene transitions (the client's rule): v1's own swipes and its two cinematic hits (the mark, the logo), plus the same swipe on the other scene changes, 11 in all; the UI makes no sound. QA PASS, −14.9 LUFS, −2.1 dBTP. v1 had 60 UI sound hits. **v4 (2026-10-11):** the brand film's fixes and the real app's screens (§18). v2 tried Koi-discovery "Oxforf by Night" (CC0, `stops`, synthesized `air` whooshes, 64.5 s); the client went back to "Movement". **To confirm with the client before use:** the dark stage (a departure from the light house style); the voiceover left out; the call to action updated from the original's "Request a demo · nasl-tech.com" to "Book your demo · marsadnasl.com"; the English sub-line "The answer comes from your original data." (the original's) with a new Arabic line «الإجابة من بياناتك الأصلية.»; Western digits in the answer (8.2%); the new staging (the tiles flying into the mark, the sources docking around the model, the carousel into Decisions); and the renderings kept from the 63 s film (the team chat, the question and its answer, the six layers) |
| [`style-lovable`](films/style-lovable/film.js) | 28.6 s, 16:9 | Style sample (2026-09-28): the client asked to see the film in the styles of two more launch-video references before anything is applied to the 63 s film. This one tells the 63 s film's story in the grammar of Lovable's launch video (`02_Lovable.mp4`): a vivid gradient from black through blue and magenta to orange; the sources Marsad takes in flying past in depth; a big dark prompt card whose Arabic question types in bold, its newest word in a gradient, with the English under it; a white cartoon hand that clicks send; the assistant's thread in close-up on lavender, «المساعد يفكّر…» then its answer with its sources lit; "Built on your data."; the Decisions counters and card, the hand on «موافقة», the app's confirm dialog, «تأكيد الموافقة», «تم بنجاح», the card approved and the counts 6 → 5 and 0 → 1; "Every system." / "One living model."; nine of the app's pages flying into a 3D collage; the white logo, small in the music's silence and big on the hit, then marsadnasl.com and "Book your demo · احجز عرضك التجريبي". **v2 (2026-10-12, "apply this to all other videos", §18):** every screen is the real app's, from the new bilingual front end in dark mode with sample data, labelled (`films/style-jupiter/pages/`, `films/app-pages/pages/`); the answer creates nothing and nothing runs after the approval. Music: "Movement", `edit` `[[24, 58], [134, 146]]`; 8 effects, transitions only. QA PASS (shake 0), −14.8 LUFS, −2.6 dBTP, 7.9 MB. After a full build, `python3 tools/fast_ranges.py style-lovable --run` renders its fast moves again with 16 blur samples. **Renderings to confirm:** the dark prompt card (the Assistant's input restyled as the reference's card) with an "Odoo" source chip, the hand cursor and the mark shown in white |
| [`style-jupiter`](films/style-jupiter/film.js) | 48.0 s, 16:9 | The brand film in the main theme ("Marsad Platform - Brand Film, Main Theme"; style sample of 2026-09-28, with `style-lovable`): the Marsad film in the grammar of Jupiter Exchange's launch video (`03_JupiterExchange.mp4`). Near-black with drifting dust; big lenses with dark bodies and bright rims (Jupiter's navy-teal-lime recoloured to Marsad's indigo, violet, magenta and pink); medium-weight white type with grey and gradient words. **v3 (current, 2026-10-02)**, at the client's request ("Use the real front end for this video"; §17): every app screen is the client's real front end in dark mode with sample data (`app/capture.js` → `pages/`), and the film follows the catalogue. The screens come from the new bilingual front end in its MARSAD × Fusion look, in Arabic (the client sent it the same evening: "This the new front end edit the video to it"). The source tiles (Odoo, Excel, Google Drive, WhatsApp, PDF, CSV, DOCX, ZIP) and the company's files adrift among three lenses, "Your company's data is everywhere."; the lenses turn grey and a team chat waits; the tiles and files fly into the centre, the mark lands on the groove (k16) and a lens bursts out of it, with orbits, "Marsad / changes that."; Connect · Unify · Monitor · Decide lit one by one over a horizon, "Know. Watch. Decide."; the tiles on a carousel under a glowing dome rise into it and the Knowledge Map's objects and links turn around the mark, "Every system." / "One living model."; the real Business Pulse page in perspective, "Operational recommendations"; on a white lens its first recommendation opened with its numbers, «مبني على بياناتك» glowing, "From your own numbers."; the real Decisions counters and card, the cursor presses «موافقة», «تأكيد الموافقة» («تم بنجاح»; the card reads «موافق», 6/0 → 5/1, glowing green), then «جواز القرار» opens the passport with its green seal, "Marsad watches. You decide."; six defence rings with live layers, "Built with personal-data masking and an audit trail."; «بالعربية» huge, then the real assistant: the question typed, «المساعد يفكّر…», the answer with its sources glowing, "The answer comes from your original data."; "One operational nervous system." through the track's break. On the hit a wide glowing capsule blooms round "Book your demo." and shrinks into the marsadnasl.com capsule under the mark. Music: the client's track, lightbeatsmusic "Joyful Rhythm Walk Funk" (Pixabay 513936, `fit/lightbeats-joyful-rhythm-walk-funk.mp3`, 115 BPM), `edit` `[[0, 48], [64, 80], [48, 64], [64, 76]]` (92 beats): the intro, groove A from k16 (the mark lands), groove B from k48 (Decisions), then groove A's last phrase ending in the track's own one-bar break (k76–79) and the hit on k80 for the end. Every new event (the confirm on k50, «تم بنجاح» k52, the approval k53, the passport k54, «المساعد يفكّر…» k69, the answer k70, the sources k71) sits on a kick (measured 15–25 ms after the grid line, inside one frame). Effects on four transitions only: synthesized whooshes (`swoosh`, tools/sfx.py) into the mark's landing (k16), the Business Pulse flyover (k38), the shield (k56) and the end (k80), with the two cinematic hits on the mark and the end, re-tuned to the track's key (D# minor). `sfx_level` −23. QA PASS (pulse 0.99×, shake 0), −14.0 LUFS, −2.8 dBTP; 1080p, 12.2 MB. Frames 238–299, 372–380, 435–443, 500–568, 591–599, 670–685, 748–756, 842–855, 873–881, 998–1006, 1030–1038, 1076–1084, 1155–1163 and 1249–1257 (the logo burst and the mark's move, the tiles' flight, the carousel rising into the dome, the passport rising, the question sent, and the hard cuts) are rendered with 16 blur samples; after a full rebuild, redo them with `tools/fast_ranges.py style-jupiter --run --ranges` and that list. Earlier: v2 on rebuilt site-kit pages (commit f6d2bc2; its catalogue conflicts are listed in that version of `Videos/README.md`), cuts on "Movement" (53.4 s, 7bb6155) and the funk track at 60.5 s (add0cec); v1 (28.6 s) is 80af6f8. **To confirm:** the new lines ("Operational recommendations", the shield line and its Arabic, the six layer names, "Decide" in the loop), the dark stage, and the renderings kept from the 63 s film (the team chat, the six layers, the tiles flying into the mark) |
| [`ontology-30`](films/ontology-30/film.js) | 29.7 s, 16:9 | Campaign film about the ontology (2026-09-28): the client asked for 30 s at most and allowed another style. It uses the grammar of Figma's launch video (`10_figma.mp4`): a lavender canvas with the Knowledge Map's dot grid; headlines typed at the top left, the newest word in Marsad's purple; a black arrow cursor, a marquee, selection boxes with square handles; the app's object types as coloured name tags. Story: the app's sample records (invoices INV-10477 and INV-10482, the customers متاجر الواحة and مؤسسة الريان التجارية, an invoice line, the WhatsApp note «الفاتورة تأخرت أسبوعًا») lie scattered with the company's files, "Your company's data is everywhere." The cursor drags a marquee over them on the groove (k8). They straighten and each gets its type (عميل Customer, فاتورة Invoice, بند فاتورة Invoice line, ملاحظة Note) in the app's type colours, "Marsad turns records into objects." They tidy into place and typed links draw between them with their names (يذكر · mentions, صادرة إلى · billed_to, تحتوي بند · has_line), "Every link has a meaning." On white, one customer is lit and the rest dim. A double-click sends lights out along its links to the WhatsApp note and the Odoo invoice, "Start from any object. Follow its links." On Marsad's purple, the Knowledge Map's seven types and six links form, and Odoo, WhatsApp and invoices_q3.xlsx connect to them, "Every system. One living model." The end is black, in the track's break: "Meet the Marsad ontology." in a selection box. On the hit (k48) the selection moves to the logo, then marsadnasl.com and "Book your demo" follow, with the cursor resting on it. Music: the client's funk track, `edit` `[[8, 48], [56, 73]]` (57 beats): the intro's second half, groove A from k8, and the bar whose hats rise into the track's own break (k44–47) before groove B's hit (k48). Effects on three transitions: whooshes on the turn (with `cinematic-start-dsm`), on the cut to the model, and into the logo (with `cinematic-wake-dsm`). QA PASS, −14.0 LUFS, −2.9 dBTP. Frames 125–202, 254–278, 382–451, 552–623, 751–772 and 786–814 (the marquee, the tidy-up, the cursor in the follow shot, the sources' flight, the end's selection and cursor) are rendered with 16 blur samples; redo them after a full rebuild. **Renderings to confirm:** the record cards (the app's sample data laid out as cards, amounts in Western digits, where the app shows ١٢٬٤٥٠); the marquee, selections and tags; the double-click lighting the links; the sources flying into the model; "Meet the Marsad ontology." as the end line. The Knowledge Map's seven types and link labels are the site kit's older page; the current page (demos/ontology-walkthrough) shows the client's own workspace types |
| [`ontology-foundry`](films/ontology-foundry/film.js) | 29.7 s, 16:9 | The ontology film, second style (2026-09-28). After the Figma cut (`ontology-30`), the client sent two more references: Palantir Foundry's ontology animation (the hero of palantir.com/platforms/foundry) and "Ringwriter" by Edoardo Lunardi (shared by @kombaiselects). Same music, edit and landmarks as `ontology-30`. The opening follows Ringwriter: on a charcoal canvas, rings of icons of the company's data build out, turn and spin into the centre, "Your company's data is everywhere." At the client's request the rings carry icons instead of words. They are the drawing's own isometric icons, light on dark: Odoo's database, WhatsApp, spreadsheets and PDFs, invoices, invoice lines, customers, products, employees, cities, notes. The first cut, with words, is commit 2449aa3. On the groove it cuts to Foundry's grammar: a white frame (the mark and a turned label in a side strip, titles typed into a box at the bottom left) round a light canvas with a perspective line drawing. There are three tiers of plates with hatched edges and bundles of dashed cables flowing between them. The bottom tier is the sources (Odoo, WhatsApp, the company's files), "Connect your sources." The ontology plate holds the seven object types as isometric icons on pads, with their six links named on pills and a floating card for the WhatsApp note (customer متاجر الواحة, source WhatsApp), "Unify them in one ontology." The top tier is the app's own pages on plates (Business Pulse, Decisions, Assistant); the restock action rises from Product to Decisions, then "Action executed · PO-2291", "Monitor and act." The camera then pulls back to the whole stack, "Every system. One living model." In the break the drawing fades; "Meet the Marsad ontology."; the logo lands on the hit, then marsadnasl.com and "Book your demo". Effects on three transitions (the cut to the drawing, the pull-back, the logo). QA PASS, −14.0 LUFS, −2.8 dBTP. Frames 104–125, 233–267, 359–392, 410–435 and 488–529 (the spin, the two cranes, the action, the pull-back) are rendered with 16 blur samples; redo them after a full rebuild. **Renderings to confirm:** the rings of icons; the tiered drawing (sources, ontology, pages: how Marsad works, drawn); the isometric icons; the note's card layout; the cables; the action's pill ("إعادة التوريد · Restock") and its path. The Knowledge Map's types and link labels are the site kit's older page |
| [`ontology-main-theme`](films/ontology-main-theme/film.js) | 29.7 s, 16:9 | The ontology film in Marsad's main theme (2026-09-28). The client asked for "marsad main theme, fonts color and everything" and named it: "the theme of 48 second video is good" (`style-jupiter`). It keeps the ontology film's story, timing and drawing (`ontology-foundry`) in the 48 s film's look: near-black with dust, lenses with violet-to-pink rims, white Inter type blurring in with gradient words and the Arabic under it, glowing rims and chips, and the capsule end. The opening is rings of icons of the company's data glowing between two lenses, "Your company's data is everywhere." They spin into the centre and a lens bursts out of it (k8). Inside it is the drawing, in dark violet glass with glowing rims: sources with Odoo, WhatsApp and the company's files, "Connect your sources." Then the ontology, its types standing on small lenses with their named links glowing, and the WhatsApp note as the app's search shows it, "Unify them in one ontology." Then the app's pages, lying on the top tier, stand up as glass slabs in an arc (a bezel with a glowing rim, thickness, a reflection on the plate) while the camera circles them; their real parts float out of them (the page's own pixels, with empty slots left behind), and when the restock action rises from Product to Decisions, the page's own "Action executed · PO-2291" card lifts out glowing green, "Monitor and act." (The client saw the pages lying flat and asked to "make this 3d", 2026-09-28; the recipe is in the campaign skill's `references/depth-and-3d.md`, level 3.) Then the whole stack over a glowing horizon, "Every system. One living model.", and "Meet the Marsad ontology." through the break. The 48 s film's capsule end lands on the hit. Music and edit as the other ontology cuts; effects on three transitions (the burst with the cinematic hit, the pull-back, the end with the hit). QA PASS, −14.0 LUFS. Frames 104–153, 233–267, 359–435, 488–529, 750–768 and 793–820 (the spin and the burst, the cranes, the pages standing up and the action, the pull-back, the capsule) are rendered with 16 blur samples; redo them after a full rebuild. **Since 2026-10-11** the real app's pages and the catalogue's fixes (§18). **Renderings to confirm:** as `ontology-foundry` (the rings of icons, the tiered drawing, the icons, the cables, the action's pill), plus the lens pads, the glass slabs and their reflections, and the empty places the floating parts leave in the pages (`films/ontology-main-theme/pages/*-base.png`: the pages with those parts hidden) |
| [`pulse-30`](films/pulse-30/film.js) | 29.7 s, 16:9 | Business Pulse (2026-09-30), the first film made with the rebased campaign skill ("make 30 second video with the skill for the business pulse"), from its starter, in the shots grammar. The company's numbers, small charts and files adrift in depth between three grey lenses, the numbers changing, "Your numbers change every day."; they fly into the centre, the mark lands on the groove and a violet lens bursts out of it, the numbers now glowing on its orbits, "Marsad reads them for you."; the Business Pulse page rises flat, the cursor clicks «توليد توصيات», the three recommendations fly into the page and float out of it as it tilts, "Recommendations from your own numbers."; the three recommendations as cards in 3D under a dome, each one's tag lifting out as its word lands, "Your products. Your branches. Your stock."; on a bright lens the slow-movers recommendation, its «مبني على بياناتك» pill lifting out green, "Computed from your data. Nothing made up." (the page's own claim); "Meet Business Pulse." through the break; the capsule end. Funk track, 30 s edit; whooshes on the turn (with `cinematic-start-dsm`), the cards swinging in (k24) and the end (with `cinematic-wake-dsm`). QA PASS. **Since 2026-10-11** the page, its button and its three recommendations are the real app's (the new bilingual front end in dark mode, `app/capture.js` → `pages/`; see §18). Frames 0–7, 124–146, 247–255, 372–380, 497–505, 623–631 and 748–756 (the fast moves `tools/fast_ranges.py` finds) are rendered with 16 blur samples; redo them after a full rebuild (`tools/fast_ranges.py pulse-30 --run`). **To confirm:** the five new lines; the metric chips' numbers and the small charts in the hook (invented sample data); the page between the click and the cards (the list with its cards out); the empty places the lifted chips leave; the glowing numbers on the orbits |
| [`whatif-38`](films/whatif-38/film.js) | 30.0 s, 16:9, 1080p | What-if on a rule (2026-10-01). The client asked for "a video of What-if on a rule and Compare what should happen with what did together … stick with marsad theme", sent a TikTok concept ad for the pace, and chose a fast campaign film; then sent music three times ("Use this music"; "Use this and make 1080p videos from now on"; "Use this"), then asked to "Resync the beat and fix the rhyme with the transition and overall video". Compare («مطابقة مجموعتين») is switched off in the feature catalogue ("Don't film yet"), so the client chose What-if only for now. The first campaign film on the app's real screens: the rules page «قواعد المراقبة» and its «ماذا لو…» panel in dark mode, captured with sample data at 5× by `tools/app_shot.js` (`films/whatif-38/app/capture.js`) and placed in 3D as plates drawn at the size they show. Shots: the rules page's own rows and a rule's numbers adrift, grey, "What if the number changes?"; the mark lands on the track's first boom and a violet lens bursts out, "Marsad lets you try it first."; the rules page rises, the cursor clicks the overdue-invoices rule's flask («ماذا لو…»), the app's panel opens and lifts out, "Open What-if on a rule."; the panel, close: 25000 typed digit by digit, «احسب», the app's two results, "Try a different number."; the two results float out side by side (today: «لا شيء يستدعي قرارًا», 0; assumed: «سيُنشئ قرارًا», 14), "Today vs. your what-if."; on a bright lens the panel's «لا يُحفظ شيء» line and the «افتراضي — غير مسجَّل» badge lift out, "Nothing saved. Nothing changed."; "Marsad watches. You decide." (the catalogue's end line) through the break; the capsule end. Music: the client's third track, Alex Grohl "Electronic Stylish Rock" (Pixabay, `fit/alexgrohl-electronic-stylish-rock.mp3`), 139.99 BPM, 111 s (earlier cuts: "Midnight Drift (slowed)", 37.9 s; MoodMode's track, 35.0 s, 4K; verclub_music's, 32.3 s). `downbeat` 0.902: beat 1 of a bar, where the kick is strongest (`beats.py`'s first beat, 0.052, is beat 3). The first cut on this track counted bars from 0.045, so its cuts and big hits fell on the crashes, two beats after the booms that start each section (kick and bass, the loudest beats). Resynced: `edit` `[[24, 72], [160, 182]]` puts the bass dropping out and the hats rising under the hook as the numbers fly in, the first boom on the turn (k8, its crash on k10), every cut on a bar's downbeat (the panel and the proof on new phrases), the second section's two beats without kick or bass at the end of the break, and the boom into the last section on the end (k56, its crash on k58) with its groove fading out (2 s). The moments inside the shots land on downbeats too: the panel opens on k20 and the results appear on k28 (each press 0.2 s before), the what-if card glows on k36, the note and badge lift on k44. The song's own ending rings out too long for an end card. At 140 BPM each 8-beat shot is 3.4 s: the hook's line runs k0–7 and the turn's from k9 (the mark rises from k8.5, in 0.6 s) to hold 3 s. `true_peak` −3. Whooshes on k8, k32 and k56, no cinematic hits. QA PASS, −13.9 LUFS, −2.9 dBTP, 1080p; checked in the MP4: every cut on its bar's loudest kick, the turn and the end on the two booms. The 16-sample ranges: frames 0–7, 101–124, 202–210, 305–313, 357–365, 408–416, 511–519, 614–622 and 717–725 (the hook's first frames, the flight into the mark, the cuts to the page and the panel, the results appearing, the cuts to the results, the proof and the break, and the capsule). **To confirm:** the track's licence on its Pixabay page (music 15045; Pixabay answers 403 to the build container); the sample rules and the projection (25000; today 0 affected, assumed 14); the hook's number chips (invented values); the new lines; the technical field name amount_residual and the English scenario text the panel shows small (the app's own). 2026-10-11: captured again from the new bilingual front end and its parts drawn square (§18); QA PASS, −13.9 LUFS, −2.9 dBTP, 6.9 MB |
| [`marsad-how-it-works`](films/marsad-how-it-works/film.js) | 60.5 s, 16:9, 1080p | "How Marsad works" (2026-12-20), in the main theme ("Marsad Platform - Campaign Film, How It Works (60s, 16x9)"; spec `docs/superpowers/specs/2026-12-20-marsad-how-it-works-design.md`). **Story:** "Your company's data is everywhere." (source tiles and files adrift, k0–10); a grey team chat waits with its clock, «وين وصل مخزون فرع الرياض؟» (k10–24), "When you need a quick answer, your system makes you wait."; the gather and the mark lands (k24), "Marsad / changes that." («مرصد يغيّر المعادلة.»); five chapters under a step strip (Connect «الربط», Watch «المراقبة», Recommend «التوصية», Approve «الموافقة», Seal «الختم»), a thread and a light joining them: 1 "Odoo, your files, your chats. One map." (k32–44), 2 "You set the rules. Marsad watches." (k44–56), 3 "What Marsad finds becomes a decision. With its evidence." (k56–70), 4 "Approve or reject. Your call." (k70–84), 5 "Every decision, sealed in its Decision Passport." (k84–96); the breath "Marsad watches. You decide." (k96–104); the capsule end with "Book your demo · احجز عرضك التجريبي", marsadnasl.com and the footer (k104–116, the 48 s film's end). "Sample data · بيانات تجريبية" is on screen through the app shots. **Edit:** the client's track, lightbeatsmusic "Joyful Rhythm Walk Funk" (115 BPM), `edit` `[[0,16],[8,16],[16,48],[64,96],[48,64],[64,76]]`, `fade_out` 2.4, `true_peak` −3, never stretched; film beat k is at k × 60/115 s. **Cues:** six `sfx` at `sfx_level` −23: whoosh and cinematic start on the mark (k24), a whoosh on the decision card's lift (k57), a whoosh on the passport's rise (k87), whoosh and cinematic wake on the end (k104); nothing on clicks, typing, chips, the strip or the thread; no voice. **QA** (final render, after the fix wave of commit 7813138): PASS, pulse 1.01× on 114 beats, shake 0, −14.0 LUFS, −2.8 dBTP, 1815 frames, 16.9 MB (16,930,328 bytes). **16-sample frames** (28 ranges, 448 frames, end excluded, from `tools/fast_ranges.py` plus a scan of every move at ≥ 30 px/frame): 360-396,409-424,497-517,522-527,591-610,624-629,632-638,659-673,674-682,685-705,708-718,779-802,847-870,873-897,898-906,967-975,1066-1089,1100-1135,1186-1194,1235-1241,1285-1308,1311-1354,1362-1369,1405-1413,1472-1496,1499-1507,1624-1637,1674-1680; after a full rebuild, redo them with `python3 tools/fast_ranges.py marsad-how-it-works --ranges "<that list>" --run`. **Renderings** (spec §5.8; the rest is the real app's screens): the source tiles and file chips adrift, the grey team chat and its question, the gather, the lenses, dust and orbits, the step strip and its light, the thread, the outlines on the map and on the evidence, the cursor, the capsule. **Since the first cut:** the final review's fixes (7813138): the strip no longer runs over page text in chapters 3 and 5 (a bottom fade, the passport smaller), chapters 4 and 5 rise gently onto their buttons with the thread fading in step, a slow push on the long still shots, the past steps keep their edge through the k96 cut, the strip's light starts where the thread lands, and the end's haze is back. **To confirm:** the new lines and the strip's words, the team chat's question, the renderings, and "Book your demo" with marsadnasl.com before any paid release. **Known minor, offered to the client:** in chapter 3's first shot the Jeddah card still shows dimly under the step strip (about 31–32 s, frames 930–960). |
| [`marsad-teaser-observatory`](films/marsad-teaser-observatory/film.js) | 15 s, 9:16 + 16:9, 1080p | "The Observatory" teaser (2026-12-20), no UI, in the main theme ("Marsad Platform - Teaser, The Observatory (15s, 9x16)" and "(15s, 16x9)"; spec `docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md`; build decisions and open minor items in `films/marsad-teaser-observatory/DECISIONS.md`; the plan's music block and timing table describe the earlier Lily J track, this row the film as it is). **Story:** a real night sky fades in from 0.1 to 1.8 s, and the camera moves slowly in towards the odd light the whole time (the client's change on 21 December, «شف هذا كيف واقعي», option 1 of three: the same story in a real sky like their second reference): about 8,000 fine stars, the Milky Way and a faint purple aurora as two cloud walls either side of a channel of open sky stay put, while 234 white lights, two or three globular star clusters (three in 16:9, two in 9:16) and fine dust stream straight out from the odd light, the nearer the faster, never over 2.5 px a frame; the night is near black (median luma about 11, the reference's 9), the aurora much fainter (0.24 to 0.36, its faint veil cut to black). Over it the company's data as glowing stars (the client's change, «غير هذي وخلها نجوم مضيئة», which replaced the clip-style streaks, shelves and columns): 110 in 16:9 and 90 in 9:16, white or blue-white cores in a soft bloom, spikes on a few of the brightest, twinkling slowly and glinting off the beat, coming in with the camera, clear of the odd light, the web, the clusters and the mark; one light blinks out of step from 3.0 to 6.6 s, in pairs three beats apart (never at the same place in the bar), and flares in a thin cross that rises and peaks with each blink, off the beat; a real shooting star (the client's change on 22 December, with a photograph of a meteor: «حط الشهاب واقعي بعد، وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه أشياء مثل الأنمي كذا هاله»; on 21 December «ابغى اغير الدائره اخليها شهاب» had made the ring of light that used to catch the light a shooting star, and «بنفسجي» its colours Marsad's) crosses the sky from beyond the top left from 3.9 s on one straight line at one speed (about 15 px a frame), brightening over its first second as a meteor does, a white head in a soft glow with a thin train that tapers and cools from white to lavender and is gone 1.5 s behind it; the camera, turned towards its way in, turns with it (the client's «الكاميرا تمشي مع الشهاب») and comes to rest as it goes out in the light at 7.3 s with a small soft flare (no burst, ring or halo); then the ontology (the client's change, «وابغاك توضح ال ontology والترابط إذا مرصد شاف التغيير», shaped on 22 December by «نجوم تترابط بلينك ريليشنز، ومو لازم إنك تقفل الدائرة»): on the breakdown at 7.7 s four stars grow out of the light one after another, then on the bass return at 9.20 s five out of those and four out of them, each easing out of the star before it with a thin white link back to it, small stars along the first two generations' links: an open tree of 13 stars, uneven round the light, with no loop, no crossing and no straight line through the light, whole by 10.3 s; on the strongest kick at 10.7 s it goes back into the light, the outer stars first, and the light becomes the mark (no overshoot, no punch), which holds alone from 11.3 s to the last frame. No words at all (the client's change, «شيل الكلام ابغاها تصير رمزيه»; the link goes in the post's caption). Music: from a TikTok clip the client sent (@klsr.av), music only (Demucs found no voices: vocal stem -70 LUFS against the music's -18); not licensed, by the client's choice, so organic posts only, not paid ads, until it is licensed or replaced (`fit/CREDITS.md`). `fit/marsad-teaser-music.wav` is git-ignored; recreate it with `ffmpeg -i <clip> -vn -t 21.70 -ac 2 -ar 44100 -c:a pcm_s24le fit/marsad-teaser-music.wav`. 158.66 BPM, downbeat 0.028 s, from 4.44 s, 1.5 s fade-in, 1.6 s fade-out, true peak -3 dB. Cue: one soft swoosh as the shooting star goes out in the light (beat 19), about 16 dB under the music there: the effects stem's level sets it (`sfx_level` -35 LUFS, since it is the only effect; the client asked twice for it quieter); nothing on the blinks, the links or the data. QA, 1080p 30 fps, 15.00 s: 9:16 pulse 0.96x, shake 0, -14.1 LUFS, -3.0 dBTP, 6.5 MB; 16:9 pulse 0.94x, shake 0, -14.1 LUFS, -3.0 dBTP, 6.4 MB. 16-sample ranges (`--ranges` takes start-end with the end excluded): the speed scan's (`check.js --fast`), 116-261, 276-306, 322-338 in 9:16 and 116-264, 276-307, 321-338 in 16:9, after a full render on 22 December (everything with depth moves, and the camera turns). Checks: `node films/marsad-teaser-observatory/check.js` (64, both formats). **Approved by the client on 22 December** («اعتمد حق الشهاب مع السماء الواقعيه»): the cut before this one, the shooting star in the real sky (decision 39); **revised the same day at the client's request** (decision 41: a real meteor, a camera that follows it, an open tree), awaiting the client's review. |
| [`marsad-teaser-sectors`](films/marsad-teaser-sectors/film.js) | 19.44 s, 9:16 + 16:9, 1080p | Version 2 of the Observatory teaser (2026-12-22), no UI, no words ("Marsad Platform - Teaser, The Observatory over the Sectors (19s, 9x16)" and "(19s, 16x9)"; spec `docs/superpowers/specs/2026-12-22-marsad-teaser-sectors-design.md`; pictures, prompts and grade in `films/marsad-teaser-sectors/ASSETS.md`; build decisions in `films/marsad-teaser-sectors/DECISIONS.md`). **Story:** four realistic night scenes, a bar each, cut on the bar lines: farms (0.03-1.54 s), factories (to 3.05), the city (to 4.57), the towers (to 6.08); version 1's shooting star crosses each from beyond the left edge on the cut to beyond the right on the next, on one line at one speed (10 degrees down in 16:9, 25 in 9:16), above the skyline. The pictures are stills with depth made in code (`L2.depth`): the sky stays, the buildings grow 3 to 5 % in a bar, the nearest ground 5 to 7 %, and nothing upright leans more than 3.4 degrees. From 6.08 to 8.35 s the camera rises from the towers (1300 px in 9:16, 800 in 16:9), version 1's sky coming down with the photo, whose top is feathered into it further the higher the camera is (`L2.feather`). From 8.35 s version 1 plays unchanged, 12 beats (4.44 s) late (`TOFF`), proved pixel for pixel against its own build. A change to version 1 does not reach version 2: `film.js` here is a copy, with its sectors block at the end. Music: version 1's track from its start (0 s, downbeat 0.028 s, 158.66 BPM), 0.4 s fade-in; not licensed: organic posts only. Cue: version 1's one swoosh, on beat 31, at the same level. Finals: `SUB=16 JOBS=6 ./build_demo.sh marsad-teaser-sectors` (about 25 minutes a format on 4 cores). QA, 1080p 30 fps, 19.43 s: both PASS; pulse 0.97 (9:16) and 0.95 (16:9), no shake, -14.0 LUFS, -3.0 dBTP, 7.7 and 7.8 MB. Checks: `node films/marsad-teaser-sectors/check.js` (94 of 94 passing, 47 in each format, both formats; build version 1's page first). **Awaiting the client's review.** |

## 15. The feature catalogue and the Videos folder (2026-10-01)

The client sent the product team's catalogue, "Every Marsad feature, ready to film" (checked against the live product
on 1 October 2026), with "this is your baseline on MARSAD features". It lists the 93 features: 66 live, 14 built
but switched off, 13 coming. It also sets the filming rules: live features only, the real UI and labels, dark mode,
labelled sample data, and words to avoid.

Its digest is in both skills (`references/feature-catalogue.md`). Several approved lines are now retired in the
campaign skill's line bank:

- "One workflow. Fully automated."
- "Real-time recommendations"
- "Decision to action. Nothing in between."
- "Defense in depth. Sovereign. PDPL-compliant."

The client then asked to "put the demo and campaign in separate folder and name each one based on the feature and
purpose". **`Videos/`** holds the current version of every finished video, in `Videos/Demos/` and
`Videos/Campaigns/`, named "Feature - Purpose (length, format).mp4". It is the only place MP4s are committed.
Since 2026-12-18 it has one folder per brand ("put Robotat's motion graphics in one folder and Marsad's in another"):
Marsad's two folders are `Videos/Marsad/Demos/` and `Videos/Marsad/Campaigns/`, Robotat's films are in
`Videos/Robotat/`.
`Videos/README.md` indexes them and gives each one's check against the catalogue: Ready, or what to change before
use.

In short, the films made before the catalogue carry at least one of these:

- 'real time';
- 'sovereign' and PDPL;
- 'fully automated';
- an action executed after approval (PO-2291);
- automatic reorders in the assistant's answer;
- email alerts;
- the daily advisor;
- the SAP, Salesforce, Oracle, Shopify and QuickBooks tiles.

They stay as delivered until the client asks for changes.

## 16. Finals in 1080p (from 2026-10-01)

With the What-if film's third track the client wrote: "make 1080p videos from now on".

- `build_demo.sh` renders finals at `SCALE=1` (1920×1080), with motion blur and the 16-sample fast moves as before.
- Render 4K (`SCALE=2`) only when the client asks for it.
- The 4K finals made before stay as delivered: the files named "4K" in `Videos/`.
- The MP4's audio is now AAC at 320k without noise substitution (PNS). At 192k, ffmpeg's encoder added up to 6 dB of
  peaks to that track's claps, so the MP4 failed QA's true peak while its master was at −3 dBTP.

## 17. The brand film on the real front end (2026-10-02)

The client sent the 48 s brand film ("Marsad Platform - Brand Film, Main Theme", `films/style-jupiter`) with "Use the
real front end for this video". v3 keeps its look, music, story and pace, and:

- **Every app screen is the real front end** in dark mode with sample data, captured by `tools/app_shot.js` from
  `films/style-jupiter/app/capture.js` into `films/style-jupiter/pages/` (5× PNGs and crops, boxes in `shots.json`):
  - Business Pulse «نبض الأعمال»: the page in the flyover, then the first recommendation opened with its numbers.
  - Decisions: the counters and card, the confirm dialog, «تم بنجاح», the approved card (6/0 → 5/1), and its Decision
    Passport with the green seal «السلسلة سليمة — لا يوجد عبث».
  - The assistant «مساعد مرصد الذكي»: the question typed, «المساعد يفكّر…», the answer with «المصادر».
- **It follows the catalogue:** Odoo, Excel, Google Drive, WhatsApp and document tiles (`K.SOURCES` in
  `films/kit/kit.js`); "Know. Watch. Decide." with Decide as the loop's last step; "Operational recommendations";
  "Marsad watches. You decide." over the approval, sealed in the passport; the shield's live layers and "Built with
  personal-data masking and an audit trail."; an answer that explains the drop from the data and creates nothing.
- **How the pages were answered** (the calls are in `capture.js`; the shapes come from the front end's code):
  - `pulse/config` answers `null`, so the page hides the daily advisor (switched off in the catalogue);
  - the approve flow is stateful, and the 2 s timer that closes «تم بنجاح» is held while the still is taken;
  - the passport is captured in a 1440×1240 window: in 805 px the app centres it with its masthead out of reach;
  - the chat's reply has no `conversationId`, so the page keeps the two bubbles; a delayed reply gives the
    «المساعد يفكّر…» still (under 15 s, so it never says «يجري تشغيل النموذج»).
- **Front-end bugs seen on the way** (worth telling the client): the passport modal's top can't be reached when it is
  taller than the window, and the chat's source chips clip the dots under a final «ي» (their titles are cut with
  overflow hidden).

**The new front end (the same evening).** The client then sent `marsad-frontend-source-bilingual.zip`: "This the new
front end edit the video to it". It is the same app with two changes that show on screen:

- **Bilingual:** every screen in Arabic or English. Arabic stays the default; the choice is kept in localStorage
  `marsad.lang`. Text is written in place as `tr('عربي', 'English')`, so the Arabic labels, the API and the page
  structure are unchanged and `app/capture.js` worked as it was. The film keeps the Arabic interface (the default, and
  the catalogue's labels); `lang: 'en'` in a `capture.js` captures the English one.
- **The MARSAD × Fusion look:** flat surfaces with hairline borders, squared panels and buttons (2 px only on chips),
  navy markers, the near-black canvas in dark mode, and Effra with IBM Plex Sans Arabic. The film's parts are drawn
  square to match (`plate` radius 0).

Two tool changes came with it:

- `tools/app/env.js` serves Effra, which the app loads from `fonts.cdnfonts.com`, from `build/font-cache/` (not
  committed: the font is the app's, served by cdnfonts; the two `curl` lines in env.js's header fill the cache), and
  passes it on to the network when the cache is empty. It also sets the app's language (`lang`).
- `tools/app_shot.js` and `tools/app_snap.js` take `lang` from `capture.js`.

On 2026-10-03 the client sent a newer export of the same front end ("use this"). Its changes are all in the English
interface (icons that mirror in left-to-right pages, the Settings tab kept after a language switch, English names on
the Links page) and in pages the film doesn't show. Captured from it, the film's 15 screens came out pixel-identical to
the ones above, so the delivered film already matches it.

On 2026-10-11 the client asked to try again from that zip (attached again; the session's container had been reset, so
the front end was installed afresh with `npm ci`). The film was captured from it again and rendered again. Its screens
differ from the 3 October ones only in anti-aliasing at glyph and icon edges (0.03-0.45% of pixels; a new container's
Chromium), with the same layout, boxes and text. QA PASS: pulse 0.99×, shake 0, −14.0 LUFS, −2.8 dBTP.

`tools/app_snap.js` snapshots (the walkthroughs) now embed Effra too: `app.css` gets an `@font-face` for the cached
copy in `build/font-cache/` (not committed, like the cache), so a walkthrough of the new front end shows Latin text and
digits in Effra as the app does. Without the cache they fall back to IBM Plex Sans Arabic.

## 18. Every video onto the new front end (2026-10-11)

The client: "apply this to all other videos", that is, what the brand film got (§17) for every other video: the real
screens of the new bilingual front end (its Arabic interface, dark mode, sample data labelled as such, parts drawn
square), the catalogue's fixes, 1080p. One video at a time, each delivered when done.

- **What-if on a Rule** (`films/whatif-38`): the 26 screens captured again from `app/capture.js` (unchanged: the same
  rules and numbers). The rows sit 12 px lower in the new layout, so the flask, the first row and the panel boxes moved
  (`FLASK`, `ROW1`, `DLG` in `film.js`); the parts and plates are square (radius 0; the badge's 2 px chip corners), on
  the new near-black canvas (#0B0A10). Music, edit and timing unchanged. QA PASS, −13.9 LUFS, −2.9 dBTP, 6.9 MB.
- **Decisions walkthrough** (`demos/decisions-real`, 51 s): captured again from `app/capture.js`, rewritten for the
  catalogue's lead story: the recommendation comes from a monitoring rule («مراقبة», no Odoo action), and the last step
  is "Approved, and sealed in its passport" («اعتُمدت وخُتمت في جواز القرار»): the app's «تم بنجاح», the approved card and
  the counts 5 / 1, then «جواز القرار» (k41.8) opens the passport on the hit and its seal floats out. "Marsad watches.
  You decide." at the end. Sample data labelled. 1080p (it was 4K). Three findings on the way:
  - the new Home page's hero has a small kicker «طبقة القرار السيادية» ("sovereign decision layer"); the catalogue
    avoids 'sovereign', so the capture hides it (its place kept). Worth telling the client;
  - the app's dialogs sit inside the page's content column in the live app: the page's entrance animation (`blurIn`,
    fill-mode both) leaves a transform on the column, which pins `position: fixed` to it. The snapshot drops
    animations, so the dialogs show centred on the screen, as the app means them. Also a front-end bug worth telling;
  - the kit's `lift` took a part's see-through fill against the dark app, so the passport's pale-green seal came out
    dark when it floated: `lift(..., {surface})` now gives the copy and its recess the surface it sits on.
  QA PASS (shake 0 after the pointer came in before the dive), −14.8 LUFS, −2.8 dBTP, 14 MB.
- **Knowledge Map walkthrough** (`demos/ontology-real`, 51 s): the ten screens captured again from `app/capture.js`
  (unchanged: the same customer, records and links). The new layout puts every page 16 px lower, so every camera and
  pointer point moved down 16 px, and the map's two captured views (`VP0`, `VP1`, canvas `CW` × `CH`) were measured
  again. Story, music, clicks and timing unchanged. 1080p (it was 4K). QA PASS, −14.8 LUFS, −2.8 dBTP, 12 MB.
- **Business Pulse campaign film** (`films/pulse-30`, 30 s): the page was a site-kit screenshot of the old light page;
  now it is the real app (`app/capture.js`, `tools/app_shot.js`, a 1440 × 880 window so the third card is whole): «لا
  توجد توصيات بعد» before the click on «توليد توصيات», then the three recommendations, one per recipe the film names
  (top and bottom products, the branch comparison, the slow movers), with their chips. The cards, plates and the
  button are square, the chips stay pills; the lifted chips leave the cards' own empty places (`bare-b*.png`). The
  green «تم توليد 3 توصية» line the app shows right after generating is left out (its grammar is worth telling the
  client: «3 توصيات»), and so is the daily advisor (switched off in the catalogue). Lines, music and timing unchanged.
  QA PASS, −14.0 LUFS, −3.0 dBTP, 7.2 MB.
- **Brand ad with voiceover** (`films/brand-together-30`, 30 s): the window shows the new front end, frozen by
  `tools/app_snap.js` (`app/`, which since this round also writes to `films/<slug>/app/`): Business Pulse (scrolled
  60 px to its recommendations), then Decisions. The catalogue's fixes: the hook's tiles are the catalogue's sources
  (`K.SOURCES`: Odoo, Excel, Google Drive, WhatsApp, PDF, CSV, DOCX, ZIP) instead of SAP, Salesforce, Oracle, Shopify
  and QuickBooks; the recommendation is the one a monitoring rule raised (the callout "Raised by a monitoring rule ·
  رفعتها قاعدة مراقبة"); "Act on them in one click." over an executed action became "Marsad watches. You decide."
  (voice and captions) over the app's own steps: «موافقة» (k28.5), the confirm dialog, «تأكيد الموافقة» (k30), «تم بنجاح»
  for its 2 s, the card approved and the counts 5 / 1 glowing. The effects are on the transitions only now (the
  ignition, the window, Decisions, the end: 6, from 16), the client's rule of 2026-09-30. QA PASS, −14.1 LUFS,
  −1.9 dBTP, 10 MB.
- **Monitoring social ad** (`films/monitor`, 13 s, 9:16): its own pipeline (no demo engine), remade shot by shot on
  the real app, captured by `tools/app_shot.js` from `films/monitor/app/capture.js` (which can now skip a state's
  whole-window PNG, `full: false`, so only the crops are kept). v1's story (sales orders over 400, placeholder numbers,
  12 evidence records) and its rebuilt dark-mode parts gave way to the Coffee film's sample data: the coffee's
  properties written in; its stock row at each value as eight orders come in, 240 → 188, below «حد إعادة الطلب» 200 on
  the drop; the bell and the alert the rule raised; the decision's card («مراقبة» lit), «موافقة», the confirm dialog
  with its reason, «تم بنجاح»; the passport, the approval coming into its chain, the green seal; back to «قواعد
  المراقبة»; the M and the end. It also follows the client's rules of 2026-09-30 that came after v1: captions in English
  and Arabic, effects on the transitions only (no ticks, chimes or clicks), no wiggle or overshoot (the bell no longer
  swings), and the end says "Book your demo · احجز عرضك التجريبي" under marsadnasl.com. The fast camera moves are
  rendered with 16 blur samples (`build.sh` does it). QA PASS, −14.0 LUFS, −1.1 dBTP, 4.9 MB.
- **Launch film** (`films/film63-launch`, 63 s): the brand film's six fixes, as the Videos table listed them, with its
  screens now the real app's, reused from the films that captured them: Business Pulse's three recommendations
  (`films/pulse-30/pages/list-r*.png`, "Operational recommendations", «مبني على بياناتك» closing in), the Decisions
  counters and card, the confirm dialog, «تم بنجاح» and the approved card (`films/style-jupiter/pages/`: the click on
  k62 opens the dialog, «تأكيد الموافقة» on the hit k64, the counts 6 → 5 and 0 → 1; "Marsad watches." then "You
  decide."), and the assistant's thread (the question typed, «المساعد يفكّر…», the answer and its sources). The loop is
  Connect · Unify · Monitor · Decide with "Know. Watch. Decide."; the shield is the brand film's six live layers with
  "Built with personal-data masking and an audit trail."; the hook's tiles are the catalogue's sources. Music, edit and
  the transition effects unchanged. Frames 429–442, 800–818, 1463–1471 and 1672–1680 are rendered with 16 blur samples
  (`tools/fast_ranges.py film63-launch --run`). QA PASS, −14.9 LUFS, −2.7 dBTP, 18.7 MB.
- **Coffee story film** (`films/coffee-launch`, 48 s): its cards were renderings; now they are the real app
  (`app/capture.js`, `tools/app_shot.js`): the coffee's properties card («المخزون المتاح» 240, «حد إعادة الطلب» 200),
  its link rows (the Riyadh central warehouse, SO-1203, INV-10477), the bell with the decision the monitoring rule
  raised, the Decisions card, the confirm dialog, «تم بنجاح», the approved card, and the passport (a taller window) with
  its seal lit on k57. The catalogue's fixes: "Marsad alerts you." («مرصد ينبّهك.») over the app's bell, without the
  email and WhatsApp alerts (alerts are in the app only); the purchase order executed after the approval (PO-2291,
  sent on WhatsApp) is gone: the decision ends approved and sealed, "You decide." held over the approved card. The
  hero number, the orders flying in and the "below" pill stay renderings. The effects are on the scene changes only
  (7, from 20: the ticks, clicks, notification, success chime and lock are gone), the client's rule of 2026-09-30.
  Frames 667–675, 1151–1163 and 1225–1233 are rendered with 16 blur samples. QA PASS, −14.9 LUFS, −2.7 dBTP, 13 MB.
- **Knowledge Map campaign film** (`films/ontology-main-theme`, 30 s): the three pages standing up on the top tier
  were site-kit screenshots of the old light pages; now they are the real app (`app/capture.js`, `tools/app_shot.js`):
  Business Pulse (scrolled to its recommendations), Decisions and the assistant, each also captured with its floating
  parts hidden (their places kept, `*-base.png`) so the parts lift out of the page's own empty places. The ontology tier
  uses the knowledge map's sample model (the Knowledge Map walkthrough's record types and link names) and a WhatsApp
  message «طلب توريد عاجل — متاجر الواحة» as its card. The catalogue's fix: the restock action rising to Decisions and
  its "Action executed · PO-2291" card became a monitoring rule («قاعدة مراقبة / Monitoring rule») rising to Decisions
  and the decision it raised lifting out; "Monitor and act." became "Monitor and decide." («راقب وقرّر.»). Music, edit,
  effects and timing unchanged. Frames 108–137, 237–260, 306–324, 360–389 and 491–518 are rendered with 16 blur samples
  (`tools/fast_ranges.py ontology-main-theme --run`). QA PASS, −14.0 LUFS, −2.9 dBTP, 15.9 MB.
- **Search walkthrough** (`demos/search-walkthrough`, 41 s, 16:9 and 9:16): the rebuilt light page (`pages.js`,
  removed) gave way to the real app, frozen by `tools/app_snap.js` (`app/capture.js`): the Home page (its hero's kicker
  hidden), the header search after Ctrl K, and the Search page for «فاتورة» in a 1440 × 1240 window, so all four
  groups are on it and the view pans down it as a scroll would. The catalogue's fixes: the search is the header's
  (Ctrl K), as the catalogue films it, not the Data sidebar's; the results are three Odoo invoices, a WhatsApp message,
  an uploaded spreadsheet's row with the file it came from (`invoices_q3.xlsx`) and a Google Drive file, each source's
  pill pointed out ("From WhatsApp", "From an uploaded file", "From Google Drive"). The steps are "Press Ctrl K", "Type
  a word, like “invoice”", "See results from every source". The type chips on the Search page use the mono font, so
  their Arabic letters show unjoined (a finding for the client). QA PASS both formats, −13.9 LUFS, −5.3 dBTP, 11.6 and
  10.9 MB.
- **Business Pulse short demo** (`demos/pulse-short`, 30 s, 16:9 and 9:16): the rebuilt light page gave way to the
  real app, frozen by `tools/app_snap.js` (`app/capture.js`): «نبض الأعمال» with no recommendations yet, «توليد توصيات»,
  the three recommendations rising one per 8th, the first opened (a 1440 × 1240 window) with its text and the numbers it
  was built on, and its «مبني على بياناتك» pill. The catalogue's fixes: the daily advisor ("Your daily advisor", switched
  off) and the alert "as it happens" («تنبيه فوري») are gone; the captions are "Recommendations from your own numbers.",
  "Open one: the numbers behind it." and the page's own claim "Computed from your data. Nothing made up.". The opened
  card's «عرض الأرقام (الأساس)» block is left out: it sets Arabic labels in the mono font, which breaks their joining.
  QA PASS both formats, −13.9 LUFS, −5.4 dBTP, 8.8 and 8.3 MB.

- **Lovable look style sample** (`films/style-lovable`, 29 s, 2026-10-12): the client repeated "apply this to all
  other videos", so the three legacy samples follow. Its answer close-up is the assistant's real thread
  (`chat-thinking-thread`, `chat-answer-thread`, the brand film's captures): «المساعد يفكّر…», then the answer with
  its sources lit, which explains the number and creates nothing (it ended «تم إنشاء طلبات التوريد تلقائيًا»). The
  decide shot is one push on the real counters and card: the hand clicks «موافقة», the app's confirm dialog, «تأكيد
  الموافقة», «تم بنجاح», the card approved and the counts 5 / 1 (it executed PO-2291). The collage is nine whole pages
  of the new shared capture `films/app-pages` (below), the source tiles the ones Marsad takes in. QA PASS (shake 0),
  −14.8 LUFS, −2.6 dBTP, 7.9 MB.
- **`films/app-pages`** (new): one capture (`app/capture.js`, `tools/app_shot.js app-pages`) of the app's whole
  pages and the states the legacy films need, with their own sample data and the brand film's, What-if's, the
  Knowledge Map's and Search's routes: Home, Business Pulse (none yet, then listed), Decisions (the card, the confirm
  dialog, «تم بنجاح», approved, the passport), the assistant (the brand film's question; and "Know. Watch. Decide."'s
  question typed, thinking, answered with its sources), the Knowledge Map, the schema, Search, the monitoring rules
  with the alert in the bell, and Projects (departments, projects and files, and the page without its files).
  The captured dialog screens are veiled only from 24 px down: the header's top strip, with the avatar and the
  bell's badge, stays bright, so a film showing a whole dialog screen veils that strip itself.

- **"Know. Watch. Decide."** (`film54_src/`, 54 s, 2026-10-12): its window shows the real pages of `films/app-pages`
  whole (1440 × 805 CSS px in the 1360 × 760 window), cross-fading between captured states, with parts lit over them:
  the files' rows land in Projects (the page captured without them, then each row); the question typed into the
  assistant's field (its typed field uncovered right to left), «المساعد يفكّر…», the answer «رقم مبيعات الربع الثالث
  4,812,450 ر.س هو مجموع 1,247 فاتورة في Odoo…» with its three sources lit; the monitoring rules, the Riyadh stock
  rule rimmed, its alert out of the bell; the decision a rule raised, «موافقة», the confirm dialog, «تأكيد الموافقة»,
  «تم بنجاح», the card approved, «جواز القرار» and the passport's seal. The Business Pulse scene with the daily
  advisor (switched off) is gone. Three captions changed with the screens: "Ask. See where it comes from.", "Decide.
  With its reasons." and "Sealed. In its passport." (they were "Ask. Get proof.", "Both sides. With evidence." and
  "Sealed. Unrewritable."). The client's rules, applied on the way: the logo slows into its size (it went 4% past),
  the CTA holds 3.5 s (it had 1 s), every camera glide takes 1 s or more (some took 0.4 s), the opening count shows
  one number a frame (the motion blur stacked four), and the captured dialog screens' bright top strip is veiled as
  the app's backdrop means it (black 70 %, blur 4 px). Now with motion blur (it had none): `build54.sh` renders 4
  samples a frame and its 9 fast moves with 16. QA PASS (shake 0), −13.9 LUFS, −2.0 dBTP, 25 MB.

- **No overshoot, everywhere** (2026-10-12): the end marks of the brand film (`films/style-jupiter`), the launch film
  (`films/film63-launch`, twice), the coffee film, the Business Pulse film and the What-if film landed with a small
  bump (`+0.03·sin`), which took them 0.6 % past their size before they settled. The client's rules forbid overshoot,
  so the mark now slows into its size (`0.86 + 0.14·ez.dec(p)`). The bump was about 2 px on screen, so the delivered
  MP4s were not re-rendered for it: the next build of each film has the fix.

- **Website-style campaign film** (`film.html`, 63 s, v7, 2026-10-12): the first film, with its voiceover. Its app
  window (S6/S7) shows the real pages of `films/app-pages`: Business Pulse empty, the hand on «توليد توصيات», its
  three recommendations; then Decisions, the decision a monitoring rule raised, «موافقة», the confirm dialog, «تأكيد
  الموافقة», «تم بنجاح», the card approved and the counts 5 / 1 (it executed PO-2291 with a toast). The assistant (S9)
  is the brand film's captured thread (it typed an answer that created purchase orders). The catalogue's lines,
  captions and voice together: "Know. Watch. Decide." and Connect · Unify · Monitor · Decide (not "One workflow. Fully
  automated."), "Operational recommendations" (not "Real-time"), "Marsad watches. You decide." (not "Decision to
  action. Nothing in between."), "Built with personal-data masking and an audit trail." over the six live layers (not
  "Sovereign. PDPL-compliant."), "Book your demo · احجز عرضك التجريبي · marsadnasl.com" (not "Request a demo ·
  nasl-tech.com"); the sources are the catalogue's (the model's API chip became Odoo: developer API keys are switched
  off); Western digits («6 طبقات حماية»). The voice lines vo04, vo05, vo07, vo08, vo09, vo10 and vo13 were spoken
  again (`tools/make_vo.py` now finds Kokoro through `KOKORO_DIR`). The client's later rules, applied: no impact
  shake, lean, whip, spin or page nudge in the camera; the ignition's M no longer goes 20 % past its size; the orb no
  longer kicks or breathes; the typing dots no longer bob on the beat; the sound effects are the transitions' only
  (the ticks, pops, pings, blips, keys, click and chime are gone); motion blur (`build.sh` renders into
  `frames/film63-web-16x9`: the old one deleted the whole `frames/` folder). QA PASS (shake 0), −14.6 LUFS, −1.2 dBTP,
  25.0 MB.

Every video in `Videos/` is now on the new front end.

**Front-end findings to tell the client** (seen while capturing):
- The Home page's hero has a small kicker «طبقة القرار السيادية» ("sovereign decision layer"); the catalogue avoids
  'sovereign'. The captures hide it.
- In the live app the dialogs are pinned to the content column, not centred on the screen: the page's entrance
  animation (`blurIn`, fill-mode both) leaves a transform on the column, which `position: fixed` then follows.
- Business Pulse's notice after generating reads «تم توليد 3 توصية»; the plural is «3 توصيات».
- Monospace on Arabic breaks the letters' joining: Business Pulse's «عرض الأرقام (الأساس)» block and the Search page's
  type chips.
- The record page's header shows the type's English name («Product») in the Arabic interface.
- The decisions service writes a monitor's notification and its run-now message in English ("1 new decision(s) from
  …", "Monitor executed. 1 decision(s) created." in its code), which the Arabic interface would show as they are.
