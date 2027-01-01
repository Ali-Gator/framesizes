# Proposal

## Why

`/backlog-batch` run on 2027-01-01 (no argument). The five open items are the last known ways the extension's panel and full-size tab can lose a change or show a wall that is not the stored one. All sit in the same three functions of `use-wall.ts` and have one cause: a page that hears of the other page's save, and does not show it, forgets about it. backlog-24 left them because it was full.

One is worse than its bullet said. On a wall photo, leaving "Change photo" with nothing changed writes this page's old layout over what the other page saved (BL-230).

## What Changes

- **A failed read keeps the wall on screen (BL-248).** Today the default wall replaces it, and the next change is saved over the real one.
- **A wall the other page saved is read once a change waiting here is over (BL-247)**, also when that change is put back.
- **A change made while the other page's wall is being read is kept (BL-228).** So is a photo step opened then: today it closes by itself.
- **Leaving a photo step shows the wall the other page saved meanwhile (BL-230)**, and no longer writes an unchanged layout over it on a wall photo.
- **A print added while the tab is in a photo step stays (BL-226)** when the step is left with the layout as it was. A new photo, or another way out that lays the wall out afresh, still drops it, as within one page.

## Members

| Id     | Title                                                                         | Lane |
| ------ | ----------------------------------------------------------------------------- | ---- |
| BL-248 | A failed read of the wall puts the default one on screen                      | B    |
| BL-247 | A waiting change put back just after the other page saved leaves the old wall | A    |
| BL-228 | A change made while the other page's wall is read is lost                     | B    |
| BL-230 | Backing out of a photo step can show an old wall                              | B    |
| BL-226 | A print added while the tab is in a photo step leaves the wall                | B    |

**Parked:** none of the five. BL-226 was split: its other two paths are new items, deferred until a report (Decision 4).

**New backlog items, found in triage:**

- BL-249: "Add" pressed in two side panels at once can lose one print (BL-226's second path).
- BL-250: a print added just as the tab stores a new photo can be lost (BL-226's third path).
- BL-251: a closing page's change is lost when its journal cannot be replayed.
- BL-252: a first open that cannot read the wall lets the next change be saved over it.
- BL-253: a change made while the other page's "Add" is being read is lost.

**Base branch:** `origin/main` at `bdccd23`, with PR 94 (backlog-24) merged, which logged BL-247 and BL-248.

**Approved test edits** (Decision 5, owner, 2027-01-01). Any other edit to an existing test: stop and ask the owner.

- `e2e/extension-races.spec.ts`, "a stale page's added frame gets its own id": setup and its comments.
- `e2e/extension-try.spec.ts`, "a stale page's print gets its own id and picture": setup and its comments.
- `e2e/extension-races.spec.ts`, "back to the sample room keeps the first photo, saved by the other page": two steps run together.
- `e2e/extension.spec.ts`, "a wall that cannot be read again leaves the tab's warning": gap 3 becomes 2, and a wait for the refused read.
- `e2e/extension-try.spec.ts`, "a gap changed just as the tab's new photo arrives does not store the older one": a comment becomes an assertion.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-extension`: "The panel and the tab show one wall", "The wall select switches walls without losing the photo", "Two pages never share a print" and "Two pages never share an added frame" (in the last two only how the scenario's second page comes to be out of date).

## Impact

- `apps/extension/src/use-wall.ts` and `savedPhoto` in `apps/extension/src/saved-wall.ts`: the side panel and the full-size tab. The stored format and what `useWall` returns stay as they are. The website is not touched.
- Tests: `e2e/extension-races.spec.ts`, `e2e/extension-try.spec.ts`, `e2e/extension.spec.ts`, `apps/extension/src/__tests__/saved-wall.test.ts`.
- No visitor-facing copy changes, and no new design: that no saved line shows when the wall cannot be read is already in the spec and the BL-224 boards.
- The fixes reach visitors only with the next upload to the Chrome, Edge and Opera stores.
