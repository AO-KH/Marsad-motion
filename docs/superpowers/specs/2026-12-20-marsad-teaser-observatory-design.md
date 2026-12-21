# Marsad teaser, "The Observatory" — design

Date: 2026-12-20. Status: approved by the user («امشي على التصور»), as proposed in the conversation.

## Intent and why

The user asked, after the "How Marsad works" film is delivered, for a new clip: a **teaser**, **with no UI** (no app
screen at all), on a **new idea** («ابغى اسوي مقطع جديد بدون UI وفكره جديده ابغاه يكون تيزر»).

Every one of Marsad's 17 films so far is built on the app's real screens. This is the first one without them: the story
is told only with motion, symbols and two lines, in Marsad's main theme. The new idea comes from the name: «مرصد» is an
observatory, the place the sky is watched from, and no film has used that meaning yet.

What it is for: a short brand teaser for social media that makes a viewer stop, feel the idea of Marsad in seconds,
and remember the name and the site. The user did not say what it leads to (a date, an event, a launch); see "My calls".

## Goals

- 15 s. Vertical 9:16 (1080 × 1920) first, for social; a 16:9 (1920 × 1080) copy from the same source.
- One idea, readable without sound: a sky of your company's data, one change nobody noticed, Marsad catching it.
- Ends on the Marsad mark and marsadnasl.com.

## Non-goals

- No app screen, page, dialog, chart, table, cursor or UI fragment of any kind.
- No feature list, walkthrough, numbers, customer names or results.
- No voiceover.

## Anti-goals (a failure even if it plays)

- Sci-fi clichés: HUD frames, radar sweeps, scrolling code, scanning grids, glitch.
- Anything fast or showy: whips, spins, shakes, flashes, anything pulsing on the beat.
- Words that claim more than the product does: prediction, AI, real time (see the banned list below).
- The lenses used only as decoration again, so it looks like the other films with the screens removed.

## Constraints (binding)

