# Marsad motion — notes for Claude

Motion videos for **Marsad** (مرصد), the Arabic-first decision layer for Saudi companies by NASL Technologies
(English and Arabic). Everything is a deterministic HTML animation (`window.SEEK(t)`) rendered to frames with
Playwright and muxed with ffmpeg.

## What's here

- **[`MOTION-GUIDE.md`](MOTION-GUIDE.md)**: the identity, presentation and motion that the current videos share,
  and what makes each brand's its own, learned from all 20 of them (2026-12-20: "learn from the current clips: the
  identity, the way they're presented, the motion and the rest"). Read it before starting any new film. It is the
  reference for Robotat's look; Marsad's rules below and in its skills stay the full ones.
- **Walkthroughs** (the ongoing work): the client gives a feature of the SaaS, and a video explains it by using the
  real app. `engine/`, `demos/`, `tools/`, `build_demo.sh`; read [`DEMOS.md`](DEMOS.md).
  - Follow the `marsad-demo` skill (`.claude/skills/marsad-demo/SKILL.md`).
  - The method (since September 2026) is Benji Taylor's walkthrough grammar in Marsad's main theme, built with the
    walkthrough kit (`demos/kit/walk.js`).
  - Walkthroughs show **the real app's screens**: the client sent their front end (2026-09-30: "this is marsad
    front end", a zip of the Next.js monorepo; not in this repo, unzip it anywhere). `tools/app_snap.js` runs it
    with sample data and freezes each state a walkthrough needs into `demos/<slug>/app/` (DEMOS.md §6.0). The site
    kit stays for the ads and for screens the front end doesn't have.
  - The reference is `demos/decisions-real/` (on the real screens); `demos/decisions-walk/` is the same walkthrough
    on the site kit, from before the front end arrived. `demos/ontology-real/` (the knowledge map) is the first
    made from the feature catalogue: dark mode, labelled sample data, live features only. The skill's references
    hold the feature brief, the method's numbers, the quality checklist and the catalogue's digest.
  - The earlier light-style demos in `demos/` are the previous method.
  - `skills/marsad-demo.skill` and `.zip` are its installable copies for a Claude account.
  - Rebuild them with `python3 tools/package_skill.py` whenever the skill changes.
- **New campaign films** (brand, launch and feature ads, 30–90 s) are made in Marsad's main theme, the look of the
  client's two approved films: the 48 s film (`films/style-jupiter/`) and the ontology film
  (`films/ontology-main-theme/`). Each is `films/<slug>/` (`film.json`, `film.js`, `film.css`), built with the demo
  engine and `build_demo.sh`. Follow the `marsad-campaign` skill (`.claude/skills/marsad-campaign/SKILL.md`) and
  start from its starter (`assets/starter/`). Sound effects (and a voice, if asked) are mixed by
  `tools/film_audio.py`; the Kokoro voice model (`kokoro-en-v0_19/`) is downloaded, never committed. A film shows the
  app's real screens as images: `tools/app_shot.js` captures them from the client's front end, in dark mode with
  sample data, at 5× (`films/<slug>/app/capture.js`, the format of `tools/app_snap.js`).
- **Two finished ads**: `film.html` (63 s campaign film, `./build.sh`) and `film54_src/` → `film54.html` (54 s
  "Know. Watch. Decide.", `./build54.sh`). Their history, beat maps and delivered versions are in
  [`HANDOFF.md`](HANDOFF.md). Change them only when asked.
- **The Monitor film** (13 s, 120 BPM, dark UI on a black stage, cuts on the beat): `films/monitor/`. Read its
  [`README.md`](films/monitor/README.md). Its own production brief governs it where it differs from the rules below
  (black stage, beat cuts, the bell swing, overshoot on the press and the seal only).
