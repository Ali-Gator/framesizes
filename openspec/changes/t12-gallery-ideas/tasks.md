# Tasks

Branch `t12-gallery-ideas`, cut from `main` after the engine PR (#59) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved G2 canvas (CLAUDE.md "Design source") is the reference for layout and copy: Main and Phone390 are the page, PhoneFirst the phone's first screen, Widget the widget, Scene the drawing, the W- and Sizes boards the states, PhoneStairs the 16-step flight. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved 2026-12-04, all items: the planner link wording, the two test edits, Related tools, cm without a trailing .0, the picture labels, the widget after the answer with a guide note, the placeholders, the social image and its alt. Before any edit, verify `pnpm test` is green on the branch.
  - The planner link's wording: "Plan your own in the planner" and the hint "Start from a template, move the frames, try your own wall photo and get the nail marks." (proposal, "Hand-off"). If it changes, update the spec's planner-link scenario with it.
  - Editing the existing tests named in the proposal's Impact (only those may change): `e2e/gallery-wall-content.spec.ts` ("links only to live pages") and `e2e/seo-home.spec.ts` (44 URLs). Any other test that fails when G2 goes live goes to the owner before it is edited.
  - The off-canvas items: Related tools (Frames: F1, then Gallery wall: G1 and the extension page), cm without a trailing .0, the picture labels, the widget right after the answer with a G2 note in the SEO guide's outline, the placeholders, the social image and its alt.

## 2. Words (`components/gallery-ideas/answer.ts`)

- [x] 2.1 Write `answer.test.ts`, pinning in both units every string in the spec's chip, readout, card, not-fit, label, caption, bed table and unit scenarios: the four rooms' size chips and size questions; `pickRoom` and `pickSize` (stairs opens on Climbing row of four in 18x24; queen Grid of six then king gives Row of three in 11x14) and that every one of the twelve sizes offers an idea; the readout for the three-seat sofa's three ideas, the 65 in TV's two, a bed's "Above the headboard", and 14 steps' Climbing row of five and Climbing pairs; the cards for the three-seat sofa, the 65 in TV and 14 steps; the five not-fit cases and no line for every other size; every label on the page and that they are unique; the room sections' captions; the bed table's nine cells; the copy numbers (the answer, the loveseat sentence, the stair sentence, the family grid, the TV column, the mirror). Implement `answer.ts` (design decisions 1 and 2) on the engine's functions. Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Write a markup test (`renderToStaticMarkup`) of `RoomScene`: the default (three 18 × 22 in frames at the engine's rects with 1 in art insets, the 84 in sofa, marks "60 in" and "8 in" in both units, the label), the 65 in TV beside (a 56.7 × 31.9 in screen centred at 42 in, two columns, the "3 in" mark), 14 steps' row of five (14 nosings, the dashed nosing line, the "57 in" mark on the middle frame), a 16-step `viewBox` that holds the whole flight and group, and a `decorative` thumb (`aria-hidden`, no marks). Build `room-scene.tsx` (design decision 3). Verify the test passes.
- [x] 3.2 Write a markup test of the widget's server render: the title "Gallery wall layout ideas that fit", the room and size groups with only "Living room" and the three-seat sofa pressed, the drawing's label, the readout, the legend "3 · Ideas that fit (3 of 4)" with Row of three checked, the Grid of nine line, the planner link to `/gallery-wall-planner` with no query, and the foot line. Build `gallery-ideas.tsx` (design decision 4). Verify the test passes.
- [x] 3.3 Verify with DOM tests: picking "Staircase" presses "14 steps" and checks Climbing row of four; picking Bedroom, Grid of six, then King bed checks Row of three and removes the Grid of six card while two not-fit lines show; picking a card changes the drawing's label and the readout; the readout region is `aria-live="polite"`.
- [x] 3.4 Add `e2e/gallery-ideas.spec.ts`:
  - at 1280 × 800: the size chips right of the room chips, the cards right of the drawing; pick the 65 in TV and read the readout;
  - at 390 × 844 with 16 steps and Climbing row of five: the cards under the readout, the flight inside the card, no horizontal page scroll;
  - in cm: the readout, the drawing's marks and the foot line read the spec's cm strings.

  Write the widget CSS. Verify the tests pass.

