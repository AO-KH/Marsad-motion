# How Marsad works: a 60 s campaign film in the main theme (design)

Date: 2026-12-20. Status: draft for the user's approval. Nothing is built yet.

Repo: AO-KH/Marsad-motion (`/home/user/marsad-motion`), branch `main`. The house rules are in `CLAUDE.md` and
`MOTION-GUIDE.md`, and the campaign-film method is in `.claude/skills/marsad-campaign/` (its `SKILL.md` and
`references/`). Where this document is silent, those govern.

## 1. What this is, and why

The user asked: «تقدر تسوي مقطع موشن قراف لمرصد بناء على فهمك للبرنامج وكيف يشتغل» ("make a Marsad motion-graphics
film based on your understanding of the program and how it works"). They chose:
- **about one minute** («دقيقه»);
- **approach 1**: five chapters in Marsad's main theme («١»), as described in §4.

**Who it is for, and why (my reading, which the user didn't correct).** It is for someone who has never seen Marsad.
After one viewing they should be able to say what Marsad does and in what order, and want a demo. Marsad's six
whole-platform films (brand film 48 s, launch film 63 s, website style 63 s, "Know. Watch. Decide." 54 s, brand ad 30
s, Lovable sample 29 s) are brand stories. None of them walks through the product step by step, so this film fills
that gap.

**Success looks like this:**
- With the sound off, a viewer can name the five steps afterwards.
- The client sees the look of their approved films (the main theme).
- Every claim is a live feature in the product team's feature catalogue
  (`.claude/skills/marsad-campaign/references/feature-catalogue.md`).
- QA passes.

## 2. Goals, non-goals, anti-goals

**Goals**
- Explain Marsad in its five steps, in the catalogue's order:
  1. it connects Odoo records, files and WhatsApp chats into one map;
  2. rules watch that map;
  3. what a rule finds becomes a decision that carries its evidence;
  4. a person approves;
  5. the decision is sealed in its Decision Passport (جواز القرار).
- Follow one thread of sample data through all five, so the film reads as one flow and not as a list of features.
  The thread is the Riyadh branch's low stock: the rule «مخزون منخفض — فرع الرياض» → the alert → the decision → the
  approval → its passport.
- Use the look of the client's approved films (the main theme).
- Make it about 60 s, 16:9 and readable without sound.

**Non-goals**
- No new screen captures. The Marsad front end is not in this container, so the film uses only the screens already
  captured (§5.8).
- No voiceover and no 9:16 version (both are possible later, if asked).
- Not a feature tour. The assistant chat, Business Pulse, search, the what-if tool and the action builder stay out.

**Anti-goals: the film fails, even if it renders, if it has any of these:**
- **Claims the catalogue rules out:** 'real time', "executed", automatic purchase orders, forecasts, 'sovereign',
  PDPL compliance, connecting Odoo yourself, 'unhackable', 'blockchain', 'certified'.
- **A heading** such as "HOW IT WORKS" or "STEP 1". The client deleted section labels ("delete this").
- **Restless motion:** shake, whips, spins, overshoot or anything pulsing on the beat.
- **Flat or dull staging:** a page lying flat and still, or the logo sitting on a disc.
- **Wrong audio:** time-stretched music, or whooshes on every cut.
- **Five screens with nothing joining them.**

## 3. Constraints

- **Format:** 1920 × 1080, 30 fps, 16:9 master. The final is rendered with motion blur, its fast moves are rendered
  again with 16 samples, QA prints `RESULT PASS`, and the MP4 is under 29 MB.
- **The main theme, with its exact values** (`references/main-theme.md`):
  - a near-black stage `#06050E` with drifting dust, and lenses with the indigo → violet → magenta → pink rim;
  - type set with `jt`: Inter 500, white, blurring in word by word, with grey words for the problem and gradient
    words for the payoff;
  - the app's real pages as 3D plates with glowing rims;
  - the mark with its own glow;
  - the capsule end.
- **No overshoot anywhere.** This has been the house rule since 2026-10-12: the mark slows into its size,
  `0.86 + 0.14·ez.dec(p)`, as `films/style-jupiter` does now. The line in `references/main-theme.md` that gives the
  landing "a 3% overshoot" is out of date; don't follow it. Punches are 1.5% or less, on the turn and the end only.
- **Text:**
  - English first, with a natural Arabic sentence under every line (IBM Plex Sans Arabic 500, at least 36 px, at most
    7 words).
  - Western digits in lines and overlays.
  - Each line holds 3 s or more, and its Arabic 1.3 s or more once it has appeared.
- **Truth:**
  - Only live features and the app's real text.
  - Sample data, labelled on screen: "Sample data · بيانات تجريبية".
  - Source tiles from the kit's catalogue-safe `SOURCES` (Odoo, Excel, Google Drive, WhatsApp, PDF, CSV, DOCX,
    ZIP), never its `TILES` (SAP, Salesforce, …).
  - The knowledge map is a 2D page. It may tilt as a plate, but no 3D graph is presented as the product.
- **Music:** the client's funk track (lightbeatsmusic "Joyful Rhythm Walk Funk",
  `fit/lightbeats-joyful-rhythm-walk-funk.mp3`, 115 BPM, downbeat 0.538 s), cut with an `edit` and never stretched.
