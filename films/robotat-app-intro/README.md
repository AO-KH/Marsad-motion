# Robotat app — introduction film

A 30 s introduction to the ROBOTAT app: the customer app for Robotat's farm robots (the products, booking a site
assessment and following it, in Arabic and English). It is a different brand from Marsad, kept here because it is
built with this repo's engine and tools.

- **Brief** (2026-12-18): «هذا تطبيق روبوتات واحتاج اسوي منه مقطع تعريفي نفس هذا المقطع» ("this is Robotat's app; I
  need an introduction clip like this one"), with the app's repository (AO-KH/robotat) and a reference clip: a phone
  app's launch teaser (macro shots of its 3D app icon, the icon on a home screen, the phone beside one line per
  feature, the icon again at the end).
- **Changes** (2026-12-19): a second clip's track as the music («استخدم هذا الصوت», "use this sound"), only its music
  and not its voices («وبس حط الموسيقى لاتحط اصوات الأشخاص»), and Arabic as the film's base language
  («خل العربي هو الاساس»).
- **Status: review copy, not for publishing.** Its music is that clip's (a TikTok post's track) and is not licensed.
  At the client's request (2026-12-22) the video is in `Videos/Robotat/` as "Robotat App - Introduction Film, Review
  Copy (30s, 16x9)"; the audio file is not committed (`fit/*.wav` is ignored). To publish it, license that track or
  swap in original music, then rebuild.
- **Build**: `python3 films/robotat-app-intro/app/music.py <the second clip.mp4>` writes `fit/robotat-app-music.wav`
  (it needs PyTorch and Demucs: `pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu` and
  `pip install demucs`; the separation takes a few minutes on a CPU). Then `./build_demo.sh robotat-app-intro` and
  `python3 tools/fast_ranges.py robotat-app-intro --run` (16 sub-frames on the fast moves). Out:
  `out/robotat-app-intro-16x9.mp4`.

## The film

The reference's structure in Robotat's own look: the app's near-black purple and its purple glows, the phone on the
right. Arabic first: each line is Arabic, large and set right to left against the phone's side (IBM Plex Sans Arabic,
the app's own Arabic face), with its English under it in smaller type and a sub line Arabic first. The app is shown in
Arabic throughout, with Arabic sample data; the iPhone home screen's app names are Arabic; the push is the app's Arabic
message; and the language scene turns the phone over into the English app.

| Time | Scene |
|---|---|
| 0–5.5 s | The reference's four macro shots, at its times, on the ROBOTAT icon (its white R on the icon's purple gradient, in 3D on the home screen, with a shallow depth of field): the R's top bar close and steep (from black); a cut at 1.83 s to low along the top bar, which stands tall beside the slit with a band of light across it; a cut at 3.13 s to a whip, grazing over the other apps and then up onto the icon (3.70 s); the icon from the front with the band across the R; a cut at 4.57 s to the top bar up close in a sheen, dimming out. |
| 5.50 s | A cut: the icon glowing on the iPhone home screen (Arabic app names); the camera pulls back fast to the whole phone, on the right. «تعرّف على تطبيق ROBOTAT.» "Meet the ROBOTAT app.", «روبوتات زراعية ذاتية القيادة · Autonomous farm robots» (6.40 s). |
| 7.83 s | The phone and the line leave upward; the phone rises again at the centre, in the app (8.03 s), and slides right. |
| 9.06 s | The app's hero line, «روبوتات ذاتية القيادة تعمل في أرضك، كل ساعة.» "Autonomous robots that work your land, every hour."; the home page scrolls through what the robots do; a tap on «منتجاتنا». |
| 12.23 s | The products page (Shaddad and its attachments): «روبوت واحد لكل بيئة.» "One robot. Every environment.", «منصّة واحدة. ملحقات بلا حدود.» "One platform. Unlimited attachments." |
| 14.96 s | Booking: «احجز تقييماً للموقع», «البريد», the phone, land size and location typed in, «أرسل عبر البريد», the request sent. «احجز تقييماً للموقع في دقيقة تقريباً.» "Book a site assessment in about a minute.", «مجاني وبلا أي التزام.» "Free, with no commitment." |
| 19.73 s | Tracking: «تقييماتي», the app's push «تم تحديد موعد الزيارة» tapped open, the visit's page (مطلوب، مجدول، مكتمل). «تابع الحجز من هاتفك.» "Track it from your phone.", «من الاستلام إلى الجدولة إلى الإنجاز.» |
| 23.14 s | The phone turns over into the English app (left to right). «بالعربية والإنجليزية.» "In Arabic and English.", «غيّر اللغة من القائمة.» "Switch it from the menu." |
| 27.23 s | On the last hit: the 3D icon, ROBOTAT, «روبوتات زراعية ذاتية القيادة» "Autonomous farm robots", nasl-tech.com (the client's choice for every Robotat end card, 2026-12-20; it was www.robotat.sa, the app's support URL). |

