# Tasks

Branch `t20-canvas-sizes`. Tests come before code and cite the scenario at its permanent path, `{@link openspec/specs/<capability>/spec.md#<anchor>}`. The design is canvas version 1798657030-316b with the differences recorded in CLAUDE.md; numbers come from the engine, never from the canvas. Read the bundled Next.js docs in `node_modules/next/dist/docs/` before the page and image files.

## 1. Set-up

- [x] 1.1 The owner's yes to the six items is recorded in proposal.md (2026-12-31); confirm that `pnpm test` is green on the branch before the first edit
- [ ] 1.2 Collect all visitor-facing text (page copy, widget sentences, questions, labels, names for screen readers) from the canvas with proposal item 5 applied, and run `humanizer:humanizer` over it; title, `h1` and description stay verbatim, every number and keyword stays, and any change of meaning goes to the owner. Done when the specs' quoted sentences match the final text (`/opsx:update` if one changed)

## 2. Widget logic

- [ ] 2.1 `components/canvas-sizes/state.ts` (reducer, `INITIAL`, `view`), unit tests first: each action, tabs keeping their picks, a forced and a released orientation, squares, group following the size
- [ ] 2.2 `copy.ts`, unit tests first: result, hanging height, too-tall lines, captions, print file and depth lines in both units, checked against the spec's numbers for 24x36, 40x60, 16x24, 10F, 10P and 80P
- [ ] 2.3 `query.ts`, unit tests first: write and read of both forms, a missing or unknown size or depth, other keys left alone

## 3. Widget

- [ ] 3.1 `SegmentedControl`: `value` may be `null`; a new unit test shows no option checked with both disabled, and the existing tests pass unedited
- [ ] 3.2 `canvas-wall.tsx` and the corner drawing, unit tests first: true scale for all 86 sizes against each reference, labels inside the visible stage, the drawing's name, the turn button present only when the canvas can turn
- [ ] 3.3 `canvas-sizes.tsx` and `canvas-sizes.css`: both tabs, all controls, the address effect with the `seen` ref; unit tests cover the server HTML's default state and the DOM order of depth before print file

## 4. The page

- [ ] 4.1 `site-map.ts` and `seo.ts`: the optional page list, then C1 live with the guide's values and the ship date; the approved unit test edits (`site-map.test.ts`, `seo.test.ts`) pass
- [ ] 4.2 `e2e/canvas-sizes-content.spec.ts` first (outline, answer, chart, French table, cards, depth, painting, questions, links, head, social image), then `app/canvas-sizes/page.tsx` until it passes
- [ ] 4.3 `opengraph-image.tsx`: 1200 × 630, under 300 KB, checked by the content e2e and by eye
- [ ] 4.4 `e2e/canvas-sizes.spec.ts`: picks, groups on a phone, turning, too tall, squares, depth, every address scenario, Back, keyboard, the first screen at 390 × 664, no side scroll at 320, 390, 768, 1024 and 1280 px in both units
- [ ] 4.5 Add C1's two tables to `e2e/table-spill.spec.ts` and `e2e/table-phone.spec.ts`; both pass

## 5. Header and other pages

- [ ] 5.1 `site-header.tsx`, `hub-nav.tsx`: the `one-row` variant and the link padding, with `e2e/shell.spec.ts` (approved edit, plus the two new scenarios) and `e2e/photo-prints-content.spec.ts` (approved edit) written first; open all 28 versions of X1's page once at 1120 px and confirm that no link is cut off
- [ ] 5.2 The approved edits in `e2e/seo-home.spec.ts`, `e2e/frame-chart-content.spec.ts`, `e2e/frames-on-wall-content.spec.ts` and `e2e/art-prints-content.spec.ts`, each citing its new scenario; all pass

## 6. Gate

- [ ] 6.1 `pnpm fix`, `pnpm test`, `pnpm build`, the full e2e suite and `openspec validate --all --no-interactive` are green
- [ ] 6.2 Compare screenshots at 1280 and 390 px with the canvas boards, both tabs, both units, 40x60 above the sofa and a square; look at 320, 768 and 1024 px, which the canvas does not draw, and at the header at 600, 1024, 1119 and 1120 px. Differences other than the approved ones are fixed
- [ ] 6.3 Pass the SEO guide's pre-publish checklist for C1, and note the result in the PR text

## Workflow follow-up

- Phase review with the `phase-review` skill in a fresh `general-purpose` subagent; fix its findings and log the rest in `docs/backlog.md`, together with a post-launch check for C1 (preview card, Rich Results Test, Search Console), as for Q1 to Q3.
- `/opsx:archive`, then by hand: Public Interface, Behavior and Edge Cases in `openspec/specs/canvas-sizes/spec.md`; when the hub links join the logo's row, corrected in the Behavior of `dpi-checker` and added to that of `site-shell`; the README row `canvas-sizes` for `apps/web/src/app/canvas-sizes/**` and `apps/web/src/components/canvas-sizes/**`.
- Tracker: T20 `Done`, with a log line.
- Push, open the PR to `main`, and turn on auto-merge with a merge commit.
