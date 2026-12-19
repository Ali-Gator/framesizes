# Proposal

## Why

Tracker row T17 is the Q1 page, "Pixels ↔ inches converter" (`/pixels-to-inches`), the first page of the Print quality hub. It carries the hub's biggest keyword, "pixels to inches" (12,100 / KD 41). Q1 has 13 keys and 31,970 searches a month, most at KD 10 to 29. Phase 1, `t17-pixels-inches-engine` (archived and merged 2026-12-18, PR #78), put the conversion in the size engine. That covers the print size at a DPI, the written length to the hundredth, cm through inches, the exact round trip, the 72 / 96 / 150 / 300 presets with their uses and check record, the chart's twelve pixel lengths and the pixel-field reader (`printSize`, `pixelsOf`, `writeLength`, `writeConverted`, `readPixels`, `DPI_PRESETS`, `DEFAULT_DPI`, `DPI_CHECK`, `PIXEL_CHART`). This is phase 2: the widget, the copy, the head values and Q1 going live.

The Q1 canvas (https://claude.ai/artifact/TqZ6a2PEgYZ7uqqkus5i3M) was approved on 2026-12-18 at version `1797602839-8839`, option A on Q1–Q9. A fourth DPI chip, 96, shown at 48 rem and wider, was approved the same day without a redraw. The engine change's `design.md` lists the canvas answers and, under "Page decisions from the canvas", the page rules this change specs. The canvas now serves version `1797620044-4566`, newer than the recorded one (owner item 1). Every board was read from the served version on 2026-12-19, and its numbers match the engine's:

- 1800 × 600 px is 6 × 2 in (15.24 × 5.08 cm) at 300 DPI and 25 × 8.33 in (63.5 × 21.17 cm) at 72;
- 1920 × 1080 px is 6.4 × 3.6 in at 300 DPI and 26.67 × 15 in at 72;
- 6000 × 4000 px is 50.8 × 33.87 cm at 300 DPI;
- 1 × 1 px at 300 DPI is "under 0.01 × under 0.01 in";
- 8 × 10 in is 2400 × 3000 px at 300 DPI, and 21 × 29.7 cm is 2480 × 3508 px.

## What Changes

- **New page `/pixels-to-inches`**, statically rendered, laid out like the canvas's Main and Phone390 boards. It is a tool page with a chart. Head values come from the SEO guide's Q1 rows, read 2026-12-19:

  | Field                | Value                                                                                                                                                                                                                                                                                                                                                                         |
  | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical      | `/pixels-to-inches`                                                                                                                                                                                                                                                                                                                                                           |
  | Head keyword         | pixels to inches (12,100 / KD 41): the answer's first words                                                                                                                                                                                                                                                                                                                   |
  | Title                | Pixels to Inches Converter & Calculator, with the " \| Frame Sizes" suffix (53 characters in all)                                                                                                                                                                                                                                                                             |
  | h1                   | Pixels to Inches Converter                                                                                                                                                                                                                                                                                                                                                    |
  | Description          | Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button. (137 characters)                                                                                                                                                                                                                    |
  | Secondary keywords   | convert pixels to inches (3,600): h2 "How to convert pixels to inches" · pixels to inches calculator (1,300): the chart's caption · inches to pixels (4,400): h2 "Inches to pixels for print sizes" · inches to pixels converter (2,400): h3 "Use the swap button as an inches to pixels converter" · pixels to inches for printing (320): h2 "Pixels to inches for printing" |
  | Affiliate keys       | none in the guide                                                                                                                                                                                                                                                                                                                                                             |
  | Open Graph image     | the page's own 1200 × 630 PNG: the `h1`, and one 1800 × 600 px file drawn at 300 DPI (6 × 2 in) and at 72 DPI (25 × 8.33 in) from one corner at one scale; alt "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale" (owner item 6)                                                                                                                    |
  | Structured data      | `BreadcrumbList` (Home › Pixels to inches; Q2, the hub head, is not live). No `FAQPage`, no `HowTo`, no `WebApplication`.                                                                                                                                                                                                                                                     |
  | Must link out of hub | PH1, PH2, P1, F1 now; Q2 and Q3 once live.                                                                                                                                                                                                                                                                                                                                    |

  The description promises three things: both directions, the 72, 150 and 300 DPI chips, and one swap button. The widget has all three at every width; 96 is extra, on desktop only.

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "How to convert pixels to inches": the two formulas, with 1920 ÷ 300 = 6.4 in and 8 × 300 = 2400 px, then the cm sentence (6.4 in is 16.26 cm).
  - "Pixels to inches at 72, 150 and 300 DPI": one sentence and the chart, twelve pixel lengths (600 to 6000, from `PIXEL_CHART`) by 72, 150 and 300 DPI, each cell in inches and cm.
  - "Inches to pixels for print sizes": the formula turned round (4x6 at 300 DPI is 1200 × 1800 px), the `h3` "Use the swap button as an inches to pixels converter", four examples (4x6, 5x7, 8x10, A4) with their 300, 150 and 72 DPI pixels, and links to PH1 and P1.
  - "Pixels to inches for printing": what DPI means on paper, the 300, 150 and 72 DPI uses, DPI and PPI, the "once live" sentence for the DPI checker and Change DPI, and the source line.
  - "Questions": five questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/pixels-inches/`), as the canvas's Widget component draws it:
  - A title row: the `h2`, which names the direction ("Pixels to inches", "Pixels to centimetres", "Inches to pixels", "Centimetres to pixels"), and the Swap button.
  - Width × Height fields: pixels one way, inches or cm the other, as the header's unit switch says.
  - The DPI row: chips 72, 150 and 300 at every width, 96 between 72 and 150 at 48 rem and wider, and an Other DPI field. Under the row sits the picked DPI's use line ("300 DPI: Photo and art prints seen up close.").
  - The result box (`aria-live`): "Print size at 300 DPI" and "6 × 2 in", or "Pixels at 300 DPI" and "2400 × 3000 px". The sum sits under it ("1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in"). A length under 0.005 reads "under 0.01 in" in a smaller size. "Clear" shows while a field holds text.
  - Swap keeps the exact value, so 1000 px → 3.33 in → 1000 px; editing a field drops the exact value for that side. With a field in error, Swap flips the direction and keeps the typed text.
  - Bad input: field errors in F5's style, the pixel rules from `readPixels` ("1,920" reads as 1920 with the hint "Read as 1920 px."), and the empty lines.
  - The size, DPI and direction live in the query (`?px=1800x600&dpi=300`, `?in=8x10&dpi=300`, `?cm=21x29.7&dpi=300`), written with `replaceState`.
  - Opens on 1800 × 600 px at 300 DPI, with that state in the server HTML.
- **Q1 goes live** in the site map with its head values. With Q1 live:
  - the footer gains a Print quality group with Pixels to inches, `llms.txt` a Print quality section, and the sitemap Q1's URL (49 URLs);
  - P2's how-to step 3 shows its waiting sentence "Convert other sizes with Pixels to inches." (already wrapped in `IfLive page="Q1"`);
  - P2's and PH1's Related tools gain a Print quality group with Q1 (already in their `outside`).

  The header shows no Print quality link: Q2 is the hub head and is not live (owner item 3). P2's and PH1's `lastModified` stay as they are, since they gain a link and a card, not content (T6, T9, T15 and T16 did the same).

- **One engine fix, BL-209.** `pixelSize` rounds 1.13 in at 150 DPI (169.4999… in floating point, 169.5 exactly) down to 169 px, against its own "half up". On Q1 a visitor types the inches, so the misround becomes visible. `pixelSize` rounds at 12 significant digits, as `pixels.ts`'s `toHundredths` does. A task dumps the pixels on P1, P2, PH1 and PH2 before and after, and they must not change.

For the owner before commit:

1. **The canvas version.** The canvas now serves `1797620044-4566`; CLAUDE.md records `1797602839-8839`. The served boards hold the page rules in the engine change's design and three lines that design did not list: the sum under the result, the use line for a typed DPI ("your own DPI. Any number above 0 works."), and "The print size shows once the marked field is fixed." **Recommended:** build from the served version and record it under "Design source" at archive.
2. **The test edits** listed under Impact.
3. **No Print quality link in the header.** The canvas marks Print quality as the current section. The header lists a hub only once its head page is live, and Print quality's head is Q2 (the DPI checker). So Q1 shows no Print quality link until Q2 goes live, which matches the breadcrumb ("Print quality" joins once the DPI checker is live). **Recommended:** keep the rule.
4. **Related tools grouped by hub.** The canvas draws one flat row: PH1, PH2, P1, F1, then Q2 and Q3 once live, each with its own card question. The shared `RelatedTools` groups by hub and takes card questions from the site map. So Q1 shows Frames (F1), then Posters (P1), then Photo prints (PH1, PH2), and Print quality (Q2, Q3) as they go live.
5. **The source line.** The canvas reads "DPI uses from print shops’ and photo labs’ file guides, checked December 2026." The engine change's `verification.md` backs 300 and 150 with print labs. It backs 72 and 96 with screen references (Wikipedia, MDN, Microsoft). **Recommended:** "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026."
6. **The social image** and its alt (table above).
7. **The chart's caption.** The canvas gives the chart a visible title, "Pixels to inches chart", and a hidden caption that carries the keyword. The shared `SizeTable` takes one or the other. **Recommended:** the visible title "Pixels to inches calculator chart" with the meta "Print length at 72, 150 and 300 DPI", so the keyword stays in the caption.
8. **The canvas's mock header and footer.** The page uses the real ones.

## Capabilities

### New Capabilities

- `pixels-to-inches`: the Q1 page and its converter. Covers the fields, the DPI chips and Other field with the use line, the result and its sum, Swap and the exact value, the unit switch, the input rules and errors, the query, the desktop and phone layouts, the page's formula, chart, inches-to-pixels and printing sections, the questions, the links and the head values.

### Modified Capabilities

- `size-engine`: the pixel-size requirement gains a scenario for a binary half (1.13 in at 150 DPI is 170 px), BL-209.
- `seo-base`: the sitemap requirement gains a scenario with Q1 live (49 URLs).
- `photo-print-sizes` (PH1): the live-links requirement gains a scenario with Q1 live and Q2 not.
- `poster-board-sizes` (P2): the how-to requirement and the live-links requirement each gain a scenario with Q1 live.

`site-shell` needs no change. Its footer requirement lists every live page by hub, and its header requirement lists only hubs whose head is live. `llms.txt` already has a scenario for a live page whose hub head is not live.

## Impact

- New:
  - `apps/web/src/app/pixels-to-inches/` (page, Open Graph image, CSS);
  - `apps/web/src/components/pixels-inches/` (state, words, query, widget, tests);
  - `e2e/pixels-inches.spec.ts` and `e2e/pixels-inches-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (Q1 live);
  - `packages/sizes/src/poster-sizes.ts` (`pixelSize` rounding, BL-209), with a new test in `poster-sizes.test.ts`;
  - `e2e/table-spill.spec.ts` gains a Q1 test (a new test, no existing one edited).
- **Existing tests to edit (needs the owner's approval).** Each only adds Q1:
  - `e2e/photo-prints-content.spec.ts`, "links only to live pages": Related tools adds the Print quality group with `/pixels-to-inches`, which leaves the "no link" list;
  - `e2e/poster-board-sizes-content.spec.ts`:
    - "step 3 gives page counts and pixel sizes": step 3 links "Pixels to inches" to `/pixels-to-inches`;
    - "links only to live pages": Related tools adds the Print quality group with `/pixels-to-inches`;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 49 URLs, Q1 among them.
  - `e2e/art-prints-content.spec.ts`, "links only to live pages": PH2's Related tools add the Print quality group with `/pixels-to-inches` (approved 2026-12-19, when the three-links check found Q1 linked from only P2 and PH1; `art-print-sizes` gains a scenario).

  Any other test that fails when Q1 goes live goes to the owner before it is edited. The unit tests that name Q1 (`related-tools.test.tsx`, `site-footer.test.tsx`, `seo.test.ts`) set it live with `withLive` or use only its path and breadcrumb, so none breaks.

- Tests that run over every live page (`updated-line.spec.ts`, the shell's 320 px and accessibility checks, `seo-pages.spec.ts`, the footer, `llms.txt`) pick Q1 up with no edit.
- No new dependency. No paid API.
- Not here: an upload, a DPI read from a file, or a quality verdict (Q2, T18); writing DPI into a file (Q3, T19); an inches-to-pixels table of print sizes (canvas Q6 B); eighths (Q4 B); an in/cm toggle in the widget (Q7 B); analytics events (BL-15).
- Backlog, read 2026-12-19 (`_Next id:_` BL-210):
  - BL-209 is folded in (above).
  - BL-118 (a scroll hint on wide tables on a phone) stays open. Q1's chart has four short columns and fits 390 with no sideways scroll, which a scenario pins.
  - BL-128 shipped in backlog-17; Q1 joins `table-spill.spec.ts` with its own test at 1280 in both units.
  - BL-16 (Related tools on a phone) stays gated: C1, Q2 and Q3 are still to come.
  - BL-17 and BL-119 stay deferred: Q1 checks no frame sizes.
  - New, at phase review: a post-launch checks item for Q1 (preview card, Rich Results Test, URL Inspection), as BL-200 is for PH2.
- Tracker: T17 becomes `Done` at archive.
