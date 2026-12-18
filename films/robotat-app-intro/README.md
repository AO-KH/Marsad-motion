# Robotat app — introduction film

A 30 s introduction to the ROBOTAT app: the customer app for Robotat's farm robots (the products, booking a site
assessment and following it, in Arabic and English). It is a different brand from Marsad, kept here because it is
built with this repo's engine and tools.

- **Brief** (2026-12-18): «هذا تطبيق روبوتات واحتاج اسوي منه مقطع تعريفي نفس هذا المقطع» ("this is Robotat's app; I
  need an introduction clip like this one"), with the app's repository (AO-KH/robotat) and a reference clip: a phone
  app's launch teaser (macro shots of its 3D app icon, the icon on a home screen, the phone beside one line per
  feature, the icon again at the end).
- **Status: review copy.** Its audio is the reference clip's own and is not licensed, so the video is not in
  `Videos/` and the audio file is not committed (`fit/*.wav` is ignored). To publish it, license that track or swap in
  original music, then rebuild.
- **Build**: put the reference's audio at `fit/robotat-app-reference.wav`
  (`ffmpeg -i <reference.mp4> -vn -af "atrim=0:29.9,afade=t=out:st=29.3:d=0.6" -ar 48000 -c:a pcm_s16le fit/robotat-app-reference.wav`),
  then `./build_demo.sh robotat-app-intro` and `python3 tools/fast_ranges.py robotat-app-intro --run` (16 sub-frames
  on the fast moves). Out: `out/robotat-app-intro-16x9.mp4`.

## The film

The reference's structure in Robotat's own look: the app's near-black purple and its purple glows, white type with the
Arabic under it, the phone on the right.

| Time | Scene |
|---|---|
| 0–5.4 s | Two macro shots of the ROBOTAT app icon: its white R on the icon's purple gradient, built in 3D, with a band of light crossing it and a shallow depth of field; a whip between the two shots (3.3 s). |
| 5.41 s | On the first hit: the icon on an iPhone home screen; the camera pulls back to the whole phone, which moves right. "Meet the ROBOTAT app." «تطبيق ROBOTAT», "Autonomous farm robots · روبوتات زراعية ذاتية القيادة". |
| 7.9–8.6 s | A tap opens the app: the icon grows into its home page. |
| 8.82 s | The app's hero line, "Autonomous robots that work your land, every hour." «روبوتات ذاتية القيادة تعمل في أرضك، كل ساعة»; the home page scrolls through what the robots do. |
| 12.23 s | The products page (Shaddad, X-Grass Cutter, X-Cultivator, X-Sprayer): "One robot. Every environment." «روبوت واحد لكل بيئة», "One platform. Unlimited attachments." |
| 14.96 s | Booking: Book a site assessment, Email, the form typed in, Send by email, "Request sent". "Book a site assessment in about a minute." «احجز تقييماً للموقع في دقيقة تقريباً», "Free, with no commitment." |
| 19.73 s | Tracking: the dashboard and its assessments, the app's push "Site assessment scheduled", the visit's page (received, scheduled, completed). "Track it from your phone." «تابع الحجز من هاتفك». |
| 23.14 s | The phone turns over into the Arabic app (right to left). "In Arabic and English." «بالعربية والإنجليزية». |
| 27.23 s | On the last hit: the 3D icon, ROBOTAT, "Autonomous farm robots" «روبوتات زراعية ذاتية القيادة», www.robotat.sa. |

Music: the reference clip's audio, cut at 29.9 s before the platform's jingle. The scene changes sit on its hits (5.41,
8.82, 12.23, 14.96, 19.73, 23.14 and 27.23 s), as the reference's own cuts do.

## Truth

- Every screen is the client's app, built from its repository and captured at 3x in an iPhone-sized view (393×759,
  the web view under the status bar), with every API call answered by sample data in `app/shoot.js`. The products are
  the app's own seed (migrations 0004, 0016 and 0017: `app/products.json`). The customer (Faisal), the bookings (#9,
  #11, #12, #14) and the visit's date are sample data, labelled "Sample data · بيانات تجريبية" while they are on screen.
- The push banner's words are the app's (`server/lib/messages.ts`). The lines quote the app and its App Store copy
  (`docs/APP_STORE.md`): the hero line, "One robot. Every environment.", "One platform. Unlimited attachments.",
  "about a minute", free and with no commitment, "Track it from your phone", received, scheduled, completed, Arabic and
  English with right-to-left. "Autonomous farm robots" is that copy's subtitle and www.robotat.sa its support URL.
- The film does not say the app is on the App Store: no live listing could be confirmed. No specs or results are
  claimed.
- The app's header shows ROBOTAT only: the captures clip the "by NASL" part of the lockup (`app/shoot.js`), per the
  client's rule that NASL's mark does not sit beside ROBOTAT (2026-12-18). The app itself still shows the full lockup.
- The icon is the app's own (the wordmark's R in white on `#66429a → #a64c9d`), rebuilt here in 3D from the R's
  vector.

## Files

| Path | What |
|---|---|
| `film.json`, `film.js`, `film.css` | The film (the engine's campaign-film format). |
| `pages.js` | Written by `app/shoot.js`: each screen's size and part boxes, and the ROBOTAT wordmark's paths (from the ERP film's `assets/logo-paths.js`; the first is the icon's R). |
| `pages/` | The app's screens at 3x, and `shots.json` with their boxes. |
| `app/shoot.js` | Captures the screens from the app's built client, with the sample data. |
| `app/products.json` | The app's seeded products. |

To recapture the screens: clone AO-KH/robotat outside this repo, run `npm ci --ignore-scripts` and
`NODE_ENV=production npx vite build` there, then `node films/robotat-app-intro/app/shoot.js <clone>/dist/public`.
