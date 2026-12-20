# How Marsad works: build decisions and open minor items

The 60.5 s film was built on 2026-12-20 from
[the plan](../../docs/superpowers/plans/2026-12-20-marsad-how-it-works.md) and
[the design](../../docs/superpowers/specs/2026-12-20-marsad-how-it-works-design.md):
one agent per task with a review after each, then a review of the whole film
and one fix wave. Final check suite: 33 PASS on 30b2970.

These are the calls made during the build that the plan did not settle, each
with what it costs if it was wrong, and the small code notes left open.

## Decisions, in the order made

1. Work on main in place and push after each task, under the standing approval
   to commit and push to main. If wrong: the commits sit on main, not on a
   branch; each one can be reverted.
2. `SPEC.copy` is added by Task 3, not Task 1. If wrong: nothing.
3. The turn's hero keeps the 48 s film's layout (y 388–770); the step pills sit
   under it at y ≈ 840, scale 1.25 (1.45 pushed a strip about 1280 px wide past
   the safe area). If wrong: one composition to retune.
4. `pressCheck` finds the cursor by `__vis`, because a hidden shot's cursor has
   no `display:none` of its own. If wrong: a press check could read the wrong
   cursor.
5. The mark's one-way size check covers only the 0.75 s landing, as in the
   48 s film. If wrong: a size change before the landing goes unchecked.
6. I send the progress stills and the film and write the messages; the agents
   stage files in the scratchpad. If wrong: nothing in the film.
7. The gather's "gone" check runs at `B(24)+0.05`, since the last file lands
   exactly on k24. If wrong: a file landing late goes unseen by the check.
8. The layout check measures text with Ranges (`.jt .ar` is a 1920 px block).
   If wrong: an overlap check could judge the box instead of the text.
9. The agents' commits use this session's attribution lines, even where an
   agent's own reminder named another model. If wrong: the trailer wording on
   some commits.
10. The banned subtitles in the page captures are blanked in Task 2's
    `make_pages.py`, and its `--check` covers them. If wrong: one small extra
    commit; blanking a subtitle adds nothing false.
11. The decision passport's «قرار حتمي (بدون LLM)» stays: it is the app's own
    text, it is not on the banned list, and it is in the client-approved 48 s
    film. If wrong: a client note.
12. Chapters 1–3 rise into their parts with p(s) = 2.4s² − 1.4s³ instead of
    `ez.ioC`, so the head never moves back down while the parts settle. If
    wrong: the head meets the part at speed instead of easing to rest.
13. The strip's bottom sits at y 1021, and the glide, descent and tails use
    `ez.sin`. If wrong: the strip is 5 px higher than the plan's figure.
14. §5.6's "down, left to right, up" names each leg's direction. The rise only
    goes up; its leftward run comes from the Arabic app placing the buttons at
    the card's left. If wrong: two thread-ins to retarget, or a longer rise.
15. Task 8's review checked its outputs (MP4, logs, frame ranges, contact
    sheet, thread frames) instead of a diff, since it made no commits. If
    wrong: one extra review.
16. The QA-passed MP4 went to the user as a first cut; the `Videos/` copy, the
    README and HANDOFF rows and the delivery came after the final review. If
    wrong: the user saw a second, polished version.
17. Decision 12's ease is narrowed to chapters 1–3. Chapters 4–5 rise over two
    beats, arriving at k72 and k86, with `ez.sin` ending at rest. If wrong:
    their arrival differs from the plan's table by one beat.
18. Decision 14 stands on direction; its acceptance of one-beat rises is
    withdrawn.
19. The 14 review items the reviewer declined to judge stay as they are: each
    matches the approved 48 s film's grammar, an earlier decision or the plan's
    timing. If wrong: a client note.
20. The reviewer's triage of the open minor items is accepted: (d), Task 7's
    (1), (2) and part of (4), and Task 8's two are fixed; the rest stay open.
    If wrong: cosmetic code debt only.
