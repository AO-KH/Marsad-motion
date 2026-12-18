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
| 0–5.5 s | The reference's four macro shots, at its times, on the ROBOTAT icon (its white R on the icon's purple gradient, in 3D on the home screen, with a shallow depth of field): the R's top bar close and steep (from black); a cut at 1.83 s to low along the top bar, which stands tall beside the slit with a band of light across it; a cut at 3.13 s to a whip, grazing over the other apps and then up onto the icon (3.70 s); the icon from the front with the band across the R; a cut at 4.57 s to the top bar up close in a sheen, dimming out. |
| 5.50 s | A cut: the icon glowing on the iPhone home screen; the camera pulls back fast to the whole phone, on the right. "Meet the ROBOTAT app." «تطبيق ROBOTAT», "Autonomous farm robots · روبوتات زراعية ذاتية القيادة" (6.40 s). |
| 7.83 s | The phone and the line leave upward; the phone rises again at the centre, in the app (8.03 s), and slides right. |
| 9.06 s | The app's hero line, "Autonomous robots that work your land, every hour." «روبوتات ذاتية القيادة تعمل في أرضك، كل ساعة»; the home page scrolls through what the robots do. |
| 12.23 s | The products page (Shaddad, X-Grass Cutter, X-Cultivator, X-Sprayer): "One robot. Every environment." «روبوت واحد لكل بيئة», "One platform. Unlimited attachments." |
| 14.96 s | Booking: Book a site assessment, Email, the form typed in, Send by email, "Request sent". "Book a site assessment in about a minute." «احجز تقييماً للموقع في دقيقة تقريباً», "Free, with no commitment." |
| 19.73 s | Tracking: the dashboard and its assessments, the app's push "Site assessment scheduled", the visit's page (received, scheduled, completed). "Track it from your phone." «تابع الحجز من هاتفك». |
| 23.14 s | The phone turns over into the Arabic app (right to left). "In Arabic and English." «بالعربية والإنجليزية». |
| 27.23 s | On the last hit: the 3D icon, ROBOTAT, "Autonomous farm robots" «روبوتات زراعية ذاتية القيادة», www.robotat.sa. |

The opening was matched to the reference shot for shot on 2026-12-18 («خل الانميشن في البدايه مطابق للمقطع الي ارسلته لك»):
its cuts, camera moves and timing, with Robotat's icon, colours and lines in place of the reference's. One difference is
kept on purpose: from 8 s the reference shows the phone large with its bottom cut off; this film keeps the whole phone in
frame so the app's screens read in full.

The macro shots are WebGL (`film.js`, "the macro shots"): the screen is a plane seen through a pinhole camera, with the
icon exact on it (its rounded square from a distance field, its R from a 2048 px mask); a thin lens's depth of field read
from a blur pyramid; the glass's reflection of soft lights and of a band that greys the white R as a coated tile's does;
and, on the whip, a long shutter along each pixel's motion.

Music: the reference clip's audio, cut at 29.9 s before the platform's jingle. From 12.23 s the scene changes sit on its
hits (12.23, 14.96, 19.73, 23.14 and 27.23 s). The opening keeps the reference's own cut times (5.50 and 9.06 s), a few
frames after its hits at 5.41 and 8.82 s.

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
