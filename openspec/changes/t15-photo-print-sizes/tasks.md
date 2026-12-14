# Tasks

Branch `t15-photo-print-sizes`, cut from `main` after the engine PR (#71) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved PH1 canvas (CLAUDE.md "Design source", version `1797177590-264f`) is the reference for layout and copy: Widget shows every widget state (boards S1–S3 set its props), Main and Phone390 are the page, Table the two tables and the drawing, Photo the sample, `ph1.css` the styles. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved 2026-12-14: the six listed test files, the two copy changes and the three off-canvas items, all as written. Before any edit, verify `pnpm test` is green on the branch.
  - Editing the existing tests named in the proposal's Impact (only those may change): `e2e/frame-chart-content.spec.ts`, `e2e/actual-size-content.spec.ts`, `e2e/measure-frame-content.spec.ts`, `e2e/seo-home.spec.ts`, `apps/web/src/lib/__tests__/site-map.test.ts`, `apps/web/src/lib/__tests__/seo.test.ts`. Any other test that fails when PH1 goes live goes to the owner before it is edited.
  - The two copy changes from the canvas ("4x6 is the standard print size at most labs" in the "Wallet to 5x7" paragraph and in the "normal picture sizes" answer).
  - The off-canvas items: no widget heading, Related tools grouped by hub (F1, F3, F7 now), the social image and its alt.

## 2. Engine clean-up (BL-196)

- [x] 2.1 In `packages/sizes/src/photo-prints.ts`, drop the local `positive` guard and move its requirement citation to `photoCrop`'s comment (design decision 9). Verify `packages/sizes` tests pass unedited, the "not a positive size" ones included.

## 3. Widget logic (`components/photo-prints/`)

- [ ] 3.1 Write `state.test.ts` for the reducer: the initial state (sample 4032 × 3024, 4x6, no focus, no note); `pick`; `focus` clamped to 0..1 and kept per size; `centre`; `reading`; `uploaded` (focus emptied, size kept, note "opened", then "replaced" for a second upload); `failed` (photo, size and focus kept); `sample` (note "back", focus emptied). Implement `state.ts` (design decision 1). Verify the tests pass.
- [ ] 3.2 Write `copy.test.ts`, pinning every string in the spec's widget scenarios: the tiles on the sample, a camera, a square and a portrait photo; the fifteen chips on the sample and the 3025 × 3024 photo's 4x6 chip; the readouts for 4x6 (sample, portrait, square, camera), 8x10, 8.5x11 (59 / 3913 / 60), wallet, 8x8; 4x6 at focus 0 and 1 and 8x10 at focus 0; both units of the dimension line; the hints and the outline's name; the photo lines (sample, `IMG_2077.jpg` 3024 × 4032) and a shape that falls back to `N.NN:1`; the notes and errors. Then the chart rows (fifteen sizes and three group rows, wallet, 8.5x11, 20x30 and 4x4 values) and the seven cut-table rows with every value in the spec. Implement `copy.ts` (design decision 2) on `photoCrop`, `pixelSize` and `writeSize`. Verify the tests pass.

## 4. Widget UI

- [ ] 4.1 Move the file read from `frame-mockup/use-artwork.ts` to `ui/use-image-file.ts` and make `useArtwork` call it (design decision 4). Verify F7's unit and DOM tests and `e2e/frame-mockup*.spec.ts` pass unedited.
- [ ] 4.2 Add `apps/web/public/photo-print-sizes/sample.svg` from the canvas's Photo component (design decision 8). Verify it is served at 4032 × 3024 intrinsic size.
- [ ] 4.3 Write a markup test (`renderToStaticMarkup`) of the widget's server render: the name "Photo crop preview", "Sample photo" and its line, four tiles with only 4x6 pressed and their cuts, "Every size" and fifteen chips with only 4x6 pressed, the readout lines, no "Use the sample again" and no "Centre it again", the privacy line, and the kept outline at 0% / 5.556% / 100% / 88.889% of the photo box. Build `crop-view.tsx` and `photo-prints.tsx` (design decisions 3 and 5). Verify the test passes.
- [ ] 4.4 Verify with DOM tests:
  - the status and readout regions are `aria-live="polite"`;
  - pressing the 8x10 tile and the "8×8" chip gives the spec's presses and readouts;
  - Home, End, Shift + arrows and arrows on the outline give the spec's kept pixels, move only that size, and show and hide "Centre it again"; the outline is disabled for a camera photo at 4x6;
  - choosing a non-image file, a file whose decode fails, a 3024 × 4032 file, then a 3024 × 3024 file, then "Use the sample again", give the spec's notes, photo lines, kept size and centred crops; "Choose a photo" is disabled while reading;
  - the header's unit switches the readout's length and leaves pixels and percentages.
- [ ] 4.5 Add `e2e/photo-prints.spec.ts`:
  - at 1280 × 800: the drop box, four tiles in one row, the readout right of the large view; drop a generated 6000 × 4000 PNG and read "Nothing cut" on the 4x6 tile; drag the 4x6 outline to the top and read "0 px off the top";
  - at 390 × 844: no drop box, tiles two by two, the chip row scrolling inside the widget, the readout under the large view, no sideways page scroll;
  - at 360 × 640: no sideways page scroll;
  - no network request carries the chosen file (listen to requests during a choose).

  Verify the tests pass.

## 5. The page (`app/photo-print-sizes/`)

- [ ] 5.1 Set PH1 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. In `site-map.test.ts` swap PH1 for PH2 as the not-live and not-built example and add "photo" to the live hub heads; in `seo.test.ts` swap PH2 for Q1 as the "hub head not live" breadcrumb example (approved edits). Verify `checkSiteMap` passes (title 60 characters with the suffix, description 142).
- [ ] 5.2 Give `SizeCompare` an optional `name` prefix (design decision 6). Verify F1's unit tests and `e2e/frame-chart*.spec.ts` pass unedited.
- [ ] 5.3 Add `e2e/photo-prints-content.spec.ts`:
  - the outline, the group, shape and how-to `h3`s, and the answer paragraph;
  - the widget's server render;
  - the chart in cm: fifteen size rows, three group rows, the wallet, 8.5x11, 20x30 and 4x4 rows, both length columns, the source line; the drawing's name and caption;
  - the cards (4, 7, 4), the 4x6 card, the "standard print size at most labs" sentence and no "unless" claim;
  - the cut table's seven rows;
  - the six questions, the first open, the wallet and 4x6 answers;
  - Related tools (`/`, `/how-big-is-8x10`, `/frame-mockup`), the "Frame size chart" links to `/`, no `/dpi-checker`, `/art-print-sizes` or `/pixels-to-inches` link and no `#` href;
  - title, description, canonical and `og:image:alt`; the breadcrumbs with one `BreadcrumbList` and no `FAQPage` or `HowTo`; the header's "Photo prints" link with `aria-current="page"`;
  - the description's sizes against `PHOTO_PRINTS` (wallet smallest, 20x30 largest);
  - the first screen at 390 × 664;
  - at 1280 × 800 in inches and in cm, no cell of either table wider than its cell and no sideways table scroll (BL-128 for PH1); at 390 × 844 the chart's Size column stays put while it scrolls;
  - an accessibility check with no violations on the sample, with 8x8 large and in cm, at 390 × 844 and 1280 × 800.
  - in forced colors at 1280 × 800, the pressed tile's and chip's marks and the kept outline's border (`e2e/forced-colors.spec.ts`'s set-up);
  - at 600 × 800, the four hub links on one line, no menu button and no sideways scroll.

  Build `page.tsx` and `photo-print-sizes.css` (design decision 6). Verify the tests pass, and that `e2e/updated-line.spec.ts` and the shell's 320 px and accessibility checks pass on `/photo-print-sizes`.

