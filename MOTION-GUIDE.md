# Motion guide: identity, presentation and motion

What the current videos have in common, and what makes each brand's videos its own. It was learned from the 20
current videos on 2026-12-20: the 17 in `Videos/Marsad/`, the Robotat ERP film in `Videos/Robotat/`, and the two
Robotat review copies (`films/robotat-erp-intro-2`, `films/robotat-app-intro`). The client asked for this: "learn
from the current clips: the identity, the way they're presented, the motion and the rest" («ابغاك تتعلم من المقاطع
الحالية بخصوص الهوية وطريقة التقديم والحركه وغيرها من الامور»).

Read it before starting any new film. A new video should look like it belongs with these. Where a brand's rules below
differ from the shared ones, the brand's win. Marsad's full rules stay in [`CLAUDE.md`](CLAUDE.md) and its two
skills (`.claude/skills/marsad-campaign`, `.claude/skills/marsad-demo`); this guide sums them up and doesn't replace
them. For Robotat, this guide is the reference.

## 1. What every video shares

### Format and delivery (measured on all 20)
- 1920×1080 at 30 fps, a 16:9 master. A 9:16 copy only when asked (3 of the 20: a social ad and two demos), with
  the subject panned to a readable size, never shrunk.
- 13–63 s. Feature ads and short demos run 30 s, walkthroughs 41–51 s, brand and launch films 48–63 s.
- Each file is under 29 MB (crf 20 and up), with AAC audio at −14 LUFS and a true peak of −1 dBTP or lower.
- Every video is built as a deterministic HTML animation (`window.SEEK(t)`) and rendered with motion blur: 4
  sub-frames, then 16 on the fast moves (`tools/fast_ranges.py`).
- `tools/qa.py` must PASS. Shake must be 0, pulse must stay at 1.15× or under, and the audio must be in range. Then
  look at the contact sheet. Drafts are never delivered.

### The look
- **A dark purple stage.** 13 of the 20 videos are on a near-black purple stage: Marsad's `#06050E`–`#0f051d`,
  Robotat's `#0b0516`. The other 7 are in Marsad's earlier light style. On the dark stage, light lavender
  (`#ecddf6`–`#f7f2fc`) appears only as the app's own pages.
- **The real app.** Videos show the product's own screens, captured from the client's front end with sample data.
  Sample data is always labelled with a small pill in a bottom corner («بيانات تجريبية» · "Sample data").
- **Bilingual, every line**, in the app's own words. Each brand fixes which language comes first (§2, §3).
- **One highlighted word.** Lines are white, with the word that carries the idea in the brand's gradient or accent.
- **Western digits** (0–9) in both languages, as in the apps.

### How a video is presented
Every film follows the same arc, set on the music:

1. **Hook** (0–5 s): a problem or a striking first shot. For a reference clip, match its opening shot for shot.
2. **The brand appears on the music's first impact or drop**: the mark, then the wordmark.
3. **The title is held 2–4 s**, then a motivated transition takes you into the product: a card that flips over, a
   dive, a phone turning. A plain cross-fade isn't enough.
4. **One idea per scene.** Each scene is a real screen with one caption, and a cursor or a finger clicks so the
   app's own state changes. The caption tells the story, so the film reads with the sound off.
5. **A closing line in a quiet moment** of the music (a stop, a breath): «عرض واحد واضح.», "Marsad watches. You
   decide."
6. **An end card on the last hit**: the logo, the product name, a tagline or call to action, and the web address.

Cut rhythm, measured:
- Walkthroughs, demos and the story films use one continuous camera, with no hard cut (11 of the 20).
- Campaign films cut on the beat, with a median shot of 3–4 s.
- An opening matched to a reference keeps that reference's cuts (the app intro: 1.83, 3.13, 4.57 s).

### Motion
- **Calm.**
  - Entrances take 0.6–1.0 s on a decelerating ease.
  - Camera glides take 1–1.5 s and ease in and out.
  - After the intro, each app screen holds 3–5 s.
  - Nothing pops.
- **Text.** Words blur in one after another, and the second language follows. In the Robotat films:
  - each word takes 0.5 s, with a 0.06 s stagger, coming in from 10 px of blur and 14 px below;
  - the second language starts 0.25 s after the first;
  - a line leaves by blurring out over 0.45 s.
- **The camera**:
  - It dives onto each click and pulls back.
  - It is one continuous camera inside a scene.
  - It never moves and zooms in opposite senses at once. The app intro's phone rose while it shrank, and QA flagged
    it as shake.
- **Transitions keep one direction.**
  - In a zoom-through, the camera dives into the old scene and the next scene arrives just after and settles. In
    the ERP film, the dive takes 0.72 s, accelerating; the next scene arrives 0.15–0.2 s later and settles over
    0.65 s, decelerating.
  - If the dive expands, the next scene must not shrink into place: the reversal reads as a jolt, and QA flags it
    as shake (`zinFwd` in `films/robotat-erp-intro-2`).
  - A whip slides the whole frame one way.
