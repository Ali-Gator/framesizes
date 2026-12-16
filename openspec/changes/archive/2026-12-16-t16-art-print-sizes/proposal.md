# Proposal

## Why

Tracker row T16 is the PH2 page, "Art print sizes: ratio → no-crop list" (`/art-print-sizes`), the second page of the Photo & print hub. Its keywords are small and easy ("art print sizes" 590 / KD 5, "standard art print sizes" 480 / KD 4, "standard print sizes for art" 140 / KD 13). The SERP is seller guides with no tool. Phase 1, `t16-art-print-engine` (archived and merged 2026-12-15, PR #74), put PH2's 32 sizes in eight shape groups, the check record, the fit, close and least-cut rules, the ratio name and the frames that match each size in the size engine (`ART_GROUPS`, `ART_PRINTS`, `ART_CHECK`, `artFits`, `ratioName`, `artFrames`; pixels from `pixelSize`). This is phase 2: the widget, the copy, the head values and PH2 going live.

The PH2 canvas (https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr) was approved on 2026-12-15 at version `1797316799-eb87`, option A on Q1–Q13. That is the version it serves today. The archived engine change's `design.md` lists the answers under "Canvas answers". A dump of the engine for every board state (a–q) and every chart row, taken 2026-12-15, matches the canvas's numbers: sizes, cuts, ratio names, frames, borders, pre-cut mats and custom frames. The one gap is the shared address for a decimal ratio (owner item 2 below).

## What Changes

- **New page `/art-print-sizes`**, statically rendered, laid out like the canvas's boards (Main 1280, Phone390, S1–S3, Desk, Widget, Frames). It is a tool page with a full chart. Head values come from the SEO guide's PH2 rows, read 2026-12-15:

  | Field                | Value                                                                                                                                                                                                       |
  | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical      | `/art-print-sizes`                                                                                                                                                                                          |
  | Head keyword         | art print sizes (590 / KD 5): the answer's first sentence                                                                                                                                                   |
  | Title                | Art Print Sizes: Find the Fit for Your Ratio, with the " \| Frame Sizes" suffix (58 characters in all)                                                                                                      |
  | h1                   | Art Print Sizes                                                                                                                                                                                             |
  | Description          | Enter your artwork's aspect ratio or pixel size and get the standard art print sizes that fit without cropping, with frame sizes to match. (138 characters)                                                 |
  | Secondary keywords   | standard art print sizes (480): the answer's last sentence and the chart's h2 "Standard art print sizes in inches, cm and pixels" · standard print sizes for art (140): how-to step 2                       |
  | Affiliate keys       | none in the guide                                                                                                                                                                                           |
  | Open Graph image     | the page's own 1200 × 630 PNG: the `h1`, and 8x12 and 24x36 drawn from one corner at one scale on one diagonal; alt "8x12 and 24x36 art prints compared at the same scale" (the guide's comparison formula) |
  | Structured data      | `BreadcrumbList` (Home › Photo prints › Art print sizes; PH1, the hub head, is live). No `FAQPage`, no `HowTo`.                                                                                             |
  | Must link out of hub | F5, Q2 and C1 (Q2 and C1 once live). F5 already lists PH2 in Related tools.                                                                                                                                 |

  The description promises a ratio or pixel input, a no-crop list and frames: the widget has all three.

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "Standard art print sizes in inches, cm and pixels": one sentence, the chart ("Art print size chart", 32 rows under eight group rows: size, inches, centimetres, pixels at 300 DPI, frame of its own size or "No ready-made frame"), and the source line "Sizes from US art print sellers, checked December 2026." (month from `ART_CHECK`).
  - Seven shape sections, each with a short paragraph and its sizes as small cards (size, both units, pixels): "2:3 prints: 4x6 to 24x36", "3:4 prints: 6x8 to 30x40", "4:5 prints: 4x5 to 24x30", "11x14 and prints in the 5:7 shape", "A sizes: A5 to A1", "Square art prints", "US letter and tabloid prints". PH1 owns "5:7 print sizes", so PH2 says "prints in the 5:7 shape".
  - "What "without cropping" means": the cut rule, three worked cuts, the ¼ in lip, links to F6, F5 and PH1.
  - "How to choose a print size for your art": four numbered steps; step 3's DPI checker sentence only once Q2 is live.
  - "Questions": six questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/art-prints/`), as the canvas's Widget and Frames components draw it:
  - Shape chips (2:3, 3:4, 4:5, 11:14, 5:7, A sizes, 1:1, each with its count) and Width × Height fields that take pixels, inches, cm or ratio numbers. A chip fills the fields; typed values light no chip; "Clear" (shown once a field has text) or emptying both fields goes back to the default.
  - A shape line: the ratio name, the orientation ("Portrait", "Landscape: sizes turn to match", "Square") and the count.
  - "Fits without cropping": one row per fitting size (name, "landscape" and the cut where they apply, the turned size in both units, pixels at 300 DPI, the frame of its own size or "No ready-made frame"). Then "Close, with a small crop" with each cut, or, when nothing fits or is close, "No standard size fits 9:16.", the least-cut sizes and one line on custom prints.
  - A row opens its frames, one at a time: the frame of its own size or "No ready-made frame"; the frames with a mat, each with its border and "Pre-cut mat" or "Mat cut to order"; else the frame a 2 in mat needs, made to order; links to F5 and F6.
  - A drawing of the listed sizes from one corner (F1's `SizeCompare`); the open size is highlighted, and picking one in the drawing opens it.
  - Bad input: field errors in F5's style ("Enter a height.", "Enter a number, like 3000 or 8.5.", "Enter a height above 0.", "Too long and thin: keep the long side within 10 times the short side.") and the line "Enter both sides of your artwork to see the sizes that fit it."
  - The shape and the open size live in the query (`?ratio=2:3&size=8x12`), written with `replaceState`.
  - Opens on 2:3 portrait with no size open, with that state in the server HTML.
- **PH2 goes live** in the site map with its head values. With PH2 live:
  - the footer's Photo prints group, the sitemap (48 URLs) and `llms.txt` gain it;
  - F7's reference section shows its waiting sentence "To pick a print size for your file, see Art print sizes." (already wrapped in `IfLive page="PH2"`);
  - F5's Related tools gain a Photo prints group with PH2 (already in `outside`);
  - PH1's Related tools gain a Photo prints group with PH2, its hub sibling.

  F5's, F7's and PH1's `lastModified` stay as they are: they gain a link and a card, not content (T6, T9 and T15 did the same).

- **No engine change.** Every number comes from phase 1's exports. `SizeCompare` takes an optional whole name, since its built-in range reads "from A5 to A1 inches".

For the owner before commit:

1. **Copy edit from the data check.** The canvas says "Most print shops also print custom sizes…". The engine change's `verification.md` found this only partly holds, so the line becomes "Many print shops also print custom sizes cut to your file's shape, and a custom frame or mat can follow it."
2. **The address for a decimal ratio.** Q13 A writes the ratio's name (`ratio=1:1.41`). Read back, 1:1.41 is not the A-series shape: A5 cuts 0.6% of it, so a shared or reloaded link moves A5 from "fits" to "close" and adds 5x7 at 0.7%. The "A sizes" chip also comes back unlit. **Recommended:** the query writes the shape in its lowest whole terms whenever the sides have at most two decimals: `ratio=2:3` and `ratio=17:22` as before, `ratio=620:877` for 2480 × 3508 px, `ratio=70:99` for the A sizes chip, which a reload lights again. Sides with more decimals are written as typed. The shape line still shows the name 1:1.41. Alternative: keep `ratio=1:1.41` and accept the changed list on reload.
3. **Related tools grouped by hub.** The canvas draws one flat row (PH1, F6, F5, F7, then Q2 and C1 once live) with its own card questions. The shared `RelatedTools` groups by hub and takes card questions from the site map, so PH2 shows Frames (F5, F6, F7), then Photo prints (PH1), then Canvas and Print quality as C1 and Q2 go live.
4. **The social image** and its alt (table above).
5. **The canvas's mock header** links hubs that are not live; the page uses the real header.
6. **"Frame of its own size" wording in the chart.** The canvas's chart writes a US size alone ("4x6", "11x17") and an A size as "A4 frame", while its widget rows write "4x6 frame". The page writes "4x6 frame" in both places.
7. **Board n's address.** The canvas keeps `?ratio=2:3` after the default's open size is closed. The page drops the query there, since that state is the default and the default has no query (board a). Picking the 2:3 chip still writes `?ratio=2:3`.

## Capabilities

### New Capabilities

- `art-print-sizes`: the PH2 page and its widget. Covers the shape chips and fields, the input rules and errors, the shape line, the fit, close and least-cut lists, opening a size's frames, the drawing, the query, the unit, the desktop and phone layouts, and the page's chart, shape sections, cut section, how-to, questions, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with PH2 live (48 URLs).
- `frame-mockup` (F7): the reference-section requirement gains a scenario with PH2 live and Q2 not.
- `frame-mat-calculator` (F5): the live-links requirement gains a scenario with PH2 live (seven cards).
- `photo-print-sizes` (PH1): the live-links requirement gains a scenario with PH2 live and Q1, Q2 not.

`site-shell` needs no change: its footer requirement already lists every live page by hub, and the header marks the hub of the current page. `size-engine` needs no change.

## Impact

- New:
  - `apps/web/src/app/art-print-sizes/` (page, Open Graph image, CSS);
  - `apps/web/src/components/art-prints/` (state, words, query, widget, frames panel, tests);
  - `e2e/art-prints.spec.ts` and `e2e/art-prints-content.spec.ts`.
- Changed: `apps/web/src/lib/site-map.ts` (PH2 live); `apps/web/src/components/ui/size-compare.tsx` (an optional whole accessible name; F1 and PH1 keep theirs).
- **Existing tests to edit (needs the owner's approval).** Each only adds PH2, or swaps PH2 out as the example of a page that is not live:
  - `apps/web/src/lib/__tests__/site-map.test.ts`: the "not live" (line 44) and "not built" (line 154) examples use C1 instead of PH2;
  - `e2e/frame-mockup-content.spec.ts`: the "no print page that is not live" test expects the Art print sizes link and still no `/dpi-checker` link;
  - `e2e/frame-mat-content.spec.ts`: Related tools adds `/art-print-sizes` as the seventh card, and the "no `/art-print-sizes`" check goes;
  - `e2e/photo-prints-content.spec.ts`: Related tools adds the Photo prints group with `/art-print-sizes`, and `/art-print-sizes` leaves the "no link" list;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 48 URLs, PH2 among them.

  Any other test that fails when PH2 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the shell's 320 px and accessibility checks, the sitemap-driven checks, the footer, `llms.txt`) pick PH2 up with no edit.
- No new dependency. No paid API.
- Not here: a file upload that reads the pixels (canvas Q2 C); a print-quality verdict or "prints up to" line (Q2, T18; canvas Q8 A); panoramic sizes (canvas Q1 C); a portrait / landscape switch (canvas Q9 A); analytics events (BL-15).
- Backlog, read 2026-12-15:
  - BL-128 (a table cell spilling into the next column) is folded in for PH2: the chart and the widget's rows get a scenario and an e2e at 1280 in both units. The item stays open for the other pages.
  - BL-118 (a scroll hint on wide tables on a phone) stays open: it is site-wide CSS. PH2's chart keeps its Size column in place while the rest scrolls, as PH1's does.
  - BL-16 (Related tools on a phone) stays gated: 15 of 18 launch pages are live with PH2.
  - BL-17 and BL-119 stay deferred; phase 1 rechecked them on 2026-12-15.
  - New, at phase review: a post-launch checks item for PH2 (preview card, Rich Results Test, URL Inspection), as for G3, G4 and PH1.
- Tracker: T16 becomes `Done` at archive.