- **Effects:** on the transitions only. There are four cue points (§5.7) and nothing on clicks.

## 4. Approaches considered

1. **Five chapters in the main theme (chosen).** This is the 48 s film's grammar: shots on the near-black stage, cut
   on the beat.
   - Each chapter shows one step: a line, the real page in 3D, and the part that proves the step lifting out of it.
   - A small strip of the five steps at the foot of the frame shows where we are.
   - A light runs from each chapter to the next, so the same data visibly reaches the decision.
   - The trade-off: it is close to the brand film's look (on purpose), and five steps in about 35 s is brisk.
2. **One journey through the app.** A single camera moves through the real app, as the walkthroughs do, with a step
   capsule underneath. It shows the product working, but the walkthrough pace (about 50 s for one feature) makes five
   steps in a minute rushed.
3. **A diagram-led explainer.** Sources flow into a drawn map, a rule's lens scans it, findings become decision
   cards, a hand approves and a seal stamps the passport, with glimpses of real screens as proof. It is the clearest
   and the most novel, but it shows the app least, needs the most new drawing, and can feel theoretical.

The user picked 1 after my recommendation. The client approved this look, it reads without sound, and it builds on
screens already captured.

## 5. The film

### 5.1 The music and the grid

- **The tested 60 s edit:** `[[0,16],[8,16],[16,48],[64,96],[48,64],[64,76]]` (song beats). It was heard in the
  48 s film's earlier 60 s cut, commit `add0cec`, and every join in it has been tested.
- **Length:** 116 beats = **60.5 s**.
- **The grid:** film beat k is at k × 0.5217 s (`M.B(k)`).

```json
"music": {"file": "fit/lightbeats-joyful-rhythm-walk-funk.mp3", "bpm": 115, "downbeat": 0.538,
          "edit": [[0,16],[8,16],[16,48],[64,96],[48,64],[64,76]], "fade_out": 2.4, "true_peak": -3}
```

**Landmarks** (film beats):

| Landmark | Beat | Time | Use |
|---|---|---|---|
| Groove A starts | k24 | 12.5 s | the turn: the mark lands |
| Groove B starts | k56 | 29.2 s | the lift of the proof: the decision card |
| The track's one-bar break | k100–103 | 52.2–54.3 s | the closing line holds |
| The hit after it | k104 | 54.3 s | the end |

### 5.2 The beat sheet

