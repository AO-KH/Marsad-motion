# Robotat ERP — introduction film

A 54 s introduction to the Robotat ERP, the operations workspace for the Robotat robot fleet (Robotat by NASL). It is a
different brand from Marsad, kept here because it is built with this repo's engine and tools.

- **Brief** (2026-12-18): "this is new system it is ERP for my robot system and i want to make introduction motion
  graph", with the ERP's front end (`ROBOTAT-FRONTEND-main.zip`), its feature report (`FRONTEND_FEATURES.pdf`) and a
  software launch video "for inspiration".
- **Delivered**: `Videos/Robotat/Robotat ERP - Introduction Film (54s, 16x9).mp4`, 1080p with motion blur.
- **Build**: `python3 tools/make_robotat_theme.py` (the music, once), `./build_demo.sh robotat-erp-intro`, then `python3 tools/fast_ranges.py robotat-erp-intro --run` (16
  sub-frames on the whips and zoom-throughs). Out: `out/robotat-erp-intro-16x9.mp4`.

## The film

The reference's structure in Robotat's own look: a purple-black stage with the brand's two glows and its dotted wave
(the app's `robotat-surface`), the app's real screens as floating windows, white type with the Arabic under it.

| Beats | Time | Scene |
|---|---|---|
| k0–12 | 0–8.2 s | The hook: the field's records scattered in depth (a run log, a paper checklist, chats, weather, a sticky note, an email, a calendar). "Your robots work in the field." / "Their records live everywhere." They are pulled into the centre, where the mark's three frames assemble. |
| k12–16 | 8.2–10.9 s | On the music's drop the mark ignites with light rays: ROBOTAT \| ERP, "Operations workspace · مساحة عمل تشغيلية"; it holds, then whips into the app. (The robot renders were taken out at the client's request, 2026-12-18.) |
| k16–20 | 10.9–13.6 s | Sign in: "Make every hectare count." The cursor signs in. |
| k20–28 | 13.6–19.1 s | The operations overview: "Good morning, Omer.", the four counters lift, the operations pulse grows. "Every site, run and robot. One view." |
| k28–34 | 19.1–23.2 s | Create a new run: site WC6Q, plot PLOT_001, task Mowing, Save. "Plan every run." |
| k34–44 | 23.2–30 s | The run's four KPIs lift ("Every run, measured."); the Checklist tab: the 13 items turn Pass ("13 checks, before and after."). |
| k44–52 | 30–35.5 s | A flash into the readiness gates: Availability, Equipment, Battery, Calibration as light columns; six robots pass, MAX-T 06 stops at Availability. Counters: checked 6, ready 5, needs attention 1. "Every robot checked before it runs." |
| k52–56 | 35.5–38.2 s | MAX-T 01: Ready, its four readiness checks. "Ready for dispatch." |
| k56–68 | 38.2–46.4 s | Whips through field alerts (frost risk, high wind, irrigation need), baselines (robot vs traditional) and a report's public share link. |
| k68–72 | 46.4–49.1 s | The overview switches to Arabic. "In Arabic and English." |
| k72–76 | 49.1–51.8 s | A flash: "One clear view. · عرض واحد واضح." on the app's light colour. |
| k76–80 | 51.8–54.5 s | On the track's last hit: the mark with light rays, ROBOTAT \| ERP, "Make every hectare count. · اجعل كل هكتار ذا قيمة.", nasl-tech.com. |

Music: "Robotat ERP — One Clear View" (`fit/robotat-erp-theme.mp3`), an original track written to the film's cuts by
`tools/make_robotat_theme.py` (88 BPM, E minor, nothing sampled): a drone, a clock tick and a far-away arpeggio under
the hook, a build whose last beat drops out (the dim mark), an impact and the groove on the logo (k12), a lift with a
glass-bell melody on the gates' flash (k44), a breakdown under "One clear view." (k72) and the last hit on the end card
(k76). The client asked to change the first cut's track, SoundSurfer's "Product Video" (2026-12-18). Sound effects:
whooshes on the transitions, the client's mouse click on each press (`film.json`); the track carries the impacts.

## Truth

- Every app screen is the client's ROBOTAT front end, run locally with sample data (`app/mock.js`), and is labelled
  "Sample data · بيانات تجريبية". Its codes follow the client's own seed (sites WC6Q, WC7C, V9W6, QHP8; runs
  `SITE_TASK_COND_R###`; "Omer Admin"; the 13 checklist items word for word). Robot speeds and equipment widths are left
  empty: the brand brief has no such specs.
- The lines quote the app where they can: "Make every hectare count." («اجعل كل هكتار ذا قيمة.»), "one clear view"
  («عرض واحد واضح»), "Operations workspace" («مساحة عمل تشغيلية»), "Ready for dispatch" («جاهز للإرسال»), the
  readiness checks' names. The others describe what the screens show: 13 pre/post checks per run; readiness computed
  before a run (blocking issues refuse run starts, per the feature report); Open-Meteo weather alerts per site;
  baselines; report packs with share links; Arabic and English.
- The hook's records are drawn here (generic, no brands). There is no robot photo: the client had the company
  profile's two renders taken out (2026-12-18). The logo is the app's own vector (`components/robotat-logo.tsx`, traced
  from the official artwork). No results, customers or specs are claimed.

## Files

| Path | What |
|---|---|
| `film.json`, `film.js`, `film.css` | The film (the engine's campaign-film format). |
| `pages.js` | Generated by `app/shoot.js`: the logo's paths and every screen's size and part boxes. |
| `pages/` | The app's screens at 3x (`app/shoot.js`), `shots.json` with the boxes. |
| `app/mock.js` | The sample data: answers every API call the screens make. |
| `app/shoot.js` | Captures the screens from the front end. |
| `app/probe.js` | Lists the API calls a screen makes (to fill `mock.js`). |
| `assets/` | `mark.svg`, `wordmark.svg`, `logo-paths.js` (the app's logo), `logo-robotat-by-nasl-white.png` (the official lockup), `dotted-wave.svg` (the app's texture). |

To recapture the screens: unzip the front end anywhere (not in this repo), `npm ci`, `npx next build`,
`npx next start -p 3100`, then `node films/robotat-erp-intro/app/shoot.js`.

## After this film was rendered (2026-12-18)

The client's later notes, applied in version 2 (`films/robotat-erp-intro-2`): the robot is called Shaddad, the product
is introduced as Farms ERP (مساعد المزارع), and NASL's N mark comes off the ROBOTAT wordmark. The shared captures in
`pages/` were re-shot for it: the sample fleet is Shaddad 01–06 (`app/mock.js`), and `app/shoot.js` hides the N mark
in the app's sign-in page and sidebar. The video in `Videos/Robotat/` predates this. Before this film is rendered
again, its own MAX-T labels (the hook's run log and the gates in `film.js`) and its N mark (the hook and the end card)
need the same change.
