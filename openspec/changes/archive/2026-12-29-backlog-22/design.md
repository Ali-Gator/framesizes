# Design

## Context

Members and motivation are in proposal.md. Triage on 2026-12-24 read the code at `dec8c11`. BL-218's rules were tried in memory on 14 small shop snippets in jsdom; nothing else was run, and no live shop was looked at.

| Id     | Lane | Why                                                                                   |
| ------ | ---- | ------------------------------------------------------------------------------------- |
| BL-227 | A    | The spec already says the photo is kept and the last write wins                       |
| BL-223 | A    | A technical choice; no new wording or drawing                                         |
| BL-224 | C    | Needed a drawn board and wording, approved 2026-12-24                                 |
| BL-218 | B    | The owner picked which links may sit in a print's card (Decision 1)                   |
| BL-219 | B    | The owner agreed that two addresses can be one print (Decision 2)                     |
| BL-225 | A    | The localization spec already asks for it; Edge's and Opera's pictures show the shape |

## Goals / Non-Goals

**Goals:** a stored photo always sits with its own scale; one large photo never costs a visitor the rest of the wall; the extension never claims a save that did not happen; a name that is right today never changes.

**Non-Goals:** `unlimitedStorage` (a new permission, and no help on a full disk); telling a full device from a blocked one; retrying a failed save on a timer; a revision check on the whole wall (BL-226); a `section` as a print's card, and a neighbour drawn as a CSS background (both go to BL-221).

## What the bullets get wrong

- **BL-223** says every later save fails. Saves fail only while the new photo is on screen; "Sample room" makes them work again. It also misses a second loss: `toSaved` counts a held, scaled photo as the wall in "Change photo", while `savedPhoto` returns the older stored one, so the new layout is written on the old photo.
- **BL-227** is wider than it says. When the page knows of no photo, its write deletes the other page's bytes. A page in a photo step ignores the other page's message, so the damage can come long after 300 ms. A replayed journal has the same hole.
- **BL-224** says translated wording is needed. The extension's pages are in English only, so it is not. The panel's line is false only when an older photo is saved; the tab's can be false in every case.
- **BL-218** needs a picture with no usable `alt`: with one, the try is already named from it.

## Changes per member

### BL-227: the stored photo wins over a stale one

`saved-wall.ts`:

- A small pure function beside `artChanges` takes the `current` to write and the stored `current`, and says whether the stored photo must be kept: the stored one has a photo with a stamp, and the stamp differs from the one being written, or none is being written.
- `writeWall`, only when `putPhoto` is null, reads the stored `current` first in the same transaction. When the photo must be kept, it writes this layout with the stored photo's meta and leaves the `photo` key alone. It resolves with whether it did so.
- The stored photo counts only when the `photo` key holds bytes. Meta with no bytes would otherwise send every edit down the keep-and-reload path.
- With `putPhoto` the first request stays the `put`: a closing write with new bytes has no journal. Without it the journal covers a dropped write.
- `replayJournal` needs no change: it calls `writeWall(journaled, null)`.

`use-wall.ts`, `write`: when the stored photo was kept, leave the old stamp with the old Blob in `record.current` (never the new stamp beside the old Blob: the next write would then store the mismatch), send `hasPhoto: true`, and read the wall again, unless a photo step is open or a newer change waits. If one does, its own write is caught by the same check.

### BL-223: the original first, then one smaller copy

- **`write`:** when `writeWall` fails and the write carried photo bytes, make the smaller copy and try the write once more with it. The copy is always made from the original and held as one promise per photo URL, apart from `picked`: a newer write that fails while it is being made uses the same one, and no copy is ever made of a copy. Only when the copy's write has committed does it take the original's place in `picked`: from then on the Blob is the same object on later saves, so the bytes are not written again and the journal works. Until then each save tries the original first, so it is stored if room returns. Drop the held copy where `picked` is pruned. The recorded `width`, `height`, marks, floor and scale do not change: marks are in the picked photo's pixels and are drawn as shares of that size.
- **After the copy is made, check again before writing:** a load since the start makes this planner stale, and a newer write started here takes over (a counter bumped by each `write`). Without the second check a slow copy could put an older layout over a newer one, "Sample room" for example. The copy's write starts in the same task as the check.
- **The helper** (new file in `apps/extension/src`): `createImageBitmap`, `OffscreenCanvas`, `convertToBlob` as `cropShot` does, WebP at quality 0.85 (it keeps transparency). It returns nothing when the picture cannot be decoded or the copy is not smaller; the write has then failed. The target size is a pure function with its own unit test.
- **Why only on failure:** almost every phone photo is over 2,400 px, and a full device is rare. Shrinking every photo would soften the picture for everyone. 2,400 px is twice the tab's 1,200 px column.
- **`savedPhoto`:** keeps the planner's photo whenever it is held with its scale, the same test `toSaved` uses, and no longer asks for `mode === "photo"`. That closes the "Change photo" loss. Picking another photo clears the scale, so an unscaled photo still changes nothing.
- **Unreadable bytes:** in `write`, when the planner holds a scaled photo whose URL is not from the store and `bytesOf` gives nothing, write nothing, count the save as failed and answer `false`. `savedPhoto` still returns the older photo there, as its unit test pins, so the check belongs in `write`.
- A `write` for "Add" that a newer write overtakes answers `false`, and the try stays stored; the next page to load deletes it, since a saved wall holds its frame.

