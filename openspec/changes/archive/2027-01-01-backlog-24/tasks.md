# Tasks

## 1. Spec deltas

- [x] 1.1 actual-size (one MODIFIED), gallery-wall-extension (two MODIFIED) — written in triage

## 2. Fixes — one subagent at a time, serially

No existing test may be edited, apart from the comment in 2.8. If a fix needs more, stop and ask the owner. Details, traps and rejected options are in design.md.

- [x] 2.1 BL-193 — failing unit test in `apps/web/src/components/actual-size/__tests__/actual-size.test.tsx`: 501 × 501 coarse, phone layout, "7.1" typed and left: the note is empty, the button reads "Use 7.1 in" and saves 100 ({@link openspec/specs/actual-size/spec.md#scenario-the-made-up-guess-typed-by-hand}). A case that passes today and must stay: 7 accepted, then 7.1, reads "This screen can't be 7.1 in. The check uses 7 in." ({@link openspec/specs/actual-size/spec.md#scenario-a-size-the-screen-cannot-have})
- [x] 2.2 BL-193 — `apps/web/src/components/actual-size/check.tsx` (the note's condition), until 2.1 and the rest of that file pass unedited
- [x] 2.3 The four wall races — write every test of 2.4 to 2.7 first, on today's `use-wall.ts`, and run each. All but the two guards in 2.7 must fail, for the reason design.md gives. If one cannot be made to fail, drop that scenario from the delta and its claim from the proposal, keep its bullet in the backlog with what was tried, and say so in the PR. The `running` and `owed` rule is shared: it stays as long as one failing test proves it. Only the `current.current` line (first test of 2.7) stands alone. Build and load the extension as the existing e2e tests do; do not read the store while it is held, since the read queues behind the hold
- [x] 2.4 BL-229 — failing e2e in `e2e/extension-races.spec.ts` with its `holdStore`:
  - Gap 1 saved, the tab open. Hold the store in the panel, gap 2, wait 600 ms, gap 1, wait 600 ms, release: stored 1, the tab reads 1, the panel reads 1 after a reload ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-undone-while-its-save-is-running})
  - A sample-room wall saved. Hold, `scalePhoto` with the 1200 px photo, wait 600 ms, "Sample room", wait 600 ms, release: the stored wall is the sample room with the photo kept, also after a reload, and "My wall photo" shows it ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-the-sample-room-while-the-first-photo-is-saving})
  - The first case again, with a channel message `{ from: "another page" }` posted right after the gap is put back: same result ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-undone-while-its-save-is-running})
- [x] 2.5 BL-243 and BL-242 — failing e2e in `e2e/extension-races.spec.ts`. To queue a read before a save: `holdStore`, then post `{ from: "another page" }` on the channel, then make the change and wait 600 ms, then release:
  - The gap set to 2: screen and store both read 2 ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-change-saved-while-the-other-pages-wall-is-being-read})
  - The 1200 px photo saved, then the 3024 px one scaled: the new photo on screen, and after a gap change `storedPair` is `NEW_PAIR` ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-new-photo-saved-while-the-other-pages-wall-is-being-read})
  - The second try: the 1200 px photo saved, `nearlyFull(page, NEW_PAIR.size - 1, true)`, the 3024 px one scaled, `copies` is 1; then hold the store, post the message, set `slow` to false, wait 600 ms, release. The screen shows the new photo (its copy is 1800 px wide), and after a gap change the stored photo's `width` is 3024 and its file is smaller than the picked one ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-new-photo-saved-while-the-other-pages-wall-is-being-read})
- [x] 2.6 BL-232 — failing e2e in `e2e/extension-races.spec.ts`, panel and tab open, `nearlyFull` in the tab:
  - Room one byte short, `slow`. Scale the 3024 px photo in the tab, `copies` is 1, gap 2 in the panel, wait 600 ms, `slow` off: the smaller copy is stored with its own scale and the tab's gap, and both pages show it (`shownWidth` 1800, the copy's: the tab reads the wall again after its save) ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-is-made-smaller})
  - Room 0, the same steps: the tab shows the new photo and "Last changes not saved"; the stored gap is 2 and no photo is stored ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-fits-in-no-size})
  - Room 0, the read behind the refused put: `slow`, `copies` is 1, hold the store, `slow` off, wait 600 ms so the second put queues, post `{ from: "another page" }`, release: the tab still shows the new photo and "Last changes not saved" ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-fits-in-no-size})
  - The bullet's own path, one page: the 1200 px photo saved; store the same record under another stamp with `wallPut`, which posts nothing; `nearlyFull` with `slow`; hold the store, gap 2, wait 600 ms; scale the 3024 px photo, wait 600 ms; release, wait 600 ms, `slow` off. The new photo is on screen (its copy, 1800 px wide) and stored ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-other-page-saves-while-a-new-photo-is-made-smaller})
- [x] 2.7 BL-242 — e2e:
  - Failing, in `e2e/extension-try.spec.ts` with its `holdRender`: panel and tab on the 1200 px photo, a print hanging in the panel. Hold the panel's render, scale the 3024 px photo in the tab, wait for the panel's read, press "Add to my layout", release. A spy on the panel's `put` sees none for the key `photo`; both pages show the print on the new photo. The end state alone passes today ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-print-added-just-as-the-other-pages-new-photo-arrives})
  - Guard, passes today, in `e2e/extension-races.spec.ts`: `savingNewPhoto`, "Sample room", wait 600 ms, hold read-only `getAllKeys`, release the store, "My wall photo": the 3024 px photo while that read is still held ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-back-to-a-new-photo-that-is-still-saving})
  - Guard, passes today, in `e2e/extension-try.spec.ts`: hold the panel's read of the tab's new photo (on the tab's real message); then in one `evaluate`, inside 300 ms, change the gap, hold the render and release the read; wait 600 ms: the stored photo's stamp is still the new one's ({@link openspec/specs/gallery-wall-extension/spec.md#requirement-the-panel-and-the-tab-show-one-wall}). Its comment says that the lost gap is BL-228
  - Prove both guards once by removing their lines (337–340, 205–207) and seeing them fail
- [x] 2.8 BL-229, BL-232, BL-242, BL-243 — `apps/extension/src/use-wall.ts` as in design.md Decision 4 with its five traps, until 2.4 to 2.7 and every other extension test pass unedited. Correct the comment "there is nothing to write" in `e2e/extension.spec.ts`, "Sample room chosen while the smaller copy is made stays the saved wall" (Decision 3). Run the three extension e2e files three times over: no flake

## 3. Verify, delete, review, archive, ship

- [x] 3.1 pnpm fix, pnpm test, and the full e2e suite
- [x] 3.2 docs/backlog.md: delete shipped BL-193, BL-229, BL-232, BL-242, BL-243 and retired BL-210, BL-211, BL-236. BL-226, BL-228 and BL-230 stay `open`; correct their text where `load` or `loadNewer` now reads differently
- [x] 3.3 /code-review high in a fresh subagent; fix, log the rest as new BL items
- [x] 3.4 archive (/opsx:archive flow, no Tracker), then by hand:
  - `openspec/specs/gallery-wall-extension/spec.md`, Behavior: "a write that changes nothing saved is skipped"; the page that "then reads the wall again" after a kept photo; the copy's second try "unless the other page's wall was read"; "A write started before the other page's write landed is dropped"; the exception for a waiting change that alters nothing saved
  - `openspec/specs/actual-size/spec.md`, Edge Cases: the bullet on a typed screen size
- [x] 3.5 Preflight, push, PR, auto-merge. Say in the PR that the four wall fixes reach visitors with the next upload to the Chrome, Edge and Opera stores
