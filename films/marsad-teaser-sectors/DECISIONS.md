# The Observatory over the sectors (version 2): build decisions and open minor items

The 19 s version was built on 2026-12-22 from
[the plan](../../docs/superpowers/plans/2026-12-22-marsad-teaser-sectors.md) and
[the design](../../docs/superpowers/specs/2026-12-22-marsad-teaser-sectors-design.md),
in one session, then reviewed as a whole by a fresh reviewer. The client asked
for it by voice note («وأبغى إصدار ثاني فيرجن ... أبغاه يمشي فوق قطاعات مختلفة»)
and chose realistic pictures («ممتاز كمل صور واقعيه»). Everything from 8.35 s is
version 1 as it is; its own decisions are in
[version 1's file](../marsad-teaser-observatory/DECISIONS.md). Final check
suite: 94 of 94 passing, 47 in each format.

These are the calls the plan did not settle, or that depart from it, each with
what it costs if it was wrong.

## Decisions, in the order made

1. Work on main in place, under the standing approval to commit and push to
   main. If wrong: the commits sit on main; each can be reverted.
2. The pictures were generated on the client's Magnific account, on its free
   plan: 16 of the day's 20 images, no credits. They are not photographs of
   real places, and no landmark is named in a prompt. If wrong: stock footage
   needs a paid plan (the design's option 2).
3. Magnific's upscaling needs a paid plan, so the pictures are enlarged here
   with Lanczos and a light unsharp mask (`tools/grade_scene.py`). If wrong:
   re-run the grade on larger originals.
4. Version 1 is proved unchanged by its pixels: version 2's canvas against
   version 1's own build at eight moments, and the mark's place. Its functions
   alone would have passed on an unshifted copy. If wrong: nothing; it is the
   stricter test.
5. The rise from the towers is 1300 px in 9:16 and 800 px in 16:9, not the
   plan's 864 and 486, eased with a sine: the towers have to be out of the
   frame before the photo dissolves, or they fade over the stars like a ghost,
   and the light that changed has to blink clear of the photo. If wrong:
   `tilt` in `L2`, and a re-render of 2.3 s.
6. The photo's top is feathered over half the frame (1000 px in 9:16, 560 in
   16:9), not 240 px, and the feather grows as the camera rises: the stars come
   out from the top as the city's glow is left below. The towers' sky is cast
   to version 1's dark violet at its top, so the two skies meet in one colour.
   If wrong: `feather` in `L2`, and the grade without `--sky-cast`.
7. The plan's push and pan became a slow flight forward with depth: the sky
   stays still, the ground comes nearer, the nearest fastest. The design says
   "a slow camera move with depth" and the client was told so; a flat zoom has
   none. The nearness grows gently down the picture, because a steep one leans
   whatever stands upright: 3.4 degrees at most. If wrong: `depth` in `L2`; all
   zeros gives stills.
8. After the towers no cut follows, so the star flies on until its train has
   left the frame; it had vanished with 540 px of train in view. If wrong:
   nothing.
9. Six of the eight pictures were graded again: the 16:9 farm's ground was too
   dark to read (lifted 1.5 times); both city skies held a streak and an
   aircraft's trail left by the generator, which would have read as a second
   shooting star; the 9:16 farm's moon was oval; and the towers' two skies are
   cast as in 6. If wrong: re-run the grade without those options.
10. The finals render whole at 16 sub-frames (`SUB=16`), with no speed scan:
    nearly every frame moves. If wrong: render time only.
11. No sound was added: version 1's one soft swoosh, on the same beat of the
    music and at the same level; the cuts are carried by the music. If wrong:
    `sfx` in `film.json` and an audio re-mux (`ONLY=audio`).
12. The review's fixes end at 8.35 s, so only the first 251 frames were
    rendered again; the rest are the first render's, from the commit before
    the fixes. Two frames of each ending, rendered again, came out identical.
    If wrong: a full render, about 25 minutes a format.

## The final review

A fresh reviewer read the whole change and the first render: nothing critical,
three important findings and three minor ones. All six were fixed, each with a
check that failed first: a lamp post that bent and city walls that leaned; the
light half hidden behind the photo at its first two blinks in 9:16; two skies
that did not match as the camera rises; an oval moon; and no check that looked
at the picture itself for the star or for the moving sky.

What the reviewer left to me, and what I decided:

13. The refinery's steam and the city's traffic stand still. The design is still
    pictures moved by a camera, 1.5 s each. If wrong: real footage, which needs
    a paid plan.
14. The irrigation boom on the farm crosses two crop circles and the track
    between them; a farmer could tell on a still, hardly in 1.5 s at night. If
    wrong: one new picture.
15. The star flies faster over the sectors than in space, since it crosses the
    whole frame in one bar, and in space the camera turns with it. If wrong: a
    path that stops short of the edges.
16. The star is at full brightness while the farm fades in from black, so it is
    the first thing seen. If wrong: one number.
17. No tower was recognised as a real one, but nobody here can rule it out.
    Someone who knows Riyadh should look at the towers once before a paid
    campaign. If wrong: one new picture.
18. The sound was compared with version 1's by measurement, not by ear. If
    wrong: an audio re-mux.
19. The finished 16:9 did not exist when the reviewer read the work. It was
    looked at afterwards: 34 frames of the video itself, the lamp post and the
    city's edge at full size. If wrong: nothing known.
20. The engine's slow push runs over 19.44 s here, 15 in version 1: under 0.3 %
    of difference in scale, none at the end. If wrong: nothing seen.
21. The depth check asked for a match within 5 levels, and the city's pin-sharp
    lights read 5.0 from rounding alone. It now asks that the picture match
    better at its exact place than one pixel off in any direction, which is the
    sharper test. If wrong: nothing; a check only.

## Open minor items

- A very faint pattern left by the generator (about ±1 level) is in every sky.
  It shows only when the contrast is stretched many times over.
- A faint three-dot star is in the 16:9 city's sky.

