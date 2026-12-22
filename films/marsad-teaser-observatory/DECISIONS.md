# The Observatory teaser: build decisions and open minor items

The 15 s teaser was built on 2026-12-20 from
[the plan](../../docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md) and
[the design](../../docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md),
task by task in one session (the client's choice), then reviewed as a whole by
a fresh reviewer, with one fix wave. Final check suite: 64 PASS after decision 39.

The plan's music block and timing table describe Lily J's "Other World" at
140 BPM. The film now runs on the client's clip at 158.66 BPM (decisions
14-17); the teaser's row in `HANDOFF.md` has the current timings.

These are the calls made during the build that the plan did not settle, each
with what it costs if it was wrong, and the small items left open.

## Decisions, in the order made

1. Work on main in place and push after each task, under the standing approval
   to commit and push to main. If wrong: the commits sit on main, not on a
   branch; each one can be reverted.
2. The music became Lily J, "Other World" (Mixkit 723), the client's pick
   («6»), in place of the plan's Oxforf; the plan's music block, the swoosh's
   beat and the timing were re-timed to its hit at 9.19 s before Task 1. If
   wrong: superseded by decision 14 anyway.
3. Lily J's licence is Mixkit's free licence (commercial use, no credit); the
   client also said a licence isn't needed ("It is ok there no need to
   licensed"). If wrong: the track is replaced before paid use (it has been
   replaced since).
4. The blink check reads the beat as (t - phase) / beat, since the downbeat is
   not at 0 (a plan edit). If wrong: nothing; it is the right formula.
5. The ring and constellation checks sweep to the mark's hit from the timing
   table, not to a hard-coded beat 18 (a plan edit). If wrong: nothing.
6. The "ring gone" check runs from the hit + 1 beat, matching the fold over
   [hit, hit + 1] (a plan edit). If wrong: a ring lingering in the fold's last
   part goes unseen.
7. The 16:9 footer sits at top 976 (the 48 s film's position), not the plan's
   1000: with the stage's 1.2 % push-in, 1000 put its text 2 px past the 54 px
   margin on the last frame. If wrong: the footer sits 24 px higher than the
   plan's table, in 16:9 only.
8. The sky follows the client's reference: about 8,000 still fine stars, a
   faint Milky Way with dust lanes, the 234 story lights kept as the brighter
   stars, and a purple aurora as two drifting cloud walls with a clear channel
   down the middle for the type, the odd light, the constellation and the end
   card. If wrong: the client wants clouds across the middle too (the matte
   opens it up).
9. The aurora drifts slowly (5-6 px/s, about 1 degree of turn, 7-10 s
   breathing), not the reference's fast morphing: the theme asks for calm
   motion and nothing on the beat. If wrong: faster drift is one number per
   layer.
10. The dust comes up with the sky, so the first frame is pure black. If
    wrong: none seen.
11. The stars check counts a star only where a pixel stands at least 25 above
    its 5 x 5 border, so the aurora's flat patches don't count as stars. If
    wrong: stars in bright cloud are undercounted by the check, not on screen.
12. Task 5's progress stills are the new-sky review stills already sent. If
    wrong: none.
13. The swoosh is 9 dB quieter (-10 to -19 dB), as asked. If wrong: one
    number and an audio-only re-mux. (Wrong: this never reached the mix; see
    decision 35.)
14. The music became the client's clip (@klsr.av), used as is: Demucs puts
    its voice stem at -70 LUFS against -18.2 LUFS of music, so it has no
    voices. It is cut at 21.70 s, before the clip's silence and TikTok's
    sting. If wrong: one ffmpeg command and a re-mux.
15. Its grid is 158.66 BPM with the downbeat at 0.028 s. The film starts it at
    4.44 s, so the bass's return (13.64 s into the track) is the hit at 9.20 s,
    the same second as before, with a 1.5 s fade-in. If wrong: numbers in
    `film.json` and a re-time.
16. The timing was re-timed on the new grid, every event within half a second
    of the old film: line 2 and the constellation on the breakdown, the mark on
    the bass's return, the URL on the next strong kick, the swoosh on the
    ring's rest. If wrong: numbers in the timing table.
17. The painters run to the film's end at any tempo (they stopped at beat 34,
    which at the new tempo left the last 2 s blank); a new check holds the sky
    on the last frame. If wrong: none on screen.