### BL-224: the line follows the last save

- `useWall` gains one value, `save`: `"unknown"`, `"saved"` or `"failed"`. `hasPhoto` keeps its meaning: the hang view uses it.
  - `"saved"`: a load that read storage, or a write that landed, or a write that found nothing to save.
  - `"failed"`: a write whose last try failed, or one not made because the bytes of the scaled photo on screen could not be read.
  - `"unknown"`: before the first read, and after a read that failed. A failed read does not clear `"failed"`.
  - A stale or overtaken write changes nothing, and a print's picture that did not fit is not a failed save.
  - `write` returning `false` also covers a stale planner and a removed print, so set the value where the write fails, not from the answer.
- `toolbar.tsx`: `SavedLine` takes the saved text (or none) and the failed text. The warning sits in a `role="status"` element that is in the page from the start, so a screen reader hears it. The saved line is not announced.
- `panel.tsx`: failed shows the warning; saved shows today's line only with `hasPhoto`. `tab.tsx`: failed shows the warning, saved "Saved on this device", unknown nothing.
- `extension.css`: scope the second `.x-saved` rule to `.x-tabbar`. Unscoped, it overrides the panel's own, so the panel's line lacks the 13/16 text, padding and bottom border of the approved boards e to g. Warning colours: `--fair` icon, `--fair-soft` ground, `--ink` text.

### BL-218 and BL-219: `read-page.ts`, one edit

`readPage` is injected as source, so every helper stays inside it. Sizes, picture and box do not change.

- **BL-219, in `shared` only:** this is added to today's test, never put in its place: a link to the same path, whatever its query, still does not count as another page's, so `?color=red` repeating the name keeps it. A link also counts as this print's when its host (without "www."), its last path part and its query are the same as the clicked link's, `variant` left out of both queries. An address with no last part never matches. The query is compared so that `/en/product?id=2` never counts as `/product?id=1`.
- **BL-218, a last step before the page's title:** the walk that `headings` makes, with a wider test of the box. In the wider card these no longer end it: a link to the same path whose query differs only by `variant`, a link whose only query is `add-to-cart`, and a link to another page. These do: an `img` outside a link to this print or its variants, a link to this path or this page with any other query, the page's `h1`, and `section`, `main`, `aside` or `body`. The headings it finds pass the same `names` filter, `shared` included.
- Card limits compare whole addresses, never BL-219's looser test. Otherwise a neighbour could count as this print.
- Both are needed for the card whose picture and name link to two addresses.
- `inCard` and the order of the other sources stay as they are, so a name found today cannot change, apart from one BL-219 lets back in.

### BL-225: four attributes

`lang="en"` on the four `<text>` elements that hold the extension's name in `pin-picture.tsx` (tab title and menu row, in the left-to-right and the right-to-left drawing), as `edge-pin-picture.tsx` and `opera-pin-picture.tsx` do. No stylesheet selects by language and the font is set, so nothing moves.

## Decisions

### 1. BL-218: how far past other links a print's name may be looked for

Only when today's rule finds no name.

- **A (recommended).** Past this print's variants, "Add to cart" and links to other pages, ending at any other picture. Covers most shops. In rare layouts the name can be a neighbour's or a nearby heading, where today it is the page's title.
- **B.** Only past variants. Safer; artist links still give "Wall Art".
- **C.** Leave it.

**Answer:** A (user, 2026-12-24)

### 2. BL-219: when two addresses are one print

- **A (recommended).** The same site and the same ending. Keeps the name wherever it is written. In a shop where every print's address ends in the same word, a repeated slogan could become the name.
- **B.** Only rescue a repeated heading in the clicked link. Other names stay lost, and "Limited edition" could become the name.
- **C.** Both, with both risks.
- **D.** Leave it.

**Answer:** A (user, 2026-12-24)

### 3. BL-224: who draws the boards

- **A (recommended).** Claude adds a row to the T23 canvas and the owner approves it.
- **B.** The owner draws it from a brief.
- **C.** No board: only hide the false line, and keep the message in the backlog.

**Answer:** A (user, 2026-12-24)

### 4. Batch size

The ceiling is five. **Answer:** all six (user, 2026-12-24).

## Approved boards (BL-224)

T23 canvas, https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv, version 1798137672-0846, row "BL-224: when a save fails": n1 panel saved, n2 panel failed on a wall photo, n3 panel failed in the sample room, n4 tab saved, n5 tab failed. n1 and n4 repeat boards g and h.

**Approved:** the owner, 2026-12-24, look and wording. The wording went through `humanizer:humanizer` before the approval; do not reword it.

## Risks / Trade-offs

- Hand moves made over the old photo carry onto the new one (BL-227) and can sit oddly there. Sizes stay right, and dropping the change would lose the visitor's work.
- With the smaller copy, the magnifier and "Change photo" look a little softer after a reload.
- A wall that was already paired with the wrong photo cannot be detected or repaired.
- BL-218 can still take a neighbour's name when the neighbour's picture is a CSS background and the clicked card has no name anywhere.
