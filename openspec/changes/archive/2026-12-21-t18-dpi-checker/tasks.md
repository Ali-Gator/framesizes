# Tasks

Branch `t18-dpi-checker`, cut from `origin/main` after the engine PR (#80) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. Until archive the anchors resolve against this change's deltas.

The reference for layout and copy is the Q2 canvas (CLAUDE.md "Design source"), version `1797774687-76b6`:

- Widget shows every widget state (boards a–t set its props);
- Main and Phone390 show the page;
- `q2.css` holds the styles, with `q1.css`, `ph1.css` and `f7.css` for the parts it shares.

Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for proposal items 1–4. Record the date and the answers here. Approved 2026-12-21, all four as recommended: the listed test edits (with `seo.test.ts` keeping its not-live-head case on a made-up Canvas page plus a new Q1 three-crumb case), the social image and its alt, Related tools grouped by hub, and the four wording readings. Then verify `pnpm test` is green on the branch before any edit.
  - Editing the existing tests named in owner item 1, and only those. Any other test that fails when Q2 goes live goes to the owner before it is edited.
  - The social image and its alt (item 2).
  - Related tools grouped by hub (item 3).
  - The four wording readings (item 4).

  If the owner picks another answer, update the spec scenarios, design decisions and tasks it touches before writing their tests.

## 2. Badge and widget logic

- [x] 2.1 Write a markup test for `components/ui/quality-badge.tsx`: each level renders its word, a `data-level` and an icon with `aria-hidden`; the word is the accessible text. Port the design system's `QualityBadge` from the canvas's `ds/framesizes/components/bundle.js` and `bundle.css`, using the `--good`, `--fair` and `--poor` tokens. Verify the test passes.
- [x] 2.2 Write `components/dpi-checker/__tests__/state.test.ts` for the reducer and `read` (design decision 1):
  - `INITIAL` reads the sample: summary A4 at 344 DPI and 18x24 at 168 DPI, the 18 rows in order, 8x10's turned print 10 × 8 and needs 3000 × 2400;
  - `pixel` over the sample: "5" in Width gives typed 5 × 3024;
  - 1200 and 1800 give 4x6 at 300 DPI and 8x10 at 150 DPI;
  - the pixel errors (empty, 0, 1200.5, "abc") and the "1,920" hint, each hiding the summary;
  - `loaded` after the sample (note `opened`) and after a file (note `replaced`), emptying the pixel fields and keeping the print sides;
  - `failed` keeps the source;
  - `sample` gives the note `back`; `clearPixels` gives the sample with no note;
  - 800 × 600 gives no `close` entry and wallet at 228 DPI; 300 × 200 gives neither;
  - 1170 × 2532 keeps prints upright;
  - the print size: 10 × 11 in on 4032 × 3024 px is 302 DPI and needs 3300 × 3000; 25.4 × 27.94 cm gives the same;
  - a side typed in inches read with the header in cm (25.4 and 27.94, exact kept, back to 10 and 11);
  - the print errors ("ten", "0", one side only) in both units;
  - `clearPrint`.

  Implement `state.ts`. Verify the tests pass.

- [x] 2.3 Write `copy.test.ts`, pinning every string in the spec's widget scenarios in both units:
  - the file rows, the noun, and the stored lines (72, 300 × 150, "none", `null`);
  - the notes, with the reading line for 24,000,000 bytes "(24 MB)", and none for 999,999 bytes;
  - the summary cards and the whole line (13.44 × 10.08 in, 34.14 × 25.6 cm; 2.67 × 2 in);
  - the table's names, groups (the id lists equal `DPI_SIZES`' order), cells, tags, meta and phone lines;
  - the typed readout, empty lines, errors and placeholders;
  - the page numbers: the answer, the formula and 6.25%, the six 300/150 DPI rows, the five resolution rows, the questions' numbers, the verdict edges and the source line's month.

  Implement `copy.ts` (design decision 3) on `printDpi`, `writeDpi`, `largestSharp`, `VERDICTS`, `VERDICT_CHECK`, `pixelSize`, `photoCrop` and `writeConverted`. Verify the tests pass.