- `site_kit.js` / `site_kit.css`: the Marsad web app rebuilt as HTML (shared by the ads and the demos).
- **Robotat** (a different brand: Robotat by NASL, the robotics division): `films/robotat-erp-intro/` is the Robotat
  ERP's introduction film (2026-12-18), on the ERP's real screens (the client's ROBOTAT front end with sample data,
  `app/mock.js`). Its README holds its brief, sources and claims. Marsad's rules and catalogue don't apply to it; its
  final is in `Videos/Robotat/`. Robotat's look, names, Arabic-first captions and the arcs of its films are in
  `MOTION-GUIDE.md` §3. `films/robotat-erp-intro-2/` is its later cut ("Farmers Assistant · مساعد المزارع",
  56 s) and `films/robotat-app-intro/` the ROBOTAT app's introduction (30 s, on the app's own screens): both use a
  reference clip's audio, which is not licensed, so they are review copies: in `Videos/Robotat/` at the client's
  request (2026-12-22, «أضفهم للمجلد») with "Review Copy" in their names, not for publishing until the music is
  licensed or replaced.
- **`Videos/`**: the finished videos the client keeps, the current version of each, one folder per brand ("put
  Robotat's motion graphics in one folder and Marsad's in another", 2026-12-18): Marsad's in `Videos/Marsad/Demos/`
  and `Videos/Marsad/Campaigns/` ("put the demo and campaign in separate folder and name each one based on the feature
  and purpose", 2026-10-01), Robotat's in `Videos/Robotat/`, each named "Feature - Purpose (length, format).mp4".
  `Videos/README.md` indexes them,
  with each one's check against the feature catalogue. They are the only MP4s in git (`.gitignore`).

## The client's rules (each one was an explicit correction; apply them everywhere)

- **The feature catalogue is the baseline** (2026-10-01: the product team's "Every Marsad feature, ready to film",
  with "this is your baseline on MARSAD features"). Its digest is
  `.claude/skills/marsad-demo/references/feature-catalogue.md` (the same file is in the campaign skill).
  - Show and claim only live features.
  - Quote the app's labels.
  - Film the app in dark mode and label sample data.
  - Avoid its words: 'real time', 'sovereign', 'PDPL-compliant', 'reorders automatically', 'email alerts',
    'forecasts', 'detects anomalies automatically' and the rest of its list.
  - A decision ends approved and sealed in its Decision Passport, not "executed": the follow-up after approval is
    switched off.
  - Sources are Odoo (NASL connects it during onboarding), documents and spreadsheets, Google Drive and WhatsApp
    chats; not SAP, Salesforce, Oracle, Shopify or QuickBooks.
  - The videos made before it are listed in `Videos/README.md` with what each must change; change them only when
    asked.
- Walkthroughs (the client's request, September 2026: "take these video for the walk through and take them as
  reference … keep the marsad and NASL theme"): Benji Taylor's walkthrough grammar in Marsad's main theme.
  - The real app in a window on the main theme's dark stage: soft violet glows and nothing else. Since the
    catalogue, the app is captured in its dark mode (`theme: 'dark'`).
    The client took out the lens circles ("replace it with stars") and then the stars ("remove the stars").
  - One continuous camera that dives onto each click and pulls back.
  - A hand clicks, and the app's own states change.
  - One step line at a time, English · Arabic, in a dark capsule.
  - The part that proves the feature floats out in 3D.
  - The benefit line, then the capsule end; 16:9.
  - The music is the client's launch track ("use this music": `fit/monume-product-launch-review.mp3`, the kit's
    `launch` map). Any tonal hit is re-tuned to the track's key.
  - Every click is heard ("add sfx for the click"), with the client's mouse click ("use this click sound":
    `fit/sfx/mouse-click.mp3`, since 2026-09-30). One click per bar at most, in the bar's silence (+1.5–2 beats on
    the launch track), heard at least 6 dB over the music; the result lands on the bar's +2.5 hit. Whooshes stay on
    the transitions only; there are no other UI sounds.
  - The app's own screens and states, captured from the client's front end: its text, its dialogs, its messages.
    Sample data is plausible and listed at delivery, like anything typed or shown out of the app's order.
  - The sample on the real screens (`demos/decisions-real`) awaits the client's verdict.
  - The earlier light-style demos (a steps rail, the logo end card, 16:9 and 9:16) are the previous method.