## 4. The page (`app/gallery-wall-ideas/`)

- [x] 4.1 Set G2 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Verify `checkSiteMap` passes (title 58 characters with the suffix, description 138).
- [x] 4.2 Add `e2e/gallery-ideas-content.spec.ts`:
  - the outline, the `h3`s and the answer paragraph with its `/` link;
  - the widget's server render;
  - each room section's pictures and captions, the living room's and the staircase's sentences;
  - every `role="img"` label, all different, the family figure's own;
  - the bed table's title, note and nine cells, and at 1280 × 800 in inches and in cm no cell wider than its box and no sideways scroll (BL-128 for G2);
  - the family photo and other rooms copy with their links;
  - the five questions, the first open, the TV and mirror answers, and the source line with "December 2026";
  - Related tools (Frames: `/`; Gallery wall: `/gallery-wall-planner`, `/extensions/gallery-wall-layout-generator`), no G3 or G4 link, no `#` href;
  - title, description, canonical and `og:image:alt`;
  - the breadcrumbs Home › Gallery wall › Gallery wall ideas with one three-item `BreadcrumbList` and no `FAQPage` or `HowTo`;
  - the header's "Gallery wall" link with `aria-current="page"`;
  - the first screen at 390 × 844.

  Build `page.tsx` and `gallery-ideas.css` with the answer, the room sections, the bed table, the family photo and other rooms copy, the questions, the source line and Related tools (design decision 5). Verify the tests pass, and that `e2e/updated-line.spec.ts`, the shell's 320 px and accessibility checks pass on `/gallery-wall-ideas`.

- [ ] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 6). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB.
- [ ] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the answer paragraph, section copy, captions, the bed table's title and note, the other rooms' text, FAQ answers, the source line, the widget's group labels, readout labels, fit lines, not-fit lines, planner link and hint, foot line, every `aria-label` and the social image's alt. Keep every size, share, fact and SEO-guide keyword; leave the title, `h1`, description and the keyword headings and question ("Gallery wall layout ideas that fit", the room `h2`s, "Family photo gallery wall", "Gallery wall above bed, by bed size", the three other-room `h3`s, "Can I make a mirror gallery wall?") verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios it touches are updated with it. Verify the unit, DOM and content tests still pass.

## 5. Live-page counts elsewhere (approved test edits only)

- [x] 5.1 Re-point the approved tests to their new scenarios, each adding only G2:
  - `e2e/gallery-wall-content.spec.ts` → `gallery-wall-planner` "The planner with F1, F2, G1 and G2 live" (Gallery wall: `/gallery-wall-ideas`, then the extension page);
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, G2 and the company pages" (44 URLs, `/gallery-wall-ideas` among them).

  Verify they pass.

## 6. Gate

- [ ] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [ ] 6.2 Run the SEO guide's pre-publish checklist for G2 on the checks that can run before go-live (1–14 on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test, URL Inspection) as backlog items gated on the deploy, as BL-152 and BL-159 did for P1 and P2. Add a G2 note to the guide's "Ideas and guide" outline (widget after the answer, canvas Q3 A).

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Reword BL-128 to say P1, P2 and G2 are covered; add `apps/web/src/components/gallery-ideas/room-scene.tsx` to BL-51's refs.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/gallery-wall-ideas/spec.md`. Add the `gallery-wall-ideas` row to `openspec/specs/README.md`: `apps/web/src/app/gallery-wall-ideas/**, apps/web/src/components/gallery-ideas/**`.
- Update the Tracker: set T12 to Done, add a Log line, and add a row for opening G2's ideas in G1 (bed, TV and stair scenes, a Grid of six, the climbing templates, reading `?room&size&layout`).
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
