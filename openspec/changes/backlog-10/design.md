# Design

## Context

On 2026-12-03 the owner asked to close the small check items and to pick up to nine fixes. Eight read-only investigators triaged the nine fixes; BL-138 and BL-110 shared one. The check items were run in this session against production, with the owner's signed-in Chrome, Search Console and a DevTools browser.

| Id                                             | Lane   | Why                                                                                                                      |
| ---------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| BL-160                                         | B      | Real: the strip is drawn from ½ in to 4 in (3½ in), but the readout and print note say "4 in". The fix is a copy choice. |
| BL-136                                         | B      | Real, cm only: the card shows the matched 5x7 mat's 4.4 cm, not the 4.5 cm typed. A product choice; no test edit.        |
| BL-137                                         | A      | Real, in both units: `swap` writes the carry as rounded text and clears `exact`. One reducer change.                     |
| BL-139                                         | A      | Real: one container-query cutoff (51 px) sized for "Poster" hides "Print". CSS only.                                     |
| BL-150                                         | B      | Approved canvas; two existing e2e tests change.                                                                          |
| BL-138                                         | A      | Real: `setField` drops `exact` even when the value does not change. One guard.                                           |
| BL-110                                         | A      | Duplication only: the two splits give the same result for every input today. A preventive refactor.                      |
| BL-151                                         | B      | Approved canvas; one existing e2e test changes.                                                                          |
| BL-155                                         | B      | Latent: fails only on a recheck day east of UTC. Two existing tests change.                                              |
| BL-153, BL-154, BL-157, BL-158, BL-101         | retire | Passed on production on 2026-12-03 (evidence below).                                                                     |
| BL-109, BL-114, BL-125, BL-134, BL-152, BL-159 | D      | All six URLs are "unknown to Google" today. The owner submits the sitemap.                                               |
| BL-100, BL-102, BL-135, BL-161                 | D      | Need a fresh store install, Chrome in another language, an iPhone or Safari.                                             |

## Check evidence (retire members)

All run on 2026-12-03 against `https://framesizes.app`.

- **BL-153, BL-157 (preview cards).** The `og:image` URL in each page's HTML (`/poster-sizes/opengraph-image?a9f82471b709e03d`, `/poster-board-sizes/opengraph-image?bf06aa49628bf65f`) was fetched directly: 1200 × 630 PNG, `og:image:width/height/type/alt` set. P1 shows 24x36 and 18x24 at one scale. P2 shows eight board outlines at one scale with 48x36, 22x28 and 14x22 labelled. Not pasted into a chat app; the image and its tags are what a preview reads.
- **BL-154, BL-158 (Rich Results Test).** Google's Rich Results Test on each live URL: "Crawled successfully", "1 valid item detected", Breadcrumbs valid. P2's `BreadcrumbList` is Home › Posters › Poster board sizes.
- **BL-101 (G1 extension section).**
  - The owner's Chrome, with the store extension installed, at 1440 px: the section is 240 px tall, and "You have it. Click its button in Chrome's toolbar…" is visible where "Add to Chrome" sits, which is hidden.
  - A DevTools Chrome with no extension, also at 1440 px: the section is also 240 px tall, with "Add to Chrome" visible and "You have it" hidden.
  - A DevTools Chrome emulating a 390 × 844 touch phone with an Android user agent: "Chrome on phones doesn't run extensions. Open this page on a computer to add it." is visible, and "Add to Chrome" is hidden.
  - The phone was emulated, not a real device.
- **Search Console, for the parked URL Inspection items.** F4, F5, F6, F7, P1 and P2 all read "URL is unknown to Google", with no referring sitemap and no referring page. Sitemaps shows none submitted. Live `robots.txt` names `https://framesizes.app/sitemap.xml`, which returns 200 with 43 URLs. The owner chose to submit it themselves. Page indexing lists one 404, the literal `https://framesizes.app/*`. That is the extension manifest's match pattern. None of the 43 sitemap pages contains it, so nothing on the site needs fixing.

## Members

**BL-160.** Copy only, in the readout, the print note and three page sentences (Decision 1).

- Files:
  - `components/poster-board-sizes/answer.ts`: `stripText`, `stripNote` and `printText().grid`.
  - `poster-board-sizes.tsx`: the Title strip fact, if its label wraps the value.
  - `app/poster-board-sizes/page.tsx:205, 225-226, 268-269`.
- Unchanged: `board-drawing.tsx`, `print-sheet.tsx` geometry and `packages/sizes/src/poster-board.ts`.
- The permanent spec's Edge Cases line "The title strip is drawn from ½ in to 4 in under a "4 in" label (BL-160)" becomes "The title strip is drawn from ½ in to 4 in, inside the top 4 in that the readout and the printout name."

