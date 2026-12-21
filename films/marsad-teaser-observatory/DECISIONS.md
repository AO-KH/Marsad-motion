# The Observatory teaser: build decisions and open minor items

The 15 s teaser was built on 2026-12-20 from
[the plan](../../docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md) and
[the design](../../docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md),
task by task in one session (the client's choice), then reviewed as a whole by
a fresh reviewer, with one fix wave. Final check suite: 50 PASS after decision 37.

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
9. The fast-motion scan ignores the cross and the records' lenses, assumes 450
   frames and stops after one format unless one is named.
10. Nothing in git says where the clip is kept.