- **Never** camera shake, wiggles, bobbing, bounce or overshoot, and nothing pulsing to the beat.
- **Motion blur** on everything that moves.

### Sound
- **Music and on-screen lines, no voiceover.** The one exception is Marsad's Brand Ad, which the client asked for,
  voiced by Kokoro "Michael".
- **Events land on the music:**
  - the brand on the first impact or drop;
  - cuts on beats;
  - the closing line in the music's stop;
  - the end card on the last hit.
- **Sound effects:**
  - Whooshes go on transitions only, well under the music. In the Robotat ERP film they sit about 14 dB under it
    (sfx −30 LUFS against music −16 LUFS before the master).
  - Every click is heard.
  - There are no other UI sounds.
- **Licensed music only for anything published.**
  - A reference clip's track is for a review copy only: its voices taken out, "Review Copy" in its name if it goes
    in `Videos/` (the client put the two Robotat copies there, 2026-12-22), its audio file never committed.

### Claims
- Show only features that exist, in the app's own words.
- Never invent numbers, specs, results or customer names, and make no "available on the App Store" claim unless it
  is confirmed.
- Codes stay as the app writes them (WC6Q, PLOT_001, SHADDAD-01).

## 2. Marsad (مرصد)

The details and their history are in `CLAUDE.md` and the two skills.

- **Language order: English first**, with the Arabic line under it (all 17 videos).
- **The main theme** ("marsad main theme, fonts color and everything"):
  - a near-black stage (`#06050E`) with drifting dust;
  - large lenses with dark bodies and rims running indigo → violet → magenta → pink;
  - white Inter 500 type that blurs in word by word: grey words for the problem, gradient words for Marsad;
  - the app's real pages and parts in 3D, with glowing rims;
  - the M mark with its own glow.
- **The end**: the glowing capsule with marsadnasl.com, "Book your demo · احجز عرضك التجريبي", and the footer NASL
  TECHNOLOGIES · RIYADH.
