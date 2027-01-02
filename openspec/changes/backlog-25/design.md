# Design

## Context

Members and motivation are in proposal.md. Triage read the code at `bdccd23` on 2027-01-01. Everything here was traced in the code, **not reproduced**: the tests in tasks.md are the first reproduction. Line numbers are `apps/extension/src/use-wall.ts` at that commit unless another file is named. backlog-24's design (archived 2027-01-01) explains `running`, `owed` and `failure`, which this change builds on.

| Id     | Lane | Why                                                                                    |
| ------ | ---- | -------------------------------------------------------------------------------------- |
| BL-248 | B    | An existing test pins the bug (Decision 5); the saved line is settled by the spec      |
| BL-247 | A    | The spec already says both pages show the stored wall                                  |
| BL-228 | B    | The owner chose which change wins (Decision 1)                                         |
| BL-230 | B    | The owner chose what "Sample room" shows (Decision 2); three tests change (Decision 5) |
| BL-226 | B    | The owner chose when the print stays (Decision 3) and parked two paths (Decision 4)    |

## Goals / Non-Goals

**Goals:** a wall this page heard of and did not show is always read later; a failed read never replaces a wall on screen; leaving a photo step unchanged writes nothing.

**Non-Goals:** BL-249 to BL-253 and BL-246. Do not fix them in passing. In particular, an `added` read keeps winning over everything.

## What the bullets get wrong

- **BL-230:** "Nothing stored is lost" holds in the sample room only. On a wall photo `savedPhoto` returns a new object in `photo` mode (`saved-wall.ts:122`), so `sameSaved` is never true and the unchanged layout is written 300 ms after "Back to my photo". It also takes a print the panel added (BL-226). "Neither writes nor reads" is wrong too: the write runs and finds nothing to save, which is what pays an owed read.
- **BL-228:** it is not only a change that is lost. A photo step opened in those milliseconds is thrown away.
- **BL-247:** sample room only. On a wall photo the change put back is written anyway, over the other page's.
- **BL-226:** only the panel has "Add", so its second path needs two side panels, in two windows.

## Decisions

### 1. BL-228: a change made while the other page's wall is being read

- **A (recommended).** The change made here wins. The other page's layout is overwritten, its new photo is kept. Same rule as a few milliseconds earlier or later, and a photo step opened then stays open.
- **B.** The other page's save wins, as today. The closing photo step needs a fix of its own.

**Answer:** A (user, 2027-01-01)

### 2. BL-230: "Sample room" picked to leave the upload step, after the other page saved a first photo

- **A (recommended).** The shared wall, photo included. The tab shows the sample room, then about 0.3 s later the photo wall. One rule; the jump may surprise.
- **B.** The sample room, for both pages. More code, and frames moved or added on the photo wall are laid out afresh.

**Answer:** A (user, 2027-01-01)

### 3. BL-226: a print added in the panel while the tab is in a photo step

- **A (recommended).** It stays unless a new photo is picked: that starts the layout afresh and drops added frames, as within one page.
- **B.** It is also hung again on the new photo. Noticeably more code.

**Answer:** A (user, 2027-01-01)

Two ways out of "Change photo" lay the template out afresh with no new photo picked: "Sample room", and "My wall photo" on a layout with frames moved, added or removed. May they drop the print too?

- **A (recommended).** Yes, as within one page: switching walls is the later action. "Back to my photo", and "Sample room" before any photo, keep the print.
- **B.** No: the print is carried over. Needs a merge rule.

**Answer:** A (user, 2027-01-01)

The review found a third case. The tab is in "Change photo" and the other page switches to "Sample room"; "My wall photo" or "Back to my photo" is then pressed in the tab with the layout unchanged.

- **A (recommended).** The same rule as Decision 2: the tab shows the photo, then about 0.3 s later the stored sample room. Picked again, "My wall photo" stays.
- **B.** "My wall photo" keeps the photo and moves both pages to it. A little more code.

**Answer:** A (user, 2027-01-02)

### 4. BL-226: its two rarer paths

- **A (recommended).** Park them until a report. The fix for two panels only changes which print is lost; the other needs a new answer from `writeWall` and the picture's bytes put back.
- **B.** Fix both now.

**Answer:** A (user, 2027-01-01). Logged as BL-249 and BL-250.

### 5. Existing tests

Each was asked by name; each answer is **yes (user, 2027-01-01)**.

1. **`e2e/extension-races.spec.ts`, "a stale page's added frame gets its own id", and `e2e/extension-try.spec.ts`, "a stale page's print gets its own id and picture".** They make the second page out of date by leaving it in the upload step; after BL-230 it catches up. Only the setup changes: right after the second page opens, it stops hearing other pages (one `evaluate` that makes `MessageEvent.prototype`'s `data` read `{ from: "worker" }` for any message whose `from` is not "worker"; `seedTry`'s ping must still arrive; without `try` both listeners ignore that message). Steps and assertions stay. The comments saying that backing out makes the wall stale are corrected.
2. **`e2e/extension-races.spec.ts`, "back to the sample room keeps the first photo, saved by the other page".** "Sample room" and the gap of 2 run in one `evaluate`, inside 300 ms. Otherwise a slow machine sees the jump of Decision 2. Assertions stay.
3. **`e2e/extension.spec.ts`, "a wall that cannot be read again leaves the tab's warning".** It expects the default gap 3, which is BL-248. It becomes 2, the comment goes, and the test first waits until the read was refused (count the refusals in its `transaction` override) and 600 ms more: gap 2 is on screen before the read, too, and the count rises before the result is drawn. The warning assertions stay.
4. **`e2e/extension-try.spec.ts`, "a gap changed just as the tab's new photo arrives does not store the older one".** The comment "The gap itself is lost: BL-228." becomes an assertion that the stored gap is 2.

