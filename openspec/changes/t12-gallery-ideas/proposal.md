# Proposal

## Why

Tracker row T12 is the G2 page, "Gallery wall ideas by room presets" (`/gallery-wall-ideas`), in the Gallery wall hub. Its head keyword is "gallery wall ideas" (5,400 / KD 50). Phase 1, `t12-gallery-ideas-engine` (archived and merged 2026-12-04, PR #59), put G2's four rooms, their sizes, the idea templates in size steps, the fit rule, the reasons a template is missing, the TV and stair layouts and the check record in the size engine (`ROOMS`, `roomIdeas`, `tvSize`, `nosing`, `FIT`, `CEILING_CLEAR`, `HEADBOARD`, `TV_CENTRE`, `STAIR`, `IDEAS_CHECK`). This is phase 2: the widget, the idea pictures, the copy, the head values and G2 going live. The G2 canvas (https://claude.ai/artifact/E3H9bkv5aFoW4hvWrTQrJQ, version 1796382632-2445) was approved on 2026-12-04 with option A on Q1–Q11. The archived engine change's `design.md` lists the answers under "Canvas answers".

**Hand-off (canvas Q4 A), decided 2026-12-04.** The canvas draws an "Open in the planner" link that opens the idea in G1 (`?room=living&size=sofa&layout=row3`). G1 today has one 84 in sofa scene and no Grid of six, so it could open 2 of G2's 34 idea states. The owner chose: every idea links to the planner's start, `/gallery-wall-planner`, with no query, and G1 does not change. The link and its hint are reworded so they do not promise that the idea opens there (wording below, for the owner in task 1.1). Opening every idea in G1 (bed, TV and stair scenes, a Grid of six, the climbing templates and reading the query) becomes its own Tracker row.

## What Changes

- **New page `/gallery-wall-ideas`**, statically rendered and laid out like the canvas's "G2 page" boards (desktop 1280, phone 390). It is an "Ideas and guide" page in the SEO guide's outline. Head values come from the guide's G2 rows, read 2026-12-04:

  | Field                 | Value                                                                                                                                                                                                                                                                                                       |
  | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical       | `/gallery-wall-ideas`                                                                                                                                                                                                                                                                                       |
  | Head keyword          | gallery wall ideas (5,400 / KD 50): the first words of the answer                                                                                                                                                                                                                                           |
  | Title                 | Gallery Wall Ideas by Room: Layouts That Fit, with the " \| Frame Sizes" suffix (58 characters in all)                                                                                                                                                                                                      |
  | h1                    | Gallery Wall Ideas by Room                                                                                                                                                                                                                                                                                  |
  | Description           | Gallery wall ideas for the living room, bedroom, staircase and TV wall. Pick a room and a furniture size to get layout templates that fit. (138 characters)                                                                                                                                                 |
  | Secondary keywords    | gallery wall layout ideas (1,600): the widget's `h2` and the first question · living room gallery wall (1,600): `h2` · family photo gallery wall (1,300): `h2` · bedroom gallery wall (1,000): `h2` · staircase gallery wall (480): `h2` · gallery wall above bed (390): `h3` over the bed table            |
  | From the research     | stairway gallery wall (480): the staircase section's first sentence · tv gallery wall (390): `h2` "TV gallery wall" · mirror gallery wall (720): the question "Can I make a mirror gallery wall?" · dining room gallery wall (320), gallery wall for hallway (320), kitchen gallery wall (390): three `h3`s |
  | Affiliate keys        | none in the guide                                                                                                                                                                                                                                                                                           |
  | Open Graph image      | the page's own 1200 × 630 PNG: the `h1` and a row of three 16x20 frames above the three-seat sofa at true scale; alt "Three 16x20 frames at true scale above a three-seat sofa" (the guide's true-scale formula, distinct from every picture on the page)                                                   |
  | Widget drawing        | `role="img"` with an `aria-label` that follows the state, e.g. "Gallery wall layout: row of three 16x20 frames above a three-seat sofa" (the guide's widget canvas rule)                                                                                                                                    |
  | Idea pictures         | `role="img"`, each labelled by its idea, frame size and piece, e.g. "Row of three 16x20 frames above a three-seat sofa"; no two share a label (checklist 12)                                                                                                                                                |
  | Structured data       | `BreadcrumbList` only: Home › Gallery wall › Gallery wall ideas. No `FAQPage`, no `HowTo`.                                                                                                                                                                                                                  |
  | Must link out of hub  | F1 (frame size chart). Frame sizes in the copy link to `/`.                                                                                                                                                                                                                                                 |
  | Description's promise | four rooms (the widget's room chips), a furniture size (its size chips) and layout templates that fit (its idea cards, with the reason for each one that does not)                                                                                                                                          |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "Living room gallery wall", "Bedroom gallery wall" (with the `h3` "Gallery wall above bed, by bed size" and a table of the three bed sizes against the Row of three, One big, two on each side and Grid of six), "TV gallery wall" and "Staircase gallery wall": a paragraph each and the room's idea pictures at its default size, with a caption of the idea, its frames, its size and its share.
  - "Family photo gallery wall": a paragraph and one picture, the Grid of six in 8x10 over the queen bed.
  - "Dining room, hallway and kitchen": three `h3`s in copy only (Q1 A).
  - "Questions about gallery wall ideas": five questions, the first open, then the source line with the check month from `IDEAS_CHECK`.
  - "Related tools".

  G2 does not repeat G1's spacing and hanging-height questions; it links to G1 for them.

