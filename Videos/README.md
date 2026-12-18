# Videos

One folder per brand:

- **`Marsad/`**: Marsad's videos, in two folders:
  - **`Marsad/Demos/`** show how a feature works, step by step, on the app's screens.
  - **`Marsad/Campaigns/`** are brand, launch and social films.
- **`Robotat/`**: Robotat's motion graphics (a different brand; see [Robotat](#robotat) below).

Each file is named **Feature - Purpose (length, format)**, so a folder sorts by feature. The projects that build the
videos stay in `demos/` and `films/`. A rebuild writes to `out/`; copy the new file here under the same name.

**Checked against the feature catalogue** (`Marsad_Feature_Catalogue`, 1 October 2026), whose rules are the baseline
from now on:

- **Ready** means nothing in the video conflicts with the catalogue.
- Otherwise the last column lists what to change before the video is used.

The videos made before the catalogue arrived are copied as they are.

## Marsad: Demos (`Marsad/Demos/`)

| File | Feature | Purpose | Project | Catalogue check |
|---|---|---|---|---|
| Knowledge Map - Walkthrough Demo (51s, 16x9) | Knowledge map explorer, a record's page and its links, AI-suggested links, the map of the data model | Walkthrough: from one customer to the whole business model, on the real app's screens in dark mode | `demos/ontology-real` | **Ready.** Remade on 11 October 2026 on the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p (it was 4K). Made from the catalogue. It shows live features only, with the real on-screen labels. The data is labelled sample data. |
| Decisions - Walkthrough Demo (51s, 16x9) | Decisions inbox; approve with a recorded reason; the Decision Passport | Walkthrough: approve a recommendation a monitoring rule raised, and its passport seals it, on the real app's screens | `demos/decisions-real` | **Ready.** Remade on 11 October 2026 from the catalogue, on the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p. The source is a monitoring rule («مراقبة»); the approval ends sealed in its Decision Passport (no action runs after it). The data is labelled sample data. The Home hero's small kicker «طبقة القرار السيادية» is hidden (the catalogue avoids 'sovereign'). |
| Search - Walkthrough Demo (41s, 16x9) and (41s, 9x16) | Search across all your data | Walkthrough: one search across every source | `demos/search-walkthrough` | **Ready.** Remade on 11 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: the header search the catalogue films (Ctrl K), «فاتورة» typed, and the Search page's results from Odoo, WhatsApp, an uploaded spreadsheet (its row, with the file it came from) and Google Drive. The data is labelled sample data. |
| Business Pulse - Short Demo (30s, 16x9) and (30s, 9x16) | Business Pulse | Short feature demo | `demos/pulse-short` | **Ready.** Remade on 11 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: «توليد توصيات», the three recommendations, the first opened with the numbers it was built on, and its «مبني على بياناتك» pill ("Computed from your data. Nothing made up." is the page's own claim). No daily advisor (switched off) and no "as it happens". The data is labelled sample data. |

## Marsad: Campaigns (`Marsad/Campaigns/`)

| File | Feature | Purpose | Project | Catalogue check |
|---|---|---|---|---|
| Marsad Platform - Brand Film, Main Theme (48s, 16x9) | The whole platform | Brand film in Marsad's main theme (the look the client chose) | `films/style-jupiter` | **Ready.** Remade from the catalogue on 2 October 2026, at the client's request, on the real app's screens in dark mode, from the new bilingual front end (its Arabic interface, MARSAD × Fusion look): Business Pulse, the Decisions approval ending sealed in its Decision Passport, and the assistant's answer with its sources. The data is labelled sample data. **To confirm:** the new lines "Operational recommendations" («توصيات تشغيلية») and "Built with personal-data masking and an audit trail." («مبني على إخفاء البيانات الشخصية وسجلّ للتدقيق.»), the six layer names, and the loop's last step "Decide" («قرّر») with "Know. Watch. Decide." |
| Marsad Platform - Launch Film (63s, 16x9) | The whole platform | Launch film, in the launch-video style | `films/film63-launch` | **Ready.** Remade on 11 October 2026 with the brand film's fixes, its app screens from the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: "Operational recommendations" (not "real-time"); "Built with personal-data masking and an audit trail." over the six live layers (no "Sovereign. PDPL-compliant."); "Know. Watch. Decide." and Connect · Unify · Monitor · Decide (no "Fully automated"); "Marsad watches." and "You decide." over the app's own approve steps, ending approved (no PO-2291); the assistant's real answer (no automatic reorders); the catalogue's sources. The data is labelled sample data. |
| Marsad Platform - Campaign Film, Website Style (63s, 16x9) | The whole platform | The first campaign film: light website style, English voiceover | `film.html` (`./build.sh`) | **Ready.** Remade on 12 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p with motion blur: Business Pulse's recommendations; the decision a monitoring rule raised, approved in the app's own steps and ending approved (no PO-2291); the assistant's real answer with its sources. Lines, captions and voice follow the catalogue: "Know. Watch. Decide." (Connect · Unify · Monitor · Decide), "Operational recommendations", "Marsad watches. You decide.", "Built with personal-data masking and an audit trail." over the six live layers, and "Book your demo · احجز عرضك التجريبي · marsadnasl.com"; the catalogue's sources. Calm motion and effects on the transitions only. The data is labelled sample data. |
| Marsad Platform - Campaign Film, Know Watch Decide (54s, 16x9) | The whole platform | Campaign film "Know. Watch. Decide.", music and captions | `film54_src/` (`./build54.sh`) | **Ready.** Remade on 12 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p with motion blur: the files land in the app's Projects page; the assistant answers where the opening number comes from, with its sources; a monitoring rule raises its alert in the app's bell (the daily advisor, switched off, is gone); the decision goes through the app's own approval steps and ends approved and sealed in its passport. The data is labelled sample data. **To confirm:** three captions changed with the screens: "Ask. See where it comes from." («اسأل… واعرف مصدره.»), "Decide. With its reasons." («قرّر… وأسبابه أمامك.») and "Sealed. In its passport." («مختوم… في جواز القرار.»). |
| Marsad Platform - Brand Ad with Voiceover (30s, 16x9) | The whole platform | 30 s brand ad, English voiceover | `films/brand-together-30` | **Ready.** Remade on 11 October 2026 on the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p, with the catalogue's fixes: the sources are Odoo, spreadsheets, Google Drive, WhatsApp and documents (no famous tiles); "Act on them in one click." became "Marsad watches. You decide." (voice and captions), and the approval goes through the app's own steps and ends approved (nothing runs after it). Effects on the transitions only. The data is labelled sample data. |
| Marsad Platform - Style Sample, Lovable Look (29s, 16x9) | The whole platform | Style sample: the story in Lovable's launch-video look (the client chose the main theme) | `films/style-lovable` | **Ready.** Remade on 12 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: the assistant's own answer with its sources (it explains the number and creates nothing: no «تم إنشاء طلبات التوريد تلقائيًا»); the decision approved in the app's own steps («موافقة», «تأكيد الموافقة», «تم بنجاح»), ending approved with the counts 5 / 1 (no executed PO-2291); nine of the app's pages in its collage; the sources Marsad takes in (no famous tiles). The data is labelled sample data. **Renderings to confirm:** the dark prompt card with its "Odoo" chip, the hand and the white mark. |
| Knowledge Map - Campaign Film (30s, 16x9) | Knowledge map | Campaign film about the ontology, in the main theme | `films/ontology-main-theme` | **Ready.** Remade on 11 October 2026: the three pages on the top tier and the parts floating out of them are the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look); the record types and link names are the knowledge map's sample model (as in the Knowledge Map walkthrough); "Monitor and act." over an executed PO-2291 became "Monitor and decide." («راقب وقرّر.»): a monitoring rule raises a decision. 1080p. The data is labelled sample data. The 3D drawing is fine as art: the real map is 2D. |
| Business Pulse - Campaign Film (30s, 16x9) | Business Pulse recommendations | Campaign film, in the main theme | `films/pulse-30` | **Ready.** Remade on 11 October 2026 on the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: the Business Pulse page, its button and its three recommendations are the real app's. No claim conflicts; the daily advisor (switched off in the catalogue) is not on the page. The data is labelled sample data. |
| Stock Monitoring - Story Film, One Coffee (48s, 16x9) | A product's stock alert, through to the decision | Story film: one product, from its record to the approved decision | `films/coffee-launch` | **Ready.** Remade on 11 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080p: the coffee's own record and its links, the alert in the app's bell (alerts are in the app only: no email or WhatsApp), the decision approved in the app's own steps and sealed in its passport (no executed purchase order). Effects on the scene changes only. The data is labelled sample data. |
| Monitoring Rules - Social Ad (13s, 9x16) | Monitoring rule → alert in the app → decision → approval with a reason → Decision Passport | Vertical social ad, captions in English and Arabic | `films/monitor` | **Ready.** Remade on 11 October 2026 on the real screens of the new bilingual front end (its Arabic interface, dark mode, MARSAD × Fusion look), 1080 × 1920: the Coffee film's story and sample data (labelled), from the coffee's stock falling below its reorder level to the passport's seal. It now follows the client's later rules: every line in English and Arabic, effects on the transitions only, no wiggle or overshoot, "Book your demo" at the end. The captions are drafts to approve. |
| What-if on a Rule - Campaign Film (30s, 16x9) | What-if on a rule | Fast campaign film in the main theme: try a different number on a rule and see what it would do, next to what happens today, on the real app's screens | `films/whatif-38` | **Ready.** Made from the catalogue. It shows a live feature only, on the real app's screens in dark mode, with the real on-screen labels; captured again on 11 October 2026 from the new bilingual front end (its Arabic interface, MARSAD × Fusion look). The data is labelled sample data. Compare what should happen with what did («مطابقة مجموعتين») is not in it: it is switched off. |

