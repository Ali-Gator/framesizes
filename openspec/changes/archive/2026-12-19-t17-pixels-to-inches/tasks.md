# Tasks

Branch `t17-pixels-to-inches`, cut from `origin/main` after the engine PR (#78) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. Until archive the anchors resolve against this change's deltas. The reference for layout and copy is the Q1 canvas (CLAUDE.md "Design source"), at the version the owner confirms in 1.1: Widget shows every widget state (boards S1–S4 set its props), Main and Phone390 the page, `q1.css` the styles. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date and the answers here. Approved 2026-12-19, all as recommended: the served canvas version `1797620044-4566`, the three listed test files, the source line, and the social image with its alt; items 3, 4, 7 and 8 taken as written. Then verify `pnpm test` is green on the branch before any edit.
  - The canvas version: build from the served `1797620044-4566` and record it under "Design source" at archive (proposal item 1).
  - Editing the existing tests named in the proposal's Impact, and only those: `e2e/photo-prints-content.spec.ts` ("links only to live pages"), `e2e/poster-board-sizes-content.spec.ts` ("step 3 gives page counts and pixel sizes", "links only to live pages"), `e2e/seo-home.spec.ts` (49 URLs). Any other test that fails when Q1 goes live goes to the owner before it is edited.
  - No Print quality link in the header until Q2 is live (item 3); Related tools grouped by hub with the site map's card questions (item 4).
  - The source line "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026." (item 5).
  - The social image and its alt (item 6); the chart's caption, title "Pixels to inches calculator chart" with the meta "Print length at 72, 150 and 300 DPI" (item 7); the real header and footer (item 8).

  If the owner picks another answer, update the spec scenarios, design decisions and tasks it touches before writing their tests.

## 2. Engine fix (BL-209)

- [x] 2.1 Write a scratch script that prints every pixel value at 300 DPI for P1's chart and scene sizes, P2's boards, PH1's prints and PH2's sizes, plus P1's 150 DPI sizes, and save its output. Add to `packages/sizes/src/__tests__/poster-sizes.test.ts` a new test for the scenario "A binary half rounds up" (1.13 × 1.13 in at 150 DPI is 170 × 170), and watch it fail. Change `pixelSize` to round at 12 significant digits (design decision 8). Verify the new test passes, the script's output is identical, and `poster-sizes.test.ts`, `pixels.test.ts` (with its 1 to 20,000 px round trip), `photo-prints.test.ts` and `art-prints.test.ts` pass unedited. Delete BL-209 from `docs/backlog.md`.

## 3. Widget logic (`components/pixels-inches/`)

- [x] 3.1 Write `state.test.ts` for the reducer and `read` (design decision 1):
  - `INITIAL` reads 6 × 2 in at 300;
  - `preset` empties Other and `other` releases the preset;
  - the pressed chip for a picked 300, a typed 150 and a typed 96;
  - `readDpi` on "300", "299.7", "299,7", "1,200", "", "abc", "-5" and "0";
  - the pixel errors and the "1,920" hint from `readPixels`;
  - lengths via `readLength` ("8 1/2", "8,5", "abc", "0", ""), with their errors in both units;
  - both sides empty as the cleared state, with no error;
  - `swap` from the opening state (6 and 2 in, exact kept), twice (back to 1800 and 600), from 1000 × 1000 (3.33 and the exact value, then 1000), from lengths (8 × 10 in to 2400 and 3000), and with an error (texts kept, exact dropped);
  - an edited side drops its exact value (3.33 gives 999);
  - a side typed in inches read with the header in cm (20.32 and 25.4, exact kept, back to 8 and 10);
  - the field form of 1 px at 300 DPI ("0.0033");
  - `clear` keeps the direction and the DPI.

  Implement `state.ts`. Verify the tests pass.

- [x] 3.2 Write `copy.test.ts`, pinning every string in the spec's widget scenarios in both units:
  - the four titles and the two Swap names;
  - the result labels with and without a DPI, the values (6 × 2 in, 15.24 × 5.08 cm, 6.4 × 3.6 in, 26.67 × 15 in, 20 × 11.25 in, 50.8 × 33.87 cm, under 0.01 × under 0.01 in with its tiny flag, 0.01 × 0.01 cm without it, 1800 × 600 px, 2400 × 3000 px, 2480 × 3508 px, 2550 × 3300 px);
  - every sum line in the spec;
  - the use lines for 72, 96, 150, 300 and 299.7;
  - every error, hint and empty line.

  Then the page numbers: the chart's twelve rows at 72, 150 and 300 in both units (600, 1920 and 6000 rows as in the spec); the four inches-to-pixels examples with their 150 and 72 DPI pixels; the answer's, the printing section's and the questions' lengths. Implement `copy.ts` (design decision 2) on `printSize`, `pixelsOf`, `writeLength`, `writeConverted` and `DPI_PRESETS`. Verify the tests pass.

- [x] 3.3 Write `query.test.ts`:
  - `writeQuery` gives "" for `INITIAL` and for cleared fields, and `undefined` with a field error and with a DPI error;
  - it writes `px=1920x1080&dpi=72`, `in=3.333333x5&dpi=300` and `cm=8.466667x12.7&dpi=300` after a swap of 1000 × 1500, and `dpi=299.7`;
  - `readQuery` loads `px=1920x1080&dpi=72` with the 72 preset, `in=3.333333x5&dpi=300` as `len` with the exact value, `cm=21x29.7&dpi=300` in cm, and `dpi=96` as Other text;
  - it gives `INITIAL` for `px=abc`, `px=1920x1080&dpi=0`, `px=1,920x1080`, `in=0x5` and an empty query.

  Implement `query.ts` (design decision 3). Verify the tests pass.

## 4. Widget UI

- [x] 4.1 Write a markup test (`renderToStaticMarkup`) of the widget's server render:
  - the section named by its `h2`, with both unit titles in `U` pairs;
  - Swap and its accessible name;
  - the fields labelled Width and Height with 1800, 600 and "px";
  - the four chips with only "300" pressed;
  - the Other field labelled "Other DPI", empty;
  - the use line;
  - the result's label, value, sum (both units) and `aria-live="polite"`;
  - "Clear".

  Build `pixels-inches.tsx` (design decision 4) and copy the canvas's `q1.css` rules into the page's CSS under its class. Verify the test passes.

- [x] 4.2 Verify with DOM tests, each citing its scenario:
  - typing 1920 × 1080, pressing 72, 96 and Other 299.7, "1,200" and "299,7" give the spec's chips, use lines and results;
  - Swap on the opening state, twice, on 1000 × 1000 (then retyping 3.33), on 8 × 10 in, on 21 × 29.7 cm, and with "abc" in Height;
  - the header's unit switch after a swap, and a typed 8 × 10 in across the switch and back;
  - every error in the spec, each with `aria-invalid` and its `aria-describedby`, the "Read as 1920 px." hint, and the two empty lines;
  - "Clear" keeps the direction and DPI and removes the query;
  - the address after each change with no new history entry, an error that keeps it, and loading each shared link in the spec (`?dpi=96` shows in Other with the 96 use line);
  - after typing "1,920" the field still shows "1,920" once the address reads `?px=1920x…`.
- [x] 4.3 Add `e2e/pixels-inches.spec.ts`:
  - at 1280 × 800: the four chips on one line, the result right of the fields; press 96 on 1920 × 1080 and read 20 × 11.25 in; Swap and read the address, then reload and read the same state;
  - at 390 × 844: open `?px=1920x1080&dpi=96`, the 96 chip hidden, Other reading 96, the result under the DPI row, no sideways page scroll;
  - at 320 × 640 after a swap in cm: no sideways page scroll.

  Verify the tests pass.

## 5. The page (`app/pixels-to-inches/`)

- [x] 5.1 Set Q1 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Verify `checkSiteMap` passes (title 53 characters with the suffix, description 137) and `site-map.test.ts`, `seo.test.ts`, `related-tools.test.tsx` and `site-footer.test.tsx` pass unedited.
- [x] 5.2 Add `e2e/pixels-inches-content.spec.ts`:
  - the outline, the widget's `h2`, the `h3`, and the answer paragraph;
  - the widget's server render;
  - the formula section;
  - the chart in inches and cm (caption, columns, twelve rows, the 600, 1920 and 6000 rows) and its sentence;
  - the inches-to-pixels section with its four examples and two links;
  - the printing section's sizes, uses, DPI and PPI sentence, source line, no `/dpi-checker` or `/change-dpi` link, and no verdict words ("sharp enough", "too small");
  - the five questions, the first open, with their numbers;
  - Related tools (Frames `/`; Posters `/poster-sizes`; Photo prints `/photo-print-sizes`, `/art-print-sizes`) with no `#` href;
  - the title, description, canonical and `og:image:alt`;
  - the two breadcrumbs, with one `BreadcrumbList` of two items and no `FAQPage`, `HowTo` or `WebApplication`, and no header link with `aria-current`;
  - the first screen at 390 × 664 (the `h1`, the answer, Swap, the fields, the chips, the use line and the result);
  - the chart at 390 × 844 in both units with no sideways scroll;
  - an accessibility check with no violations on the default, after a swap in cm, and with the 1200.5 error, at 390 × 844 and 1280 × 800.

  Add a new Q1 test to `e2e/table-spill.spec.ts` (no cell spills at 1280 in either unit). Build `page.tsx` and `pixels-to-inches.css` (design decision 5). Verify the tests pass, and that `e2e/updated-line.spec.ts`, `e2e/seo-pages.spec.ts` and the shell's 320 px and accessibility checks pass on `/pixels-to-inches`.

- [x] 5.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 6). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 5.4 Run `humanizer:humanizer` over all new visitor-facing text:
  - the answer paragraph and every section's copy;
  - the chart sentence and its meta, the example lines, the printing section's lines and the source line;
  - the FAQ answers;
  - the widget's titles, labels, use lines (the page's full stops only; the engine's uses are already humanized), the result labels, errors, hints and empty lines;
  - Swap's accessible name, the alts and `aria-label`s.

  Keep every size, number, fact and SEO-guide keyword. Leave the title, `h1`, description and the keyword headings verbatim ("How to convert pixels to inches", "Inches to pixels for print sizes", "Use the swap button as an inches to pixels converter", "Pixels to inches for printing", the caption's "Pixels to inches calculator chart"). A rewording that changes what the canvas says goes to the owner, and the spec scenarios and tests it touches change with it. Verify the unit, DOM and content tests still pass.

## 6. Live-page links elsewhere (approved test edits only)

- [x] 6.1 Re-point the approved tests to their new scenarios, each adding only Q1:
  - `e2e/photo-prints-content.spec.ts` → `photo-print-sizes` "PH1, PH2 and Q1 live with Q2 not live" (the Print quality group with `/pixels-to-inches`, still no `/dpi-checker`);
  - `e2e/poster-board-sizes-content.spec.ts` → `poster-board-sizes` "Step 3 with Pixels to inches live" (step 3's links add "Pixels to inches" `/pixels-to-inches`) and "F1 to F7, P1, P2, G1 and Q1 are live" (the Print quality group);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, G2, G3, G4 and the company pages" (49 URLs).
  - Added 2026-12-19 with the owner's approval, after `e2e/seo-pages.spec.ts` ("every live page with a hub has content links from three other pages") found Q1 linked from two pages: PH2's Related tools gain Q1 under Print quality, and `e2e/art-prints-content.spec.ts` ("links only to live pages") → `art-print-sizes` "PH2 and Q1 live with C1 and Q2 not live".

  Verify they pass.

## 7. Gate

- [x] 7.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 7.2 Run the SEO guide's pre-publish checklist for Q1 on the checks that can run before go-live, on the built HTML. Log the ones that need the live URL (the preview card, the Rich Results Test, URL Inspection) as one backlog item gated on deploy, as BL-200 is for PH2.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md` (next id BL-210).
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/pixels-to-inches/spec.md`. Add the `pixels-to-inches` row to `openspec/specs/README.md`: `apps/web/src/app/pixels-to-inches/**, apps/web/src/components/pixels-inches/**`. Record the canvas version the owner confirmed under "Design source" in CLAUDE.md. In the same hand edit, fix the size-engine spec's prose on `pixelSize` (Behavior: "`pixelSize` is `Math.round` of each side times the DPI"; Edge Cases: the BL-209 note on 1.13 in at 150 DPI) to say it rounds half up at 12 significant digits.
- Update the Tracker: set T17 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added and BL-209 as fixed, and turn on auto-merge with a merge commit.
