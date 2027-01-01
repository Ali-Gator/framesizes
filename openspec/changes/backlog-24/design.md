# Design

## Context

Members and motivation are in proposal.md. Triage read the code at `3519157` on 2026-12-31. BL-193's numbers were computed. The four wall races were traced in the code, **not reproduced**; the tests in tasks.md are their first reproduction. Line numbers are `apps/extension/src/use-wall.ts` at that commit.

| Id     | Lane   | Why                                                                                |
| ------ | ------ | ---------------------------------------------------------------------------------- |
| BL-193 | B      | The spec required the note; the owner chose to drop it for this case (Decision 1)  |
| BL-232 | B      | The spec let the other page's save win; the owner chose the new photo (Decision 2) |
| BL-242 | A      | The spec already says the newer photo stays                                        |
| BL-243 | A      | The spec already says both pages show one wall                                     |
| BL-229 | A      | The spec already says a change is saved; one stale test comment (Decision 3)       |
| BL-210 | retire | Indexed, all checks passed                                                         |
| BL-211 | retire | Indexed, all checks passed                                                         |
| BL-236 | retire | Indexed, all checks passed                                                         |
| BL-245 | D      | Waits for Google to crawl the page                                                 |

## Goals / Non-Goals

**Goals:** after any overlap of a save and a read, the screen and the store hold the same wall; a new photo is never replaced by an older one.

