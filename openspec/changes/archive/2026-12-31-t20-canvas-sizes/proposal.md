# Proposal

## Why

`/canvas-sizes` (C1, Tracker T20) is the last of the 19 launch pages that is not live, and the only page of the Canvas hub: 12 keys and 18,070 searches a month, led by "canvas sizes" (8,100 / KD 33). Phase 1 (`t20-canvas-sizes-engine`, archived 2026-12-31) put the sizes, the French formats, the depths and the wall rule in the size engine. This is phase 2: the widget, the copy, the head values and the page going live.

The design is the approved canvas https://claude.ai/artifact/JQzKxKjnb6FtRyF2Twpkvq, version 1798657030-316b (2026-12-30, option A for Q1 to Q11), with the differences the owner approved on 2026-12-30 and 2026-12-31. They are recorded under "Design source" in CLAUDE.md.

## What Changes

- **New page `/canvas-sizes`**, static, with the SEO guide's values verbatim:

  | Field              | Value                                                                                                                                                                    |
  | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Title              | Canvas Sizes Chart: Prints & Painting (plus the " \| Frame Sizes" suffix)                                                                                                |
  | h1                 | Standard Canvas Sizes                                                                                                                                                    |
  | Description        | Standard canvas sizes for prints and painting, in inches and cm, with 0.75 and 1.5 inch depths. Preview any size on a wall or browse artist formats.                     |
  | Head keyword       | canvas sizes (8,100 / KD 33)                                                                                                                                             |
  | Secondary keywords | standard canvas sizes (1,900, h1), common canvas sizes (1,600, h2), canvas sizes chart (1,000, h2), painting canvas sizes (1,000, h2), artist canvas sizes (720, h2)     |
  | Also covered       | large canvas sizes and square canvas sizes (h3), popular canvas sizes (first question), canvas sizes for painting (last question), sizes for canvas prints (chart intro) |
  | Structured data    | `BreadcrumbList` only: Home, Canvas sizes                                                                                                                                |
  | Social image       | 1200 × 630, its own; alt by the guide's comparison formula: "16x20 and 24x36 canvases compared at the same scale"                                                        |

- **Sections, in the canvas's order:** breadcrumbs, h1, answer, widget, "Canvas sizes chart", "Common canvas sizes" (with large, square and panoramic h3s), "Canvas depth: 0.75 or 1.5 inch", "Painting canvas sizes", "Artist canvas sizes: the French formats", "Questions about canvas sizes" (six), "Related tools".
- **The widget**, one canvas at true scale on the drawn wall:
  - two tabs, Standard sizes (26, in five groups) and Artist formats (20 numbers in Figure, Landscape and Marine);
  - portrait or landscape by a switch or by tapping the canvas, and a sofa, a person or a door beside it. A canvas too tall above the sofa turns on its side with one line saying so, and stands up again where it fits;
  - ¾ in or 1½ in depth, with a corner drawing, and the print file that depth needs in inches or cm and in pixels at 300 DPI;
  - the pick in the address, such as `?size=24x36&depth=1.5` or `?size=10F`.
- **C1 goes live**: the Canvas hub becomes the header's sixth link, and C1 joins the sitemap, the footer and the "Related tools" of F1, F2 and PH2, where it is already listed.
- **The header fits six links.** At 600 to 1023 px the links sit closer together. A page with the language button keeps two rows up to 1119 px and has one row from 1120 px.
- **The shop block "Where to buy an 8x10 canvas" is not built.** It waits for T21, as the owner approved.

### For the owner before the code starts

**Approved 2026-12-31:** the owner approved all six items as recommended, including the edits to the eight existing test files. A test edit beyond this list needs a new yes.

1. **Existing tests change because C1 is live.** They assert that it is not, or count five hubs or 51 sitemap addresses. No check is dropped: each one gains C1, or gets a made-up page as its example of a page that is not live.
   - `apps/web/src/lib/__tests__/site-map.test.ts`: the two "C1 is not live" throws and the list of hub heads.
   - `apps/web/src/lib/__tests__/seo.test.ts`: "leaves out a hub head that is not live".
   - `e2e/shell.spec.ts`: five hub links become six.
   - `e2e/photo-prints-content.spec.ts`: five hub links on one line at 600 px become six.
   - `e2e/art-prints-content.spec.ts`: PH2's related links gain the Canvas group and stop refusing `/canvas-sizes`.
   - `e2e/frame-chart-content.spec.ts`: F1's outline and related links gain Canvas.
   - `e2e/frames-on-wall-content.spec.ts`: F2's related groups and links gain Canvas.
   - `e2e/seo-home.spec.ts`: 51 addresses become 52.
   - **Recommended:** approve all eight files.
