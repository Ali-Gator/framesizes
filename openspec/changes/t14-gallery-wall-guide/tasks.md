# Tasks

Branch `t14-gallery-wall-guide`, cut from `main`. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. The approved G4 canvas (CLAUDE.md "Design source") is the reference for layout and copy: Main and Phone390 are the page, PhoneFirst the phone's first screen, Mini the mini planner, Wall and Closeup the drawings, the M- and Tpl boards the states, Steps the labels. Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for these, and record the date here. Approved 2026-12-11, all items: the byline's date, step 4 and 6 labels without lengths, cm without a trailing .0, Grid of nine at 40%, Related tools grouped by hub, the social image and its alt, the placeholders, the SEO guide note, and the four test edits. Before any edit, verify `pnpm test` is green on the branch (this check closes the task).
  - The off-canvas items in the proposal: the byline's date (site format, the page's only "Updated" date, nothing at the end of `main`); step 4 and 6 labels without lengths; cm without a trailing .0; Grid of nine at 2 in is 40%; Related tools grouped by hub; the social image and its alt; the placeholders; a G4 note in the SEO guide's outline.
  - Editing the existing tests named in the proposal's Impact (only those may change): the "links only to live pages" tests in `e2e/gallery-wall-content.spec.ts`, `e2e/gallery-ideas-content.spec.ts` and `e2e/hanging-height-content.spec.ts`, and the sitemap count in `e2e/seo-home.spec.ts` (46 URLs). Any other test that fails when G4 goes live goes to the owner before it is edited.

## 2. Site support for guides

- [x] 2.1 Write unit tests in `apps/web/src/lib/__tests__/`: `checkSiteMap` reports a live `/guides/` page without `published` or with `published` after `lastModified`; `pageMetadata` of a page with `published` gives `openGraph.type` "article" with both times, and of G3 "website" with none; `articleJsonLd(G4)` gives the spec's `headline`, `image`, dates, `author` and `publisher`. Add `published` to `PageSeo`, the check, the `headTags` branch and `articleJsonLd` (design decision 6). Verify the tests pass.
- [ ] 2.2 Write markup tests: `UpdatedLine inline` renders `<span>Updated <time …></span>` with the long date; `WidgetCard level={3}` renders its title as an `h3`, and the default stays `h2`. Add both props. Verify the tests pass and no existing test changes.

## 3. Words and picks (`components/gallery-guide/`)

- [x] 3.1 Write `picks.test.ts`: `readPicks` for no query, the spec's `two-rows`/`open`/`2`, and an unknown `layout=spiral` (that pick only falls back); `writePicks` gives `""` for the default and the spec's query otherwise. Implement `picks.ts` (design decision 1). Verify the tests pass.
- [x] 3.2 Write `answer.test.ts`, pinning in both units every string in the spec's mini planner, readout, small-layout, unit, step-number and label scenarios: the five templates' frames labels; the readout for the default, Two rows on the open wall at 2 in, and the default at 2 in; the fit line for Grid of four at 3 in (small) and Row of three at 2 in (51%, not small); every template's width, height, bottom, top and share at both gaps and both spots, matching the prompt's engine table (Grid of nine at 2 in is 40%); the drawing label in both units; the cm strings ("116.8 × 68.6 cm", "160 cm", "Above a 213.4 cm sofa"); the step numbers; the six step labels, all different. Implement `answer.ts` (design decision 2). Verify the tests pass.

## 4. The page and its widget