- **The widget** (`apps/web/src/components/gallery-ideas/`), titled "Gallery wall layout ideas that fit", as the canvas's Widget and Scene components draw it:
  - "1 · Room": four chips (Living room, Bedroom, TV wall, Staircase). "2 · <the room's size question>": three chips, e.g. "84 in / Three-seat sofa", "65 in / TV, diagonal", "14 steps / Run 154 in".
  - The room at true scale, with the picked idea on the wall and its dimensions: the group's width and the 8 in to the piece (57 in to the nosing on stairs, 3 in to the TV beside it).
  - The readout under it: "<idea> in <frames>", the fit line ("60 in wide, about 71% of the sofa"), and a list of its numbers. Announced politely when the state changes.
  - "3 · Ideas that fit (3 of 4)": one radio card per offered idea with a small picture at the same scale. Each template the room does not offer gets one line under the cards saying why (Q7 A), e.g. "Grid of nine does not fit: in 11x14 it would reach 96 in, above the ceiling's 6 in margin; in 8x10 it is only 43% of the sofa."
  - A link to the planner's start with its hint (proposed wording, for the owner in task 1.1): "Plan your own in the planner" and "Start from a template, move the frames, try your own wall photo and get the nail marks."
  - The foot line: "Frames drawn at their outside size, with a 1 in moulding and 3 in apart, on a 96 in (8 ft) wall."
  - Opens on the living room, the three-seat sofa and the Row of three in 16x20 (Q9 A), with that state in the server HTML.
  - Desktop: controls in two columns above; the room drawing and readout left, the cards right. Phone: one column, the four rooms in a 2 × 2 grid and the sizes in one row of three, above the fold at 390 × 844; a 16-step flight drawn whole across the card. One DOM, laid out by CSS.
- **G2 goes live** in the site map with its head values. With G2 live:
  - the footer's Gallery wall group gains "Gallery wall ideas"; the header is unchanged (the hub head is G1);
  - the sitemap gains `/gallery-wall-ideas` (44 URLs);
  - G1's Related tools gains G2 in its Gallery wall group, before the extension page; the extension page's English Related tools gains it too.
- **No engine change.** Every number on the page comes from `@framesizes/sizes`.

Off-canvas items, for the owner before apply (task 1.1):