| Segment | Beats | Time | Job |
|---|---|---|---|
| Hook | k0–10 | 0–5.2 s | the company's data is everywhere |
| Problem | k10–24 | 5.2–12.5 s | the wait, then everything gathers into the centre (continuous from k10) |
| Turn | k24–32 | 12.5–16.7 s | the mark lands; "Marsad changes that."; the five steps appear and become the strip |
| 1 Connect | k32–44 | 16.7–23.0 s | files and Odoo records, in one map |
| 2 Watch | k44–56 | 23.0–29.2 s | a rule watches; it raises an alert |
| 3 Recommend | k56–70 | 29.2–36.5 s | the alert is a decision with its evidence (groove B lifts it) |
| 4 Approve | k70–84 | 36.5–43.8 s | a person presses «موافقة» and confirms |
| 5 Seal | k84–96 | 43.8–50.1 s | the Decision Passport and its green seal |
| Breath | k96–104 | 50.1–54.3 s | "Marsad watches. You decide.", held through the break |
| End | k104–116 | 54.3–60.5 s | the capsule: "Book your demo." and marsadnasl.com |

- **Fixed:** the landmarks and the chapter edges at k32, k44, k56, k70, k84 and k96 are hard cuts on the beat.
- **Left to the builder:** each chapter is two shots of 6–8 beats. The change inside a chapter may be a cut on a
  beat or a continuous move.
- **The pace:** shots of 4–10 beats (2–5 s), as approved.

### 5.3 The lines

One line per segment, at the top of the frame (y 40–120) over app shots, or at statement height (y 300–470) for the
hook, the turn and the breath. Grey words are the problem; gradient words (here in bold) are the payoff.