**BL-136.** No code change (Decision 2). A new unit test in `components/frame-mat/__tests__/answer.test.ts` pins the 20.3 × 25.4 cm / 4.5 cm card. The permanent spec's Edge Cases line at `frame-mat-calculator/spec.md:99` drops "(BL-136)" and stays otherwise. Probe on `8ddcb2b`: the card reads "A 5x7 print fits.", "Mat border 4.4 cm all round." and "An 8x10 frame is sold with this mat pre-cut."

**BL-137.**

- The change: in `components/frame-mat/state.ts` `swap`, carry branch, after `forget(state, ["w", "h"])`, set `exact.w`/`exact.h` to `carry.w`/`carry.h` and keep `exact.m`. `type`, `preset` and `reset` still clear it.
- Doc comments: update the `exact` docstring (`state.ts:30-31`), the Public Interface comment on `exact` (`frame-mat-calculator/spec.md:28`, "kept by a unit switch or a Reverse carry until the field changes") and the Edge Cases line `:101` (drop "Reverse" from what drops the kept length).
- Shipped decision reversed: backlog-8 (BL-126, `archive/2026-11-27-backlog-8/design.md`) made `swap` clear `exact` on purpose. That was before anyone saw that the carried text is rounded.
- Probe on `8ddcb2b`:
  - A 27.9 × 34.6 cm frame with a 5 cm border, reversed, writes "19.2" and "25.9", and answers "Use an 11x14 frame." from that text.
  - With the exact carry, the answer is "Your frame: 11 × 13⅝ in. Not a standard size.", 0.378 in from 11x14.
  - An inch case shows the same: an 11.38 × 14 in frame with a 2 in border.

**BL-139.**

- The change, in `app/frame-mat-calculator/frame-mat.css:494-499`: the shared `@container (max-width: 51px) or (max-height: 17px)` rule hides `.mt-art`. Its width cutoff drops to one sized for "Print": about 36 px, with a margin for Linux fonts in CI. A `.pf .mt-art` rule keeps 51 px for F6's "Poster". The 17 px height clause stays shared. Fix the comment.
- Why scope to `.pf`: F6's widget root carries `pf` and is the only place `PosterDrawing` renders. `MatDrawing` also renders on F5's page outside the widget (the formula figure), so F5's cutoff has to be the unscoped default.
- Test: one new e2e in `e2e/frame-mat.spec.ts`. Use an F5 input whose opening renders 36–51 px wide at 1280 and at 390 px, and check `labelInside` is true.
- No spec delta: the requirement already says "only where it fits across and down".

**BL-150.**

- The change, in `app/frame-mat-calculator/page.tsx:343-394`:
  - The 11x14 and 16x20 `article` cards keep their `h3` and value line, and replace their two prose lines with a table.
  - The table's columns are "Pre-cut mat" and "Mat cut to order, 2 in". The phone shows "Cut to order, 2 in": two spans, one hidden per breakpoint.
  - The rows are Frame, Mat border and Mat. Each cell has a main line and a muted sub-line, as on the canvas.
- The section line sits above the cases. The diploma card stays the last `article`.
- Numbers come from `matSizes`, `matBorders`, `preCutFrames` and `between()`, as now.
- Use `SizeTable` only if it renders the two-line cells and the row-header column; otherwise a plain `table` with `.f5-cmp` styles in `frame-mat.css`. Either way it must fit 390 px with no sideways scroll.
- Copy from the canvas, then `humanizer:humanizer` per CLAUDE.md. A rewording that changes what the canvas says goes to the owner.

**BL-138.** In `components/measure-frame/state.ts` `setField`: when every key in `next` equals the field's current value, return the state unchanged and keep `exact`. One guard covers `type`, `eighth` and `blur`. Update the doc comment at `:157`. Probe on `8ddcb2b`: from 41.6 × 50.8 cm (custom), a switch to in gives Width "16⅜", still custom. Pressing the lit ⅜ then answers 16x20.

**BL-110.**

- In `packages/sizes/src/units.ts`: add `eighthsOf(inches): { whole: number; eighths: number }`. `inEighths` uses it, and `packages/sizes/src/index.ts` exports it.
- F4's `toEighths` (`measure-frame/state.ts:71-76`) maps it to `{ text: String(whole), eighths }`.
- Every `inEighths` output stays byte-identical.
- Add `eighthsOf` to `size-engine` Public Interface (`spec.md:7-22`) directly, since that block is not a requirement.
- Correction to the bullet: the two copies cannot round apart today. Both give 8.9375 as 9 and 0, and 0.0625 as 0 and 1. The fix stops a future edit from splitting them.

**BL-151.**

- The change, in `app/how-big-is-8x10/page.tsx:59-90, 242-254`:
  - `THINGS` and the card loop give way to the section line, a table and the credit card sentence. The table's caption carries the "Sheet sizes" tag and the 8x10 column is highlighted, as on the canvas.
  - Every size uses `Both`/`U`, which already follows the unit before first paint. No client state.
  - "Frame it takes" names `8x10`, `8.5x11` and `A4` from the catalog. A link is optional and only to a live page.