**Non-Goals:** BL-246 (the photo's file still being read), BL-226 (rare ways an added print leaves the wall), BL-228 (a change made in the milliseconds of a read), BL-230 (backing out of a photo step). Do not fix BL-230 in passing, though the owed read below makes it look like one line: "a stale page's added frame gets its own id" needs that page to stay stale.

## What the bullets get wrong

- **BL-193:** not only touch screens. An 8K-wide desktop at 100% does it too (7680 × 4320: 36.7 in gives 240.1 px per inch).
- **BL-229:** an undo after "Add" does not do it, since the frame counter has moved. Neither does a mark put back in "Change photo": marks can only be moved after the scale is cleared. The likely case is not in the bullet: "Sample room" picked while the first photo's file is being saved.
- **BL-232:** the bullet's path, a read after a kept photo, is the rare one. Any save in the other page while the copy is being made does the same, through `loadNewer`'s plain read.
- **BL-243:** the first put has the same hole, on any device. And reading the wall once more after the save is not enough by itself: the screen shows the other page's wall until then, and a change made there saves the older photo over the new one.

## Decisions

### 1. BL-193: what the note says when our own guess is typed

- **A (recommended).** Nothing: no note when the typed size is the one the check already uses. No existing test changes. The guess stays up to a rounding step outside the range (7.1 in gives 99.8 px per inch), and the button still saves the range's end.
- **B.** Round the guess toward inside the range, so it always fits. Two existing tests change.
- **C.** New wording for this case. One more line of copy.

**Answer:** A (user, 2026-12-31)

### 2. BL-232: a new photo being made smaller, and a change saved in the other page meanwhile

- **A (recommended).** The photo is kept, with the layout of the page it was scaled in. The other page's change is overwritten. Picking and scaling a photo is far more to redo.
- **B.** The other page's change is kept, as the spec says today. The photo is lost, and the page then says so.

**Answer:** A (user, 2027-01-01)

### 3. BL-229: a comment in an existing test

`e2e/extension.spec.ts`, "Sample room chosen while the smaller copy is made stays the saved wall", says "there is nothing to write". After the fix the sample room is written, since an earlier save is still running.

- **A (recommended).** Correct the comment; steps and assertions stay.
- **B.** Leave it, out of date.

**Answer:** A (user, 2027-01-01)

### 4. One rule for the four races (technical, decided by Claude)

**A read that lands while a write of this page is unsettled gives way, and the wall is read again once no write is running.** It takes two refs, and replaces the `writes.current !== turn` check in `load`.

- **`running`**, a count of unsettled writes. Up on entry to `write`; down exactly once per write: on every early return and failure, and on success in the same step that sets `record.current`, before the picture puts. Never reset by `load`.
- **`owed`**, a read still to make. Cleared only where a load applies its wall.

Rejected:

- **Reading again before applying, when a put was issued meanwhile.** Needs a count of its own, and does not cover the time the smaller copy is being made (BL-232).
- **Reading again after the put only.** Shows the other page's wall in between (see BL-243 above).
- **Giving way only while a photo is saving.** Leaves the layout-only case of BL-243.
- **Comparing an undo with the wall being written (BL-229).** It says "saved" early, and a failure of that write would then go unseen.
- **Queueing writes one after another.** A closing page's write must start its put in the same task.

### 5. What the code settled (technical, 2027-01-01)

- All eleven race tests failed on the old code for the reasons given here, so no scenario was dropped.
- A third ref, `failure`, says whether the latest save failed, and lets a read tell a failure that came after it began. Shown state cannot be read from the callbacks. A save that lands, finds nothing to save, or a load clears it; an older save that lands does not, and the warning stays.
- Paying sits in one `finally` around `write`, so every exit reaches it. The `failure` ref alone holds it off after a failed save.
- An owed read that gives way sets `owed` again: another read may have cleared it meanwhile.
- The write count is no longer bumped before the smaller copy's put: only `load`'s old check needed it.

## Changes per member

### BL-193: `check.tsx`

The note also requires `typed !== sizeInUse(state, step)`. Compare with the size in use, not with `guess`: on 501 × 501, 7 typed and accepted and then 7.1 must still read "This screen can't be 7.1 in. The check uses 7 in."

### BL-229: `write` and `loadNewer`

`sameSaved` asks whether the wall is already stored, but `record` moves only when a write lands.

- `write` (284): take the "nothing to save" exit only when no other write is running.
- `loadNewer` (391–399): while a write is running, a waiting change counts as real. Set `owed` and return, so the other page's wall is read after it. The `justAdded` branch stays ahead of this check.

### BL-232 and BL-243: `load` and `write`

- **`load`** knows why it runs. Three kinds: plain (the start, a message, the journal event, `addPrint`'s own read), `added` ("Add" in the other page) and owed. Only the owed read yields to a waiting change (BL-228 stays as it is). After its read, before `loads` is bumped (203):
  - a write is running, and the read is not for an "Add": set `owed`, return;
  - a save failed since this read began, and the read is not for an "Add": set `owed`, return. Such a read was queued behind the refused put and lands once nothing is running; applied, it would take the photo and the warning away (BL-232 again);
  - an owed read, and a change waits or a photo step is open: return, `owed` stays set (as `yields` does today).
- **Paying.** At the end of `write`, and on every exit but a failed save: when `owed` is set, no write is running, no change waits and no photo step is open, start the owed read. This replaces the `load(true)` at 362: a kept photo of the other page's sets `owed`.
- **A failed save does not pay**, and nothing pays while the latest save is a failed one: an older write that leaves at 311 would otherwise wipe a newer one's warning. The next save that lands, or finds nothing to save, pays. A read that begins after the failure still applies, as the spec says today.
- **"Add" in the other page still wins** (`added`): its read applies while a write runs, and bumps `loads`.
  - A write still making its copy then drops itself at 311, as today. The new photo is given up with no warning; this needs "Add" in one page within the second a photo is being shrunk in the other.
  - A write whose put was already queued lands after that read. On success with `loads` moved: leave `record` as the load set it, set `overtaken` and `owed`. Otherwise the screen and the store differ until the next change. That the print itself can be lost there is BL-226's third case.

### BL-242: `load`

- A read under way as a new photo's save starts is covered by the rule above.
- "Add" just as a read lands: `current.current` follows the wall only once React has drawn it, so "Add" builds on the older photo's wall. Set `current.current` where `applied.current` is set (236). This also closes the way two reads in a row draw the older picture at the new photo's scale: the kept URL is judged by `current.current`.
- The two guards without a test: the photo `record` keeps when the other page's was kept (337–340), and `load` clearing the waiting change (205–207).

### Traps

1. "A wall read under way at Add does not take the frame away" (`e2e/extension-try.spec.ts`, three variants) expects exactly two reads. The held read gives way; "Add"'s change still waits for its 300 ms, so that write finds nothing to save and pays. `addPrint`'s own read must not add a third: it returns when no load was applied.
2. A missed `running` decrement on a failure breaks "a failed save says so in the tab until the wall is as saved again" and stops every later read. Cover all exits: stale after the bytes, unreadable photo, nothing to save, overtaken before the second try, failed put, success.
3. The picture puts must stay outside `running`: a slow picture would hold off the other page's wall.
4. `hasPhoto` follows what was stored, not `owed`.
5. Correct the comments at 104–108, 132–135, 172, 202, 318, 360–361 and 379–388 that describe the old rules.

## Risks / Trade-offs

- **An extra save and read** when something changes during a save. The pages cannot answer each other forever: a loaded wall is never written back.
- **After a failed save**, the next message from the other page still replaces the unsaved wall and its warning, as the spec says ("until … the saved wall is read again").
- **A change in the other page is overwritten** by a photo being saved (Decision 2), as it already is by any change waiting here.
- **A slow read of a new photo's file** now holds off the other page's wall for that long; before, it dropped the photo.
- **None of the races has been seen.** A test that does not fail on today's code means the trace is wrong there: tasks.md says what to do.
- **The extension's fixes ship with the next store upload**, not with the merge.