18. The clip's music is not licensed; the client waived a licence for the
    teaser's music, so the new teaser replaced the old one in `Videos/`. If
    wrong: one revert of the two MP4s. (See decision 24.)
19. The data follows the client's second clip, over the stars, which stay
    exactly: 190 fragments (mostly level or upright dashes, some with a split
    cyan/pink edge; glints, chips and dots), 12-14 glittering shelves (half
    along the odd light's level) and 6 dotted columns beside its upright axis,
    all clear of the type. If wrong: one layer to tone down or drop.
20. The odd light carries the clip's soft cross: it blooms with each blink,
    holds while the ring holds the light and folds into the mark on the hit.
    If wrong: the cross can be dropped without touching anything else.
21. The stars check's "odd light still clear" sample is the first frame from
    5 s with the flare off, since the flare lifts nearby dim stars over the
    detector's threshold. If wrong: none.

From the final review:

22. The blink pairs are three beats apart (8 blinks, 3.0-6.6 s), not one bar
    apart, so no two blinks fall at the same place in the bar: the design's
    "a rhythm unlike the others". If wrong: the timing table and its copy in
    `check.js`, and a re-render of 2.5-7.8 s.
23. The blink rises in 0.2 s (it was 0.08 s), and its cross rises and peaks
    with it, off the beat. Before, the cross peaked 0.16 s after the light,
    which put it on three bar downbeats. If wrong: the blink reads a little
    softer; two constants.
24. The licence waiver covers the teaser's music: it was said while the
    teaser's music was being chosen, before the Lily J pick, and the client
    then chose the clip for the same teaser. The teaser stays in `Videos/`,
    and its rows say it is for organic posts only, not paid ads, until the
    music is licensed or replaced. They also say "a TikTok clip the client
    sent", not "the client's own", which nobody has checked. If wrong: a
    review copy instead, one move and two row edits.

After delivery, at the client's request:

25. The data became glowing stars («غير هذي وخلها نجوم مضيئة», on a frame
    showing the streaks and shelves): 110 in 16:9 and 90 in 9:16, each a white
    core in a soft halo, the larger ones with four thin spikes, twinkling
    slowly (2-5 s) and glinting off the beat. They are scattered evenly (at
    least 40 px apart), not along the odd light's axes, and kept clear of the
    constellation's lights and lines and of the mark as well as the text, so
    none passes for a constellation star. If wrong: one count per format and a
    few constants; the stars, aurora and flare are untouched.
26. The new clearance check measures the footer's text with a Range, since the
    footer is a full-width block. If wrong: a star in the footer's row far
    from its text would be flagged, or one near it missed; none is on screen.

Then, at the client's request, no words and the ontology:

27. Every word went («شيل الكلام ابغاها تصير رمزيه»; asked which, «كل الكلام»):
    both lines, the URL capsule and the footer. The teaser ends on the mark
    alone, and the link goes in the post's caption. The fonts are no longer
    loaded, and the no-text check also counts text drawn on the canvas. If
    wrong: the lines and the end card come back from git (19ec9c8).
28. The ontology («وابغاك توضح ال ontology والترابط إذا مرصد شاف التغيير») is
    a web out of the changed light: five links one every half beat from the
    breakdown (k20), eight more records on the bass return (k24, k24.5), then
    six links between records (k25, k25.5: three between the five, three
    between outer records). It is a web, not a tree, so the links between
    records show how things connect. The records carry no names, since there
    are no words. If wrong: the counts and beats are in `LAY` and `TM`.
29. The records are small rings of light in the ring's own palette, each with
    its light at the heart and a soft halo that blooms as its link arrives.
    The theme's dark-bodied lens was tried first: at 17-24 px across it read
    as black holes, worst on the aurora. If wrong: one line in `drawNodes`.
30. The mark moved from the bass return (k24) to the strongest kick (k28,
    10.71 s). On it the web draws back into the centre (the outer links over
    k28-29, the five over k28.5-29.5) instead of fading in place, and the mark
    holds alone from 11.3 s, 3.7 s to the last frame. The aurora's end dip
    moved with it (k29-33). If wrong: timing constants only.
31. The cross now gives way as the first links draw: full to k20.5, gone by
    k22.5. This also settles open item 7 (ring and cross reading as a
    crosshair). If wrong: one `TM` entry.
32. The first-wave links are half a beat apart (was 0.6), so each reaches its
    record a quarter beat off the beat, and every record's bloom peaks off it;
    the second wave's slots are on the half beats with 0.75-beat draws for the
    same reason. If wrong: the blooms move a little.
33. The eight outer records are lights of their own (their own seed), placed
    at least 36 px from every other light over the film, so the sky's lights
    stay exactly where they were; fine stars within 26 px of a record are
    dimmed, as round the five. In 9:16 the two lower records sit in the dark
    between the aurora's walls: the first place put one on the brightest pink
    cloud, where the contrast check failed. The aurora itself is unchanged.
    If wrong: a few offsets in `LAY.out`.
34. The glowing stars were re-scattered (same seed) clear of the whole web and
    no longer kept off the text rows, so their places changed; their number,
    look and twinkle did not. If wrong: they can be kept off more of the frame.
35. The swoosh is quieter («قلل من صوت ال whoosh», 2026-12-21), and this time
    in the mix. Decision 13's cut never reached it: the effects are levelled
    as one stem (`sfx_level`), and with a single effect that level alone sets
    it, so the stem went straight back to -23 LUFS. Now `sfx_level` is -35
    LUFS (12 dB lower) and the swoosh has no gain of its own: its peak sits
    about 16 dB under the music where it plays, against 4 dB before (measured
    on the stems). In the final mix the moment at 7.4 s drops from -13.8 to
    -15.1 LUFS momentary and nothing else changes. Audio-only: the picture is
    the same render. If wrong: one number in `film.json` and a re-mux.
36. The ring sweeps in from beyond the frame's edge («الدائره من وين جايه؟»,
    then «١», 2026-12-21). Asked where the ring comes from, the client was
    offered three entrances (from the frame's edge like a telescope lens
    sweeping the sky, out of the light itself, or as it was) and chose the
    first; it used to fade in out of nowhere below left of the light. On its
    beat (13, 5.04 s) it now starts wholly beyond the left edge, glow included
    (`ringPath`'s start: (-130, 700) in 16:9, (-140, 1180) in 9:16), at full
    strength, so the edge reveals it, and sweeps on a gentle arc (a quadratic
    curve through `ringPath`'s control point, bending about 7 % of its length
    in 16:9 and 9 % in 9:16) to the odd light, resting on it at beat 19 (7.31
    s) as before. A sine ease-out: it crosses the edge already moving (its
    fastest, about 18 px a frame in 16:9 and 14 in 9:16), within a tenth of a
    second of its beat, and slows into its rest with no overshoot; the radius still eases
    from 1.5x to 1x. The left edge keeps the old approach from below left. The
    ring check now asserts the entrance (wholly
    outside the frame on its beat, at full strength from then, wholly inside at
    rest, bending at least 5 % off the straight line, crossing the edge at 4 px
    a frame or more and never faster than 28), RED on the old film ("starts
    inside the frame"), GREEN after. Frames 148-224 re-rendered at 16 sub-frames
    in both formats; QA PASS (9:16 pulse 0.92x, 16:9 0.87x). The swoosh (beat
    19) and the aurora's rise are unchanged. If wrong: `ringPath`'s two points
    per format and a re-render of those frames.
37. A shooting star instead of the ring («ابغى اغير الدائره اخليها شهاب»,
    2026-12-21). The client asked to change the circle into a shooting star,
    so the ring is gone everywhere: none comes in, none holds the light while
    the web draws out, none folds into the mark (decision 36's entrance went
    with it). From beat 16 (6.18 s) a shooting star falls from beyond the
    frame's top left (`meteor.from`: (83, -70) in 16:9, (-80, 260) in 9:16,
    wholly outside with its glow) on a straight line to the odd light, landing
    on beat 19 (7.31 s), where the swoosh peaks and the ring used to rest. Its
    look: a white-hot head in a pink and magenta glow (46 px), a 3.2 px tail
    tapering behind it in the brand gradient inside a soft glow four times as
    wide. The tail is as long as the star's speed makes it (400 px in 16:9 and
    340 in 9:16 at the start, nothing as it lands), so it draws in as the star
    slows. A sine ease-out: in already moving (its fastest, about 48 px a frame
    in 16:9 and 40 in 9:16), slowing into the light, where it sinks in within a
    beat as the light steadies and its cross grows; no extra bloom, since
    nothing pulses on the beat. Beats 16-19 keep the flight brisk, like a
    shooting star, and put the last blink pair (16.5, 17.25) under it; from
    beat 13 to 16 the light blinks alone. The links now start just outside the
    light's core (`hub`, 12 px, plus the usual 5 px gap), and on the hit the
    light alone becomes the mark (it already folded into it; the ring's
    widening is gone). The aurora's rise keeps its beats (13-19, now
    `aur.rise`). The records still open as small rings of light. Checks: the
    ring check became two, both RED on the old film and GREEN after. The
    shooting star: from beyond the frame and at full strength, a straight line
    that falls and nears the light every step, a tail along its path of 250 px
    or more that only shrinks and is in as it lands, 20-56 px a frame, under 2
    px a frame as it lands, on the light, and spent a beat later. No ring round
    the light: at k23, between the links, the old ring's radius sits at the
    sky's level (the old film's rim stood 157-164 above it). Frames 148-345
    re-rendered at 16 sub-frames in both formats; QA PASS (9:16 pulse 0.87x,
    16:9 0.84x). The swoosh is unchanged. If wrong: `meteor` in `LAY` and
    `TM`, `drawMeteor`, and a re-render of those frames.