- [x] 2.4 Write `query.test.ts`:
  - `writeQuery` gives "" for `INITIAL`, for an uploaded file and after both Clears;
  - it gives `undefined` with a pixel error, a print error and a print size with one side;
  - it writes `px=1200x1800&print=10x11`, `print=25.4x27.94cm` in cm, and `print=3.333333x5` for a length with more decimals;
  - `readQuery` loads `px=1200x1800&print=10x11` (typed source, inches), `print=25.4x27.94cm` (cm, exact set), drops `px=abc` but keeps `print=10x11`, and drops `print=0x11`, `px=1,920x1080` and `px=1200.5x800`.

  Implement `query.ts` (design decision 4). Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Write a markup test (`renderToStaticMarkup`) of the widget's server render:
  - the section named "DPI checker";
  - the upload box ("Drop an image here", "Choose a photo", the privacy line) and the hidden file input;
  - the file row (sample thumbnail, "Sample photo", both pixel texts), with no stored line and no "Use the sample again";
  - the `h3`s "No file? Type the pixel size" and "Check a print size", and the fields' labels and placeholders;
  - the summary with both cards and both unit texts of the whole line, in `aria-live="polite"`;
  - the table's title, five columns with both header texts, four group rows, 18 size rows and the two tags;
  - the empty readout line.

  Build `dpi-checker.tsx` (design decision 5) and copy the canvas's `q2.css` rules, and the `q1.css`, `ph1.css` and `f7.css` rules it uses, into `app/dpi-checker/dpi-checker.css` under the page's class. Verify the test passes.

- [x] 3.2 Verify with DOM tests, each citing its scenario:
  - picking a 4032 × 3024 JPEG fixture that stores 72 DPI, then a 6000 × 4000 one that stores 300 DPI: notes, file rows, stored lines, summary;
  - a PNG with no pHYs ("stores no DPI"), a JPEG with EXIF 300 by 150, and a WebP (no line);
  - a newer pick while the first read is still running: only the second file shows, with its own stored line;
  - the reading line with a disabled button; a PDF and an undecodable file, each keeping the last image;
  - "Use the sample again"; typed pixels with the other field filling itself; Clear; a pick replacing typed pixels;
  - every pixel error with `aria-invalid` and its `aria-describedby`, and the "Read as 1920 px." hint with the text kept;
  - the typed print size in both units, across the header's unit switch, its errors and empty lines, its "Your size" row, and its Clear;
  - the address after each change with no new history entry, an error that keeps it, a pick that drops `px=`, and loading each shared link in the spec.

  The image fixtures are byte headers built in the test, with `Image.decode` stubbed to give the fixture's size, as PH1's DOM tests do.

- [x] 3.3 Add `e2e/dpi-checker.spec.ts`:
  - at 1280 × 800: the upload box beside the file row, the pixel block above the summary; set `e2e/fixtures/photo-6000x4000.png` on the file input as a buffer with a pHYs chunk of 2835 per metre added after IHDR (its CRC from `zlib.crc32`). The browser must decode a real image, so a header-only fixture would hit "Your browser cannot open this file." Read the table (12x18 at 333 DPI), the stored line ("The file says 72 DPI. …") and that no request made after the pick sends a body or names the file; type 10 × 11 and read the address, then reload and read the same typed size;
  - at 390 × 844: open `?px=1200x1800&print=10x11`; the button spans the widget; the summary comes before the pixel block; the table has two columns; no sideways page scroll;
  - at 320 × 640 with a typed print size in cm: no sideways page scroll.

  Verify the tests pass.

## 4. The page (`app/dpi-checker/`)