- Campaign films: Marsad's main theme, the 48 s film's ("the theme of 48 second video is good"): a near-black stage
  with glowing lenses and dust, white type blurring in with the Arabic under it, the app's real pages and parts in 3D
  ("make this 3d") with glowing rims, the client's funk track, whooshes on the transitions only, and the capsule end.
- Bilingual: every line of text in English and Arabic.
- Calm pace: entrances 0.6–1.0 s on a decelerating ease, camera glides of 1–1.5 s, nothing pops.
- No shaking (camera shake, wiggles, bobbing, overshoot) and no pulsing to the beat. Walkthroughs have one continuous
  camera; the only cut is on the end's hit. Campaign films in the main theme cut on the beat, as the 48 s film does.
- Demos and walkthroughs: music and on-screen lines only, no voiceover. Walkthroughs are 16:9; the light-style
  demos were made in 16:9 and 9:16.
- Campaign films: a 16:9 master; the captions carry the story (it must read with the sound off); an English
  voiceover is optional and uses Kokoro "Michael", the voice the client chose ("this is so robotic voice" ruled the
  others out). The end says "Book your demo · احجز عرضك التجريبي" and marsadnasl.com.
- Western digits (0–9) in captions, callouts and the steps rail, in both languages, as in the app.
- Readable on a phone: in 9:16 the subject is shown at a readable size (pan, don't shrink). The cursor and
  callouts never cover what they explain.
- **Final renders are 1080p (1920×1080) with motion blur.** The client, 2026-10-01: "make 1080p videos from now on".
  `build_demo.sh` defaults to `SCALE=1`; render 4K (`SCALE=2`, 3840×2160) only when the client asks for it. The 4K
  finals made before that (the files named "4K" in `Videos/`) stay as they are.
  - Drafts (`SUB=1`) are never delivered.
  - Tilted close-ups stay sharp only because the walk kit paints the camera's zoom flat (only the tilt is 3D) and the
    engine gives no part of an app screen a compositing layer (`flatten` in `engine/engine.js`). Keep both (the
    client: "when it zoomed to page the resolution gets bad", 2026-10-01).
  - `tools/fast_ranges.py` re-renders the fast moves at the final's own scale, read from its frames. `build_demo.sh`
    refuses frames of mixed sizes.
  - The MP4's audio is AAC at 320k without noise substitution: at 192k ffmpeg's encoder added up to 6 dB of peaks to
    a dense, clipped track.

## Working conventions

- Verify before delivering: stills in both formats (`render_ab.js`), the full build, `tools/qa.py` PASS, then look
  at the contact sheet in `style_audit/`.
- Deliver MP4s in chat (under 30 MB each: the builds start at crf 20 and raise it until the file fits; AAC 192k,
  -14 LUFS). Build outputs (`build/`, `frames*/`, `out/`, `style_audit/`) are gitignored. Copy each delivered
  final into `Videos/Marsad/Demos/` or `Videos/Marsad/Campaigns/` (a Robotat film: `Videos/Robotat/`) under its
  "Feature - Purpose (length, format)" name (replacing
  the older version) and update `Videos/README.md`.
- Commit to `main` of AO-KH/Marsad-motion and push. The client pulls into `C:\Users\aomar\Desktop\Marsad motion`
  on Windows (Git Bash: `PYTHON=python bash build_demo.sh <slug>`).
- Keep `DEMOS.md` (demos) and `HANDOFF.md` (the ads and campaign films) current: delivered versions and any new
  client decision. After changing a skill, run `python3 tools/package_skill.py` and commit `skills/`.