38. The shooting star, the burst and the web like the client's reference clip
    («ابغى شي قريب من هذا», then «بنفسجي», 2026-12-21). The client sent a 10 s
    clip (a star trailing twisting ribbons swoops, loops and dives into a fixed
    star, which bursts; then spokes and a web) and asked for something close
    to it, in purple: Marsad's palette, not the clip's blue and gold.
    The star: from beat 10 (3.91 s), from beyond the top left, along a smooth
    curve (centripetal Catmull-Rom through `meteor.path`, so no cusps at the
    tight turns) down and along the bottom, round one loop that crosses its
    own track, up the right side and over, diving into the light on beat 19
    (7.31 s, unchanged). One speed (about 48 px a frame in 16:9 and 45 in
    9:16), slowing evenly over the last quarter of the flight to rest in the
    light. Its look: three translucent ribbons (40, 30 and 22 px wide in 16:9;
    34, 26 and 18 in 9:16) that sway across the path and twist, narrowing where
    they turn edge-on, with glowing edges, gathering into the head and
    spreading and fading behind it over 0.6 s of flight; a hot core along its
    last 0.22 s of path; 460 specks of glitter shed along the path, each gone
    within a second; a 72 px glow with a lens star (four fixed spikes, so
    nothing spins) and an anamorphic streak. The burst, on beat 19: a core
    that swells in 0.12 s and settles, 22 spiky rays, a bubble lit near its
    edge, its ragged edge glowing in three wispy layers, growing to 400 px
    (16:9) and 360 (9:16) over 1.5 beats and never past it, gone by beat 22
    (8.45 s); 420 and 380 sparks fly out, slowing, each gone within a second.
    The theme says no flash: the burst is the clip's own moment and the client
    asked for it, so it stays, but it rises over 0.12 s rather than in a frame,
    and QA's pulse (a median over every beat) stays under its limit. The web
    is radial like the clip's: 16 records on rays round the light, clockwise
    from the top and each turned up to 5.7° at random, every other one near
    (each of those with a child near the edge of `web.ell`, 600 x 370 in 16:9
    and 300 x 600 in 9:16, the dark channel between the aurora's walls), all
    clear of the mark's box with their lens and 30 px; the rays keep their
    order, so no two links cross. From beat 20 the 16 spokes sweep out of the
    light, one every eighth of a beat, all at one speed (`web.rate`, 440 px a
    beat in 16:9 and 400 in 9:16), slowing into their records. A sixteenth of
    a beat lit six records within 0.09 s in 16:9; an eighth spreads the 16
    over about 0.9 s, like a sweep round the light. On beat 24 eight children
    further out along the near records' rays, at the same speed; from beat 25
    the 32 links between records (each record to its neighbour round the light,
    each child to the records on the rays either side of its own), one every
    thirty-second of a beat, half a beat each, whole by beat 26.5. The links
    are brighter (2, 1.7 and 1.3 px with a 12, 10 and 8 px glow; the spokes in
    the brand gradient, the children's lavender, the links between records
    violet), and each record is a small star (four thin spikes and a white
    core) in its lens. The gather and the mark are as before. The sky's 234
    lights and the glowing stars were placed again round the 24 records (the
    lights keep 40 px from each record over 7-12 s as they drift); the fine
    stars, the Milky Way and the aurora are as they were. Checks, 54 PASS, the
    new ones RED on the old film first: the star (from beyond the frame at full
    strength, a loop that crosses its own track, 20-60 px a frame and under 2
    as it lands, on the light, a trail of 300 px or more that is in the light
    within two beats, spent a beat later); its glitter (each speck born within
    60 px of the path, none before the star comes in, none from beat 22); the
    burst (nothing before the landing, the shockwave growing to 25-45 % of the
    frame's short side and never past it, gone by beat 22, 100 or more sparks
    that only fly outward and fade); the spokes (16, one every eighth of a
    beat, one speed within 1 %, never more than five records lit within 0.1
    s); the children (8, along their records' rays within 2 degrees, the same
    speed, from beat 24); the links between records (32, both records lit
    first); the lens sizes for 16 and 8. The aurora's coverage is now measured
    half a beat before the landing (at beats 20 and 23 the burst's bubble and
    the web's glow counted as aurora); the no-ring check looks between the 16
    spokes, every degree and 7 degrees clear of each. Rendered whole (the
    lights moved), then frames 116-261 (16:9: 116-259), 275-305 and 321-338 at
    16 sub-frames; QA PASS (9:16 pulse 0.96x, 16:9 0.95x). If wrong: `meteor`,
    `burst` and `web` in `LAY`, the timings in `TM`, `drawMeteor`, `drawBurst`,
    `drawLines`, `drawNodes`, and a full re-render.
39. A real sky, like the client's second reference («شف هذا كيف واقعي»,
    then «1», 2026-12-21). The client sent a 22 s clip of a real starfield
    (white stars on a near-black sky, star clusters, a slow push in, a flight
    through the stars, a constellation drawing the mark) and chose option 1 of
    three: keep this story (the blink, the shooting star, the burst, the web
    and the mark) and make the sky real like the clip's. Option 2 would have
    added the clip's flight and constellation mark; option 3 was a new teaser.
    Depth: the camera moves slowly in towards the odd light the whole time. A
    thing at depth rate k seen at p0 at t = 0 is at MK + (p0 - MK)/(1 - k t)
    at t (`fly`), 1/(1 - k t) times nearer. The 234 lights run at k 0.002-0.03
    by their z, a little brighter (f^0.7) and larger (f^0.5) as they near. The
    glowing stars run at 0.003-0.012 and the clusters at 0.008-0.012. The 170
    specks of dust run at 0.024-0.032; they used to stream up, which a camera
    moving in contradicts. The fastest, a speck at the frame's far corner at
    15 s, moves about 2.3 px a frame. The fine stars, the Milky Way, the aurora,
    the odd light and the records are at infinity, so the records no longer
    drift at all. The lights keep clear of every record along their paths over
    7-12 s. The glowing stars keep clear of the records and links along theirs
    while the web is up, and of the clusters the whole time.
    Clusters: globular and white (15 % of their stars warm), a Plummer profile
    cut at R, in a faint unresolved glow. There are three in 16:9 (R 55, 65 and
    40, with 480, 600 and 320 stars) and two in 9:16 (R 60 and 65, with 520 and
    600 stars). They are placed by hand clear of the odd light (260 px plus R),
    the web, the mark and the frame's edges as they come in.
    Colour and darkness: the lights take a real sky's colours (white,
    blue-white, a few warm), not lavender. The odd light is white at its heart
    in a faint violet haze, and its cross is white with a violet falloff. The
    glowing stars take real star colours with a tighter, fainter bloom (0.42 at
    its centre, was 0.62), and spikes on about 9 % of them (30 % of those with
    z 0.8 or more; it was 41 of 90 in 9:16). The Milky Way has two thirds of
    its glow and is more neutral. The aurora stays (the client's call, 20
    December) at 0.24, rising to 0.36 and back to 0.24 under the mark (it was
    0.65, 0.95 and 0.55). Its two textures get a black point: black under luma
    32, whole over 90, eased between. Measured without the aurora, the sky's
    median luma was 9.4 (the reference's is 9); with the aurora at 0.24-0.36
    it was still 15-17, all from its faint veil. It is now 10.9-11.4 in 9:16
    (p90 27-36) and about 9.5 in 16:9.
    The web: thin lavender-white lines (1.4, 1.2 and 1 px, in a faint violet
    glow) replace the brand gradient. Each record is a white star, a crisp core
    in a soft lavender glow that blooms as its link arrives, where a small lens
    was. A small star sits halfway along each spoke and each child's link (24).
    Each lights as the stroke's head passes it, over 0.3 s, and goes in the
    first 0.45 of the gather, before the stroke draws back past it. The
    shooting star, the burst and the mark keep Marsad's purples (decision 38,
    the client's «بنفسجي»).
    Checks: the sky's and the glowing stars' drift limits (0.3 px a frame)
    gave way to a depth check and a cluster check. The depth check wants
    everything that moves to head straight out from the odd light within 2
    degrees, the nearest quarter of the lights at least 2.5 times as fast as
    the farthest, the nearer half at least 0.12 px a frame at 1, 7 and 14 s,
    and nothing over 2.5 px a frame. New checks: the lights are white (no green
    deficit on 80 % of the bright ones); the night is near black (median luma
    14 or less and p90 40 or less, at 5 s, 7.12 s and beat 27); the links are
    thin and white; the records are stars with no rim; the small stars sit
    along the strokes. The aurora's bounds are now 0.22-0.38 at its fullest
    and 5-70 % cover. The cluster check first counted an aurora cloud behind a
    9:16 cluster as the cluster's colour (median chroma 0.149); it now measures
    each point's own light, its pixel less the sky behind it. 64 PASS.
    Rendered whole (everything with depth moves), then the same fast ranges at
    16 sub-frames; QA PASS in both formats (pulse 0.88x, shake 0, -14.1 LUFS,
    -3.0 dBTP). If wrong: `DEPTH`, `glob` in `LAY`, `fly`, the aurora's
    `floor` and its levels in `auroraAt`, `LW`, `drawNodes`, `drawLinkStars`,
    and a full re-render.
40. Approved (2026-12-22): «اعتمد حق الشهاب مع السماء الواقعيه». The client
    approved this cut, the shooting star in the real sky (decision 39), as the
    teaser. Nothing changed in the film. Its music is still the client's
    TikTok clip's, not licensed (decision 14): organic posts only, not paid
    ads, until it is licensed or replaced.

41. A real shooting star, a camera that follows it, and an open tree
    (2026-12-22). The client sent a photograph of a real meteor and asked:
    «حط الشهاب واقعي بعد، وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه
    أشياء مثل الأنمي كذا هاله» — a real meteor on a real path, no looping, no
    halo; «لما يوصل للنجمة ... ما يكون في شكل هندسي كذا واضح كذا غريب ... نجوم
    تترابط بلينك ريليشنز، ومو لازم إنك تقفل الدائرة»; and «الكاميرا تمشي مع
    الشهاب ... إلى ما توصل النجمة ويطلع من النجمة نجوم جنبها وتترابط بدون ما
    يتقفل، بحيث إنه بعدين تروح ويجي علامة مرصد كذا مكانها». The client approved
    the cut before this one (decision 40); this revises it at the client's
    request.
    The meteor: one straight line through the sky from beyond the top left to
    the odd light, at one speed (15.2 px a frame in 9:16, 14.6 in 16:9),
    from beat 10 (3.91 s) to beat 19 (7.31 s). It brightens from 0.4 to 1 over
    its first 1.1 s, as a meteor does entering the air, and flares briefly in
    its last 0.12 s. Its train is one tapered stroke, white at the head and
    cooling to lavender (186, 176, 255) by 0.9 s, whose light falls off as two
    exponentials (0.2 s and 0.6 s) and whose width narrows from about 4 px to
    1 px; it is gone 1.5 s behind the head. The head is a white core (3.2 px)
    in a 22 px glow (48 px at the flare); the meteor fades out by beat 19.9
    (7.65 s). The swooping ribbon path, the burst, its sparks and rays, the
    glitter and the cross that swelled at the landing are gone; the odd light's
    thin cross flares with the blinks only. White with a lavender train, not
    the photograph's cyan-green, because the client chose purple for it
    (decision 38) and the brand is purple.
    The camera: it starts turned towards the meteor's way in (9:16: 500 px
    along 62 degrees, (235, 441); 16:9: 480 px along 33 degrees, (403, 261))
    and turns back to rest on a sine ease from beat 10 to beat 19, so it moves
    with the meteor and settles as the meteor reaches the light. The camera's
    slow push in towards the light (decision 39) runs on top. The sky is laid
    out over the frame and the margin the turn shows; inside the frame it is
    the approved sky, texel for texel: the aurora's textures keep their noise,
    window and levels inside larger ones, and the first 8,000 fine stars are
    the approved ones, with more stars of their own seed in the margin.
    The tree: 13 stars come out of the odd light: four out of the light (beats
    20-21.4, 7.69-8.22 s, with the music's lull), five out of those (beats
    24-24.7, 9.20-9.47 s, with the bass's return) and four out of them (beats
    25.3-25.8, 9.69-9.88 s). Each star grows out of the star before it and
    eases into its place; a thin white link joins it to that star; small stars
    sit along the links of the first two generations. It is a tree: no link
    closes a loop, no two links cross, the first stars are uneven round the
    light, no two of them are within 25 degrees of opposite (no straight line
    through the light), and one side stays open. At the hit it goes back into
    the light, the outer stars first (beats 28-29.5, 10.72-11.28 s), as the
    mark comes in in its place.
    The first stills had the first four stars in two near-opposite pairs (173
    and 179 degrees apart in 9:16, 175 and 180 in 16:9): two straight lines
    crossing at the light, the clear geometric figure the client asked to
    lose. They were re-laid (9:16: -63, 42, 77 and -173 degrees; 16:9: -75,
    -20, 65 and -170), and a check now fails on the old layout.
    Checks: rewritten first, failing 14 of 32 on the cut before (no camera,
    24 stars in the web, the swoop, the burst); then 32 PASS in each format.
    New: the meteor comes in from beyond the frame on its beat and flies
    straight at one speed; its head is small and white and its tail thin,
    tapering and fading, with no ribbons, glitter, burst or sparks; it goes
    out in the light with a small soft flare and no ring; the camera turns
    with it and rests as it goes out, and the whole sky turns with the camera; the tree's checks (three generations, each star out of the one
    before it, no loop, no crossing, no straight line through the light, an
    open side, in and out on the beat, clear of the mark). The glow check at
    5 s reads only the glowing stars on screen, since the turn puts part of
    the sky off screen; the train's taper is read as the least of five
    readings within 6 % of each other, since a fine star under the train was
    counted as the train.
    Rendered whole, then the speed scan's ranges at 16 sub-frames; QA PASS in
    both formats (9:16: pulse 0.96x, shake 0, -14.1 LUFS, -3.0 dBTP, 6.5 MB;
    16:9: pulse 0.94x, shake 0, -14.1 LUFS, -3.0 dBTP, 6.4 MB).
    If wrong: `meteor` and `cam` in `LAY`, `meteorAt` and `trainAt`, `camAt`,
    `tree` in `LAY` and `nodeAt`, and a full re-render.