- [ ] 5.4 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 7). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [ ] 5.5 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, section copy, card and shape notes, how-to steps, FAQ answers, the widget's notes, hints, photo lines, readout sentences, labels, alts and `aria-label`s. Keep every size, fact and SEO-guide keyword; leave the title, `h1`, description, the keyword headings and the keyword questions verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios and tests it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 6. Live-page counts elsewhere (approved test edits only)

- [ ] 6.1 Re-point the approved tests to their new scenarios, each adding only PH1:
  - `e2e/frame-chart-content.spec.ts` → `frame-size-chart` "The outline with P1, PH1 and G1 live" (group `h3`s Frames, Posters, Photo prints, Gallery wall) and "F2 to F7, P1, P2, PH1 and G1 are live besides the home page" (the "standard photo print sizes" link and ten cards);
  - `e2e/actual-size-content.spec.ts` → `actual-size` "F1 to F7, PH1 and G1 are live" (eight cards);
  - `e2e/measure-frame-content.spec.ts` → `measure-frame` "F1 to F7 and PH1 are live" (seven cards);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, G2, G3, G4 and the company pages" (47 URLs).

  Verify they pass.

## 7. Gate

- [ ] 7.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [ ] 7.2 Run the SEO guide's pre-publish checklist for PH1 on the checks that can run before go-live (1–14 on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test, URL Inspection) as one backlog item gated on deploy, as BL-178 and BL-194 did for G3 and G4.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Delete BL-196 and BL-197 in the same PR; reword BL-128 to say PH1 is covered.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/photo-print-sizes/spec.md`. Add the `photo-print-sizes` row to `openspec/specs/README.md`: `apps/web/src/app/photo-print-sizes/**, apps/web/src/components/photo-prints/**`.
- Update the Tracker: set T15 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
