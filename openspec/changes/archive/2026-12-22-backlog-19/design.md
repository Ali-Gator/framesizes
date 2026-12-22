# Design

## Context

Seven items triaged on 2026-12-22 by read-only investigators, plus two that were not taken. Lanes:

| Id     | Lane      | Why                                                                                                     |
| ------ | --------- | ------------------------------------------------------------------------------------------------------- |
| BL-187 | C         | No approved board drew G3 between 768 and 960 px, where it breaks; the label rule was the owner's call. |
| BL-82  | B         | The spec says "the page's title"; whose words name a print is a product choice.                         |
| BL-118 | C         | No approved board showed a scroll hint.                                                                 |
| BL-115 | B         | Copy is the owner's, and an existing e2e pins the old sentence.                                         |
| BL-25  | B         | Closing the gap makes the table move up on a phone: the owner's trade-off.                              |
| BL-192 | retire    | The case needs furniture so low that no room is left under the frame; the owner closes it.              |
| BL-20  | done      | The design system was updated in triage; no repo file changes.                                          |
| BL-193 | not taken | Lane B, very rare; beyond the five. Stays gated.                                                        |
| BL-16  | not taken | Lane C; beyond the five. Gate met (18 of 20 launch pages live), so its status is now `open`.            |

## Goals / Non-Goals

**Goals:** G3's drawing reads at every width from 320 px up; a try from a grid carries the print's name and only its sizes; every table that scrolls sideways says so without a script.

**Non-Goals:** no engine change; no new layout for G3's page itself (two columns still start at 48 rem); no fade on a chip row or any other scroller; no new permission or stored field in the extension; no retitling of tries already stored.

## Members

### BL-187: G3's drawing between 768 and 960 px, and the covered label

The two-column layout starts at 48 rem and the desktop drawing starts with it, but the drawing's column is only the viewport less about 478 px: 290 px at 768. There the desktop view (168 in of wall, one-line pills) cannot fit, so on the untouched default frame the pills overlap up to about 945 px, and at 768 px in cm the fit step zooms out to 1,305 in of wall and the frame is about 4 px wide.

1. `hanging-height.css`: the two drawing blocks `@media (width < 48rem)` at `:407` (`.hg-stage`, `.hg-world`) and `:548` (`.hg-len`, `.is-l`, hiding `.is-line`, `.hg-lamp`, `.hg-plant`) become `@media (width < 60rem)`. The layout blocks at `:14` and `:25` stay at 48 rem.
2. The taller drawing would stretch the middle grid row and part "The hanger" from "The ceiling". In the 48 rem layout block, `grid-template-rows: auto 1fr auto` becomes `auto auto 1fr` for 48 to 60 rem only, so the spare room falls under "The ceiling". From 60 rem the rows stay as they are.
3. `hang-scene.tsx`: after a fit, the "57 in centre line" label hides while any of the frame's pills would cover its words. Compare against the label's text box (its padding does not count) with 2 to 3 px of tolerance: at 1280 the 24 × 160 in frame has boxes that touch by 86 × 1.9 px while the words are clear, and `e2e/hanging-height.spec.ts:426` needs the label there. Hide it only in the measured result, never in server markup (`hang-scene.test.tsx:48` reads it there). Use `visibility`, so the label can still be measured. The "48 rem" in the file's comments (`:18`, `:54`) follows.

Correction to the bullet: it names only a frame "about 150 in or wider and 10 in or shorter". The label is covered much sooner: at 1024 px in cm by an 11 × 14 in landscape frame, at 1280 px from about 59 in wide (16 in tall or less) in inches and 33 in wide in cm. The larger defect, the pile-up on tablets, is not in the bullet at all.

Known leftover, not a regression: with some cm sizes the measuring pill can touch the "8 ft ceiling" label (in a grid of 952 states: six at 768 px, two at 810 px, and two on the 390 px phone today). The "No pill leaves the stage" rule covers the frame's own pills, not this label. If the review wants it fixed, it is a new backlog item.

Files: `hanging-height.css`, `hang-scene.tsx`.

### BL-82: a try from a link takes that link's words