- [x] 4.1 Set Q2 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Verify that:
  - `checkSiteMap` passes (title 55 characters with the suffix, description 141);
  - `site-map.test.ts`, `related-tools.test.tsx` and `site-footer.test.tsx` pass unedited; (`site-map.test.ts` did not: "the gallery wall planner" pins the live hub heads. The owner approved adding `"quality"` to that one list on 2026-12-21.)
  - `seo.test.ts` fails only in "leaves out a hub head that is not live" (task 6.1).
- [x] 4.2 Add `e2e/dpi-checker-content.spec.ts`:
  - the outline and the answer paragraph;
  - the widget's server render: the sample, the summary, and the 18 rows in both units;
  - the source line;
  - the how-to section: steps, verdict cards, formula, crop paragraph and its link;
  - the stored-DPI section, with no `/change-dpi` link;
  - the 300 DPI section with its six rows and two links;
  - the resolution table and its paragraphs, with no sideways scroll at 390;
  - the five questions, the first open, with their numbers;
  - no colour named as a verdict ("green", "yellow", "red" absent from the main text);
  - Related tools (Posters `/poster-sizes`; Photo prints `/photo-print-sizes`, `/art-print-sizes`; Print quality `/pixels-to-inches`), with no `#` href;
  - the title, description, canonical and `og:image:alt`;
  - the two breadcrumbs, with one `BreadcrumbList` of two items, no `FAQPage`, `HowTo` or `WebApplication`, and the header's "Print quality" link marked current;
  - the first screen at 390 × 664: the `h1`, the answer, "Choose a photo" and both summary cards;
  - an accessibility check with no violations at 390 × 844 and 1280 × 800: on the default page, after a pick, with 1200.5 in Width, and with a typed print size in cm.

  Add a new Q2 test to `e2e/table-spill.spec.ts`: no cell spills at 1280 in either unit, for the widget table and the resolution table. Build `page.tsx` and `dpi-checker.css` (design decision 6). Verify the tests pass. Verify that `e2e/updated-line.spec.ts`, `e2e/seo-pages.spec.ts` and the shell's 320 px and accessibility checks pass on `/dpi-checker`.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 7). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 4.4 Run `humanizer:humanizer` over all new visitor-facing text:
  - the answer paragraph and every section's copy;
  - the step list, the verdict cards' lines, the formula line, the crop paragraph and the source line;
  - the 300 DPI list's note, the resolution table's labels and paragraphs;
  - the FAQ answers;
  - the widget's file rows, stored lines, notes, privacy line, summary lines, table title, meta and tags, readout lines, errors, hints and Clear labels;
  - the alts and `aria-label`s.

  Keep every size, number, fact and SEO-guide keyword. Leave these verbatim:
  - the title, `h1` and description;
  - the keyword headings ("How to check DPI", "How to find the DPI of an image", "300 DPI: why labs ask for it", "Photo resolution for printing");
  - the table title "DPI calculator: this image at every print size";
  - the engine's verdict words, already humanized in phase 1.

  The waiting `IfLive` sentences on other pages are not new text and stay as they are.

  Done 2026-12-21, before the copy and its tests were written: the canvas text had no AI tells worth a change (the two "does not change the print; the pixels do" contrasts answer a belief readers hold, so they stay). One edit: FAQ 4 reads "gives every size a verdict, with a word and a colour", which breaks a forced triad; no scenario quotes it. A rewording that changes what the canvas says goes to the owner, and the spec scenarios and tests it touches change with it. Verify the unit, DOM and content tests still pass.

## 5. Header fit

