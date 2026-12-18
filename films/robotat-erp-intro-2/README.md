# Robotat ERP — introduction film, version 2

The client's second brief (2026-12-18), after the first version (`films/robotat-erp-intro`): two more launch videos and
"use the beginning of the first clip and the music of the second clip, the 51-second one".

- **The opening** follows the first clip's beginning, in Robotat's colours. Violet-white light ribbons draw on across
  the black with a flare. On the music's impact Robotat's mark blooms, then flips edge-on into the official lockup,
  ROBOTAT BY NASL. The lockup rises to a kicker over the title, ROBOTAT | ERP, with "Operations workspace ✦ مساحة عمل
  تشغيلية" under it. A dark card fills in behind the title and grows into the sign-in page.
- **The scenes after it** are the first version's, on the same captured screens (`films/robotat-erp-intro/pages`),
  re-timed to this music: `B()` in `film.js` maps the first version's beats onto it scene by scene. "One clear view."
  now sits in the music's stop, the Arabic switch comes when the music returns, and the camera then pulls back to the
  whole Arabic overview before the end card lands on the last hit.
- **The music is not licensed.** It is the second reference clip's soundtrack (a third party's launch video), so this
  version is a **review copy**: it is not in `Videos/`, and its audio file is not in git. Rebuild it from the clip:
  `ffmpeg -i <clip 2>.mp4 -vn -af "atrim=0:45.0,afade=t=out:st=44.55:d=0.45" -ar 48000 -c:a pcm_s16le
  fit/robotat-reference2.wav` (`fit/*.wav` is git-ignored). 160 BPM, the downbeat at 1.411 s (its impact), a stop on
  beats 90–96, the last hit at 42.95 s; the TikTok jingle after 46 s is cut. The first version, with its own original
  track, stays the one to publish.

| Time | Beats (160 BPM) | Scene |
|---|---|---|
| 0–1.4 s | before k0 | The ribbons draw on, a flare. |
| 1.4 s | k0 | The mark blooms on the impact. |
| 2.9 s | k4 | It flips into ROBOTAT BY NASL. |
| 4.4 s | k8 | The title: ROBOTAT \| ERP, "Operations workspace". |
| 6.1–6.7 s | k12.5–14 | The card grows into the sign-in page. |
| 6.7–35.2 s | k14–90 | Sign in, the overview, a run planned, its KPIs and checklist, the readiness gates, MAX-T 01 ready, field alerts, baselines, a report's share link. |
| 35.2–37.4 s | k90–96 | "One clear view." in the music's stop. |
| 37.4–40 s | k96–103 | The overview switches to Arabic. |
| 40–43 s | k103– | The camera pulls back to the whole Arabic overview. |
| 42.95–45 s | the last hit | The mark with light rays, ROBOTAT \| ERP, "Make every hectare count.", nasl-tech.com. |

Build: `./build_demo.sh robotat-erp-intro-2`, then `python3 tools/fast_ranges.py robotat-erp-intro-2 --run`.
`pages.js` is a copy of the first version's (its screens' sizes and boxes, the logo's paths).
