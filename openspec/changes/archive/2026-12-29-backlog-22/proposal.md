# Proposal

## Why

`/backlog-batch` run on 2026-12-24 (no argument): the three items open that day, plus three gated items that waited only for the owner. Four are about work a visitor loses or is misled about in the extension: a wall photo that does not fit stops every save while it is shown (BL-223), a save in one page can pair the other page's new photo with the wrong scale or delete it (BL-227), and the extension says "Saved on this device" after a save that failed (BL-224). Two give a try the page's title in place of the print's name (BL-218, BL-219). One is a missing language mark on the site (BL-225).

## What Changes

- **A wall photo with no room for its file is kept as a smaller copy (BL-223).** The picked file is still stored as it is whenever it fits. When its save fails, one retry stores a copy at most 2,400 px on its longer side. Pressing "Change photo" on a photo that is not saved yet no longer puts its layout on an older photo.
- **A save never replaces or deletes a photo the other page saved meanwhile (BL-227).** The stored photo stays with its own scale and marks, and the later layout is kept on it.
- **The saved line tells the truth (BL-224).** After a failed save it turns into a warning: "Your last changes are not saved on this device" in the panel, "Last changes not saved" in the full-size tab.
- **A print's name is found past swatches, "Add to cart" and artist links (BL-218),** only when the try would otherwise take the page's title.
- **One print at two addresses keeps its name (BL-219).** Same site, same last path part and same query count as one print.
- **Chrome's pin picture marks the extension's name as English (BL-225).**

## Members

| Id     | Title                                                              | Lane |
| ------ | ------------------------------------------------------------------ | ---- |
| BL-227 | Two pages saving at once can pair a photo with the wrong scale     | A    |
| BL-223 | A wall photo that does not fit blocks every later save             | A    |
| BL-224 | "Saved on this device" shows after a failed save                   | C    |
| BL-218 | A swatch or artist link hides the name beside a print's link       | B    |
| BL-219 | A print linked at two paths loses its name                         | B    |
| BL-225 | Chrome's pin picture does not mark the extension's name as English | A    |

**Batch size:** six fixes, one over the ceiling of five, approved by the owner on 2026-12-24 ("take all 6").

**Parked:** none. Every investigated item is in the batch.

**Not investigated:** BL-193 waits only for an owner decision and is the first candidate for the next batch. Every other item is gated on data, a device run or a store install, or deferred until a named trigger.

**Base branch:** `origin/main` at `8499d9e`, with backlog-21 (PR 87) merged, which logged BL-223 to BL-227.

**Approved test edits:** none. If a fix needs an existing test changed, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-extension`: "The panel toolbar holds the wall, the units and "Open full size"", "The wall is saved on this device", ""Open full size" opens the planner in its own tab", "The panel and the tab show one wall", "The wall select switches walls without losing the photo" and "The page is read only on the click".

BL-225 changes no requirement: `localization`, "A language version marks its own language", already asks for it.

## Impact

- `apps/extension/src/saved-wall.ts`, `use-wall.ts`, `toolbar.tsx`, `panel.tsx`, `tab.tsx`, `extension.css`, `read-page.ts`, and one new helper for the smaller copy.
- `apps/web/src/components/extension/pin-picture.tsx`: four attributes, on the English and 27 translated extension pages. The page looks the same, so no content date changes.
- The five extension fixes reach visitors only with the next upload to the Chrome, Edge and Opera stores.
- No new dependency, no new permission, no change to the stored format, no paid run, no SEO-guide change. The privacy page stays true.