- [x] 5.0 Add a new test to `e2e/shell.spec.ts` for `site-shell` "Every hub link shows beside the language button": on `/extensions/gallery-wall-layout-generator` and `/de/extensions/gallery-wall-layout-generator` at 900, 960 and 1024 px wide, the hub nav's `scrollWidth` equals its `clientWidth`, every hub link's box lies inside the nav's box, and the page does not scroll sideways. Watch it fail with Q2 live. Then move `hub-nav.tsx`'s `min-[900px]:` classes to `min-[1024px]:` (design decision 10). Verify it passes. (`site-header.tsx` holds the same row break, `min-[900px]:h-16 flex-nowrap` and the unit group's order, so it moves with it: without it, 900 to 1023 px would keep one row with the links forced onto their own.)
- [x] 5.1 Re-point `e2e/photo-prints-content.spec.ts`'s "four hub links on one line at 600" (approved in 1.1) to `photo-print-sizes` "Five hubs in the header just above the menu width": five links in order, one line, each in the viewport, no menu button, no sideways scroll. Verify it passes. Also run the shell's phone header tests (`e2e/shell.spec.ts`, `e2e/extension-page-locales.spec.ts`' globe test at 375 and 360, `e2e/forced-colors.spec.ts`) and verify they pass unedited.

## 6. Live-page links elsewhere (approved test edits only)

- [x] 6.1 Re-point the approved tests to their new scenarios. Each edit adds only Q2:
  - `e2e/actual-size-content.spec.ts` → `actual-size` "F1 to F7, PH1, Q2 and G1 are live" (nine cards with the Print quality group);
  - `e2e/poster-sizes-content.spec.ts` → `poster-sizes` "F1 to F7, P1, P2, G1 and Q2 are live" (the Print quality group and the "What file you have" sentence);
  - `e2e/photo-prints-content.spec.ts` "links only to live pages" → `photo-print-sizes` "PH1, PH2, Q1 and Q2 live" (`/dpi-checker` in Related tools and in three sentences);
  - `e2e/art-prints-content.spec.ts` → `art-print-sizes` "PH2, Q1 and Q2 live with C1 not live";
  - `e2e/frame-mockup-content.spec.ts` → `frame-mockup` "PH2 and Q2 live";
  - `e2e/pixels-inches-content.spec.ts` → `pixels-to-inches`:
    - "The printing section with Q2 live and Q3 not live";
    - "Q1 and Q2 live with Q3 not live";
    - "The breadcrumbs and header with Q2 live" (three crumbs; the header's "Print quality" marked current);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, G2, G3, G4 and the company pages" (50 URLs, `/dpi-checker` among them);
  - `apps/web/src/lib/__tests__/seo.test.ts` "leaves out a hub head that is not live": the case builds a made-up page in the Canvas hub (C1 not live) and still expects two crumbs, citing the requirement as now; a new case cites `seo-base` "A page below a hub head that went live" and expects Q1's three crumbs.

  Verify they pass. (With Q2 live, Q1's "no text on the page says a file is sharp enough" check caught Q2's Related tools card question, "Is my image sharp enough to print at this size?". The owner chose on 2026-12-21 that the rule covers Q1's own copy: the check skips Related tools, and the delta scenario says so.)

## 7. Gate

- [x] 7.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 7.2 On the built HTML, run the SEO guide's pre-publish checklist for Q2 on the checks that can run before go-live. Log the ones that need the live URL (the preview card, the Rich Results Test, URL Inspection) as one backlog item gated on deploy, as BL-210 is for Q1.
  - Done 2026-12-21 on `.next/server/app/dpi-checker.html`: title 59 characters and unique, description and h1 verbatim from the map row, one self canonical, no noindex, 19 OG and Twitter tags with the page's own image, keyword h2s, BreadcrumbList matching the two crumbs, every link an `<a href>`, listed in the footer and the sitemap (lastmod 2026-12-21). The only `img` is the decorative file thumbnail (`alt=""`, fixed 64 × 48 CSS box, not lazy). The live-URL checks are BL-211.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md` (next id BL-211).
- `/opsx:archive`. Then:
  - re-add Public Interface, Behavior and Edge Cases to `openspec/specs/dpi-checker/spec.md`;
  - add the `dpi-checker` row to `openspec/specs/README.md`: `apps/web/src/app/dpi-checker/**, apps/web/src/components/dpi-checker/**`.
- Update the Tracker: set T18 to `Done` and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