`readPage` (`apps/extension/src/read-page.ts:35-79`) reads the first `h1` and the whole body whatever was clicked. On a grid the title is "Wall Art" and the sizes belong to every product; one lone size on the page is even picked for the visitor (`try/try-reducer.ts:47`).

When it applies: `linkUrl` is `http` or `https`, its origin and path differ from the page's (query and hash ignored), and it is not an image file. This holds for a click on a picture inside such a link too: Chrome then sends both `srcUrl` and `linkUrl`, and `readPage` already gets both.

- **Which links:** every link to the same URL, query included and hash ignored, not only the largest, since grids often link the picture and the name apart. The query counts here because `/product?id=1` and `/product?id=2` are two prints.
- **Words:** from those links only. Order: a heading in or around the link, the link's text line by line, `aria-label`, the picture's `alt`. First accepted line wins, cut at 80 characters. None left: the page's title as today.
- **Rejected as a title:** a price, a size alone, a file name, a line with no letters, a line that a link to another page carries too (here links with the same origin and path do not count as another page, so `/p/blue-hour?variant=2` does not cancel "Blue Hour"), and a short list matched against the whole line: "Quick view", "Shop now", "See the print", "View product", "Add to cart", "Sale", "New", "Image".
- **A heading beside the link:** walk up from the link, stop before the first ancestor that holds a link to a different URL (query included), and take the first heading found on the way. So `<div class="card"><div class="media"><a><img></a></div><h3>Blue Hour</h3></div>` gives "Blue Hour", and a neighbour's heading is never taken. Sizes are not read there, only inside the links (Decision 3).
- **Sizes:** `text` holds only those links' words, file names left out (so `print-24x36.jpg` in an `alt` gives no size). `findSizes` and `background.ts` need no change.
- `readPage` is injected as source: everything stays inside the function. Text comes from `innerText`, with `textContent` where it is missing (SVG links, jsdom).
- `try/size-step.tsx:72` reads "No size found for this print. Type the one you'd buy." in every no-size case.
- `apps/web/src/app/privacy-policy/page.tsx:43, 70, 167-171` say "page title" and "page's text". They change to say that the title and sizes come from the link's own words when the link leads to another page, else from the page. `lastModified` moves.

Known leftover: a shop that tells its products apart only by query, clicked from another product's page on the same path, counts as a link to the page itself and behaves as today. Ignoring the query there keeps a product page's own `?variant=` links on the page's title.

Known leftover: with several sizes in one link, the wait line still reads "Pick a size first: this page lists three." It is pinned by a scenario and stays.

Settled in the review (2026-12-22), all inside Decision 3:

- **The page itself** is also its canonical address, and one address whatever its scheme, "www." or last slash (a query in the canonical address counts, since it names the print); the clicked picture's own address is its file even with no extension. Without this a product page lost its own sizes.
- **Which link's title first:** the one that holds the clicked picture, else the largest, so a banner to the same address does not name the print. The sizes keep page order.
- **Its card** ends at a `section`, `main`, `aside`, the body or the box with the page's `h1`, besides a link to another page. Links to this very address or to no page (`#`, `javascript:`) do not end it; this page with another query does. In it, a heading in one of the print's links comes before the others. A hidden heading is not read.
- **Rejected too:** "Starting at $24", "Save 20%", an A size alone, "Sold out", "Best seller".

Known leftovers, logged: a swatch or artist link in the card, or a card that is itself a `section`, still ends it (BL-218); a product page's picture linked to a zoom sub-page, or to an image address with no extension on another path, is read as another page (BL-220); a name that the same product carries at another path is passed over (BL-219); rare markup such as a one-print row, a banner to the same address or a `display: contents` heading (BL-221).

`// ponytail:` the rejected list is English only; a shop in another language falls through to the next source or shows its button's words. The visitor sees the title but it changes no size.

`e2e/extension-try.spec.ts` cannot open Chrome's context menu, so the rule is proved by unit tests on `readPage` with real markup.

Files: `read-page.ts`, `size-step.tsx`, `background.ts` (comment only), `privacy-policy/page.tsx`, `site-map.ts`.

### BL-118: tables fade where they go on

One rule in `apps/web/src/app/widgets.css` after `.fs-table-wrap`:

