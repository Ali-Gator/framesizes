# Tasks

## 1. Spec deltas

- [x] 1.1 gallery-wall-extension (four MODIFIED) — written in triage

## 2. Fixes — one subagent at a time, serially

Only the five existing tests named in design.md Decision 5 may be edited, and only as it says. If a fix needs more, stop and ask the owner. Details, traps and rejected options are in design.md.

Write every test of 2.1 to 2.5 first, on today's code, and run each. All but the guards must fail, for the reason design.md gives. If one cannot be made to fail, drop that scenario from the delta and its claim from the proposal, keep its bullet in the backlog with what was tried, and say so in the PR. Build and load the extension as the existing e2e tests do. Do not read the store while it is held: the read queues behind the hold. New e2e tests go in `e2e/extension-races.spec.ts` unless said otherwise, with its `holdStore`, `queues`, `otherPageSaved` and `settle`. A step that must fit in 300 ms runs in one `evaluate` and asserts the time it took.

- [x] 2.1 BL-248 — failing e2e: gap 1 and an added frame saved in the tab; `IDBDatabase.prototype.transaction` throws for "readonly" while a flag is on, and counts; `otherPageSaved`; wait for the count, then `settle`, since the count rises before the result is drawn. The gap still reads 1, the added frame is there, neither line shows. Flag off, gap 2: the stored wall has gap 2 and the frame, and the line reads "Saved on this device" ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-saved-wall-cannot-be-read-again}). Edit `e2e/extension.spec.ts`, "a wall that cannot be read again leaves the tab's warning" (Decision 5.3): it must fail today on gap 2
- [x] 2.2 BL-247 — failing e2e, one page: gap 1 saved; `wallPut` the same record with gap 2, which posts nothing; then in one `evaluate`: type 3, two animation frames, post `{ from: "another page" }`, wait until a second listener in the page has heard it, type 1. After `settle` the screen and the store read 2 ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-waiting-when-the-other-page-saves-then-put-back}). A guard, passes today: the same without typing 1 ends on 3 in both
- [x] 2.3 BL-228 — e2e:
  - Failing: gap 1 saved, the tab open; `wallPut` the record with gap 4; `holdStore` in the panel; `queues` a read with `otherPageSaved`; in one `evaluate` type 2, two animation frames, release. After `settle` both pages and the store read 2 ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-not-saved-yet-when-the-other-pages-wall-has-been-read})
  - Failing: the same hold, then "Use my wall photo", `settle`, release, `settle`: the "Wall" select still reads "new"; "Sample room", `settle`: the gap reads 4 ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-photo-step-opened-while-the-other-pages-wall-is-being-read})
  - Guard, passes today: the first case with `otherPageSaved(page, true)`: both read 4, the change is given up. Hold renders (`holdRender`) from just before the release until `settle` is over: a render's effect cleanup clears the same timer, so without the hold the guard passes with 224–225 gone. Prove it once by removing 224–225 ({@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall})
  - Edit `e2e/extension-try.spec.ts`, "a gap changed just as the tab's new photo arrives does not store the older one" (Decision 5.4): it must fail today on the gap
- [x] 2.4 BL-230 — tests:
  - Failing e2e: panel and tab in the sample room; "Use my wall photo" in the tab, `settle`; gap 2 in the panel, stored, `settle`; "Sample room" in the tab, `settle`: the tab reads 2, the store too ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-out-of-the-upload-step-after-the-other-page-saved})
  - Failing e2e: both on the 1200 px photo; "Change photo" in the tab, `settle`; gap 2 in the panel, stored, `settle`; "Back to my photo" in the tab, `settle`: the store and both pages read 2. The same once more with "My wall photo" picked in the "Wall" select ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-my-photo-after-the-other-page-saved})
  - Failing e2e: the tab in the upload step, the 1200 px photo scaled in the panel; "Sample room" in the tab, `settle`: the tab shows the photo; "Sample room" again: both pages and the store are in the sample room, the photo is kept ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-out-of-the-upload-step-after-the-other-page-saved-the-first-photo})
  - Failing unit, `saved-wall.test.ts`: a stamped photo on screen, unchanged, is the very same kept one, with `fromStore` and without; with another floor line or another file of the same size it is not; with no stamp on the kept one it is a new object ({@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall})
  - Guard e2e, passes today: the 1200 px photo saved; a second file with the same picture and a few bytes more (written to the test's output folder) scaled, and `otherPageSaved` posted inside its 300 ms; after `settle` the stored file has the second one's size (Trap 1)
  - Edit the two stale-page tests and "back to the sample room keeps the first photo, saved by the other page" (Decisions 5.1 and 5.2). They pass before and after the fix
- [x] 2.5 BL-226 — failing e2e in `e2e/extension-try.spec.ts`, twice: the tab in the upload step from the sample room, left by "Sample room"; the tab in "Change photo" on a saved photo, left by "Back to my photo". Before it is left, "Add to my layout" in the panel. The tab shows the print with its picture; gap 2 in the tab; both pages show both, also after a reload, and the `art:` key is stored ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-added-while-the-other-page-is-in-a-photo-step}). A guard, passes today: both on a saved photo, the tab in "Change photo", the print added in the panel, then "Sample room" in the tab: no print in either page, the photo still stored ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-to-the-sample-room-after-a-print-was-added-to-the-photo-wall})
- [x] 2.6 BL-248 — `apps/extension/src/use-wall.ts`: the failed read in `load` and the reducer's action, until 2.1 passes
- [x] 2.7 BL-247, BL-228, BL-230, BL-226 — `loadNewer` in `use-wall.ts` and `savedPhoto` in `saved-wall.ts` as in Decision 6 with its traps, and the comments of Trap 9, until 2.2 to 2.5 and every other extension test pass. Run the three extension e2e files three times over: no flake
- [x] 2.8 Review findings — failing e2e first, then `use-wall.ts`:
  - A refused read of the other page's "Add" while a new photo's smaller copy is being made: the save is given up and the print stays stored ({@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall})
  - "Add", an older save of the other page over it, and a photo step opened inside 300 ms: the print is stored again ({@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall})
  - Guard: after one refused read, selecting a frame brings the other page's wall ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-saved-wall-cannot-be-read-again})
  - Guard for the owner's answer of 2027-01-02 (Decision 3): the first "My wall photo" gives the sample room, the second stays ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-photo-after-the-other-page-went-to-the-sample-room})

## 3. Verify, delete, review, archive, ship

- [x] 3.1 pnpm fix, pnpm test, and the full e2e suite
- [x] 3.2 docs/backlog.md: delete shipped BL-226, BL-228, BL-230, BL-247 and BL-248. BL-249 to BL-253 stay
- [x] 3.3 /code-review high in a fresh subagent; fix, log the rest as new BL items
- [ ] 3.4 archive (/opsx:archive flow, no Tracker), then by hand in `openspec/specs/gallery-wall-extension/spec.md`:
  - Behavior, "After a write the page posts on the channel": "unless it has a change of its own waiting or a photo flow open" (the read is now owed); "A read that ends while a write of this page is under way, or after one failed meanwhile, is not shown" (nor while a change waits or a photo step is open); the third exception, a waiting change that alters nothing saved, goes
  - Behavior, "`save` follows the last write": after a read that failed with a wall on screen it is `unknown`, or stays `failed`
  - Edge Cases: "Storage that cannot be read starts it fresh, with no saved line" holds for a page's first read only
- [ ] 3.5 Preflight, push, PR, auto-merge. Say in the PR that the fixes reach visitors with the next upload to the Chrome, Edge and Opera stores, and name BL-249 to BL-255