### 6. One rule: a wall heard of and not shown is owed (technical, decided by Claude)

`owed` and its payer, the `finally` of `write` (402–408), exist since backlog-24. Every visitor's change, an undo and a way out of a photo step included, makes a new state object, so a write follows within 300 ms, and that write pays even when it finds nothing to save. No timer, effect or retry is needed.

- **`loadNewer`, in a photo step (436):** set `owed`, return. The `justAdded` branch comes before it (found in review): a photo step opened right after "Add" must not stop the print from being written again.
- **`loadNewer`, a change waiting (438–450):** set `owed`, return, whatever the change is and whether or not a write is running. The comparison with `savedPhoto` and `sameSaved` goes. A selection then delays the other page's wall by at most 300 ms. The `justAdded` branch stays first, as it is.
- **`loadNewer`'s own read (453):** `load("owed")` in place of `"plain"`, which already gives way to a waiting change and to a photo step (216).
- **`load`, a read that failed with a wall on screen** (`!read` and `applied.current` set): after the check at 216, set `owed`, tell the reducer, return. Nothing else moves: not `record`, `pending`, the pictures' URLs, or `failure`. `loads` moves only for an `added` read (found in review): a save under way is then given up as when the read succeeds, or it would land over the new print. The wall is then read again after it, or, with a failed save, a waiting change or a photo step here, after the next save that lands.
- **The reducer** gets one action for that: `save` becomes "unknown", or stays "failed". `planner` and `hasPhoto` stay.
- **`savedPhoto` (`saved-wall.ts:122`):** an unchanged photo is the very same one in `photo` mode too, see Trap 2.

Stays as it is: the first read (`load()` at 460) and `addPrint`'s read (573) are `plain`; "Add" (`added`) wins over a waiting change, a running write and a change or photo step begun during its read.

Rejected:

- **Every plain read gives way.** `addPrint`'s read would then yield to a change without the print, whose save drops it.
- **Reading at the moment the step is left.** The way out is itself a waiting change, so the read would give way; and an unchanged way out costs only 300 ms.
- **Clearing `owed` when this page's own write lands.** `owed` has other reasons to be set; one spare read is cheaper than telling them apart.
- **Trying a failed read again on a timer.** At most one read per save, plus one per message, cannot loop.

### 7. The saved line after a failed read (technical: the spec and the BL-224 boards already say it)

No line, since nothing is known; a warning stays. Keeping "Saved on this device" could be untrue, and a warning would claim a loss that did not happen. If reads keep failing, the line comes back with each save and goes again.

## Traps

1. **`loadNewer` must not compare photos.** It has no bytes at hand, so it calls `savedPhoto` with the stored photo's. With Trap 2's change, a new photo of the same size with the same marks and scale (two phone shots) would read as the stored one, and its waiting save would be dropped. Decision 6 removes that comparison; do not bring it back.
2. **`savedPhoto`.** Replace the early return at 122 by one for a photo on screen with no stamp on the kept one (`state.mode === "photo" && !kept?.stamp`). `fromStore` no longer matters there: the file is compared as the object it is. A v1 photo has no stamp, so its bytes are put again, and only a new object gets the smaller copy when they do not fit (337). Existing unit tests use photos with no stamp and must pass unedited.
3. **The ways out of a photo step differ.** "Back to my photo" keeps the layout. "Sample room" keeps it only before a photo is picked. "My wall photo" lays the template out again (`relaid`), so it is unchanged only when nothing was moved, added or removed and the view is "Layout". Each of the others is a real change and is saved over the other page's layout, a print included (Decision 3): the spec's "leaving the step in a way that changes the layout". What counts is the result, not the button.
4. **"A wall read under way at Add does not take the frame away"** (`e2e/extension-try.spec.ts`, three variants) expects exactly two reads. Its message arrives with nothing waiting, so the count must not change.
5. **`load` clearing the waiting change (224–225)** is still needed by the `added` read. The test that guarded it guards something else once BL-228 is fixed, hence the new guard in tasks.md.
6. **A failed `added` read.** `loadNewer` has already given up the waiting change. It stays on screen, unsaved, with no line, until the next change. Do not write it: it would take the new print off the wall.
7. **The first read has no wall to keep.** `applied.current` is null then: the planner starts fresh, as today, or the page would never become ready.
8. **Order.** BL-248 first: the other fixes add reads.
9. **Comments** that describe the old rules: 64, 102–108, 140, 187–191, 211, 423–433, 447, and `saved-wall.ts:122–123`.

## Risks / Trade-offs

- **The other page's change is overwritten more often than today** in one case: a change made in the milliseconds of a read (Decision 1).
- **A change within 300 ms of leaving a photo step** is saved on the old layout, over the other page's, a print included. The visitor would have to act on a wall they have only just got back to.
- **After a failed read**, this page's next change can overwrite what the other page saved. Today it overwrites the whole wall with the default one.
- **One more read** after a save that overlapped the other page's. Such a read closes an open size picker or dialog, as any message from the other page does already.
- **None of this has been seen.** A test that does not fail on today's code means the trace is wrong there: tasks.md says what to do.