The reviewer set these aside, and they stand: the unlicensed music (the
client's choice); whether @klsr.av is the client's own post (unverifiable);
the fragments' colour fringes against the "glitch" anti-goal (still fringes
from the client's reference, never moving on the beat); the stars, Milky Way
and aurora (the client's requirements); the constellation drawn as a hub (the
design's "lines from that light to a few others"); the engine's push-in and
grain (shared by every film); the measured tempo; the hit at 9.20 s against the
design table's rough seconds (the design leaves the beats to the builder); the
URL capsule (the 48 s film's own); the swoosh's level (the client's request);
the two lines' approval (the client's call); render cost.

## Open minor items

These came from the final review and were left as they are; each is small.

1. The docs lag the music change: `fit/CREDITS.md` still calls Lily J "the
   Observatory teaser's track", and the plan still describes Lily J at 140 BPM.
2. `film.css` is the 48 s film's CSS copied whole, app-screen rules included.
3. The `noui` check looks for `.jp-cursor` (the theme's class is `.jp-cur`)
   and not the theme's plates; a list of the elements allowed on screen would
   make it stricter.
4. (No longer open: the glowing stars replaced the fragments, and their check
   covers their reach against the real text boxes and the mark.)
5. The mark comes in in 0.38-0.57 s, quicker than the motion guide's calm
   0.6-1 s.
6. (No longer open: the footer is gone, decision 27.)
7. (No longer open: the cross gives way as the links draw, decision 31.)
8. (No longer open: the records open as small rings of light, decision 29.)
9. The fast-motion scan ignores the cross and the records' stars, assumes 450
   frames and stops after one format unless one is named.
10. Nothing in git says where the clip is kept.