- [ ] 4.1 Write a markup test (`renderToStaticMarkup`) of `GuideScene`: the default (five frames at the engine's rects with 1 in art insets, the 84 in sofa, marks "46 in", "27 in", "8 in" and "42 in" in both units, the label), the open wall (no sofa, lamp and plant kept, the dashed 57 in line, the "57 in" mark), and each `art` (measure without frames and with the 56 in box; paper with five templates and hook dots; height with the 42 in tape and the 57 in line; level with the 18x24 framed and four papers). Then of `Closeup` for steps 2 and 4. Build `guide-scene.tsx` and `closeup.tsx` (design decision 4). Verify the tests pass.
- [ ] 4.2 Write a markup test of the mini planner's server render and DOM tests: the `h3` title, "One big, two on each side" checked, "Above an 84 in sofa" and "3 in" picked, the drawing's label, the readout, the planner link to `/gallery-wall-planner` with the hint, and the foot line; picking "Two rows", "Open wall" and "2 in" updates the readout and the label and calls `replaceSearch` with the spec's query; picking "Grid of four" shows the small line; the readout region is `aria-live="polite"`. Build `mini-planner.tsx` and its CSS (design decision 3). Verify the tests pass.
- [ ] 4.3 Set G4 live in `site-map.ts` with the SEO guide's title, `h1` and description, `published` and `lastModified` set to the merge date. Verify `checkSiteMap` passes (title 54 characters, description 147). Build `page.tsx` and `guide.css` with the byline, the answer, the seven steps with their drawings and captions, the questions and the follow-up line and Related tools (design decision 5). Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`) with `ogFonts` (design decision 7); verify `pnpm build` prerenders it at 1200 × 630, under 300 KB, and that `absoluteUrl(path + "/opengraph-image")` answers 200, or switch `articleJsonLd` to the built `og:image` URL.
- [ ] 4.4 Run `humanizer:humanizer` over all new visitor-facing text: the byline, the answer, the step paragraphs, the `dl` terms, the captions, the FAQ answers, the follow-up line, the mini planner's group labels, readout labels, fit lines, note, planner link and hint, foot line, every `aria-label` and the social image's alt. Keep every size, share, fact and SEO-guide keyword; leave the title, `h1`, description, the step `h2`s, the Questions `h2`, the four questions and the two keyword captions' keyword phrases verbatim. A rewording that changes what the canvas says goes to the owner, and the spec scenarios it touches are updated with it. Verify the unit and DOM tests still pass.
- [ ] 4.5 Add `e2e/gallery-guide-content.spec.ts`:
  - the outline, the step ids and numbers, the byline and the answer paragraph;
  - the steps' numbers in both units and their links (each frame size to `/`, "frame size chart", the planner, the ideas page, how high to hang pictures);
  - every `role="img"` label, all different, and the two keyword captions;
  - the mini planner's server render;
  - the four questions, the first open, the frames answer's links and the follow-up line;
  - Related tools (Frames: `/`; Gallery wall: `/gallery-wall-planner`, `/gallery-wall-ideas`, `/how-high-to-hang-pictures`, `/extensions/gallery-wall-layout-generator`), no `#` href;
  - title, description, canonical (also with the query), `og:type` "article", the two `article:` times, `og:image` and its alt, the image's size and type;
  - one three-item `BreadcrumbList` and one `Article` with the spec's values and an image URL that answers 200, no `FAQPage` or `HowTo`;
  - the header's "Gallery wall" link with `aria-current="page"`;
  - the first screen at 390 × 844.

  Verify the tests pass, and that `e2e/updated-line.spec.ts`, the three-content-links check, and the shell's 320 px and accessibility checks pass on G4.

- [ ] 4.6 Add `e2e/gallery-guide.spec.ts`:
  - at 1280 × 800: the readout right of the drawing, the two option groups side by side; pick Two rows, Open wall, 2 in and read the readout and the address (`?layout=two-rows&spot=open&gap=2`, history length unchanged);
  - back from the planner: pick, follow "Open in the planner", go back, and the picks are shown;
  - `?layout=spiral&spot=open&gap=2` opens on One big, two on each side, Open wall, 2 in;
  - at 390 × 844: the cards wrap onto two rows, the drawing and readout stack, no horizontal page scroll;
  - in cm: the readout, the marks, the label and the foot line read the spec's cm strings, and step 1 reads "160 cm".

  Verify the tests pass.

## 5. Live-page counts elsewhere and BL-165

- [ ] 5.1 Re-point the approved tests to their new scenarios, each adding only G4:
  - `e2e/gallery-wall-content.spec.ts` → `gallery-wall-planner` "The planner with F1, F2 and G1 to G4 live";
  - `e2e/gallery-ideas-content.spec.ts` → `gallery-wall-ideas` "F1 to F7, P1, P2 and G1 to G4 are live";
  - `e2e/hanging-height-content.spec.ts` → `hanging-height` "F1 to F7, P1, P2 and G1 to G4 are live";
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, G2, G3, G4 and the company pages" (46 URLs, `/guides/how-to-make-a-gallery-wall` among them).

  Verify they pass.

- [ ] 5.2 BL-165: G1's `TWO_THIRDS` and `templateTable`'s `fits` read `FIT.target` (design decision 9). Verify G1's unit and e2e tests pass unchanged, and delete BL-165 from `docs/backlog.md`.

## 6. Gate

- [ ] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build` and `openspec validate --all --no-interactive`. Verify each is green.
- [ ] 6.2 Run the SEO guide's pre-publish checklist for G4 on the checks that can run before go-live (on the built HTML). Log the ones that need the live URL (preview card, Rich Results Test for `Article`, URL Inspection) as backlog items gated on the deploy, as BL-152 and BL-159 did for P1 and P2. Add a G4 note to the guide's "Ideas and guide" outline (the mini planner inside step 3, canvas Q1 A).

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`. Add `apps/web/src/components/gallery-guide/guide-scene.tsx` to BL-51's refs.
- `/opsx:archive`. Re-add Public Interface, Behavior and Edge Cases to `openspec/specs/gallery-wall-guide/spec.md`. Add the `gallery-wall-guide` row to `openspec/specs/README.md`: `apps/web/src/app/guides/how-to-make-a-gallery-wall/**, apps/web/src/components/gallery-guide/**`.
- Update the Tracker: set T14 to Done and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