- The main theme's exact values (`.claude/skills/marsad-campaign/references/main-theme.md`): stage `#06050E` with
  dust, the `RIM` palette for any lens or ring, `jt` type in Inter 500 white, gradient words
  `#DE0DFF → #F29BFF → #FFD9FA`, the mark with its own glow. No overshoot anywhere (the mark lands with
  `0.86 + 0.14·ez.dec(p)`; ignore main-theme.md's "3% overshoot" line). No punch except at most one 1.5 % on the mark's
  hit. Everything eases; nothing pulses on the beat.
- English first; a natural Arabic sentence under every line in IBM Plex Sans Arabic 500 (`'PlexAR'`), ≥ 36 px at
  1080 px wide (the main theme sets the Arabic under the English, smaller). Each line holds ≥ 3 s from its first word, its Arabic ≥ 1.3 s; every line
  is fully formed for ≥ 1 s (`references/quality-bar.md`).
- Banned in any on-screen text: real time, executed, purchase order, forecast, sovereign, PDPL, unhackable, blockchain,
  certified, "how it works", "step(s)", AI, and their Arabic (الوقت الفعلي، أمر شراء، تنبؤ، سيادي، كيف يعمل، الخطوة،
  الخطوات، الذكاء الاصطناعي).
- Music from `fit/` with its entry in `fit/CREDITS.md`, edited, never stretched. No voice. Licensed by default; for this
  teaser the user waived the licence and chose their own clip's music (2026-12-20, below).
- One `film.js` renders both formats (the engine's `pick(a16, a916)`), in a new folder `films/marsad-teaser-observatory/`.
- Final renders with motion blur (`SUB=4`), fast moves again with 16 samples (from a per-frame speed scan, ranges with
  the end excluded); QA prints `RESULT PASS` (pulse ≤ 1.15, shake 0, −14 ± 1.5 LUFS, true peak ≤ −1 dBTP) for each
  format; each MP4 < 29 MB.
- The motion guide (`MOTION-GUIDE.md`) applies: calm entrances 0.6–1 s, one idea per moment, a line in the music's
  pause where the music gives one.

## Approaches considered

1. **The observatory (chosen).** A sky of tiny lights (the company's data); one blinks out of step (a change nobody
   noticed); a ring of light glides in and catches it; lines draw from it to other lights and a constellation forms;
   the ring becomes the mark. New for Marsad, tells the product's idea without a screen, and the name explains itself.
2. **Kinetic type only.** Big words on the dark stage, beat by beat. Cheapest, but close to the type moments every
   film already has, so it is not a new idea.
3. **Data streams into one lens.** Scattered streams converge into a glowing lens that becomes the mark. Too close to
   the 48 s film's gather and the "How Marsad works" hook.

The user took the observatory design whole («امشي على التصور»).

## The film (15 s)

Beat times are fitted to the track by the builder; the shape is fixed:

| Time | What you see | Line |
|---|---|---|
| 0–3 s | Dark stage with dust. Hundreds of tiny lights fade in and drift very slowly, at different depths: the company's data, scattered. | — |
| 3–6 s | One light blinks in a rhythm unlike the others (off the beat, small): a change nobody noticed. | "Something just changed." · «شيء تغيّر للتو.» |
| 6–9 s | A ring of light (the `RIM` palette) glides in calmly, slows and comes to rest around the blinking light, which steadies and brightens in the gradient. | — |
| 9–11.5 s | Thin glowing lines draw from that light to a few others, one after another; a constellation forms. | "Marsad saw it." · «مرصد رآه.» |
| 11.5–15 s | On the music's hit the ring turns into the Marsad mark (its own glow); the constellation fades behind it; marsadnasl.com and the footer "NASL TECHNOLOGIES · RIYADH" appear and hold ≥ 2.5 s, to the last frame (a social video stops or loops on it). | — |

- Vertical layout: the sky fills the frame; lines sit in the upper third, the mark at the centre, the URL below it,
  all inside the area social apps leave clear (x 90–990, y 250–1520 of 1080 × 1920).
- 16:9 layout: the same scene recomposed (lines left of centre or above, the ring and the mark centred).
- Sound: the track's build under the sky and the catch, its hit on the mark. At most one soft cue when the ring
  settles; nothing on the blinks or the lines.

## My calls (the user can change them)

- **The ending:** the mark, marsadnasl.com and the footer — not «قريباً». Marsad is already live (its launch and
  campaign films end on the site), and the user didn't name a launch or date to tease. If the teaser leads to a date,
  an event or the "How Marsad works" film, the end card swaps the URL for that line.
- **The music:** first Koi-discovery's "Oxforf by Night". The user asked to change it and to search the web
  («غير الموسيقى»، «ابحث اكثر في الانترنت») and chose option 6 of seven previews («6»): Lily J, "Other World"
  (Mixkit, free licence; `fit/lilyj-other-world.mp3`, 140 BPM). It swells and falls silent twice, then hits at 9.19 s,
  so the mark lands there: every moment comes earlier than the table's seconds, and the end card holds from 10.9 s.
  Then the user sent a TikTok clip: «استخدم هذي واضبط الإيقاع» (use this and set the rhythm). Its music (no voices; no
  licence, which the user waived: "It is ok there no need to licensed") is the track now: 158.66 BPM, played from 4.44 s
  with a 1.5 s fade-in, so its breakdown carries "Marsad saw it." and the constellation (7.7 s), the bass's return is
  the mark's hit (9.20 s, the same second as before) and its next strong kick brings marsadnasl.com (10.7 s).
- **The lines:** "Something just changed." · «شيء تغيّر للتو.» and "Marsad saw it." · «مرصد رآه.» Both are true of a
  monitoring rule catching a change, a live feature.
- **No "Book your demo"** on the teaser's end: a teaser makes the name stick; the films ask for the demo.
- **The sky (the user's change, 2026-12-20):** «خل النجوم زي كذا» with a clip of a real night sky, and «وضف عليها شفق
  بنفسجي نفس هذا» with a clip of glowing nebula clouds. So the sky is now a real night sky: about 8,000 fine, crisp
  stars that do not move (about 3,000 clearly visible, as in their clip) and a faint Milky Way with dark dust lanes,
  among which the lights of the table (the company's data) are the brighter stars. Over it a purple aurora: soft
  nebula clouds from deep indigo through violet and magenta to pink hearts, standing as two walls left and right with
  a channel of open sky down the middle for the type, the odd light, the constellation and the end card. It fades in
  with the sky, rises with the second swell and settles on the end card, drifting and turning slowly (calm, unlike
  the fast-changing clouds of their clip, as the theme asks).

- **The data (the user's change, 2026-12-20):** «وابغاك تاخذ من هذا المقطع كيف ان البيانات مبعثره» with a clip of
  light debris round a soft cross flare, then «النجوم للحين موجوده لاتشيلها» (the stars stay, don't remove them). So
  every star stays as it was, and over them the company's data is scattered as in that clip: about 190 fragments of
  light (short streaks, most of them level or upright, some with a split cyan/pink edge; glints; broken pixels;
  points) that flicker and glint a few at a time, off the beat; a dozen glittering shelves of tiny iridescent specks
  with a crisp lower edge, half of them just above or below the odd light's level (the clip's swarms along its cross);
  and six dotted columns beside its upright axis. The odd light, at the clip's heart, flares in its soft cross (a
  bloom, wide and thin anamorphic bands, thin bright arms) with each blink, holds it while the ring holds the light
  (a reticle: the observatory's sight on the change) and folds it into the mark on the hit. All of it keeps clear of
  the type, and the shelves keep clear of the odd light and the constellation's lights.

- **The data as glowing stars (the user's change, 2026-12-20):** on a frame of that version, «غير هذي وخلها نجوم
  مضيئة» (change these, make them glowing stars). So the streaks, broken pixels, glittering shelves and dotted columns
  are gone, and the company's data is glowing stars over the sky's stars, which stay as they were: about a hundred,
  brighter than the sky's stars, each a white core in a soft halo, the larger ones with four thin spikes, twinkling
  slowly and glinting a few at a time, off the beat. They are scattered evenly, never in clumps, and keep clear of the
  odd light, the constellation's lights and lines (so none passes for a constellation star), the mark and the type.
  The odd light's cross, the aurora and the stars are unchanged.
- **No words, and the ontology (the user's changes, 2026-12-20):** «شيل الكلام ابغاها تصير رمزيه» (remove the words,
  make it symbolic) and, asked which words, «كل الكلام» (all of them): both lines, the URL and the footer are gone, and
  the teaser ends on the mark alone (the link goes in the post's caption). Then «وابغاك توضح ال ontology والترابط إذا
  مرصد شاف التغيير» (show the ontology and how things connect once Marsad sees the change). So once the ring holds the
  changed light (7.3 s) its links draw out on the music: in the breakdown (7.7 s) five links, one every half beat,
  reach five records, each opening as a small ring of light as its link arrives (off the beat), and the cross gives
  way to them; on the bass return (9.2 s) links from those five reach eight more records, then the records link to
  each other (six links, some between the five, some between the outer records): the ontology, whole by 10.1 s. On
  the strongest kick (10.7 s) the web draws back into the centre, the outer links first, and the ring folds into the
  mark, which holds alone from 11.3 s to the last frame. The records carry no names (no words). This replaces the
  film table's rows from 9 s on and its "Line" column, and the layout notes about lines and the URL. The stars, the
  aurora and the glowing stars stay; the glowing stars keep clear of the whole web.
- **Where the ring comes from (the user's choice, 2026-12-21):** asked «الدائره من وين جايه؟» (where does the circle
  come from?) and offered three entrances (from the frame's edge like a telescope lens sweeping the sky, out of the
  light itself, or as it was), the user chose «١», the first. So the ring no longer fades in out of nowhere: from 5.0 s
  it sweeps in from beyond the left edge, wholly outside the frame at first and at full strength (the edge reveals
  it), along a gentle arc, already moving as it crosses the edge and slowing into its rest on the odd light at 7.3 s
  (unchanged), with no overshoot. This replaces "glides in calmly" in the film table's 6–9 s row.
- **A shooting star instead of the ring (the user's change, 2026-12-21):** «ابغى اغير الدائره اخليها شهاب» (I want
  to change the circle, make it a shooting star). So the ring is gone: none comes in, none holds the light and none
  folds into the mark. From 6.2 s (beat 16) a shooting star falls from beyond the frame's top left on a straight
  line, a white-hot head in a pink and magenta glow with a thin tail in the brand gradient, the tail as long as its
  speed makes it, so it draws in as the star slows into the light. It lands at 7.3 s (beat 19, where the swoosh
  peaks) and sinks into the light within a beat as the light steadies and its cross grows. The links draw out of the
  light itself, and on the hit the light becomes the mark. This replaces the previous bullet's entrance. The records
  still open as small rings of light.
- **Like the user's reference clip, in purple (the user's change, 2026-12-21):** the user sent a 10 s clip (a star
  trailing twisting ribbons swoops, loops and dives into a star, which bursts; then spokes and a web) with «ابغى شي
  قريب من هذا» (I want something close to this), and chose «بنفسجي» (purple), Marsad's palette, over the clip's blue
  and gold. So from 3.9 s (beat 10) the shooting star swoops in from beyond the top left trailing three twisting
  translucent ribbons and glitter: down and along the bottom, round one loop that crosses its own track, up the right
  side and over, diving into the light at 7.3 s (beat 19, unchanged). The light bursts there: a core that swells and
  settles, spiky rays, a shockwave with a ragged glowing edge, sparks flying out, all gone by 8.4 s. The web is radial
  like the clip's: from 7.7 s sixteen links sweep out of the light to sixteen records, at 9.2 s eight children light
  further out, then thirty-two links join the records, whole by 10.1 s; each record is a small star in its lens. The
  gather and the mark are unchanged. This replaces the previous bullet's straight fall and the five-and-eight web.
- **Real, like the user's second reference (the user's change, 2026-12-21):** the user sent a 22 s clip of a real
  starfield (white stars on a near-black sky, star clusters, a slow push in, then a flight through the stars and a
  constellation that draws the Marsad mark) with «شف هذا كيف واقعي» (look how real this is), and chose option 1: keep
  this story and make its sky real. So the camera moves slowly in towards the odd light the whole time: the sky's
  lights, the glowing stars, two or three globular star clusters and the dust stream straight out from it, the nearer
  the faster, never faster than 2.5 px a frame (no warp). The fine stars, the Milky Way, the aurora, the odd light and
  the records are at infinity and stay put. The stars are white, blue-white or warm; the night is near black (median
  luma about 11, the reference's 9). The aurora stays (the user's call) but much fainter, its faint veil cut to black so
  only its clouds glow. The web is the reference's constellation: thin lavender-white lines between white stars, with a
  small star halfway along each spoke and each child's link. The shooting star, the burst and the mark keep Marsad's
  purples (the previous bullet).

## Left to the builder

The number, sizes and depths of the lights; the constellation's shape; which light blinks and where; the ring's path;
the exact beat of each moment on the chosen track; the vertical and horizontal compositions; the check harness
(modelled on `films/marsad-how-it-works/check.js`).

## Delivery

Both MP4s to the user, then into `Videos/Marsad/Campaigns/` as "Marsad Platform - Teaser, The Observatory (15s, 9x16)"
and "(15s, 16x9)", with rows in `Videos/README.md` and `HANDOFF.md`. Work starts after the "How Marsad works" film is
delivered.
