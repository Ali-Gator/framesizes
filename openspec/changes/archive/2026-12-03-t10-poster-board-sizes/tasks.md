# Tasks

Branch `t10-poster-board-sizes`, cut from `main` after the engine PR (#56) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved P2 canvas (CLAUDE.md "Design source") is the reference for layout and copy: Widget, Board and Print are the widget, the drawing and the printed page; Main and Phone390 the page; Table the chart; Picks, Trifold, Prints and Units the states. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved 2026-12-02, all items: version `1796233473-ba76`, the three test edits, the Posters breadcrumb, printing on every press, the Related tools order, the social image and its alt. Before any edit, verify `pnpm test` is green on the branch.
  - Which canvas version is approved: `1796147465-8a33` (recorded) or `1796233473-ba76` (served when this change was written). If the later one, update the CLAUDE.md "Design source" line for P2 to name it.
  - Editing the existing tests named in the proposal's Impact (only those may change): `e2e/poster-sizes-content.spec.ts` ("links only to live pages"), `e2e/seo-home.spec.ts` (43 URLs), `apps/web/src/lib/__tests__/site-map.test.ts` (PH1 replaces P2 as the not-live and no-head-values example). Any other test that fails when P2 goes live goes to the owner before it is edited.
  - The off-canvas items: the breadcrumb Home › Posters › Poster board sizes (shared rule over the canvas's "Poster sizes"), "Print layout" printing on every press with the preview staying open, the Related tools order (Frames: F1, F6, then Posters: P1), the social image and its alt.

## 2. Widget words (`components/poster-board-sizes/answer.ts`)

- [x] 2.1 Write `answer.test.ts`, pinning in both units every string in the spec's chip, drawing-label, readout, unit and print scenarios for all eight boards: chip labels and kinds; board names; sizes (tri-folds "open"); Panels and Folded (flat and tri-fold forms, readout and table forms); Letter pages and their row or orientation line (22x28, 14x22, 16x20, 20x30, 24x36, 30x40, 48x36, 40x28); the print scale, page way, hint, header line, scale bar marks, grid note and caption (48x36 and 22x28 in inches, 48x36 in cm); the folded sentence; the drawing labels (4 pages, 6 pages, 1 page, 12 pages); the card sentences for each board. Implement `answer.ts` (design decision 2) on the engine's functions and writers. Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Write a markup test (`renderToStaticMarkup`) of `BoardDrawing`: 22x28 (one panel, no fold line, the title strip from ½ to 4 in, four page rects at the engine's positions numbered 1 to 4, both units' labels, the `aria-label`), 48x36 (fold lines at 12 and 36 in, the three panel labels, the title strip on the centre panel only, page 1 at x 1¾ and y ½, pages 4 to 9 sideways from y 4½), 24x36 (six sideways rects), 14x22 (one rect), and 48x36 folded (half width, one centre line, its own label). Build `board-drawing.tsx` (design decision 3). Verify the test passes.
- [x] 3.2 Write a markup test of `PrintSheet`: 48x36 (an 11 × 8.5 preview, the board at 1:5, 9.6 × 7.2 in, the header line, the scale bar marks and the grid note in both units, the sheet's label, the inner board `aria-hidden`, and a portrait 8.5 × 11 printer copy with the layout rotated) and 22x28 (an 8.5 × 11 sheet at 1:3). Build `print-sheet.tsx` (design decision 5). Verify the test passes.
- [x] 3.3 Write a markup test of the widget's server render: the title "Poster board layout grid", eight chips with only "22×28" pressed and dividers before "16×20" and "48×36 tri-fold", the drawing and its label, the 22x28 readout, the "Print layout" button and no print preview. Build `poster-board-sizes.tsx` (design decision 4). Verify the test passes.
- [x] 3.4 Verify with DOM tests: tapping "48×36 tri-fold" presses only it and changes the drawing, the readout and the folded drawing; the readout region is `aria-live="polite"`; with `window.print` stubbed, "Print layout" shows the 48x36 preview and calls it once, and a second press keeps the preview and calls it again.
- [x] 3.5 Add `e2e/poster-board-sizes.spec.ts`:
  - at 1280 × 800: "Your board" right of the chips, the drawing under the chips; pick 48x36 and read the readout;
  - at 390 × 844 with 48x36 picked: the chips in one row that scrolls sideways, "Your board" under the drawing, the drawing within the widget, no horizontal page scroll;
  - print: under `emulateMedia({ media: "print" })` with no press, the page prints as usual; with `window.print` stubbed, press "Print layout" for 48x36, and only the printer copy is visible; `page.pdf({ format: "Letter" })` has exactly one page (Chromium); the cm preview reads the spec's cm strings.

  Write the print stylesheet. Verify the tests pass.

## 4. The page (`app/poster-board-sizes/`)

- [x] 4.1 Set P2 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Swap P2 for PH1 as the not-live and no-head-values example in `site-map.test.ts` (approved edit). Verify `checkSiteMap` passes (title 51 characters with the suffix, description 141).
- [x] 4.2 Add `e2e/poster-board-sizes-content.spec.ts`:
  - the outline, the three how-to `h3`s and the answer paragraph;
  - the widget's server render;
  - the chart: eight rows, the 22x28 and 48x36 rows, both the Inches and the Centimetres column in cm mode with Panels and Folded in cm, and the source line;
  - the cards (2, 4, 2), the 22x28 and 24x36 card sentences, the tri-fold group's folding, naming and brand-spread sentences and the 48x36 card's panels and folded lines;
  - how-to step 3's counts, its `/poster-sizes` link, the pixel sizes and no `/pixels-to-inches` link;
  - the five questions, the first open;
  - Related tools (Frames: `/`, `/poster-frame-sizes`; Posters: `/poster-sizes`) and no `#` href;
  - title, description, canonical and `og:image:alt`;
  - the breadcrumbs Home › Posters › Poster board sizes with one three-item `BreadcrumbList` and no `FAQPage` or `HowTo`;
  - the header's "Posters" link with `aria-current="page"`;
  - the first screen at 360 × 740;
  - at 1280 × 800 in inches and in cm, no chart cell wider than its cell and no sideways scroll (BL-128 for P2).

  Build `page.tsx` and `poster-board-sizes.css` with the answer, the chart, the board groups, the how-to, the questions and Related tools (design decision 6). Verify the tests pass, and that `e2e/updated-line.spec.ts`, the shell's 320 px and accessibility checks pass on `/poster-board-sizes`.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 7). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, section copy, card sentences, the tri-fold notes, how-to steps, FAQ answers, the widget's hint, caption, legend, readout notes, print hint, printout text, `aria-label`s and the social image's alt. Keep every size, count, fact and SEO-guide keyword; leave the title, `h1`, description, the keyword headings ("Poster board sizes chart", "Standard poster board sizes: 22x28 and 14x22", "Tri-fold poster board sizes") and the keyword question "What size is a standard poster board?" verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 5. Live-page counts elsewhere (approved test edits only)

- [x] 5.1 Re-point the approved tests to their new scenarios, each adding only P2:
  - `e2e/poster-sizes-content.spec.ts` → `poster-sizes` "F1 to F7, P1, P2 and G1 are live" (Frames, then Posters with `/poster-board-sizes`);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2 and the company pages" (43 URLs, `/poster-board-sizes` among them).

  Verify they pass.

## 6. Gate

- [x] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 6.2 Run the SEO guide's pre-publish checklist for P2 on the checks that can run before go-live (1–14 on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test, URL Inspection) as backlog items gated on the deploy, as BL-152 to BL-154 did for P1.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Reword BL-128 to say P1 and P2 are covered.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/poster-board-sizes/spec.md`. Add the `poster-board-sizes` row to `openspec/specs/README.md`: `apps/web/src/app/poster-board-sizes/**, apps/web/src/components/poster-board-sizes/**`.
- Update the Tracker: set T10 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
