# Tasks

Branch `t16-art-print-sizes`, cut from `main` after the engine PR (#74) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. Until archive the anchors resolve against this change's deltas. The approved PH2 canvas (CLAUDE.md "Design source", version `1797316799-eb87`) is the reference for layout and copy: Widget shows every widget state (boards S1–S3 and Desk set its props), Frames the open panel, Main and Phone390 the page, `ph2.css` the styles. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date and the answers here. Approved 2026-12-15, all as written: the five listed test files, the copy edit, lowest whole terms for the address, and proposal items 3–7. Before any edit, verify `pnpm test` is green on the branch.
  - Editing the existing tests named in the proposal's Impact (only those may change): `apps/web/src/lib/__tests__/site-map.test.ts`, `e2e/frame-mockup-content.spec.ts`, `e2e/frame-mat-content.spec.ts`, `e2e/photo-prints-content.spec.ts`, `e2e/seo-home.spec.ts`. Any other test that fails when PH2 goes live goes to the owner before it is edited.
  - The copy edit "Many print shops also print custom sizes…" (proposal item 1).
  - The address for a decimal ratio: lowest whole terms (`ratio=620:877`, `ratio=70:99`), recommended, or the ratio name as drawn (proposal item 2). If the owner picks the name, update the address requirements, `query.ts` decisions and the tests in 2.3 before writing them.
  - The off-canvas items: Related tools grouped by hub with the site map's card questions, the social image and its alt, the real header (proposal items 3–5).
  - The two readings of the canvas: "4x6 frame" in the chart's frame column, and no query after the default's open size closes (proposal items 6 and 7).

## 2. Widget logic (`components/art-prints/`)

- [x] 2.1 Write `state.test.ts` for the reducer and `read`: the initial state (empty fields, 2:3 sides, chip 2:3, nothing open); each chip's fields (A sizes 210 and 297) and the pressed chip; typed 3000 × 4500 presses none; `toggle` opens and closes, one at a time; `chip` and `field` close; `clear`; `load`; `readSide` on "3000", "8.5", ".5", "3,000", "12,000,000", "8,5", "abc", "-2", "0", ""; the field errors, both empty as the default, and 1 × 50 with its error on Height (50 × 1 on Width); an open id not listed reads as closed. Implement `state.ts` (design decision 1). Verify the tests pass.
- [x] 2.2 Write `copy.test.ts`, pinning every string in the spec's widget scenarios: the chips and their subs; the shape lines (2:3, 4:5, 3:2 landscape, 1:1.41, 1:1 square, 17:22, 9:16) and the phone lines; the rows for the default, 4:5, 6000 × 4000, the A4 file, 1:1, 2550 × 3300 and 1080 × 1920, with names, sub lines, both units, pixels and frames; the frames of 8x12, 12x18, 24x30, A4 (the "Mat cut for 8x12" note) and landscape 8x12, in inches and cm; the custom frame line in both units; the drawing's full names and captions; the notes and the custom-print line. Then the chart (32 rows, eight group rows, the 8x12, A4, 30x40 and 11x17 rows), the shape cards (6, 5, 4, 5, 5, 5, 2), the three cut facts and the numbers the questions name. Implement `copy.ts` (design decision 2) on `artFits`, `ratioName`, `artFrames`, `pixelSize`, `cutOf`, `oneDecimal`, `toCm` and `inEighths`. Verify the tests pass.
- [x] 2.3 Write `query.test.ts`: `writeQuery` gives "" for the default, `undefined` with an error, `ratio=4:5&size=16x20`, `ratio=2:3` for 3000 × 4500, `ratio=620:877`, `ratio=70:99`, `ratio=17:22` for 8.5 × 11 and a three-decimal side as typed; `readQuery` gives the 4:5 chip with 16x20 open, the A chip for `70:99`, fields 620 and 877 for `620:877`, no open row for `size=8x10` on 2:3, and the default for `1:50`, `abc`, `0:3` and an empty query. Implement `query.ts` (design decision 3). Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Write a markup test (`renderToStaticMarkup`) of the widget's server render: the section's name, the `h2`, seven chips with only "2:3" pressed and their subs, empty fields with placeholders 2 and 3, no "Clear", the shape line and its `aria-live`, the six fitting and one close rows with every value in the spec, all rows `aria-expanded="false"`, and the drawing's name and caption. Give `SizeCompare` an optional `label` (design decision 4) and verify F1's and PH1's unit tests and `e2e/frame-chart*.spec.ts` pass unedited. Build `art-prints.tsx` and `frames-panel.tsx` (design decision 4). Verify the test passes.
- [x] 3.2 Verify with DOM tests:
  - pressing "4:5", "A sizes" and "1:1", typing 6000 × 4000, 2480 × 3508, 2550 × 3300, 1080 × 1920, "3,000" × "4,500", then "Clear", give the spec's chips, fields, shape lines and rows;
  - the errors for an empty Height, 0, "abc", "8,5" and 1 × 50, each with `aria-invalid` and its `aria-describedby`, and the empty line in place of the lists;
  - opening 8x12, 12x18, 24x30 (4:5), A4 and landscape 8x12 gives the spec's panels; pressing the open row closes it and keeps the focus; a chip or a field edit closes it; picking 16x24 in the drawing opens it; typed 6000 × 4000 draws the six sizes wider than tall;
  - the address after a chip, an open size, typed pixels, the A chip, "Clear" and an error, with no new history entry; loading each shared link in the spec;
  - after typing 6 then 8, and 3000 then 4500, the fields still show what was typed once the address reads `?ratio=3:4` and `?ratio=2:3`, and no chip is pressed;
  - the header's unit switches the row, border and custom-frame lengths and leaves pixels, cuts and names.
- [x] 3.3 Add `e2e/art-prints.spec.ts`:
  - at 1280 × 800: the chips on one line, the drawing right of the lists, "Fits without cropping" with "Tap a size for its frames"; open 8x12 and read its panel; type 6000 × 4000 and read the landscape 8x12 row; the address after picking 4:5 and opening 16x20, then reload and read the same state;
  - at 390 × 844: the chips scrolling inside the widget, the drawing under the lists, "Fits 2:3 without cropping" with "6 sizes" and the phone line, no sideways page scroll;
  - at 320 × 640 with 8x12 open: no sideways page scroll.

  Verify the tests pass.

## 4. The page (`app/art-print-sizes/`)

- [x] 4.1 Set PH2 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. In `site-map.test.ts` swap PH2 for C1 as the not-live and not-built example (approved edits). Verify `checkSiteMap` passes (title 58 characters with the suffix, description 138).
- [x] 4.2 Add `e2e/art-prints-content.spec.ts`:
  - the outline, the widget's `h2`, the how-to `h3`s, no "5:7 print sizes", and the answer paragraph;
  - the widget's server render;
  - the chart in inches and cm: columns, 32 size rows, eight group rows, the 8x12, A4, 30x40 and 11x17 rows, the source line;
  - the shape sections (6, 5, 4, 5, 5, 5, 2 sizes) with the 2:3, A sizes and US paper facts;
  - the cut section's rule, facts, lip sentence and three links;
  - the six questions, the first open, and their numbers;
  - Related tools (Frames `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup`; Photo prints `/photo-print-sizes`), no `/dpi-checker` or `/canvas-sizes` link and no `#` href;
  - title, description, canonical and `og:image:alt`; the three breadcrumbs with one `BreadcrumbList` of three items and no `FAQPage` or `HowTo`; the header's "Photo prints" link with `aria-current="page"`;
  - the first screen at 390 × 664;
  - at 1280 × 800 in inches and in cm with 8x12 open, no chart cell and no widget row part wider than its box and no sideways chart scroll (BL-128 for PH2); at 390 × 844 the chart's Size column stays put while it scrolls;
  - an accessibility check with no violations on the default, with 8x12 open in cm, and with the 1 × 50 error, at 390 × 844 and 1280 × 800.

  Build `page.tsx` and `art-print-sizes.css` (design decision 5). Verify the tests pass, and that `e2e/updated-line.spec.ts` and the shell's 320 px and accessibility checks pass on `/art-print-sizes`.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 6). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, the chart sentence, the shape section paragraphs, the cut section, the how-to steps, the FAQ answers, the widget's hint, shape lines, phone line, notes, errors, frame notes, custom-frame and custom-print lines, labels, captions, alts and `aria-label`s. Keep every size, number, fact and SEO-guide keyword; leave the title, `h1`, description and the keyword headings ("Standard art print sizes in inches, cm and pixels", step 2's `h3`) verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios and tests it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 5. Live-page links elsewhere (approved test edits only)

- [x] 5.1 Re-point the approved tests to their new scenarios, each adding only PH2:
  - `e2e/frame-mockup-content.spec.ts` → `frame-mockup` "PH2 live and Q2 not live" (the Art print sizes sentence and link, still no `/dpi-checker`);
  - `e2e/frame-mat-content.spec.ts` → `frame-mat-calculator` "F1 to F7, G1 and PH2 are live" (`/art-print-sizes` after the six Frames cards);
  - `e2e/photo-prints-content.spec.ts` → `photo-print-sizes` "PH1 and PH2 live with Q1 and Q2 not live" (the Photo prints group with `/art-print-sizes`);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, G2, G3, G4 and the company pages" (48 URLs).

  Verify they pass.

## 6. Gate

- [x] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 6.2 Run the SEO guide's pre-publish checklist for PH2 on the checks that can run before go-live (1–6 and 8–14 on the built HTML; 16 does not apply). Log the ones that need the live URL (7's preview card, 15's Rich Results Test, URL Inspection) as one backlog item gated on deploy, as for G3, G4 and PH1.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md` (next id BL-200). Reword BL-128 to say PH2 is covered.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/art-print-sizes/spec.md`. Add the `art-print-sizes` row to `openspec/specs/README.md`: `apps/web/src/app/art-print-sizes/**, apps/web/src/components/art-prints/**`.
- Update the Tracker: set T16 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
