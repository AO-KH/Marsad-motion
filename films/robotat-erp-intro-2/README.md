# Robotat ERP — introduction film, version 2

The client's second brief (2026-12-18), after the first version (`films/robotat-erp-intro`): two more launch videos and
"use the beginning of the first clip and the music of the second clip, the 51-second one".

- **The opening** follows the first clip's beginning, in Robotat's colours. Violet-white light ribbons draw on across
  the black with a flare. On the music's impact NASL's N mark blooms, on its own; it turns edge-on into the ROBOTAT
  wordmark; "introduces" comes in under it; the pair rises to a kicker over the title, **Farmers Assistant**, with a line under it and its Arabic name, **مساعد المزارع**. A dark
  card forms behind the title and flips over into the sign-in page.
- **The client's next notes (same day)**: the robot is called **Shaddad** (the sample fleet is Shaddad 01–06 in
  `films/robotat-erp-intro/app/mock.js`, its type a neutral "Field robot"); the opening says "Robotat introduces" its
  ERP, **مساعد المزارع** in Arabic and **Farmers Assistant** in English (renamed from "Farms ERP"); and NASL's N mark comes off the ROBOTAT wordmark everywhere. So ROBOTAT never has the N
  beside it (no ROBOTAT BY NASL lockup), the end card reads ROBOTAT | Farmers Assistant, and the app's own captures hide the
  mark beside the wordmark (sign-in page, sidebar; `app/shoot.js`). The app itself still shows it
  (`components/brand.tsx` in the client's front end). Then: "at the beginning, NASL's logo is fine", and "the logo
  without the words": NASL's N mark alone (the app's vector, in the brand gradient) opens the film on the impact.
- **The scenes after it** are the first version's, on the same captured screens (`films/robotat-erp-intro/pages`),
  re-timed to this music: `B()` in `film.js` maps the first version's beats onto it scene by scene. "One clear view."
  now sits in the music's stop, the Arabic switch comes when the music returns, and the camera then pulls back to the
  whole Arabic overview before the end card lands on the last hit.
- **Then (same day): "improve the transition at the beginning and make it a little longer".** The opening has 8
  more beats (3 s, 50 s in all): film.json's music `edit` plays the track's beats 8–12 twice more after beat 12, a
  steady two-bar groove, so the joins land on strong beats and the pattern runs on. The title holds, a light crosses
  it, a dark card forms behind it, and the card flips over into the sign-in page (the first clip's own move), in place
  of the old cross-fade of the title over the page. In `film.js`, `TN(n)` is the film's beat n and `T(k)` the track's
  beat k (beat 12 and later land 8 beats later), so every scene after the opening kept its place in the music.
- **Then: "slow the pace a bit after the intro".** The app section has one more phrase of the same groove (16 beats,
  6 s; 56 s in all): the music's `edit` plays the track's beats 32–48 once more after beat 48 (its 16-beat phrases
  from 16, 32 and 48 are near twins, so the repeat runs on). Each app scene gets about a fifth more time: `MAPN` in
  `film.js` places the first version's scenes on this film's beats, and `TA()` moves this version's own timings (its
  captions) with them. The opening and the music's stop, return and last hit keep their places in the track.
- **Then: "lower the whoosh" (2026-12-19).** Every air and swoosh effect is 9 dB quieter (about half as loud). The
  effects are levelled as one stem (`sfx_level`), so it went from -23 to -30 LUFS with them: the mouse clicks stay
  exactly where they were. The loudest whooshes (into "One clear view.", into the readiness gates, the card's
  flip) now sit 10-15 dB under the music instead of 1-6 dB.
- **Then: "make Arabic the base" (2026-12-19).** The film is Arabic first, like the app intro:
  - every caption is Arabic and large, with the English smaller under it, in the app's own words (عملية for a run);
  - the opening reads ROBOTAT **تقدّم** ("introduces", one word wiped on from the right, since its letters join), then
    the title **مساعد المزارع** with **Farmers Assistant** under it; the light crosses the title right to left;
  - the app is shown in Arabic: 14 new captures (`ar_*` in `films/robotat-erp-intro/pages`) with Arabic sample data
    (`films/robotat-erp-intro/app/mock_ar.js`: the same records with Arabic names, the 13 checklist items translated,
    the task and plot words the app's own Arabic labels; codes such as WC6Q, PLOT_001 and SHADDAD-01 stay as they are);
  - the Arabic pages are the English ones mirrored (same height, x → 1440 − x), so every camera move and cursor path
    takes the mirrored x (`MX()`, and `SX()` for a frame that sat off-centre); the camera reads each screen right to
    left, the whips run the other way, and the readiness gates run right to left (Availability first, on the right, as
    in the app's Arabic readiness card);
  - "One clear view." is **عرض واحد واضح.** with the English under it; the language scene now switches the overview
    from Arabic to English;
  - the end card reads ROBOTAT | **مساعد المزارع** (Farmers Assistant under it), then **اجعل كل هكتار ذا قيمة.** with
    "Make every hectare count." under it; the "Sample data" label reads بيانات تجريبية first and sits bottom right, on
    a dark pill so it reads over the app's white pages too.
  - One fix in the captures: in the Arabic page the share link's field is right to left, which moves the link's leading
    "/" to its far end (`api/v1/…/k7Q2mXa9Rt/`). The capture sets that field left to right, still aligned right. For the
    client: set `dir="ltr"` on the link and token fields.
  - One fix in the motion: the run page now arrives from behind (it grows into place, `zinFwd`) after the dive into the
    form's save button. Arriving from closer, as the other scenes do, reversed the motion on screen right after the
    dive, and QA flagged it as a shake at 22.4 s.
- **The music is not licensed.** It is the second reference clip's soundtrack (a third party's launch video), so this
  version is a **review copy**, not for publishing: it is in `Videos/Robotat/` as "Robotat Farmers Assistant -
  Introduction Film, Review Copy (56s, 16x9)" (the client's request, 2026-12-22), and its audio file is not in git.
  Rebuild it from the clip:
  `ffmpeg -i <clip 2>.mp4 -vn -af "atrim=0:45.0,afade=t=out:st=44.55:d=0.45" -ar 48000 -c:a pcm_s16le
  fit/robotat-reference2.wav` (`fit/*.wav` is git-ignored). 160 BPM, the downbeat at 1.411 s (its impact), a stop on
  beats 90–96, the last hit at 42.95 s; the TikTok jingle after 46 s is cut. The first version, with its own original
  track, stays the one to publish.

| Time | Film beats (160 BPM) | Scene |
|---|---|---|
| 0–1.4 s | before n0 | The ribbons draw on, a flare. |
| 1.4 s | n0 | NASL's N mark blooms on the impact, alone. |
| 2.9 s | n4 | It turns edge-on into ROBOTAT. |
| 3.7 s | n6 | تقدّم ("introduces") comes in under it. |
| 4.4 s | n8 | The pair rises to a kicker; the title: مساعد المزارع, a line, Farmers Assistant. |
| 5.9 s | n12 | A light crosses the title. |
| 7.4 s | n16 | A dark card forms behind the title; a light runs round its rim. |
| 8.9–9.7 s | n20–22 | The card flips over: its back is the sign-in page, which grows to fill the frame. |
| 9.7–44.2 s | n22–114 | In the Arabic app: sign in, the overview, a run planned, its KPIs and checklist, the readiness gates (شداد 01–06), شداد 01 ready, field alerts, baselines, a report's share link; each scene about a fifth longer than in the 50 s cut. |
| 44.2–46.4 s | n114–120 | عرض واحد واضح. ("One clear view.") in the music's stop. |
| 46.4–49 s | n120–127 | The overview switches from Arabic to English. |
| 49–52 s | n127– | The camera pulls back to the whole overview. |
| 51.95–56 s | the last hit | Light rays, ROBOTAT \| مساعد المزارع (Farmers Assistant), اجعل كل هكتار ذا قيمة. ("Make every hectare count."), nasl-tech.com. The track is silent from 53.9 s; the card holds 2 s past the music so nasl-tech.com reads for 1.5 s before the fade to black. |

Build: `./build_demo.sh robotat-erp-intro-2`, then `python3 tools/fast_ranges.py robotat-erp-intro-2 --run`.
`pages.js` is a copy of the first version's (its screens' sizes and boxes, the logo's paths): copy it again after
re-shooting the screens (`node films/robotat-erp-intro/app/shoot.js ar_login_filled ar_dash …` for the Arabic ones).
