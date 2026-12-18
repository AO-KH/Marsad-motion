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
- **The music is not licensed.** It is the second reference clip's soundtrack (a third party's launch video), so this
  version is a **review copy**: it is not in `Videos/`, and its audio file is not in git. Rebuild it from the clip:
  `ffmpeg -i <clip 2>.mp4 -vn -af "atrim=0:45.0,afade=t=out:st=44.55:d=0.45" -ar 48000 -c:a pcm_s16le
  fit/robotat-reference2.wav` (`fit/*.wav` is git-ignored). 160 BPM, the downbeat at 1.411 s (its impact), a stop on
  beats 90–96, the last hit at 42.95 s; the TikTok jingle after 46 s is cut. The first version, with its own original
  track, stays the one to publish.

| Time | Film beats (160 BPM) | Scene |
|---|---|---|
| 0–1.4 s | before n0 | The ribbons draw on, a flare. |
| 1.4 s | n0 | NASL's N mark blooms on the impact, alone. |
| 2.9 s | n4 | It turns edge-on into ROBOTAT. |
| 3.7 s | n6 | "introduces" comes in under it. |
| 4.4 s | n8 | The pair rises to a kicker; the title: Farmers Assistant, a line, مساعد المزارع. |
| 5.9 s | n12 | A light crosses the title. |
| 7.4 s | n16 | A dark card forms behind the title; a light runs round its rim. |
| 8.9–9.7 s | n20–22 | The card flips over: its back is the sign-in page, which grows to fill the frame. |
| 9.7–38.2 s | n22–98 | Sign in, the overview, a run planned, its KPIs and checklist, the readiness gates (Shaddad 01–06), Shaddad 01 ready, field alerts, baselines, a report's share link. |
| 38.2–40.4 s | n98–104 | "One clear view." in the music's stop. |
| 40.4–43 s | n104–111 | The overview switches to Arabic. |
| 43–46 s | n111– | The camera pulls back to the whole Arabic overview. |
| 45.95–50 s | the last hit | Light rays, ROBOTAT \| Farmers Assistant, "Make every hectare count.", nasl-tech.com. The track is silent from 47.9 s; the card holds 2 s past the music so nasl-tech.com reads for 1.5 s before the fade to black. |

Build: `./build_demo.sh robotat-erp-intro-2`, then `python3 tools/fast_ranges.py robotat-erp-intro-2 --run`.
`pages.js` is a copy of the first version's (its screens' sizes and boxes, the logo's paths): copy it again after
re-shooting the screens.