```css
/* A table wider than its box fades at the right edge until it is scrolled to its end (BL-118). */
@property --fs-more {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}
@keyframes fs-more {
  from {
    --fs-more: 56px;
  }
  to {
    --fs-more: 0px;
  }
}
@supports (animation-timeline: scroll(self inline)) {
  .fs-table-wrap:not(:focus-visible) {
    mask-image: linear-gradient(to left, transparent, #000 var(--fs-more));
    animation: fs-more linear both;
    animation-timeline: scroll(self inline);
    animation-range: calc(100% - 56px) 100%;
  }
}
```

A box with nothing to scroll has no active timeline, so `--fs-more` stays 0 and the mask is solid: tables that fit are untouched. It is tied to the scroll position and moves nothing, so `prefers-reduced-motion` needs no exception.

The Privacy Policy's data table has its own markup (`privacy-policy/page.tsx:101-107`, `max-w-full overflow-x-auto`). Give the rule a second selector for it rather than `fs-table-wrap`, whose border and fill would change its look.

PH2's chart (`art-print-sizes.css:597-612`) has a 760 px minimum with 152, 156 and 168 px columns, so the last column gets less than its text needs and runs 37 px past the table from 320 to 767 px. Without a fix the faded table would end in a cut word. Below 60 rem `.ap-table .fs-table col:first-child { width: 100px; }`; at 1280 nothing changes.

Correction to the bullet: its list of pages is a snapshot. The rule is on the shared box, so it follows whichever table overflows.

Files: `widgets.css`, `privacy-policy/page.tsx` (a class), `art-print-sizes.css`.

### BL-115: F5's intro gives the answer

Approved text in inches: "A picture frame size calculator for prints with a mat: an 8x10 print with a 2 in mat border needs a 7½ × 9½ in mat opening and an 11½ × 13½ in frame, which is a custom size. You can also start from a frame to find the print that fits." In cm: "…with a 5.1 cm mat border needs a 19.1 × 24.1 cm mat opening and a 29.2 × 34.3 cm frame…".

`page.tsx:226-231`: the numbers come from `EXAMPLE`, `MAT_WIDTH` and the `S` and `L` helpers already in the file. The article before the frame differs by unit ("an 11½", "a 29.2"), so it goes inside a `U`. At 360 × 740 the calculator's top stays on the first screen (checked with the text in place). The title, `h1` and description do not change. The text is the owner's approved wording: the humanizer step checks it but may not reword it without asking.

Files: `frame-mat-calculator/page.tsx`, `site-map.ts`, the approved test edit.

### BL-25: the closed "Next to" row on a phone

`Filter` (`frame-chart.tsx:49-72`) hides the row with an inline `visibility: hidden`. Keep that, since unit tests read it with no CSS, and add a class while hidden; in the phone block `@container card (max-width: 639.98px)` of `widgets.css` that class gets `display: none`. Wider screens keep the row's height, so the table does not move there. The jump on a phone happens only on the visitor's own tap. Watch `e2e/frame-chart-layout.spec.ts` "restoring the URL state and the unit shifts nothing at 390px": opening `/?view=all` now closes the row on hydration, at most 0.078 by arithmetic against its limit of 0.1. If it fails, stop and ask; the test is not approved for an edit.

Files: `frame-chart.tsx`, `widgets.css`.

### BL-192 and BL-20: bullets to delete

BL-192: the "No pill leaves the stage" delta now says the "N in apart" pill may touch another when no room is left below it. No code.

BL-20: `SizeTable` has `phonePicker` and a column `prefix`, `SegmentedControl` has `fill`, and the selected row, radio and segment carry forced-colors marks. No code.

## Decisions

### Decision 1: BL-187, G3's drawing between 768 and about 960 px

- (a) Below 60 rem the drawing follows the approved phone rules (100 in of wall, two-line Centre/Top/Bottom pills, no centre-line label, lamp or plant); the page keeps its two columns from 48 rem. CSS only. The stage gets nearly square (290 px tall instead of 173 at 768).
- (b) Draw a tablet board first.
- Recommended: (a).

**Answer:** (b), draw a tablet board first (the owner, 2026-12-22). The board drew option (a) and was approved: Decision 9.

