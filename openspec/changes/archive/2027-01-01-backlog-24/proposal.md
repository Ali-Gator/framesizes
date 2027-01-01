# Proposal

## Why

`/backlog-batch` run on 2026-12-31 (no argument). One fix is on the site: a note on "How big is 8x10" contradicts itself (BL-193). The other four are the save races still open in the extension's saved wall: a new wall photo or a change can be lost, or the screen and the stored wall can differ, when a save and a read of the wall overlap (BL-229, BL-232, BL-242, BL-243). They share the same lines of `use-wall.ts`, so they are fixed together.

## What Changes

- **The screen-size note stays quiet for our own guess (BL-193).** Typing the size the check already uses no longer reads "This screen can't be 7.1 in. The check uses 7.1 in."
- **An undo made during a save is saved (BL-229).** "Sample room" picked while the first photo is still saving is kept too.
- **A new photo being made smaller for a full device is not given up (BL-232)** when the other page saves a change meanwhile.
- **The panel and the tab end on the stored wall (BL-243)** when one reads while the other saves, on any device, not only a full one.
- **An older wall photo no longer replaces a new one (BL-242)**, neither when a read overlaps the new photo's save, nor when "Add to my layout" is pressed just as the new photo arrives.

## Members

| Id     | Title                                                                       | Lane   |
| ------ | --------------------------------------------------------------------------- | ------ |
| BL-193 | F3's note contradicts itself when the made-up guess is typed                | B      |
| BL-232 | On a full device, a new photo can vanish without the warning                | B      |
| BL-242 | The extension can show or save the older wall photo over a new one          | A      |
| BL-243 | On a full device, a retried photo save can land after the other wall's read | A      |
| BL-229 | A change undone while its save is running stays saved                       | A      |
| BL-210 | Post-launch checks for Q1                                                   | retire |
| BL-211 | Post-launch checks for Q2                                                   | retire |
| BL-236 | Post-launch checks for Q3                                                   | retire |

Retire evidence, Search Console on 2026-12-31: `/pixels-to-inches`, `/dpi-checker` and `/change-dpi` each read "URL is on Google", with the inspected URL as Google's canonical and one valid breadcrumb. The social image and the Rich Results Test passed for Q1 and Q2 on 2026-12-22 and for Q3 on 2026-12-31.

**Parked:** BL-245 (C1). The social image and the Rich Results Test pass; Google does not know the page yet. Indexing was requested on 2027-01-01, with the owner's yes.

**Not in the batch:**

- BL-246, new: the part of BL-242 that needs the browser to take seconds over a photo it has already drawn. Deferred until a report.
- BL-226, BL-228 and BL-230: their triggers (the next change to `loadNewer`, or to which page's layout wins) are this batch. They are now `open` and wait, since the batch is at its ceiling of five fixes.

**Base branch:** `origin/main` at `3519157`, with PR 93 (T20) merged, which logged BL-245.

**Approved test edits:** one comment, no assertion (Decision 3): `e2e/extension.spec.ts`, "Sample room chosen while the smaller copy is made stays the saved wall". Any other edit to an existing test: stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `actual-size`: "The screen size can set the scale".
- `gallery-wall-extension`: "The wall is saved on this device" and "The panel and the tab show one wall".

## Impact

- `apps/web/src/components/actual-size/check.tsx`: `/how-big-is-8x10` only.
- `apps/extension/src/use-wall.ts`: the side panel and the full-size tab. The stored format, `saved-wall.ts`, `smaller-copy.ts` and what `useWall` returns stay as they are. These fixes reach visitors only with the next upload to the Chrome, Edge and Opera stores.
- Tests: `actual-size.test.tsx`, `e2e/extension-races.spec.ts`, `e2e/extension-try.spec.ts`, `e2e/extension.spec.ts`.
- No visitor-facing copy changes.