The opening was matched to the reference shot for shot on 2026-12-18 («خل الانميشن في البدايه مطابق للمقطع الي ارسلته لك»):
its cuts, camera moves and timing, with Robotat's icon, colours and lines in place of the reference's. One difference is
kept on purpose: from 8 s the reference shows the phone large with its bottom cut off; this film keeps the whole phone in
frame so the app's screens read in full.

The macro shots are WebGL (`film.js`, "the macro shots"): the screen is a plane seen through a pinhole camera, with the
icon exact on it (its rounded square from a distance field, its R from a 2048 px mask); a thin lens's depth of field read
from a blur pyramid; the glass's reflection of soft lights and of a band that greys the white R as a coated tile's does;
and, on the whip, a long shutter along each pixel's motion.

Music: the second clip's track with its voices taken out, fitted to the cuts by `app/music.py` (its notes say how):
Demucs estimates the voices and the music is the clip's audio minus them (a second pass found no voice left); the
track is stretched from 168 to 176 BPM with its pitch kept, so two of its beats make one of the film's 88; and three of
its sections are joined where it is near silent, so that its biggest intro hit falls on the cut at 4.57 s, its groove
starts on the pull-back's beat (5.41 s), its hits sit on the scene changes (8.82, 12.23, 14.96, 19.73 and 23.14 s), its
bridge plays under the language scene, and its strongest downbeat lands on the end card (27.23 s). Every hit was
measured within 10 ms of its cut. The clip's platform jingle never plays. The film's frames did not move for it.

## Truth

- Every screen is the client's app, built from its repository and captured at 3x in an iPhone-sized view (393×759,
  the web view under the status bar), with every API call answered by sample data in `app/shoot.js`. The products are
  the app's own seed (migrations 0004, 0016 and 0017: `app/products.json`). The customer (فيصل العتيبي, Faisal
  Al-Otaibi), his farm (مزارع الواحة), the bookings (#9, #11, #12, #14 in الخرج، الأحساء، القصيم) and the visit's date
  are sample data, in Arabic for the Arabic screens, labelled «بيانات تجريبية · Sample data» while they are on screen.
- The push banner's words are the app's Arabic message (`server/lib/messages.ts`: «تم تحديد موعد الزيارة»,
  `${ref} محدد في ${when}.`, the date as the server writes it in Arabic). The lines quote the app's Arabic and English
  strings (`client/src/i18n/ar.ts`, `en.ts`) and its App Store copy (`docs/APP_STORE.md`): the hero line, «روبوت واحد
  لكل بيئة», «منصّة واحدة. ملحقات بلا حدود», "about a minute", free and with no commitment, «تابع الحجز من هاتفك»,
  received, scheduled, completed, Arabic and English. «روبوتات زراعية ذاتية القيادة» / "Autonomous farm robots" is
  that copy's subtitle.
- On a phone the app's language switch is in its menu (the header's switch is hidden at that width), so the film says
  «غيّر اللغة من القائمة» and not that one tap switches it.
- The film does not say the app is on the App Store: no live listing could be confirmed. No specs or results are
  claimed.
- The app's header shows ROBOTAT only: the captures clip the "by NASL" part of the lockup (`app/shoot.js`), per the
  client's rule that NASL's mark does not sit beside ROBOTAT (2026-12-18). The app itself still shows the full lockup.
- The icon is the app's own (the wordmark's R in white on `#66429a → #a64c9d`), rebuilt here in 3D from the R's
  vector.

## Notes for the client (seen while capturing the Arabic screens)

- The land size is shown with " ha" after it in both languages (`Dashboard.tsx` and `AssessmentDetail.tsx` add it to
  the number), so the Arabic screens read «40 ha»; the form's field asks for a bare number, which is what the film types.
- A phone number typed as "+966 55 000 0000" into the Arabic form shows its parts in reverse order (the field is right
  to left); the film types 0550000000.

## Files

| Path | What |
|---|---|
| `film.json`, `film.js`, `film.css` | The film (the engine's campaign-film format). |
| `pages.js` | Written by `app/shoot.js`: each screen's size and part boxes, and the ROBOTAT wordmark's paths (from the ERP film's `assets/logo-paths.js`; the first is the icon's R). |
| `pages/` | The app's screens at 3x, and `shots.json` with their boxes. |
| `app/shoot.js` | Captures the screens from the app's built client, in Arabic and English, with the sample data. |
| `app/music.py` | Builds the music from the second clip: its voices out, stretched and joined on the cuts. |
| `app/products.json` | The app's seeded products. |

To recapture the screens: clone AO-KH/robotat outside this repo, run `npm ci --ignore-scripts` and
`NODE_ENV=production npx vite build` there, then `node films/robotat-app-intro/app/shoot.js <clone>/dist/public`.