### Decision 2: BL-187, the "57 in centre line" label on wide screens

- (a) Hide the label while "Top" would cover its text; the dashed line and the caption stay.
- (b) Leave it (keep the exemption).
- Recommended: (a).

**Answer:** (a) (the owner, 2026-12-22).

### Decision 3: BL-82, title and sizes of a try started on a link to another page

- (a) Title and sizes come from that link's own words; with no size there, the width and height fields open and the text reads "No size found for this print. Type the one you'd buy."
- (b) Title from the link, sizes still from the whole page.
- (c) Leave as is.
- Recommended: (a).

**Answer:** (a) (the owner, 2026-12-22).

### Decision 4: BL-115, F5's intro, and the test that pins it

- (a) Rewrite with the 8x10 answer; edits `e2e/frame-mat-content.spec.ts` "the intro names the picture frame size calculator" (its exact text).
- (b) Exempt F5, as F7 is.
- Recommended: (a).

**Answer:** (a), with the text below and the test edit (the owner, 2026-12-22).

### Decision 5: BL-25, the blank band in "All sizes"

- (a) Collapse the row on phones; the hint and the table move up 52 px.
- (b) Keep the gap.
- Recommended: (a).

**Answer:** (a), on phones only (the owner, 2026-12-22).

### Decision 6: BL-192

- (a) Close once Decision 1 ships; the spec names the leftover case.
- (b) Draw a flip above the line.
- Recommended: (a).

**Answer:** (a), with the tablet fix (the owner, 2026-12-22).

### Decision 7: BL-20

- (a) Retire. (b) Update the design system.
- Recommended: (a).

**Answer:** neither retire: copy it back as asked, so (b) (the owner, 2026-12-22). Done the same day, design system version `1797925288-781a`.

### Decision 8: BL-118, who draws the board

- (a) Claude draws it. (b) The owner does.
- Recommended: (a).

**Answer:** (a) (the owner, 2026-12-22).

### Decision 9: the drawn boards for BL-187 and BL-118

Canvas "Tablet hanging drawing and table scroll hint": https://claude.ai/artifact/Eb6xb4TQH1EXZ7yEY3DyjL, version `1797924985-d5d3`.

- G3: "G3-768" in cm, "G3-820" with two D-rings above the 34 in sofa, "G3-940", "G3-1024" in cm with the label hidden. "G3-768-today" shows the live page for comparison only.
- BL-118: P1 at rest, mid-scroll, at its end and with keyboard focus; PH2 at rest and at its end with the 100 px Size column (all 390); P1 at 1280 with no fade.

**Approved:** the owner, 2026-12-22 (both parts, PH2's first column included).

### Decision 10: BL-118, PH2's group labels on a phone

Found during the fix: on a phone the group labels are pinned with the Size column, so where one is wider than the box its end is cut and no scroll shows it (at 390 px "US paper · …" by 137 px and "2:3 · …" by 7 px; six labels at 320 px). Older than this batch, and drawn so on the approved board, but against the delta's "No text of the chart SHALL end past the chart's own right edge".

- (a) Wrap a long label to further lines inside the visible width; it stays pinned, and its row grows by a line.
- (b) Let the labels scroll with the table.
- (c) Leave it as on the board, narrow the spec sentence, log it.
- Recommended: (a).

**Answer:** (a) (the owner, 2026-12-22). The review moved the wrap left of the 56 px fade, so a line is never half faded at rest; more lines take a second row.

## Risks / Trade-offs

- **backlog-18 is not merged** and edits the same CSS and the same extension folder. → Start after its merge, merge `origin/main`, validate again.
- **backlog-20 is planned too** (its plan is on `main`, merged into this branch 2026-12-22). → No requirement heading is shared with its deltas (`frames-on-wall`, `localization`, `seo-base`) or with backlog-18's, so the archives can go in either order. Both delete bullets from `docs/backlog.md`; the second to merge resolves that file.
- **A link's words can still be wrong** where a shop writes only button words the list does not know. → The title is a label on the visitor's own screen; sizes never come from another print.
- **The mask would hide the focus ring's right side.** → The rule is off while the box has keyboard focus; an e2e checks it.