## Robotat

In `Robotat/`.

Videos for Robotat (روبوتات, Robotat by NASL), a different brand from Marsad, made with the same engine and tools.
Marsad's feature catalogue does not apply to them; each project's README lists its sources and what it claims.

| File | Feature | Purpose | Project | Check |
|---|---|---|---|---|
| Robotat ERP - Introduction Film (54s, 16x9) | The Robotat ERP (operations workspace): sign in, the operations overview, planning a run, a run's KPIs and its 13-item checklist, robot readiness, field alerts, baselines, report share links, Arabic and English | Introduction film, made on 18 December 2026 after the client's launch-video reference: the field's scattered records pulled into one workspace, the logo on the drop, the real screens with a cursor, the readiness checks as light gates, "One clear view." and the end card | `films/robotat-erp-intro` | The app's real screens (the client's ROBOTAT front end) with sample data, labelled. Music: an original track written to its cuts (the client asked to change the first cut's "Product Video"). Lines quote the app where they can ("Make every hectare count.", "one clear view", "Ready for dispatch"). The captions and the sample data are drafts to approve. |

The Robotat film here is its **first version**, from before the client's notes of 2026-12-18 (its sample robots are
MAX-T, its opening has the ROBOTAT BY NASL lockup). The **second version** (`films/robotat-erp-intro-2`, 56 s: NASL's
mark alone, "Robotat introduces Farmers Assistant", مساعد المزارع, the Shaddad fleet, the card flip into the app, a
slower app tour) was sent in chat as a **review copy** and is not in this folder: its music is the client's reference
clip's, not licensed. Its README says how to rebuild it.

## Older versions (not copied here)

| Project | Replaced by |
|---|---|
| `demos/decisions-walk` (the new walkthrough method on rebuilt pages) and `demos/decisions-walkthrough` (light style, 60 s, 16:9 and 9:16) | Decisions - Walkthrough Demo |
| `demos/ontology-walkthrough` (light style, rebuilt page, 52 s, 16:9 and 9:16) | Knowledge Map - Walkthrough Demo |
| `films/ontology-30` and `films/ontology-foundry` (the ontology film in the Figma and Foundry looks) | Knowledge Map - Campaign Film |
| `films/coffee-story-45` (the coffee story in the light style) | Stock Monitoring - Story Film |
| The first three cuts of `films/whatif-38`: 38 s on "Midnight Drift (slowed)", 35 s in 4K on MoodMode's track, 32 s on verclub_music's; the client then sent the track it uses now | What-if on a Rule - Campaign Film |
| The 54 s film v1 to v3 and the 63 s film v1 to v5 | Their current versions above |

To rebuild any of them, run `./build_demo.sh <project>`; the result is written to `out/`.
