# Proposal

## Why

`/backlog-batch` run on 2026-12-22 (no argument). Triage of the six open items found two defects the backlog did not name, and both rank above it. Three live pages show a table on a phone whose columns print over each other: F4's sizes, G2's bed table and PH1's cut table (BL-214, seen on framesizes.app for F4). And the CI flake BL-66 is, in every failure reproduced on Linux, a real defect: Chrome drops the IndexedDB writes of a panel closed right after "Add to my layout", so the finished try comes back and the print loses its picture (BL-213). Two smaller items with a clear fix ride along: Q2 states "stores no DPI" about files that store one (BL-212), and F4/F5's header wrap hangs on the table's title (BL-208).

## What Changes

- **Three tables read on a phone (BL-214).** F4's dimensions table, G2's bed table and PH1's cut table get column widths that hold their words, so no cell covers its neighbour from 320 px up. They still scroll sideways in their box. One shared e2e guards every size table at 320, 390 and 768 px.
- **Q1's chart reads at 320 px in cm (BL-214).** Found by the new test during the fix and added with the owner's yes: its text is 13 px on the narrowest phones, so no value runs into the next one.
- **A finished try stays finished (BL-213).** "Add to my layout" and "Back to my layout" note the ended try at once in `localStorage`. A panel opened later never shows that try again, and gives its picture to the added frame if the frame's own write was lost.
- **Q2 says nothing when it does not know (BL-212).** When a JPEG's or PNG's header runs past the 256 KiB read, the file row shows no stored-DPI line.
- **Header wrap is a table option (BL-208).** `SizeTable` takes `wrapHead`; F4 and F5 stop matching the visible title. No visible change.

## Members

| Id     | Title                                           | Lane |
| ------ | ----------------------------------------------- | ---- |
| BL-214 | Three tables' columns overlap on a phone        | A    |
| BL-213 | A try closed right after "Add" comes back       | A    |
| BL-212 | Q2 says "stores no DPI" when the header ran out | A    |
| BL-208 | F4/F5 header wrap rules key on the table title  | A    |

**Batch size:** four fixes, within the 3–5 range.

**Parked:** none.

**Investigated, not taken:**

- BL-66 (CI flake): not reproduced as described. Every failure of that test here was BL-213, and the wall's load settled in each run logged. Deferred until the test fails again after this batch.
- BL-118 (scroll hint): lane C, needs a drawn board. Now measured: 11 tables on 10 pages scroll at 390 px; F1 does not.
- BL-62 (crop race): needs a person on real shops whose pictures cannot be fetched. Gated.
- BL-20 (design-system phone picker): an edit to the design-system artifact, polish. Left as it is.

**Base branch:** `origin/main` at `3868079`.

**Approved test edits:** none. All 1,882 unit tests passed unedited on the prototype of BL-208, BL-212 and BL-213, and the 1,213 `apps/web` ones again with BL-214. If a fix needs an edit to an existing test, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-extension`: "The try ends by adding the print or going back" holds when the panel closes at once.
- `dpi-checker`: "The stored DPI shows beside the real answer" shows no line for a header that was not read to its end.
- `size-engine`: ADDED a requirement that tells a cut header from one with no density.
- `measure-frame`, `gallery-wall-ideas`, `photo-print-sizes`, `pixels-to-inches`: ADDED a no-overlap requirement for the table on a phone.

BL-208 changes no requirement.

## Impact

- `apps/web/src/app/measure-picture-frame/` (page, CSS), `gallery-wall-ideas/gallery-ideas.css`, `photo-print-sizes/` (page, CSS), `pixels-to-inches/pixels-to-inches.css`, `frame-mat-calculator/` (page, CSS), `widgets.css`, `components/ui/size-table.tsx`, `components/dpi-checker/state.ts`, `packages/sizes/src/dpi.ts` and `index.ts`.
- `apps/extension/src/store.ts`, `use-wall.ts`, `try/use-try.ts`, `panel.tsx`. Store users get BL-213 only with the next extension build.
- No new dependency, no paid run, no new visitor-facing text, so no humanizer pass.