- **The planner link's wording** (above), replacing "Open in the planner" and "Move the frames, try your own wall photo and get the nail marks." The canvas's Handoff board is not built.
- **Related tools.** The canvas draws Gallery wall planner, Frame size chart, How high to hang pictures and How to make a gallery wall. The shared `RelatedTools` groups by hub in header order and shows only live pages, so G2 shows Frames: F1, then Gallery wall: G1 and the extension page. G3 and G4 join once live.
- **Centimetres.** The canvas writes every cm length to one decimal ("66.0 cm"); the site drops a trailing .0 (`toCm`), so the page writes "66 cm".
- **Picture labels.** The canvas gives the family figure and the bedroom's grid of six the same label, and the widget's drawing and cards repeat the living room pictures' labels. The page gives the family figure its own label, prefixes the widget drawing's label with "Gallery wall layout:", and hides the card pictures from assistive technology (each radio carries the idea's name).
- **Widget position.** Q3 A puts the widget right after the answer; the guide's "Ideas and guide" outline puts it after the room `h2`s. The canvas wins (it also meets checklist 9, the widget's top on a phone's first screen), and the guide's outline gets a G2 note.
- **The canvas's placeholders**: `[DATE CHECKED]` becomes "December 2026" from `IDEAS_CHECK.date`; `#/` links become real paths; the mock header and footer are the site's own.
- **The social image** and its alt (table above).

## Capabilities

### New Capabilities

- `gallery-wall-ideas`: the G2 page and its ideas widget. Covers the room and size chips, the room drawing at true scale with the picked idea, the readout and fit line, the idea cards and the not-fit lines, the planner link, the unit, the desktop and phone layouts, and the page's room sections, idea pictures, bed table, family photo and other-room copy, questions, source line, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with G2 live (44 URLs).
- `gallery-wall-planner`: the live-links requirement gains a scenario with G2 live (a G2 card in the Gallery wall group).

`site-shell` needs no change: its footer requirement already lists every live page by hub. `extension-site` needs none: no requirement names X1's related cards.

## Impact

- New:
  - `apps/web/src/app/gallery-wall-ideas/` (page, Open Graph image, CSS);
  - `apps/web/src/components/gallery-ideas/` (words, room drawing, widget, tests);
  - `e2e/gallery-ideas.spec.ts` and `e2e/gallery-ideas-content.spec.ts`.
- Changed: `apps/web/src/lib/site-map.ts` (G2 live). Nothing in `packages/sizes`, nothing in G1's code, and `ui/sample-room.tsx` stays as it is (design decision 3).
- **Existing tests to edit (needs the owner's approval).** Each change only adds G2:
  - `e2e/gallery-wall-content.spec.ts` ("links only to live pages"): the Gallery wall group adds `/gallery-wall-ideas` before the extension page, and `/gallery-wall-ideas` leaves the "no link" list;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 44 URLs, G2 among them.

  No unit test uses G2 as its not-live example. X1's tests check only that its Related tools is non-empty. Any other test that fails when G2 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the sitemap-driven checks) pick G2 up with no edit. G2 must pass them.
- No new dependency. No paid API.
- Not here: opening an idea in G1 (a new Tracker row, added at archive); dragging, nail marks or a wall photo in G2 (G1 does those); the canvas's options B (greyed-out cards, more sizes, a headboard switch, a mirror template, the flat room); affiliate links (none in the guide); analytics events (BL-15).
- Backlog, read 2026-12-04:
  - BL-128 (a table cell spilling into the next column) is folded in for G2 only: the bed table's cells ("18x24 + 8x10 · 46 × 27 in", "116.8 × 68.6 cm") get a scenario and an e2e at 1280 in both units. The item stays open for the other pages.
  - BL-51 (the drawn v2 room on F2 and G1) stays open. G2 draws the v2 room for four rooms in its own component; BL-51's refs gain it, so F2, G1 and the extension can share it later.
  - BL-165 (G1 writes the two-thirds rule twice) and BL-166 (the engine's tie rules) stay: they are G1 and engine work.
  - BL-16 (Related tools on a phone) stays gated: 11 of 18 launch pages are live with G2.
  - BL-118 (a scroll hint on wide tables on a phone) stays open: site-wide CSS.
  - G2's own after-launch checks go here as new items (task 6.2).
- Tracker: T12 becomes `Done` at archive, and a new row is added for opening G2's ideas in G1.
