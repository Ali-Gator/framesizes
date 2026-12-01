# Tasks

Branch `t9-poster-sizes`, cut from `main` after the engine PR (#54) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved P1 canvas (CLAUDE.md "Design source") is the reference for layout and copy: its Compare component shows every widget state, Wall is the drawing, Main and Phone390 are the page, Table is the chart. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved 2026-12-01: version `1796065053-dc2b`, then `1796141608-f1f8` (the later save the page copy came from), the listed test edits, and the off-canvas items; also two more unit-test edits once P1 went live (site-map.test.ts live hubs, seo.test.ts breadcrumb example P2 to PH2). Before any edit, verify `pnpm test` is green on the branch.
  - Which canvas version is approved: `1796062247-b830` (recorded) or `1796065053-dc2b` (served when this change was written). If the later one, update the CLAUDE.md "Design source" line for P1 to name it.
  - Editing the existing tests named in the proposal's Impact (only those may change): `e2e/frame-chart-content.spec.ts`, `e2e/poster-frames-content.spec.ts`, `e2e/frame-mockup-content.spec.ts`, `e2e/seo-home.spec.ts`, `apps/web/src/lib/__tests__/site-map.test.ts`, and the `ScalePreview` unit test's call sites (BL-74). Any other test that fails when P1 goes live goes to the owner before it is edited.
  - The off-canvas items: the Related tools order (F1, F6, F7), the social image and its alt.

## 2. Widget logic (`components/poster-sizes/`)

- [x] 2.1 Write `state.test.ts` for the reducer and the poster selector:
  - the initial state (18x24 and 24x36, portrait, sofa, no note);
  - adding a pick, taking one off, 11x17 then 36x48 from the default state (18x24 off as the oldest, the replaced note), and a tap on the last pick (kept, the last note);
  - every other action clears the note;
  - landscape turns every pick, keeps `id` and `use`, and A2 stays A2.

  Implement `state.ts` (design decision 1). Verify the tests pass.

- [x] 2.2 Write `answer.test.ts`, pinning every sentence in the spec's chip, pick, landscape, drawing, list, comparison and unit scenarios, in both units: chip labels (18×24 / 46×61 cm, A2 / 420×594 mm, landscape 24×18 / 61×46 cm and A2 / 594×420 mm); the comparison lines for 18x24 and 24x36 (in with no "about", cm with "about"), 11x17, 18x24 and 24x36, 18x24 and A2 (in and cm), 8.5x11 and A4; the wall lines for the default state with sofa, person and door, one pick, 36x48 and A0, and landscape; the three captions; the drawing labels; the list rows for 18x24 and A2; the two notes. Implement `answer.ts` (design decision 2) on the engine's writers. Verify the tests pass.

## 3. Widget UI

- [x] 3.1 In `components/ui/scale-preview.tsx`, export the reference silhouettes as `ReferenceSilhouette` and drop the unused `unit` prop (BL-74). Its only other caller is `frame-chart/frame-chart.tsx`; the approved test edit removes `unit` from the four calls in `ui/__tests__/scale-preview.test.tsx`. Verify F1's unit tests and `e2e/frame-chart*.spec.ts` pass unchanged otherwise.
- [x] 3.2 Write a markup test (`renderToStaticMarkup`) of `PosterWall`: 18x24 and 24x36 above the sofa (two rects, the 24x36 one first, its outline repeated on top, labels "24×36" above "18×24", the `aria-label`), person and door (the centre tick), 8.5x11 and A4 (labels at least 26 stage units apart), and the 4:3 crop below 520 px. Build `poster-wall.tsx` (design decision 3). Verify the test passes.
- [x] 3.3 Write a markup test of the widget's server render: the title "Compare poster sizes at true scale", sixteen chips with only "18×24" and "24×36" pressed, "2 of 3 picked", the hint, "Portrait" and "Sofa" chosen, the drawing, the two list rows, the comparison line, the wall line and the 150 DPI sentence. Build `poster-sizes.tsx` and its chips (design decision 4). Verify the test passes.
- [x] 3.4 Verify with DOM tests:
  - the note region is `aria-live="polite"`;
  - a third tap, a fourth tap and a tap on the last pick give the spec's counts, presses and notes;
  - "Landscape" turns the chips, the list and the wall line;
  - "Person" and "Door" change the caption, the wall line and the label;
  - the header's unit switches every length and leaves chip names and pixels as they are.
- [x] 3.5 Add `e2e/poster-sizes.spec.ts`:
  - at 1280 × 800: "Your sizes" right of the chips, the drawing under the controls; tap 11x17, then 36x48, and read the note;
  - at 390 × 844: the chips in one row that scrolls sideways, "Your sizes" under the drawing, no horizontal page scroll.

  Verify the tests pass.

## 4. The page (`app/poster-sizes/`)

- [x] 4.1 Set P1 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Swap P1 for P2 as the not-live and no-head-values example in `site-map.test.ts` (approved edit). Verify `checkSiteMap` passes (title 53 characters with the suffix).
- [x] 4.2 Add `e2e/poster-sizes-content.spec.ts`:
  - the outline, the three how-to `h3`s and the answer paragraph;
  - the widget's server render;
  - the chart: sixteen rows, the 24x36 and A0 rows, both the Inches and the Centimetres column in cm mode, and the source line;
  - the small, common and A-series cards (3, 8, 5), the 11x17 and A1 cards;
  - the wall section's label, tops in both units and the person sentence;
  - the five questions, the first open;
  - Related tools (`/`, `/poster-frame-sizes`, `/frame-mockup`), the "poster frame sizes" links, no `/dpi-checker` or `/poster-board-sizes` link and no `#` href;
  - title, description, canonical and `og:image:alt`;
  - the breadcrumbs with one `BreadcrumbList` and no `FAQPage` or `HowTo`;
  - the header's "Posters" link with `aria-current="page"`;
  - the first screen at 360 × 740;
  - at 1280 × 800 in inches and in cm, no chart cell wider than its cell and no sideways scroll (BL-128 for P1).

  Build `page.tsx` and `poster-sizes.css` with the chart, the group cards, the wall section, the how-to, the questions and Related tools (design decision 5). Verify the tests pass, and that `e2e/updated-line.spec.ts`, the shell's 320 px and accessibility checks pass on `/poster-sizes`.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 6). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, section copy, card notes, how-to steps, FAQ answers, the widget's hint, notes, captions, labels, alts and `aria-label`s. Keep every size, fact and SEO-guide keyword; leave the title, `h1`, description, the keyword headings and the three keyword questions ("What is the standard poster size?", "What is the average poster size?", "Is there a default poster size?") verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 5. Live-page counts elsewhere (approved test edits only)

- [x] 5.1 Re-point the approved tests to their new scenarios, each adding only P1:
  - `e2e/frame-chart-content.spec.ts` → `frame-size-chart` "The outline with P1 and G1 live" (group `h3`s Frames, Posters, Gallery wall) and "F2 to F7, P1 and G1 are live besides the home page" (the "See all poster sizes." link and eight cards);
  - `e2e/poster-frames-content.spec.ts` → `poster-frame-sizes` "P1 live" (step 1 with the link) and "F1 to F7, P1 and G1 are live" (seven cards);
  - `e2e/frame-mockup-content.spec.ts` → `frame-mockup` "F1 to F7, P1 and G1 are live" (eight cards);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1 and the company pages" (42 URLs).

  Verify they pass.

## 6. Gate

- [x] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 6.2 Run the SEO guide's pre-publish checklist for P1 on the checks that can run before go-live (1–14 on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test, URL Inspection) as backlog items gated on DNS, as BL-123 to BL-125 did for F6.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Delete BL-74 in the same PR; reword BL-128 to say P1 is covered.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/poster-sizes/spec.md`. Add the `poster-sizes` row to `openspec/specs/README.md`: `apps/web/src/app/poster-sizes/**, apps/web/src/components/poster-sizes/**`.
- Update the Tracker: set T9 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