| Segment | English | Arabic | Source |
|---|---|---|---|
| Hook | Your company's data *is everywhere.* (grey) | بيانات شركتك مبعثرة في كل مكان. | approved |
| Problem | When you need a quick answer, *your system makes you wait.* (grey, left column) | حين تحتاج إجابة سريعة، يجعلك نظامك تنتظر. | approved |
| Turn | Marsad / changes that. (the 48 s film's hero treatment) | مرصد يغيّر المعادلة. | approved |
| 1 Connect | Odoo, your files, your chats. **One map.** | Odoo وملفاتك ومحادثاتك… في خريطة واحدة. | new |
| 2 Watch | You set the rules. **Marsad watches.** | أنت تضع القواعد… ومرصد يراقب. | new |
| 3 Recommend | What Marsad finds becomes a decision. **With its evidence.** | ما يرصده مرصد يصبح قراراً… مع دليله. | new |
| 4 Approve | Approve or reject. **Your call.** | وافق أو ارفض… والقرار لك. | new |
| 5 Seal | Every decision, sealed in its **Decision Passport.** | وكل قرار يُختم في جواز القرار. | new |
| Breath | Marsad watches. **You decide.** | مرصد يراقب. وأنت تقرّر. | the catalogue's safe end line |
| End | Book your demo. | احجز عرضك التجريبي. | approved |

The Arabic lines sit in a right-to-left box, so "Odoo" stays at the start of its line.

Chapter 4 doesn't use the catalogue's "The AI drafts, a human decides." The decision on screen was raised by a
rule, and its passport says so: «النموذج: قرار حتمي (بدون LLM)». The line names the card's own two buttons,
«موافقة» and «رفض», instead.

### 5.4 Each segment

Plates are the app's own screenshots (§5.8). Their CSS size is the size they show, and they are never scaled past
their capture. At 1080p a plate or part stays sharp up to its capture's own pixel size: 2880 px for a whole page,
768 px for the bell panel. The 1360 px figure in `films/app-pages/app/capture.js` is the limit for a 4K render.
Each part that lifts sits flush over its own slot in a page base with that slot blanked, and leaves the slot empty as
it lifts (`references/depth-and-3d.md`).

The rhythm of every chapter is the same:
- the cut lands on the chapter's first beat;
- the thread rises from the strip during that beat;
- the proving part lifts on the next beat, as the light reaches it.

**Hook, k0–10.**
- Three lenses drift apart, with dust (the 48 s film's opening composition).
- The kit's `SOURCES` tiles drift in depth, blurred by depth: Odoo, Excel, Google Drive, WhatsApp, PDF, CSV.
- With them drift chips of the Projects page's four real files: invoices_q3.xlsx, sales_by_branch_q3.csv,
  «ملخص مبيعات الربع الثالث.pdf» and «طلبات واتساب — سبتمبر».

**Problem, k10–24, continuous from the hook.**
- The lenses turn grey (`mixPal`).
- A grey team chat waits. The question is «وين وصل مخزون فرع الرياض؟», which starts the thread; the 48 s film's
  question was "Where are we on Q2 numbers?".
  - Typing dots run at 2.3 Hz, off the beat.
  - A WAITING counter steps on `M.FQ`.
- From k22 to k24 the tiles and files fly into the centre, one per 16th, on curved paths (`ez.inC`). Each shrinks to
  0.3 and fades in its last 20%.

**Turn, k24–32, continuous from the gather.**
- On k24 the mark lands (no overshoot), its glow blooms, and a lens bursts out of it. Orbits fade in. There is one
  punch of 1.5%.
- "Marsad / changes that." takes the 48 s film's hero treatment.
- From k28 the five step pills light one by one under it, joined by a line, as the 48 s film's loop pills did. From
  about k30.5 they shrink and slide to the foot of the frame, where they stay as the strip (§5.5) when chapter 1 cuts
  in on k32.

**1 Connect, k32–44.**
- **Shot A:** the Projects page (`projects.png`) swings in from the side, turned and far, then comes near.
  - Its four file rows (`projects-f1`…`f4`) lift out one per 8th.
  - The thread rises from strip pill 1 into the row of sales_by_branch_q3.csv, the branch sales.
  - `projects-base.png` already exists; check which slots it blanks before using it.
- **Shot B:** the knowledge map (`map.png`) flies over as a tilted plate, as Business Pulse does in the 48 s film.
  - The thread enters and runs along the links to the selected customer «متاجر الواحة».
  - Its neighbours light one per 8th: the invoices INV-2291 and INV-2318 (Odoo records), the WhatsApp message «طلب
    توريد عاجل — متاجر الواحة» and the document «عقد توريد سنوي — متاجر الواحة».
  - The highlights are glowing outlines drawn over the page. Nothing lifts out of the map, and it has no part boxes.

**2 Watch, k44–56.**
- **Shot A:** the monitoring rules page (`monitors.png`). The row «مخزون منخفض — فرع الرياض · كل ساعة · نشط» (the
  `monitors.rule` box) lifts out and glows as the thread arrives. The other rules stay in the page.
- **Shot B:** the bell.
  - The alert panel (`monitors-bell-pop.png`, the `monitors-bell.pop` box) drops from the bell (the `monitors.bellbtn`
    box) and settles large enough to read.
  - It reads «قرار بانتظارك: انخفاض مخزون فرع الرياض», «رفعته قاعدة المراقبة «مخزون منخفض — فرع الرياض»: ثلاثة أصناف
    تحت حد إعادة الطلب.», «قبل 10 د».
  - It shows at no more than its capture size, 768 × 290.

**3 Recommend, k56–70.** Groove B starts on k56.
- **Shot A:** the Decisions page (`decisions.png`). The Riyadh card (`decisions-card.png`, the `decisions.card` box)
  lifts out and comes forward on k57, in groove B's first bar, as the thread reaches it, with a whoosh.
- **Shot B:** the card alone, large and nearly flat. A bright lens behind it is the builder's choice (the 48 s film's
  proof shot).
  - Its own evidence lights one per beat:
    1. the rule that raised it, in the description: «قاعدة المراقبة «مخزون منخفض — فرع الرياض» رصدت ثلاثة أصناف
       سريعة الحركة تحت حد إعادة الطلب لثلاثة أيام متتالية.»;
    2. «3 كائن متأثر»;
    3. the card's reason line: «المبيعات اليومية لهذه الأصناف تتجاوز معدل التوريد الحالي؛ التأخير يعرّض الفرع لنفاد
       المخزون.» The app marks it with a sparkle, but the passport records this decision as deterministic, so the film
       never calls it the AI's;
    4. «ثقة 80%».
  - The highlights are outlines over the card's own text. No words are added.

**4 Approve, k70–84.**
- **Shot A:** the card settles flat. The white arrow cursor of the 48 s film presses «موافقة» (`decisions-approve.png`,
  the `decisions.approve` box), and the dialog «الموافقة على القرار» (`confirm-dialog.png`, the `confirm.dialog` box)
  rises over the dimmed page.
- **Shot B:** the cursor presses «تأكيد الموافقة» (`confirm-ok.png`, the `confirm.ok` box). Then «تم بنجاح — تمت الموافقة
  على القرار.» (`done-dialog.png`) lands with the app's green glow.
- Each visual result falls on a beat, with the press a little before it.

**5 Seal, k84–96.**
- **Shot A:** the approved card (`after-card.png`) with «موافق». The cursor presses «جواز القرار» (the `after.pass`
  box), and the Decision Passport rises as a cream page in perspective, with a whoosh on the rise.
  - Use `films/style-jupiter/pages/passport-modal.png`: the whole passport of this same decision at 5× (3360 × 5530).
    `films/app-pages/pages/passport.png` cuts it off at the window's foot.
  - Its rows are the app's own: the decision and «موافق», «النموذج: قرار حتمي (بدون LLM)», the three items behind it
    (SKU-1042 38, SKU-1187 22, SKU-2210 41), and the lineage «#8 رُفع القرار» → «#9 تمت الموافقة».
  - The row «التبرير» shows the approver's reason, which chapter 4 doesn't show being typed. At this pace that's
    harmless; keep it soft if the camera lingers there.
- **Shot B:** the seal «السلسلة سليمة — لا يوجد عبث · 9 حلقة موقّعة تسلسلياً في مساحة العمل» lifts furthest of anything
  in the film and glows green. This is the payoff. Crop it from the 5× passport, or use `passport-seal.png` (2×,
  the `passport.seal` box) at no more than 1260 px wide.

**Breath, k96–104.**
- On k96 all five pills of the strip are lit, then the strip fades out (k97–98).
- A quiet horizon lens: `lens(960, 2600, 1650)` at 0.55.
- The line holds through the break and blurs out before k104.

**End, k104–116.** This is the 48 s film's end, with K = k104:
- "Book your demo." blurs in at K + 0.25 s, on top.
- The capsule blooms from 420 × 300 to 1320 × 380 over 0.55 s, with a 1.5% punch.
- From K + 3 beats it shrinks to 760 × 150, and marsadnasl.com blurs in.
- Then come, at K + 5, 5.75 and 6.5 beats:
  - the mark;
  - "Book your demo · احجز عرضك التجريبي";
  - the footer "NASL TECHNOLOGIES · RIYADH".
- It holds to the last frame, 6.3 s in all.

### 5.5 The step strip

- **What it shows:** five small pills in a row at the foot of the frame (safe margin 54 px), joined by a thin line,
  read left to right because the film is English first. Each pill holds a number, a word and its Arabic:

  | # | English | Arabic |
  |---|---|---|
  | 1 | Connect | الربط |
  | 2 | Watch | المراقبة |
  | 3 | Recommend | التوصية |
  | 4 | Approve | الموافقة |
  | 5 | Seal | الختم |

- **Style:** the main theme's chips: `rgba(22,13,40,0.82)` with a glowing edge.
  - The current pill fills with the brand gradient and glows.
  - Past pills keep a lit edge.
  - Future pills are grey.
  - The Arabic is never smaller than the English.
- **No heading.** No word such as "steps" or "how it works" appears anywhere. The strip is the 48 s film's approved
  loop pills, made small.
- **When:** it is on from k32 to k96 and doesn't cut with the shots.
- **Its light:** in the last beat of each chapter (k43–44, k55–56, k69–70, k83–84), a light runs along the line from
  pill n to pill n + 1, and pill n + 1 lights on the cut.

### 5.6 The thread

- **The intent:** you can see that the same data travels from the files to the sealed decision.
- **Default design:**
  - A thin glowing line in the brand gradient (`#DE0DFF → #F29BFF → #FFD9FA`) with a bright head, like the light on
    the loop's line.
  - At each chapter's end it runs from the proving part down into the strip, then along the strip (§5.5).
  - After the cut it rises from the lit pill into the new page's proving part, which lifts as the light arrives.
  - It always moves one way: down, left to right, up.
- **Motion:** every move eases. Nothing about it runs on the beat or pulses.
- **The data:** in chapter 1 the thread passes through the branch-sales file and a Riyadh customer in the map. From
  chapter 2 on it follows the Riyadh branch's stock. The link between them is drawn, not claimed in words. List it as
  a rendering.

### 5.7 Sound

```json
"sfx": [
  {"type": "swoosh", "beat": 24, "gain": -3, "seed": 61, "dur": 1.4, "rise": 0.75, "f1": 4200, "body": 0.6, "pan0": 0, "pan1": 0, "width": 0.55},
  {"file": "fit/sfx/cinematic-start-dsm.wav", "beat": 24, "gain": -4},
  {"type": "swoosh", "beat": 57, "gain": -6, "seed": 64, "f1": 3000, "body": 0.6, "pan0": 0.3, "pan1": -0.3},
  {"type": "swoosh", "beat": 87, "gain": -6, "seed": 67, "f1": 3000, "body": 0.7, "f2": 1200, "pan0": -0.3, "pan1": 0.3},
  {"type": "swoosh", "beat": 104, "gain": -2, "seed": 69, "dur": 1.4, "rise": 0.75, "f1": 4200, "body": 0.6, "pan0": 0, "pan1": 0, "width": 0.55},
  {"file": "fit/sfx/cinematic-wake-dsm.wav", "beat": 104, "gain": -2}
],
"sfx_level": -23
```

- **Where:** the turn, the decision card's lift (k57), the passport's rise (k87 by default), and the end. The two
  mid-film cues sit on those moves, not on the cuts. Once the moves are drawn, put each cue on the beat its move
  peaks.
- **Pan:** each mid-film whoosh pans the way its picture moves. The builder sets the direction once the move is
  drawn.
- **Nothing else:** no sound on clicks, typing, chips, the strip or the thread. That is the main theme's rule; the
  walkthroughs' mouse click doesn't apply here.
- **No voice.**

### 5.8 What is real and what is drawn

**Real.** These are the app's own screens and text, in dark mode with its Arabic interface, from the sample workspace
«مساحة العرض»: `films/app-pages/pages/*.png` and their boxes in `shots.json`, in CSS px of the 1440 × 805 window at
dpr 2.
- `projects.png`, `projects-base.png`, `projects-f1`…`f4` (the files);
- `map.png`;
- `monitors.png`, `monitors-rule.png`, `monitors-bell.png`, `monitors-bell-pop.png`;
- `decisions.png`, `decisions-card.png`, `decisions-approve.png`;
- `confirm.png`, `confirm-dialog.png`, `confirm-ok.png`;
- `done.png`, `done-dialog.png`;
- `after.png`, `after-card.png`, `after-pass.png`;
- `passport.png`, `passport-seal.png`;
- `films/style-jupiter/pages/passport-modal.png`, the whole passport of the same decision at 5×.

Page bases with blanked slots, for the monitors row, the Decisions card and any other part that lifts, are derived
from these and committed in the film's folder.

**Drawn.** List all of these at delivery:
- the source tiles and file chips adrift;
- the grey team chat and its question;
- the gather;
- the lenses, dust and orbits;
- the step strip and its light;
- the thread;
- the outlines on the map and on the evidence;
- the cursor;
- the capsule.

## 6. Building, checking, delivering

1. **The folder:** `films/marsad-how-it-works/`.
   - Copy `films/style-jupiter/`, the closest approved film. It has the shots grammar, the hook, the mark's landing,
     the loop pills, the cursor click on the app's plates and the capsule end.
   - Replace its shots.
   - Write the header comment first: the storyboard above, the house rules and the truth list.
2. **`film.json`:**
   - the title;
   - `"duration": 60.5`;
   - `"formats": ["16x9"]`;
   - the music (§5.1) and the effects (§5.7).
3. **The page bases:** blank the slots of every part that lifts, with the page's own colour, and save them in the
   film's folder.
4. **The stills:** `python3 tools/make_demo.py marsad-how-it-works`, then `python3 tools/stills.py` at each shot's
   start, action, result and hold. Go through `references/quality-bar.md` on the full-size stills and fix before any
   render.
5. **A progress update:** send the user about eight key stills. This doesn't block the work; carry on unless they
   object.
6. **The renders:**
   - a `SUB=1` draft, to check timing in motion;
   - the `SUB=4` final;
   - the fast moves again with 16 samples: the gather and the burst, the page swings, the passport's rise, the capsule;
   - `ONLY=audio`.
   - QA must print `RESULT PASS`, with pulse ≤ 1.15, shake 0, −14 ± 1.5 LUFS and a true peak ≤ −1 dBTP. Then look at
     the contact sheet.
7. **Delivery:**
   - Send `out/marsad-how-it-works-16x9.mp4` to the user, under 29 MB.
   - Copy it to `Videos/Marsad/Campaigns/Marsad Platform - Campaign Film, How It Works (60s, 16x9).mp4`; the funk
     track is licensed.
   - Add the film to `Videos/README.md`, and give it a row in `HANDOFF.md`: its story, edit, cues, QA, 16-sample frame
     ranges and renderings.
   - Commit `films/marsad-how-it-works/` with its derived images, and push to `main`.
   - Never commit `out/` or `frames/`.
8. **The delivery message:** list the renderings (§5.8), the new lines, and anything the client still has to
   settle (§10).

## 7. Who decided what

**The user decided:**
- about one minute;
- approach 1: five chapters in the main theme, the step strip, the light that joins the chapters, the closing line
  «مرصد يراقب. وأنت تقرّر.» and the end «احجز عرضك التجريبي».

**My calls, for the user to check:**
1. **The tested 60 s music edit (60.5 s).** It leaves about 6.5–7.5 s per chapter, not the "about 10 s" I first said:
   a minute with a hook and an end can't hold five 10 s chapters.
2. **The approved hook and turn**, unchanged: "Your company's data is everywhere." → "When you need a quick answer,
   your system makes you wait." → "Marsad changes that."
3. **One thread, the Riyadh branch's low stock.** The grey chat at the start asks about it, and the five chapters
   answer it.
4. **The five new chapter lines** (§5.3).
5. **The strip's words** (§5.5).
6. **The defaults:** no voiceover, 16:9 only, four whoosh points, no click sounds.
7. **The progress stills** mid-way, without waiting for an answer.
8. **The file's name and folder** in `Videos/Marsad/Campaigns/`.
9. **Chapter 4's line** is "Approve or reject. Your call.", not the catalogue's "The AI drafts, a human decides.":
   the passport of the decision on screen says it was raised without an LLM (§5.3).

## 8. Left to the builder

- **Composition:** the lens composition of each shot, the plates' angles and camera moves, and whether a change
  inside a chapter is a cut or a move.
- **Timing:** the exact beat of each lift, press and highlight inside its chapter (results on beats).
- **Styling:** the strip's and the thread's exact styling, within the main theme's values.
- **Rendering:** the page bases and the 16-sample frame ranges.

## 9. Risks

- **The strip may read as a section label** to the client, who deleted "THE PROBLEM" and "HOW IT WORKS". It has no
  heading and looks like the approved loop pills. If the client objects, it comes out without restructuring, because
  the lines carry the steps.
- **Five steps in about 35 s is brisk.** Each chapter has one line and one proving part, and the strip carries the
  order.
- **The thread is partly drawn** (§5.6). It is listed as a rendering.
- **The captures are 2×**, so close-ups stop at the capture's size. A closer shot needs a new 5× capture, which needs
  the front end.

## 10. To settle with the client at delivery

- The new lines and the strip's words.
- The team chat's question.
- The renderings list.
- The call to action: "Book your demo" and marsadnasl.com, the latest. Confirm them before any paid release.
