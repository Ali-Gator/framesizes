# Proposal

## Why

Tracker row T13 is the G3 page, "Hanging height calculator" (`/how-high-to-hang-pictures`), in the Gallery wall hub. Its head keyword is "how high to hang pictures" (2,400 / KD 39). Phase 1, `t13-hanging-height-engine` (archived and merged 2026-12-06, PR #64), put one frame's place, its nails, the ceiling check, the reasons for no answer and the check record in the size engine (`hangPlace`, `whyNoHang`, `hangFrame`, `ABOVE_FURNITURE`, `CENTRE_RANGE`, `CEILINGS`, `HANGING_CHECK`). This is phase 2: the widget, the drawing, the copy, the head values and G3 going live. The G3 canvas (https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6) was approved on 2026-12-05 with option A on Q1–Q10. The archived engine change's `design.md`, decision 9, lists the answers.

G1 and F2 already hold links to G3 behind `IfLive page="G3"`. They appear when G3 goes live.

## What Changes

- **New page `/how-high-to-hang-pictures`**, statically rendered and laid out like the canvas's Main board (desktop 1280) and Phone390 board. It is a "Tool" page in the SEO guide's outline. Head values come from the guide's G3 rows, read 2026-12-06:

  | Field                 | Value                                                                                                                                                                                                                                                                                                                                                                         |
  | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical       | `/how-high-to-hang-pictures`                                                                                                                                                                                                                                                                                                                                                  |
  | Head keyword          | how high to hang pictures (2,400 / KD 39): the first words of the answer paragraph                                                                                                                                                                                                                                                                                            |
  | Title                 | How High to Hang Pictures: Height Calculator, with the " \| Frame Sizes" suffix (58 characters in all)                                                                                                                                                                                                                                                                        |
  | h1                    | How High to Hang Pictures                                                                                                                                                                                                                                                                                                                                                     |
  | Description           | Hang pictures with the center 57 inches from the floor. Enter the frame height and hook drop to get the exact nail height, also above a couch. (142 characters)                                                                                                                                                                                                               |
  | Secondary keywords    | how high to hang art (880): the first question · how high to hang a picture (720): the widget's title and the formula `h2` · how high to hang artwork (720): an `h3` · how high to hang picture above couch (390): a question · how high to hang a mirror (210): an `h3` and a question                                                                                       |
  | From the research     | how high to hang a painting (590): an `h3` and a question · how high to hang pictures on wall (590): the common cases `h2` · how high above the couch to hang pictures (320): an `h3` · how high over couch to hang picture (320): step 3 · how high to hang pictures over sofa (320): the sofa figure's caption · how high to hang picture on wall (260): the widget's title |
  | Affiliate keys        | none in the guide                                                                                                                                                                                                                                                                                                                                                             |
  | Open Graph image      | the page's own 1200 × 630 PNG: the `h1` and a 16x20 frame at true scale on a wall with the dashed 57 in line through its centre; alt "16x20 frame at true scale on a wall, its centre 57 inches from the floor"                                                                                                                                                               |
  | Widget drawing        | `role="img"` with an `aria-label` that follows the state, e.g. "A 22 in frame on the wall, from 46 in to 68 in, nail at 66 in" (the guide's widget canvas rule)                                                                                                                                                                                                               |
  | Sofa figure           | `role="img"`, "16x20 frame at true scale above a three-seat sofa" (the guide's true-scale formula; no length, so it reads the same in both units)                                                                                                                                                                                                                             |
  | Structured data       | `BreadcrumbList` only: Home › Gallery wall › How high to hang pictures. No `FAQPage`, no `HowTo` (the guide's "Not used" table).                                                                                                                                                                                                                                              |
  | Must link out of hub  | F2 (frames on your wall), from step 4's sentence                                                                                                                                                                                                                                                                                                                              |
  | Description's promise | the frame height field, the drop field and the nail height answer, on an open wall and above furniture (Sofa chip)                                                                                                                                                                                                                                                            |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "How to use the hanging height calculator": four numbered steps and the F2 sentence.
  - "The formula for how high to hang a picture": the two formulas with their worked numbers, and the 57 to 60 in and 8 to 10 in sentence.
  - "How high to hang pictures on a wall: common cases": the `h3`s "How high above the couch to hang pictures" (with the sofa figure), "Above a bed", "A mirror" and "How high to hang artwork and paintings", then the planner sentence for groups.
  - "Questions": five questions, the first open, then the source line with the check month from `HANGING_CHECK`.
  - "Related tools".

  G3 does not repeat G1's "How high should a gallery wall hang?" or F2's "How high should I hang a frame?". It answers for one frame and links to G1 for a group.

- **The widget** (`apps/web/src/components/hanging-height/`), titled "How high to hang a picture on the wall", as the canvas's Hang component draws it:
  - "1 Where it hangs": On an open wall / Above furniture. Above furniture adds the furniture height field and the chips "Sofa 34 in" and "Headboard 48 in".
  - "2 The frame": height and width fields, the width optional with one hook, and a small where-to-measure drawing.
  - "3 The hanger": One hook or wire / Two D-rings, the drop field, and with D-rings the inset field.
  - "4 The ceiling": 8 ft, 9 ft and 10 ft, 8 ft by default.
  - The answer: "Nail height" (or "Both nails at" with D-rings) in large type, then Top of the frame, Centre, Bottom, Gap above the sofa / headboard / furniture, Room under the ceiling, and the tight warning. Until the drop is typed, a dash and "Type the drop to get the nail height". A question with no answer gets "No nail height" and its reason. Announced politely when it changes.
  - The wall at true scale, floor to ceiling, in the v2 room style: the dashed 57 in line on an open wall, the sofa or the bed with its headboard above furniture, the frame, the measuring line from the floor to the nail with its pill, the top and bottom pills, the 8 in gap, the nails, and with D-rings their distance apart. A frame refused by the floor or the ceiling is a dashed outline.
  - Fields read fractions (22 1/2, 22½, 22.5) and follow the header's in/cm switch; switching converts what is typed.
  - Opens on an open wall, a 22 in frame, the drop empty and an 8 ft ceiling (Q9 A), with that state in the server HTML.
  - Desktop: the fields left; the answer and the drawing right. Below 768 px: the drawing first, then four buttons Where, Frame, Hanger and Ceiling that each show their current value and open their group (Hanger open first), then the answer. One DOM, laid out by CSS.
- **G3 goes live** in the site map with its head values. With G3 live:
  - G1's rule and question and F2's rule and question show their "hanging height calculator" links;
  - G1's, G2's and X1's Related tools gain G3 in their Gallery wall group; F2's does not change (its list names C1, G1, G2 and X1);
  - the footer's Gallery wall group gains "How high to hang pictures"; the header is unchanged;
  - the sitemap gains `/how-high-to-hang-pictures` (45 URLs), and `llms.txt` lists it.
- **No engine change.** Every number on the page comes from `@framesizes/sizes`.
- **BL-175 folded in.** G1 and F2 replace their local `GAP_TOP = 10` with `ABOVE_FURNITURE.max`. Their text does not change.

Off-canvas items, for the owner before apply (task 1.1):

- **Related tools.** The canvas draws Gallery wall planner, Gallery wall ideas by room and Frames on your wall. The shared `RelatedTools` groups by hub in header order and shows only live pages, so G3 shows Frames: F2, then Gallery wall: G1, G2 and the extension page. The guide's gallery wall guide (G4) joins once live.
- **Centimetres.** The canvas writes cm to one decimal with a trailing .0 ("193.0 cm", "66.0 × 96.5 cm"); the site drops it (`toCm`), so the page writes "193 cm" and "66 × 96.5 cm". Typed fields convert to one decimal ("55.9"). Inches use the site's eighth glyphs ("68¼ in"), where the canvas writes "68 1/4 in".
- **The inset message.** The engine refuses an inset of 0 or less as well as one of half the width or more (`inset-out-of-range`). The canvas's line "The inset must be less than half the width" is wrong for 0, so the page says "The inset must be more than 0 and less than half the width" for both.
- **Picture labels.** The canvas labels the sofa figure "A 22 in frame hung 8 in above a 34 in sofa back", inches only, which the cm switch cannot change. The page labels it "16x20 frame at true scale above a three-seat sofa". The widget drawing keeps the canvas's label, written in the current unit.
- **The source line.** The canvas's placeholders become names from `HANGING_CHECK`, without links, as G2 and P2 write theirs: the 57 in centre line, Framebridge and Apartment Therapy; 8 to 10 in above furniture, Abrams Artists and DG Floors; 8, 9 and 10 ft ceilings, Bob Vila. "Last checked December 2026." Purdue's guide is not named for 57 in: it gives 58 in (phase 1's `verification.md`).
- **The social image** and its alt (table above).

## Capabilities

### New Capabilities

- `hanging-height`: the G3 page and its hanging height widget. Covers where it hangs, the furniture height and chips, the frame and hanger fields, the ceiling chips, the answer and its rows, the no-nail and no-answer lines, the tight warning, the drawing at true scale and its label, typed fractions and the unit switch, the default state, the desktop and phone layouts, and the page's steps, formula, common cases, sofa figure, questions, source line, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with G3 live (45 URLs).
- `gallery-wall-planner`: the live-links requirement gains a scenario with G3 live (a G3 card in the Gallery wall group, and the rule's and question's G3 links).
- `frames-on-wall`: the live-links requirement gains a scenario with G3 live (the rule's and question's G3 links; Related tools unchanged).
- `gallery-wall-ideas`: the live-links requirement gains a scenario with G3 live (a G3 card in the Gallery wall group).

`site-shell` needs no change: its footer requirement lists every live page by hub. `extension-site` needs none: no requirement names X1's related cards. `size-engine` needs none.

## Impact

- New:
  - `apps/web/src/app/how-high-to-hang-pictures/` (page, Open Graph image, CSS);
  - `apps/web/src/components/hanging-height/` (state, words, drawing, widget, tests);
  - `e2e/hanging-height.spec.ts` and `e2e/hanging-height-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (G3 live);
  - `apps/web/src/app/gallery-wall-planner/page.tsx` and `apps/web/src/app/frame-sizes-on-wall/page.tsx` (BL-175 only: `ABOVE_FURNITURE.max` for `GAP_TOP`).
  - Nothing in `packages/sizes`.
- **Existing tests to edit (needs the owner's approval).** Each change only adds G3:
  - `e2e/gallery-wall-content.spec.ts` ("links only to live pages"): the Gallery wall group adds `/how-high-to-hang-pictures` after `/gallery-wall-ideas`; G3 leaves the "no link" list, and the test checks the rule's and question's G3 links;
  - `e2e/frames-on-wall-content.spec.ts` ("links only to live pages"): the `not.toContain("/how-high-to-hang-pictures")` check becomes a check for the rule's and question's G3 links; Related tools unchanged;
  - `e2e/gallery-ideas-content.spec.ts` ("links only to live pages"): the Gallery wall group adds `/how-high-to-hang-pictures` after the planner; G3 leaves the "no link" check;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 45 URLs, G3 among them.

  No unit test uses G3 as its not-live example. Any other test that fails when G3 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, `seo-pages.spec.ts` with its three-in-links rule, `shell-a11y.spec.ts`, the llms.txt test) pick G3 up with no edit. G3 must pass them: G1, F2, G2 and X1 link to it.
- No new dependency. No paid API.
- Not here: the canvas's options B (a 60 in switch, a gap field, frame size chips, numbers only, a prefilled drop, a group option); more furniture chips; affiliate links (none in the guide); analytics events (BL-15).
- Backlog, read 2026-12-06:
  - BL-175 (G1 and F2 write the 10 in gap locally) is folded in (task 5.1) and deleted in this PR.
  - BL-51 (the drawn v2 room on F2 and G1) stays open. G3 draws its own wall in the v2 style; BL-51's refs gain `components/hanging-height/hang-scene.tsx`.
  - BL-16 (Related tools on a phone) stays gated: 12 of the 18 launch pages are live with G3.
  - BL-128 (table cells spilling) does not apply: G3 has no table.
  - BL-176 (check-record date tests) and BL-47 stay: engine work.
  - G3's own after-launch checks go here as a new item (task 6.2).
- Tracker: T13 becomes `Done` at archive.