- In `actual-size.css`: delete the dead `.f3-thing*` rules and add the table styles. The table must fit 390 px.
- Copy from the canvas, then `humanizer:humanizer`.
- Correction to the bullet: no unit or e2e test asserts the Letter, A4 or credit-card cards. The test that breaks is `e2e/actual-size-content.spec.ts`. Its `serverHtml` reads the first `table` in `main`, which becomes the new table.

**BL-155.** The `poster-sizes.test.ts` ("the chart's check record", `:183`) and `frames.test.ts` ("check record", `:200`) assertions compare `POSTER_CHECK.date` / `CHECK.date` as strings against local today as `YYYY-MM-DD`, the way `poster-board.test.ts:146-150` does. No spec delta: the scenarios already say "not in the future".

- Correction to the bullet: the catalog test has the same bug.
- A caveat to the fix: CI runs in UTC. An author east of UTC on a recheck day now passes locally, but CI can still fail the push until UTC midnight, as `poster-board.test.ts` already does.

## Decisions

### 1. BL-160: what the strip's 4 in means

The engine reserves the top 4 in of the centre panel for the title and starts pages 4½ in down. The drawing puts a strip from ½ in to 4 in inside that band.

The options were:

- (a) Say "top 4 in" in the readout, the print note and the page copy.
- (b) Draw the strip from the board's edge down to 4 in, losing the ½ in inset the canvas drew.
- (c) A true 4 in strip inset ½ in, with pages from 5 in. This changes the engine, the drawing and their tests.

(a) leaves the canvas and the engine as they are and agrees with the sentence already on the page, "Keep the top 4 in for the title". Recommendation: (a).

**Answer:** (a), say "top 4 in" (user, 2026-12-03). The option named the test edits, so the user approved them with this answer:

- the Title strip assertions in `answer.test.ts:196, 214` and the print-note assertions at `:252, 267`
- `print-sheet.test.tsx:33-34`
- `poster-board-sizes.test.tsx:89, 147, 156`
- the cm grid note in `e2e/poster-board-sizes.spec.ts:148`

The readout value is "Top 4 in" ("Top 10.2 cm"). The print note ends "title in the top 4 in" ("… 10.2 cm").

### 2. BL-136: which border the reverse card shows

The options were:

- (a) The matched print's own border.
- (b) Never less than the typed border.
- (c) The typed border, except when the card names the frame's own pre-cut mat.

In the example the card names the 8x10's own pre-cut 5x7 mat, which really is 1¾ in (4.4 cm). With (b) the card would call it 4.5 cm. The gap is at most ⅟₃₂ in and only shows in cm. Recommendation: (a).

**Answer:** (a), keep the matched mat's border (user, 2026-12-03). The scenario "A print bigger than the frame is not named" drops "and shows no border below the one typed", which read as a general rule; its test checks only that the 4x6 is not named. A new scenario pins the 4.5 cm case. No code change.

### 3. BL-150: existing test edits

`e2e/frame-mat-content.spec.ts`:

- "the 11x14 case" (`:182-187`) asserts the prose that the table replaces. It is rewritten against the table's cells, citing `#scenario-an-11x14-print`.
- The shared `rows` reader (`:70-75`) collects every `tbody tr` in `main`. It is limited to the formula section, so "the mat board sizes table" (`:171-179`) still counts 15.

The new 16x20, section-line and phone checks are new tests.

**Answer:** approved (user, 2026-12-03).

The canvas settled the bullet's open question about the conclusion. Its one line, "A pre-cut mat comes with a standard frame. A 2 in mat cut to order needs a custom one.", sits above both cases and is true for both. It does not say "For both prints…". The "between X and Y" text stays.

### 4. BL-151: existing test edit

In `e2e/actual-size-content.spec.ts`, the `serverHtml` table reader (`:27`) is limited to the section "8x10 picture frame sizes compared". "the comparison table lists the seven sizes by area" then keeps its values, citing the modified `#scenario-the-table-in-the-server-html`.

**Answer:** approved (user, 2026-12-03).

### 5. BL-155: existing test edits

The edits are in `poster-sizes.test.ts` and `frames.test.ts`. The check date is compared as a `YYYY-MM-DD` string with local today, instead of UTC midnight against `Date.now()`.

**Answer:** approved (user, 2026-12-03).

## Approved designs

- BL-150 and BL-151: "Comparison block — F3, F5, F6", https://claude.ai/artifact/LtjPJ5cJBUhX4YQcdA9Tg8, version 1795960964-a0d7.
  - Boards: "F5 comparison, desktop" (`project/Main.dc.html`), "F5 comparison, phone", "F3 comparison, desktop" and "F3 comparison, phone".
  - **Approved:** the owner, 2026-11-29 (CLAUDE.md "Design source").
  - The boards' badges and faded context are review markers, not design.
