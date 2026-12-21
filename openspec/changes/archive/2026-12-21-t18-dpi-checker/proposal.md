# Proposal

## Why

Tracker row T18 is the Q2 page, "DPI checker: upload → quality per print size" (`/dpi-checker`). It is the head page of the Print quality hub. Its keys add up to 17,980 searches a month, most at KD 30 or under: "dpi calculator" (2,900 / KD 13), "dpi checker" (2,400 / 24), "300 dpi" (1,900), "3.5 image 300 dpi is what in pixels" (1,900), "whats dpi for 10x11 print" (1,600) and the "how to check / find / tell dpi of image" group.

Phase 1, `t18-dpi-checker-engine`, was archived and merged on 2026-12-21 (PR #80). It put the checker's rules in the size engine: `printDpi`, `writeDpi`, `VERDICTS`, `VERDICT_CHECK`, `DPI_SIZES`, `largestSharp` and `storedDpi`. This is phase 2: the widget, the copy, the head values and Q2 going live.

The Q2 canvas (https://claude.ai/artifact/PoTM1s5hR5FJo914wDqdSo) was approved on 2026-12-20 at version `1797774687-76b6`, option A on Q1–Q7 and colour option A. It still serves that version. Every board was read on 2026-12-21, and its numbers match the engine's:

- 4032 × 3024 px is sharp up close to A4 (344 DPI) and from a few feet away to 18x24 (168 DPI). Uncropped it is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150.
- 6000 × 4000 px reaches 12x18 (333) and 24x36 (166). 1170 × 2532 px reaches wallet (468) and 5x7 (234). 1200 × 1800 px reaches 4x6 (300) and 8x10 (150).
- 800 × 600 px reaches no size up close. Its wallet print is 228 DPI.
- A typed 10 × 11 in on 4032 × 3024 px is 302 DPI and needs 3300 × 3000 px.
- All 18 rows for 4032 × 3024 px match, from wallet at 1152 DPI to A1 at 121.

## What Changes

- **New page `/dpi-checker`**, statically rendered, laid out like the canvas's Main and Phone390 boards. Head values come from the SEO guide's Q2 rows, read 2026-12-21:

  | Field              | Value                                                                                                                                                                                                                                                                                                                                                                                    |
  | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical    | `/dpi-checker`                                                                                                                                                                                                                                                                                                                                                                           |
  | Head keyword       | dpi checker (2,400 / KD 24): the answer's first words                                                                                                                                                                                                                                                                                                                                    |
  | Title              | DPI Checker & Calculator for Photo Prints, with the " \| Frame Sizes" suffix (55 characters in all)                                                                                                                                                                                                                                                                                      |
  | h1                 | DPI Checker and Calculator                                                                                                                                                                                                                                                                                                                                                               |
  | Description        | Upload an image to see its DPI at every print size, marked by how sharp it will print. Find out how large you can print before it looks soft. (141 characters; changed 2026-12-20 from "marked green, yellow or red", colour option A)                                                                                                                                                   |
  | Secondary keywords | dpi calculator (2,900): title, h1 and the widget table's title "DPI calculator: this image at every print size" · 300 dpi (1,900): h2 "300 DPI: why labs ask for it" · how to check dpi (1,300): h2 "How to check DPI" · how to find dpi of image (1,000): h2 "How to find the DPI of an image" · photo resolution for printing (170): h2 "Photo resolution for printing"                |
  | Research keys      | check dpi of image (FAQ 4) · how to tell dpi of image (the stored-DPI section) · 3.5 image 300 dpi is what in pixels (300 DPI section and FAQ 3: 1050 × 1500 px) · whats dpi for 10x11 print (FAQ 1 and the typed size) · print to size (step 3) · best resolution for printing photos and high resolution images for printing (resolution section) · poster sizes in pixels (link line) |
  | Affiliate keys     | none in the guide                                                                                                                                                                                                                                                                                                                                                                        |
  | Open Graph image   | the page's own 1200 × 630 PNG (owner item 2)                                                                                                                                                                                                                                                                                                                                             |
  | Structured data    | `BreadcrumbList` (Home › DPI checker: Q2 is the hub head, so there is no hub crumb). No `FAQPage`, `HowTo` or `WebApplication`.                                                                                                                                                                                                                                                          |
  | Links out of hub   | P1, PH1, PH2 now; Q3 once live                                                                                                                                                                                                                                                                                                                                                           |

  The description promises three things: an upload, a DPI at every listed size marked by how sharp it prints, and the largest size before it looks soft. The widget has all three at every width.

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, the source line, then:
  - "How to check DPI": three steps, the three verdicts with their edges, the formula card (3780 px ÷ 10 in = 378 DPI), and the crop paragraph (8x10 cuts 6.25% of a 4:3 photo) linking PH1.
  - "How to find the DPI of an image": the stored number in Windows and Mac file details, why it does not change the print, and Change DPI once live.
  - "300 DPI: why labs ask for it": what 300 and 150 mean, and six sizes with their pixels at 300 and 150 DPI (3.5x5, 4x6, 5x7, 8x10, 16x20, 24x36). Links to P1 and Q1.
  - "Photo resolution for printing": a table of five common files and the largest sizes they print at 300 and 150 DPI, then two short paragraphs.
  - "Questions": five questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/dpi-checker/`), as the canvas's Widget component draws it:
  - An upload box on desktop and a "Choose a photo" button on a phone, with "JPEG or PNG. Your file stays on your device."
  - The file row: a thumbnail, the file's name and pixel size, and for an uploaded JPEG or PNG one line on the DPI the file stores. "Use the sample again" brings back the sample.
  - "No file? Type the pixel size": Width × Height pixel fields. On desktop they sit under the upload box; on a phone they sit under the summary, so the summary stays above the fold.
  - The summary: "Largest print sizes for this photo" with two cards, one per verdict that a size can reach, and one line on the whole file at 300 and 150 DPI.
  - The table "DPI calculator: this image at every print size": 18 sizes in four groups with the DPI, the verdict badge and the pixels needed at 300 DPI. Desktop shows the print size turned to the image too. The largest size for each verdict is tagged.
  - "Check a print size": Width × Height in the header's unit, with a readout (DPI, badge, pixels needed) and a "Your size" row at the top of the table.
  - Upload notes and errors in F7's and PH1's style. A pixel field in error hides the summary and table.
  - Typed pixels and a typed print size live in the query (`?px=1200x1800&print=10x11`, `print=25.4x27.94cm` in cm), written with `replaceState`. An uploaded file never goes in it.
  - Opens on PH1's drawn 4:3 sample, 4032 × 3024 px, with its full table, in the server HTML.
- **A shared `QualityBadge`** in `components/ui/`, ported from the design system: icon, word and colour (`--good`, `--fair`, `--poor`). The copy never names a colour.
- **Q2 goes live** in the site map with its head values. With Q2 live:
  - the header shows a fifth hub link, "Print quality", on every page. Measured on 2026-12-21 on the live site with a cloned fifth link:
    - from 600 to 899 px the links sit on their own row and all five fit (the last ends at 499 px of a 568 px nav);
    - from 900 px the links share the logo's row. On PH1 they fit (499 px of 550). On X1 and its translations the language button takes the room: at 900 px the nav shows 399 to 408 px of its 495 to 499, and at 960 px 459 to 468. The last link, X1's current hub "Gallery wall", scrolls out of view inside the nav, and the page itself does not scroll, so no test notices. From 1024 px everything fits (523 to 532 px);
    - so the links join the logo's row from 1024 px instead of 900 (one breakpoint in `hub-nav.tsx`). Below that they keep their own row.
  - the footer's Print quality group, `llms.txt` and the sitemap (50 URLs) gain Q2;
  - the waiting `IfLive page="Q2"` sentences show on P1, PH1 (three), PH2, F7 and Q1, and Q2 joins Related tools on P1, F3, PH1, PH2 and Q1;
  - Q1's breadcrumb becomes Home › Print quality › Pixels to inches, and its header link "Print quality" is marked current.

  The pages that gain a sentence or a card keep their `lastModified`, as T6, T9, T15, T16 and T17 did.

For the owner before commit:

1. **Test edits.** Going live changes what these existing tests check. Each edit only adds Q2 or the fifth hub:
   - `e2e/actual-size-content.spec.ts`: Related tools gains the Print quality group with `/dpi-checker`.
   - `e2e/poster-sizes-content.spec.ts`: Related tools gains the Print quality group; the 300 DPI answer links "DPI checker".
   - `e2e/photo-prints-content.spec.ts`:
     - "links only to live pages": the Print quality group adds `/dpi-checker`, and three sentences link "DPI checker";
     - "four hub links on one line at 600": five links, with "Print quality" fourth.
   - `e2e/art-prints-content.spec.ts`: the Print quality group adds `/dpi-checker`; how-to step 3 links "DPI checker".
   - `e2e/frame-mockup-content.spec.ts`: the reference section links "DPI checker".
   - `e2e/pixels-inches-content.spec.ts`:
     - the printing section links "DPI checker" (still no `/change-dpi`);
     - Related tools gains `/dpi-checker` under Print quality;
     - the breadcrumbs read Home, Print quality, Pixels to inches, with a three-item `BreadcrumbList`;
     - the header's "Print quality" link carries `aria-current`.
   - `e2e/seo-home.spec.ts`: the sitemap holds 50 URLs, `/dpi-checker` among them.
   - `apps/web/src/lib/__tests__/seo.test.ts`, "leaves out a hub head that is not live": it reads the real site map, where Q1's hub head is about to go live. The case keeps testing the rule with a made-up page in the Canvas hub, whose head C1 is not live (two crumbs). A new case asserts Q1's three crumbs.

   Any other test that fails when Q2 goes live goes to the owner before it is edited.

2. **The social image.** The `h1`, the logo mark, and three print outlines of one 4032 × 3024 px photo from one corner at one scale. 8x10 is labelled "378 DPI · Sharp up close", 16x20 "189 DPI · Sharp from a few feet away" and 24x36 "112 DPI · May look soft", each in its badge colour. Alt: "A 4032 × 3024 px photo at 8x10, 16x20 and 24x36: 378, 189 and 112 DPI".
3. **Related tools grouped by hub.** The canvas draws one flat row: Q1, PH1, PH2, P1, then Q3 once live. The shared `RelatedTools` groups by hub and takes each card's question from the site map, as on Q1 (T17 item 4). So Q2 shows Posters (P1), then Photo prints (PH1, PH2), then Print quality (Q1, later Q3).
4. **Canvas readings that settle wording.** **Recommended:** all four as written.
   - An uploaded file is "Your image · IMG_2041.jpg" and the summary says "this image", as the canvas's code does for any real file. The sample says "photo". The canvas's demo boards call an uploaded JPEG a photo.
   - The canvas has no line for a file that stores two different densities. That file's line reads "The file says 300 × 150 DPI. That number does not change the print; the pixels do."
   - The stored-DPI line shows only for a JPEG or a PNG. For other formats (WebP, HEIC, GIF) the reader does not look, so it shows no line rather than say the file stores none.
   - The upload note says "Opening your photo…" and adds the size, "(24 MB)", only for a file of 1 MB or more.

## Capabilities

### New Capabilities

- `dpi-checker`: the Q2 page and its checker. Covers:
  - the upload and its notes, the sample, the stored-DPI line and the typed pixels;
  - the summary and the table with its tags, the typed print size and its row;
  - the address, and the desktop and phone layouts;
  - the page's how-to, stored-DPI, 300 DPI and resolution sections, the questions, the links and the head values.

### Modified Capabilities

Each of these gains one scenario with Q2 live; the existing scenarios stay.

- `actual-size` (F3): the live-links requirement.
- `poster-sizes` (P1): the live-links requirement.
- `photo-print-sizes` (PH1): the live-links requirement, and the head-values requirement's header-at-600 scenario, with five hubs.
- `art-print-sizes` (PH2): the live-links requirement.
- `frame-mockup` (F7): the reference section's live-links requirement.
- `site-shell`: the header requirement, with five hubs beside the language button.
- `pixels-to-inches` (Q1): the printing section, the live-links requirement, and the head-values requirement, whose breadcrumb and current hub change.
- `seo-base`: the sitemap requirement (50 URLs) and the breadcrumbs requirement (Q1's trail with its hub head live).

`site-shell` gains one scenario on the header requirement: from 600 px every hub link shows in full, without scrolling the nav, on X1 and a translation at 900, 960 and 1024 px. The links join the logo's row from 1024 px (measured above). Its footer requirement already lists every live page by hub, and `llms.txt` already lists the live pages by hub. `size-engine` needs no change.

## Impact

- New:
  - `apps/web/src/app/dpi-checker/` (page, Open Graph image, CSS);
  - `apps/web/src/components/dpi-checker/` (state, words, query, widget, tests);
  - `apps/web/src/components/ui/quality-badge.tsx`;
  - `e2e/dpi-checker.spec.ts` and `e2e/dpi-checker-content.spec.ts`, with small JPEG and PNG fixtures written as bytes by the test.
- Changed:
  - `apps/web/src/lib/site-map.ts` (Q2 live);
  - `apps/web/src/components/site/hub-nav.tsx` (the row breakpoint, 900 to 1024 px);
  - `e2e/shell.spec.ts` gains a header test at 900, 960 and 1024 px (a new test; no existing one is edited);
  - `e2e/table-spill.spec.ts` gains a Q2 test (a new test; no existing one is edited).
- The tests in owner item 1 change, and only those.
- Tests that run over every live page pick Q2 up with no edit: `updated-line.spec.ts`, the shell's 320 px and accessibility checks, `seo-pages.spec.ts` (three content links: P1, PH1, PH2, F7, F3 and Q1 link to Q2), the footer and `llms.txt`.
- No new dependency. No paid API. No engine change.
- Not here:
  - writing a DPI into a file (Q3, T19);
  - a crop the visitor moves (PH1 owns it);
  - edges that fall with print size (canvas Q2 B);
  - an upscale;
  - analytics events (BL-15).
- Backlog, read 2026-12-21 (`_Next id:_` BL-211):
  - BL-135 (F7's PNG download on an iPhone, gated on an iOS run) stays gated. Q2 downloads nothing; its picker is PH1's.
  - BL-118 (a scroll hint on wide tables on a phone) stays open. Q2's phone table has two columns and no sideways scroll, which a scenario pins.
  - BL-16 (Related tools on a phone) stays gated: C1 and Q3 are still to come.
  - BL-210 (Q1's post-launch checks) stays Q1's.
  - New, at phase review: a post-launch checks item for Q2 (preview card, Rich Results Test, URL Inspection), as BL-210 is for Q1.
- Tracker: T18 becomes `Done` at archive.
