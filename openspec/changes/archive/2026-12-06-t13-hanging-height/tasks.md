# Tasks

Branch `t13-hanging-height`, cut from `main` after the engine PR (#64) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved G3 canvas (CLAUDE.md "Design source") is the reference for layout and copy: Main and Phone390 are the page, PhoneFirst the phone's first screen, Hang the widget and its drawing, the St- boards the answered states, NoNail, NoAnswer and Ceiling the messages, PhoneTabs the phone groups. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved by the owner 2026-12-06 (all items as listed); `pnpm test` green on the branch before any edit (611 passed). Before any edit, verify `pnpm test` is green on the branch.
  - Editing the existing tests named in the proposal's Impact (only those may change): `e2e/gallery-wall-content.spec.ts`, `e2e/frames-on-wall-content.spec.ts` and `e2e/gallery-ideas-content.spec.ts` ("links only to live pages" in each), and `e2e/seo-home.spec.ts` (45 URLs). Any other test that fails when G3 goes live goes to the owner before it is edited.
  - The off-canvas items: Related tools (Frames: F2, then Gallery wall: G1, G2 and the extension page); cm without a trailing .0 and inches with eighth glyphs; the inset line "The inset must be more than 0 and less than half the width"; the sofa figure's label "16x20 frame at true scale above a three-seat sofa"; the source line's names; the social image and its alt.

## 2. State and words (`components/hanging-height/state.ts`, `answer.ts`)

- [x] 2.1 Write `state.test.ts`: `INITIAL`; `type` clears that field's `exact`; `chip` writes 34 or 48 in the shown unit; `unit` in → cm → in restores "22" and "2" and leaves empty and unreadable fields as typed; switching spot, hanger and ceiling keeps every field; the reads (empty, bad, inches, cm, "22 1/2", "22½"). Implement `state.ts` (design decision 1). Verify the tests pass.
- [x] 2.2 Write `answer.test.ts`, pinning in both units every string in the spec's widget scenarios: the default (pending, four rows, label, caption with the width sentence); open wall, sofa, headboard and 30 in furniture answers and rows; the D-rings answer; every no-nail line in the spec's table and which field is invalid; every no-answer line with the floor's 1 in and the ceiling's 98 in; the tight line and the 9 ft room; the tab values; "68¼ in" and "193 cm"; the furniture name and chip test at 34, 48 and 30. Then the copy numbers: the answer paragraph's 57 in, both formulas with their cm sums equal to the engine's nail in cm, the sofa, bed, ceiling, mirror (42 to 72 in) and D-ring numbers. Implement `answer.ts` (design decision 2) on the engine's functions. Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Write a markup test (`renderToStaticMarkup`) of `HangScene`: the default (a 168 × 100 `viewBox`, the dashed 57 in line, a 22 in frame 18 in wide with its bottom at 46, the "Centre 57 in", "Top 68 in", "Bottom 46 in", "8 ft ceiling" and "57 in centre line" pills in both units, the label); the sofa at 34 in with the "8 in" mark and no 57 in line; the bed at 48 in; two D-rings with two nails and "12 in apart"; a 9 ft `viewBox` 112 tall; the dashed outline for a ceiling refusal and the "An empty wall, floor to ceiling" label. Build `hang-scene.tsx` (design decision 3). Verify the test passes.
- [x] 3.2 Write a markup test of the widget's server render: the title, the checked "On an open wall", "One hook or wire" and "8 ft", the Height field "22" with the `.wf-num` wrapper, the empty Width with "Optional" and empty Drop, the pending answer and its four rows, the `aria-live="polite"` region, the four tab buttons with "Hanger" expanded, the caption. Build `hanging-height.tsx` (design decision 4). Verify the test passes.
- [x] 3.3 Verify with DOM tests: typing a 2 in drop gives "66 in"; "Above furniture" shows the field at 34 with "Sofa" pressed and "62 in"; "Headboard" gives "76 in"; back to the wall keeps "22" and "2"; "Two D-rings" with 26, 20, 3 and 4 gives "Both nails at" "67 in"; "abc" in Height gives the alert and `aria-invalid`; a 22 in drop marks Drop invalid; the 9 ft chip clears the tight warning and keeps the nail; pressing "Where" expands it and collapses "Hanger".
- [x] 3.4 Add `e2e/hanging-height.spec.ts`:
  - at 1280 × 800: the Height field left of the drawing, all four groups shown, no tab buttons; type a 2 in drop and read "66 in";
  - at 390 × 844: the drawing above the tabs, "Hanger" open reading "2 in drop", the answer below the Drop field, "Where" opens the place switch, no element wider than 390 px and no horizontal scroll;
  - in cm: the fields read "55.9" and "5.1", the answer "167.6 cm", the rows and pills in cm, back to inches "22" and "2";
  - a stored cm: the pending marker before scripts and gone once Height reads "55.9";
  - the first screen at 390 × 844 (`h1`, answer paragraph, widget title, top of the drawing).

  Write the widget CSS. Verify the tests pass.

## 4. The page (`app/how-high-to-hang-pictures/`)

- [x] 4.1 Set G3 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Verify `checkSiteMap` passes (title 58 characters with the suffix, description 142).
- [x] 4.2 Add `e2e/hanging-height-content.spec.ts`:
  - the outline, the `h3`s and the answer paragraph;
  - the widget's server render;
  - the steps (`ol` of four, step 3's keyword, the F2 link) and both formulas in both units with the 60 in and 8 to 10 in sentence;
  - the common cases' numbers, the sofa figure's label and caption, the planner link;
  - every `role="img"` label, all different;
  - the five questions, the first open, the mirror answer, no G1 or F2 question, and the source line with its five names and "December 2026";
  - Related tools (Frames: `/frame-sizes-on-wall`; Gallery wall: `/gallery-wall-planner`, `/gallery-wall-ideas`, `/extensions/gallery-wall-layout-generator`), no G4 link, no `#` href;
  - title, description, canonical and `og:image:alt`;
  - the breadcrumbs Home › Gallery wall › How high to hang pictures with one three-item `BreadcrumbList` and no `FAQPage` or `HowTo`;
  - the header's "Gallery wall" link with `aria-current="page"`.

  Build `page.tsx` and `hanging-height.css` with the answer, steps, formulas, common cases and figure, questions, source line and Related tools (design decision 5). Verify the tests pass, and that `e2e/updated-line.spec.ts`, `e2e/seo-pages.spec.ts` (three in-links), the shell's 320 px and accessibility checks pass on `/how-high-to-hang-pictures`.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 6). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [x] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, steps, formula notes, common cases, the figure's caption, FAQ answers, the source line, the widget's legends, labels, hints, answer lines, no-nail and no-answer lines, the tight line, tab names, the caption, every `aria-label` and the social image's alt. Keep every size, fact and SEO-guide keyword; leave the title, `h1`, description and the keyword headings and questions (the widget's title, the formula and common cases `h2`s, "How high above the couch to hang pictures", "How high to hang artwork and paintings", the four "How high to hang …?" questions, step 3's "How high over a couch to hang a picture", the figure caption's "How high to hang pictures over a sofa") verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 5. Other pages (BL-175 and approved test edits only)

- [x] 5.1 Replace `GAP_TOP = 10` in `app/gallery-wall-planner/page.tsx` and `app/frame-sizes-on-wall/page.tsx` with `ABOVE_FURNITURE.max` (BL-175). Verify their content e2e pass unchanged, and delete BL-175 from `docs/backlog.md`.
- [x] 5.2 Re-point the approved tests to their new scenarios, each adding only G3:
  - `e2e/gallery-wall-content.spec.ts` → `gallery-wall-planner` "The planner with F1, F2, G1, G2 and G3 live" (the Gallery wall group adds `/how-high-to-hang-pictures` after `/gallery-wall-ideas`; the Height rule and the question link G3);
  - `e2e/frames-on-wall-content.spec.ts` → `frames-on-wall` "F1 to F7, P1, P2, G1, G2, G3 and X1 are live" (Related tools unchanged; the Height rule and the question link G3);
  - `e2e/gallery-ideas-content.spec.ts` → `gallery-wall-ideas` "F1 to F7, P1, P2, G1, G2 and G3 are live" (the Gallery wall group adds `/how-high-to-hang-pictures` after the planner);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, G2, G3 and the company pages" (45 URLs, `/how-high-to-hang-pictures` among them).

  Verify they pass.

## 6. Gate

- [x] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [x] 6.2 Run the SEO guide's pre-publish checklist for G3 on the checks that can run before go-live (1–14 on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test, URL Inspection) as one backlog item gated on the deploy, as BL-167 did for G2.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Add `apps/web/src/components/hanging-height/hang-scene.tsx` to BL-51's refs.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/hanging-height/spec.md`. Add the `hanging-height` row to `openspec/specs/README.md`: `apps/web/src/app/how-high-to-hang-pictures/**, apps/web/src/components/hanging-height/**`.
- Update the Tracker: set T13 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added and BL-175 removed, and turn on auto-merge with a merge commit.