- **Walkthroughs** (Benji Taylor's grammar):
  - "Introducing **Decisions**." / «تعرف على القرارات»;
  - the real app in dark mode, in a window on the dark stage;
  - one continuous camera;
  - a numbered step capsule at the bottom ("1 Open Decisions · افتح صفحة القرارات");
  - the benefit line, then the capsule end.
- **Music**: the client's launch track for walkthroughs (`fit/monume-product-launch-review.mp3`) and the funk
  track for main-theme films.
- **Clicks**: the client's mouse click (`fit/sfx/mouse-click.mp3`), one per bar at most, in the bar's silence, at
  least 6 dB over the music.
- **The feature catalogue is the baseline**: live features only, its banned words avoided ('real time',
  'sovereign', 'forecasts', …), and a decision ends sealed in its Decision Passport.

## 3. Robotat (روبوتات)

### The brand
- **Wordmark**: ROBOTAT, the app's own lettering, in white on the dark stage.
  - NASL's N mark is never placed beside it (no "ROBOTAT BY NASL" lockup).
  - The N mark alone, with no lettering, may open a film: it glows on the music's first impact, then turns edge-on
    into ROBOTAT.
- **The app icon**: a white R on the purple gradient, shown in 3D.
- **Names**:
  - the ERP: **مساعد المزارع** · "Farmers Assistant", always together;
  - the robot: **شداد** · Shaddad, with fleet units named شداد 01, 02 …;
  - the mobile app: the ROBOTAT app («تطبيق ROBOTAT»).
- **Web address**: **nasl-tech.com** on every end card. The client chose it on 2026-12-20, over www.robotat.sa (the
  app's support URL).
- **Tagline**: «اجعل كل هكتار ذا قيمة.» · "Make every hectare count." The English is the app's sign-in line; the
  Arabic is our translation, awaiting the client's approval.

### Colours (the ROBOTAT front end's tokens)

| Role | Value |
|---|---|
| Stage | `#0b0516`, with soft purple glows, a dotted wave (ERP) or purple bokeh (app) |
| Dark / panel | `#2a1053` / `#3b1a73` |
| Accent / bright | `#5f1cb8` / `#7c3fd4` |
| On-dark text | `#cdb3ee`; the English caption line is `#d9c6f5` |
| Light (the app's pages) | `#f7f2fc` |
| The mark's gradient | `#7930d6` → `#e256c8` |
| The highlighted word | the gradient `#b07cf2` → `#e256c8`, or the accent `#c084fc` (app intro) |
| Click ripple | a 3 px `rgba(124,63,212,.95)` ring with a `rgba(226,86,200,.65)` glow |
| Lines echoing Marsad | Marsad's interface colours, indigo-blue → violet → purple-magenta: thin and dim, never white |

### Type
- Arabic: IBM Plex Sans Arabic (`PlexAR`). English: Inter. These are the app's own fonts.
- **Arabic first**:
  - The Arabic line is large: 60 px at weight 700 at the top centre (ERP), or 70 px at 600 beside the phone (app).
  - The English line sits under it, smaller and in lavender: Inter 500–600 at 28–30 px.
- Title: «مساعد المزارع» in PlexAR 700 at 128 px, with «المزارع» in the gradient; "Farmers Assistant" under it in
  Inter 500 at 54 px.

### The app on screen
- It is shown **in Arabic**, with Arabic sample data (`films/robotat-erp-intro/app/mock_ar.js`). The English app
  appears only in the scene that switches languages, from Arabic to English.
- **The ERP**: real pages as floating windows (18 px corners, a deep shadow), with a top scrim so the caption reads
  over a close-up.
- **The mobile app**: an iPhone on the right, with the lines on the left.
- **Arabic pages are mirror images of the English ones** (x → 1440 − x), so the motion is mirrored too:
  - the camera reads each screen right to left;
  - a whip brings the next screen in from the left;
  - lists and the readiness gates run right to left, starting on the right.

### The two arcs so far
- **ERP introduction (56 s)**:
  - Ribbons and a flare, then NASL's N mark on the impact (1.4 s), turning into ROBOTAT (2.9 s).
  - «تقدّم» (3.7 s), then the title مساعد المزارع / Farmers Assistant (4.4 s, held about 4 s, with a light sweep).
  - A dark card forms and flips over into the sign-in page (8.9 s).
  - The app tour, 3–5 s per screen with one caption each:
    - the overview;
    - planning a run;
    - the run's numbers;
    - the 13 checks;
    - the readiness gates;
    - Shaddad ready to dispatch;
    - field alerts;
    - robot vs traditional;
    - reports.
  - «عرض واحد واضح.» in the music's stop, then the switch from Arabic to English, then a pull-back.
  - The end card on the last hit: light rays, ROBOTAT | مساعد المزارع, the tagline, nasl-tech.com.
- **App introduction (30 s)**:
  - The reference's macro shots of the 3D icon, with its cuts, then the icon on the iPhone home screen.
  - A fast pull-back to the phone, with «تعرّف على تطبيق ROBOTAT.».
  - One feature per scene beside the phone: home, products, booking, tracking, languages.
  - The end card: the icon, ROBOTAT, «روبوتات زراعية ذاتية القيادة» · "Autonomous farm robots", and nasl-tech.com.

### Corrections that became rules (the client's words)
- «احذف صورة الروبوت في البدايه»: no robot renders.
- «شيل شعار نصل من كلمة Robotat», then «الشعار بدون الكلام»: the N mark alone, never beside the wordmark.
- «هذا الأبيض غيره خليه نفس اللي في واجهة مرصد»: decorative lines take Marsad's colours, never white.
- «حسن الترانزيشن في البدايه وطول المده شوي»: a motivated opening transition, with the title held longer.
- «بطء الإيقاع شوي بعد المقدمه»: 3–5 s per screen after the intro.
- «خل الانميشن في البدايه مطابق للمقطع الي ارسلته لك»: a reference's opening is matched shot for shot.
- «خل العربي هو الاساس»: Arabic first, and the app in Arabic.
- «قلل صوت الwhoosh»: whooshes about 14 dB under the music.
- «بس حط الموسيقى لاتحط اصوات الأشخاص»: a clip's music only, without its voices.
- Asked which web address the end card carries, the client answered "nasl-tech.com".

### Still open
- **The Arabic tagline**, which needs the client's approval.
- **Licensed or original music** for the two review copies before they can be published.
- **Arabic bugs in the two apps**, for the client's developers:
  - in the ERP, the share-link field needs `dir="ltr"`;
  - in the mobile app, land area shows "ha" in Arabic, and a "+966" phone number gets reversed.

## 4. Before a new film
- [ ] Which brand is it? Take its language order, colours, fonts, names and end card from §2 or §3.
- [ ] Is there a reference clip? Then match its opening shot for shot, and take its music only for a review copy,
      without voices.
- [ ] The arc in §1, on the music's beats, with the brand on the first impact and the end card on the last hit.
- [ ] Real screens with labelled sample data, in the brand's first language.
- [ ] Calm motion: one direction through every transition, 3–5 s per screen, no shake or pulse.
- [ ] Whooshes subtle and clicks heard. Licensed music before anything goes to `Videos/`.
- [ ] Stills, the full build, `tools/qa.py` PASS, and the contact sheet, then deliver under 29 MB.