2. **The gallery wall planner joins C1's "Related tools".** The SEO guide says C1 links to PH2, F2 and G1. The canvas shows F2, P1, PH2, Q2 and F7, without G1. **Recommended:** add it as a sixth card.
3. **"Related tools" is grouped by hub**, with the site's page names, as on every other page. The canvas draws one flat row. **Recommended:** group it, as was done for T17 to T19.
4. **The social image**, which the canvas does not draw: the h1, the logo mark, and a 16x20 and a 24x36 canvas at one scale. **Recommended:** yes. It uses the same layout as Poster sizes.
5. **Four copy changes that follow from the seller check of 2026-12-31:**
   - The print file. The canvas says "On every side, add the depth and ½ in for the back", which is wrong at ¾ in. New: "Many printers ask for 1 in (2.5 cm) more on every side at ¾ in deep, and 2 in (5.1 cm) at 1½ in."
   - The widget's line under the print file says the same: "1 in more on every side" or "2 in more on every side", then "for the edge and the back".
   - "Painting canvas sizes" says 25 of the 26 sizes, and that 16x24 is a print size.
   - The last question says 25 sizes, from 5x7 to 40x60, and loses its sentence about 9x12.
   - **Recommended:** approve. The humanizer pass may smooth the wording, but not the numbers.
6. **Small readings of the canvas**, built this way unless the owner objects:
   - a square canvas has both orientation buttons off and neither picked, as drawn;
   - at 320 px, which the canvas does not draw, the group and series buttons wrap to a second row instead of being cut off;
   - on a tablet, which the canvas does not draw either, the widget keeps the phone's one-column order until the wall has room beside the size buttons (a widget 960 px wide);
   - the French table's title is "French canvas formats: 20 numbers in three series", without the unit words that change with the in/cm switch.

## Capabilities

### New Capabilities

- `canvas-sizes`: the C1 page and its widget: outline, copy, chart, French table, wall preview, depth and print file, address, head values and links.

### Modified Capabilities

- `site-shell`: the header shows six hub links without wrapping, on pages with and without the language button.
- `seo-base`: the sitemap lists C1, 52 addresses.
- `frame-size-chart`: F1's "Related tools" gains the Canvas group (outline and links).
- `frames-on-wall`: F2's "Related tools" gains the Canvas group.
- `art-print-sizes`: PH2's "Related tools" gains the Canvas group.
- `photo-print-sizes`: six hub links on one line just above the menu width.

No requirement of `size-engine` changes.

## Impact

- New code:
  - `apps/web/src/app/canvas-sizes/` (`page.tsx`, `canvas-sizes.css`, `opengraph-image.tsx`);
  - `apps/web/src/components/canvas-sizes/` (widget, state, copy, address, wall, corner drawing) with unit tests.
- Changed code:
  - `apps/web/src/lib/site-map.ts`: C1 live with its head values. `page`, `livePage` and `builtPage` take an optional page list, as `livePages` and `navHubs` already do, so the tests can keep a page that is not live.
  - `apps/web/src/lib/seo.ts`: `breadcrumbTrail` takes the same optional list.
  - `apps/web/src/components/site/site-header.tsx` and `hub-nav.tsx`: spacing and the width where the rows join.
- Tests: new `e2e/canvas-sizes.spec.ts` and `e2e/canvas-sizes-content.spec.ts`; C1's tables join `e2e/table-spill.spec.ts` and `e2e/table-phone.spec.ts`; the edits in item 1.
- Dependencies: none. No paid API. No upload, so nothing leaves the browser.
- Not here: affiliate links (T21), custom sizes, comparing sizes (P1), a print quality verdict (Q2), frames for a canvas (F6).
- Backlog: read 2026-12-31 (`_Next id:_` BL-245). No open item is in this page's area. BL-17 and BL-119 were rechecked in phase 1. A post-launch check for C1 is logged at review, as for Q1 to Q3.
- Specs edited by hand at archive: `canvas-sizes` gets its Public Interface, Behavior and Edge Cases; `dpi-checker` has a Behavior sentence saying the hub links join the logo's row from 1024 px, German included; `site-shell` gets the two widths in its Behavior.
- Branch `t20-canvas-sizes`. Tracker: T20 becomes `Done` at archive.