21. Parked: the Jeddah card in chapter 3's first shot shows dimly under the
    strip's pills at about 31–32 s; the pill words are clean. Delivered as is,
    with an offer to fix it (a stronger fade on that shot, then a re-render).
    If wrong: a viewer who pauses at 31–32 s can half-read a card title under
    the strip.
22. Parked: the cursor streaks in chapters 4–5 show fine lines when stepped
    frame by frame. 16 samples is the plan's ceiling, and the streak reads as
    one blurred cursor. If wrong: frame-stepping shows lines inside the streak.
23. Commit 30b2970's Co-Authored-By trailer names the model that wrote it and
    stays; changing it would mean rewriting pushed history on main. If wrong:
    one commit's trailer differs from the plan.

## Minor items left open

Fixed in the final fix wave: (d), Task 7's (1), (2) and part of (4), and
Task 8's two. Everything else below is open.

- (a) The scale check was vacuous until the plates existed; it is meaningful
  from Task 4 on.
- (b) `ppxOf` gives 2 for `IMG_OWN`, but `passport-base` and `passport-seal`
  are 5 px per app px, so their callers pass ppx 5.
- (c) `jt`'s local `const T` shadows the module's `T(k)`: don't call `T(k)`
  inside `jt`.
- (d) `film.css`'s header named the 48 s film. Fixed.
- (e) The SAMPLE label hard-cuts out at k96, on a hard cut.
- (f) `make_pages.py`'s boxes are hard-coded, with no `shots.json` guard.
- (g) The flat fill stops the page's faint grid (decisions) and hatch
  (passport) at the slot's edge.
- (h) The slot check compares with the ring's median, not the page texture.
- (i) `K_TURN` is declared three times; one module constant would be tidier.
- (j) `GSLOT` has a fixed 10 entries and no length assert.
- (k) A redundant `inShot(t,0,T(24))` in the drifter loop.
- (l) The Arabic chip «…الثالث.pdf» renders ".pdf" as "pdf." at its left end
  (plain RTL bidi); an isolate span would fix the look without changing the
  text.
- (m) Task 4 captured no separate failing run (process only).
- (n) `lift()` writes a box-shadow that the next line overwrites, every frame.
- (o) `BPOP`'s display uses `''` vs `'block'`.
- (p) The chapter 1–2 checks don't assert the empty slots or the panel width
  beyond the global scale sweep.
- Task 5: `.hw-evidence` duplicates `.hw-outline`; `sceneAt`'s first parameter
  is unused; earlier evidence outlines dim to 45% (unasserted, not in the
  spec); the press checks don't assert that the confirm dialog hides after
  k78; the 4B card is cropped at both edges behind the dialog (reads as
  intended).
- Task 5: the monitors subtitle blank interrupts a faint grid line on the page
  (source y ≈ 480), like the slot fills.
- Task 6: `c5end` doesn't assert that the seal lifts furthest or glows green
  from k92; magic numbers (seal z 360, glow ramp +0.6 s); `PASSV` (thread-in 5)
  sits in C5A, which fades to 0.45 after k87 (it arrives at k85, so it reads).
- Task 7 (1): the k96 hand-off dipped for about 4 frames. Fixed.
- Task 7 (2): the strip's light started at pill n's right edge while the
  descent lands on its top centre. Fixed.
- Task 7 (3): `PH = 25` duplicates `film.css`'s 50 px height.
- Task 7 (4): check gaps: `strip/the current step per chapter` passes with no
  pills; nothing checked the light's position or direction, the `past` edge or
  the head's x; the `thread` sweeps filter v > 0.5. Partly fixed by new checks.
- Task 8: the detected-range list wasn't saved under `out/` (now saved); the
  k96 frame showed only Seal lit (fixed with Task 7's (1)).
- Task 9: the HANDOFF row says "and the footer" without spelling out
  "NASL TECHNOLOGIES · RIYADH"; the README row says nothing of the end card.
