# Design

## Context

Members and motivation are in proposal.md. Triage on 2026-12-24 read the code and ran two checks, neither of which touched the repo:

- **Storage.** Writes in the built extension's own origin against a real quota (CDP `Storage.overrideQuotaForOrigin`), each ordering four times.
- **Layout.** The BL-16 CSS injected into the live pages, at 320, 375, 390, 520 and 528 px, on all 18 pages that show the block.

| Id     | Lane | Why                                                             |
| ------ | ---- | --------------------------------------------------------------- |
| BL-216 | A    | A fix in two functions; no existing test pins today's behaviour |
| BL-215 | A    | The spec already asks for the result; safe once BL-216 is in    |
| BL-222 | B    | Needs 27 new words and one edit to an existing test             |
| BL-16  | C    | Needed a drawn board, approved 2026-12-24                       |

## Goals / Non-Goals

**Goals:** nothing a visitor added or changed is lost because one picture is too large or the panel closed early; a translated page names its landmark in its own language; the block costs a phone about half the scrolling.

**Non-Goals:** a wall photo that does not fit (BL-223); telling the visitor a save failed (BL-224); saving a picture there is no room for; a change to which cards the block lists or to its layout from 528 px up.

## What the storage check showed

A 60 MB picture under a 90 MB quota, the try already holding one copy. "Fails" is `QuotaExceededError`.

| Order of writes                                        | Layout | Picture |
| ------------------------------------------------------ | ------ | ------- |
| Layout and picture in one transaction (today)          | fails  | fails   |
| Two transactions started in the same task              | fails  | fails   |
| Layout committed, then the picture                     | saved  | fails   |
| A second layout write queued behind a failing picture  | saved  | fails   |
| Delete the try and put the picture in one transaction  | –      | fails   |
| Delete the try, then the picture, at once or 1 s later | –      | fails   |

- Starting the picture's write before the layout has committed loses the layout. **The picture's transaction must be opened only after the layout's has completed.** This is the trap in this change.
- While the page holds the picture read from the try, deleting the try frees no room for it. So a picture that does not fit is not saved in that session, and no test may expect it to be.
- The failing write ends within about 10 ms, so it does not hold up later saves.

## Changes per member

### BL-216: the layout first, then each picture

`saved-wall.ts`:

- `writeWall(current, putPhoto)` writes `current`, the photo's bytes and the removal of `art:` keys whose print is gone, in one transaction, as today, and no longer puts pictures. The photo must stay with `current`: scale and marks belong to those bytes. `replayJournal` already passes no pictures.
- `writeArt(frameId, picture)` becomes a write that, in one transaction, reads the stored `current` and the keys and puts the picture only when the stored wall holds that print and the key is missing. It uses `artChanges` with a one-entry map, whose contract and unit tests do not change. A picture is therefore never left behind for a frame no saved wall holds.

`use-wall.ts`, `write`, after the layout has committed: drop the journal, prune `pendingArt`, set `record.current`, send "saved" and post on the channel, as today. Only then write the pictures, one after another, each failure swallowed: those of the prints on the wall this write saved, picked before the prune, which looks at the wall on screen. When at least one was stored, post on the channel again, so the other page, which may have drawn the frame plain, reads its picture. A picture that failed stays in `pendingArt` and is tried again after the next layout write.

`write` returns a promise of a boolean: `true` when the wall is saved as given (also when there was nothing to save) and every picture's write has settled either way; `false` when the page was stale or the layout's write failed.

### BL-215: the wall at the click, the try after it

- `addPrint` keeps the planner its probe computes, sets `pendingArt` as today, dispatches, and calls `write` with that planner at once. `saved` is that write's result. It no longer calls `writeArt` itself. The debounced write 300 ms later finds nothing new in the sample room (`toSaved` drops the picture's object URL); on a photo wall it writes the layout once more, without the photo's bytes.
- `useTry.clear` still calls `endTry` first. For an added print it then waits for `saved`: when `true`, `finishEndedTry({ id })` deletes the try without writing its picture again; when `false`, the try stays stored. This page does not show it again (`endedHere`); the next page to load offers it if no saved wall holds its frame, or deletes it if one does. "Back" is unchanged.
- A load under way at the click can finish after it and put a wall without the new frame on screen; the next edit would then save that wall. So when `loads` has moved by the time `write` is done, it loads the wall again, unless a change is waiting or a photo step is open (the check the channel's listener makes).
- Found while building: a waiting change that holds the new frame is from before that load, which drops it, so it does not stop the reload; one without the frame came after, and does.
- Found while building and in the reviews: with "Add" written at the click, a change made in the other page up to 300 ms earlier was saved after it and took the print off the wall. So the message of an "Add" write says `added`, and a page with a change waiting then gives it up and reads the wall: the later action wins, as before. In the 300 ms after its own "Add" (`justAdded`), a page that hears of another write saves its wall once more (`overtaken`), so an older write of the other page that lands just after "Add" is put right.
- Any other waiting change still holds off the other page's wall, unless it alters nothing saved, such as a selection: that one is dropped and the newer wall read. Writing it would undo the other page's change. On a photo wall the waiting write still goes ahead, as before this change.
- `writeArt` returns `null` when the stored wall no longer holds the frame, and `write` then returns `false`: the try stays, and the next load joins or offers it.
- When the save at "Add" fails and the visitor then takes the frame off, with "Remove", a template switch or the "Wall" select, the print came back as a try. Any action that drops the added frame now drops it from the ended try's note and deletes the try.
- `journalFor` does not change: a replay would pair the new scale with the old photo's bytes.
- Comments that say the opposite change with it: `clear`, `AddedPrint`, `pendingArt`, and in `store.ts` the notes on `JOURNAL`, `TryRecord` and `finishEndedTry`.

| The panel closes…                          | What the next open finds                                                          |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| before the layout commits, new or v1 photo | no journal; the try is stored and its frame on no wall: offered again             |
| before the layout commits, any other wall  | the journal has the frame, the try the picture: joined, as today                  |
| after the layout, before the picture       | the wall has the frame, the try the picture: joined by `finishEndedTry`, as today |
| after the picture, before the try's delete | the try is over and is deleted                                                    |

BL-217's first leftover (a second panel offers the finished try while the picture is being written) closes with this: a panel that loads after the click sees the frame as soon as the small layout write lands. Its other two stay.

The two fixes land together. With the new `writeArt` but the wall still written 300 ms later, the picture would find no saved frame and be skipped, and `finishEndedTry` would then need room for it.

### BL-222: a named landmark

`Breadcrumbs` gets an optional `label`, "Breadcrumb" by default, so its other 17 callers and its unit test do not change. The new copy key `crumbs.nav` holds the name; `satisfies ExtensionCopy` makes a missing one fail the type check. `how-to.tsx` passes it.

The names are each language's usual term for the trail, not a literal "bread crumbs":

| Code | Name                 | Code  | Name                    | Code    | Name                  |
| ---- | -------------------- | ----- | ----------------------- | ------- | --------------------- |
| ar   | مسار التنقل          | hu    | Navigációs útvonal      | ru      | Навигационная цепочка |
| de   | Navigationspfad      | id    | Jejak navigasi          | sv      | Länkstig              |
| el   | Διαδρομή πλοήγησης   | it    | Percorso di navigazione | th      | เส้นทางการนำทาง       |
| es   | Ruta de navegación   | ja    | パンくずリスト          | tl      | Landas ng navigation  |
| et   | Navigeerimistee      | ko    | 탐색 경로               | tr      | Gezinti yolu          |
| fi   | Murupolku            | nl    | Kruimelpad              | uk      | Навігаційний ланцюжок |
| fr   | Fil d'Ariane         | no    | Brødsmulesti            | vi      | Đường dẫn điều hướng  |
| hi   | नेविगेशन पथ          | pl    | Ścieżka nawigacji       | zh-hans | 面包屑导航            |
| hr   | Navigacijska putanja | pt-br | Trilha de navegação     | pt-pt   | Percurso de navegação |

Written by Claude, with no native reviewer, as with the earlier translations.

### BL-16: two columns on a phone

Approved boards: home page canvas https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD, version 1798119933-690b, row "BL-16 — Related tools on a phone": "Phone 390 — Related tools, home page with Canvas live", "Phone 375 — Related tools", "Phone 320 — Related tools", "Phone 390 — a group with an odd number of cards". Light only, as the site is.
**Approved:** the owner, 2026-12-24.

Below 33rem (528 px), the width where today's cards still fall into one column:

- `.fs-tools`: two `minmax(0, 1fr)` columns, 8 px gap.
- `.fs-tool`: 10 px padding, 10 px between thumbnail and name, 12 px radius, centred vertically. The last card of an odd group, a lone one included, spans both columns (`:last-child:nth-child(odd)`).
- Thumbnail 32 px, its frame at 0.7 of today's size with a 2 px moulding. Name 15/20 px. Question `display: none`.
- Group wrapper in `related-tools.tsx`: 16 px above and below, 8 px under the heading.
- Below 22.5rem (360 px), 8 px at the card's sides and between thumbnail and name, not the board's 10: "calculator" had 1.2 px to spare at 320 px and did not fit in CI's Linux font rendering, which runs about 3% wider.

The rules live in `widgets.css`; only the group's spacing classes change in the component. Measured height of the home block at 390 px: 1,379 px today and 1,570 px once C1 is live; with this layout, 830 px with C1. No name was clipped and no page scrolled sideways at any width checked, and every page's block measured the same as today at 528 px.

## Decisions

### 1. The breadcrumb landmark's name on translated pages (BL-222)

- **A:** translate it: 27 new words, and the existing Spanish breadcrumb test finds the `nav` by "Ruta de navegación" instead of "Breadcrumb".
- **B:** keep "Breadcrumb" and mark the `nav` `lang="en"`: no new words and no test edit, but an English name on a translated page.

Trade-off: A adds unreviewed words, B leaves one English label. **Recommendation:** A; it matches the choice made for BL-147.

**Answer:** A, with the test edit approved (user, 2026-12-24)

### 2. "Related tools" on a phone (BL-16)

- **A:** draw two columns of thumbnail and name, on the home page canvas, in place.
- **B:** close the item: the block is about 1,570 px at its final size, not the 2,400 the bullet feared.
- **C:** the owner draws it.

**Recommendation:** A.

**Answer:** A, then the drawn boards approved (user, 2026-12-24)

### 3. How the layout survives a picture that does not fit (technical, BL-216)

The bullet's fix, to try again without the pictures, also works in the storage check. But its second write is queued after the first has failed, so a newer write from this page or the other one can land in between and be overwritten by the older layout; it would need a guard for that. Writing the layout first and alone has no second attempt and no such gap.

**Answer:** layout first, then the pictures (technical choice, decided by Claude per CLAUDE.md, 2026-12-24)

## Corrections to the bullets

- **BL-216** says every later change is lost. A change made within 300 ms of closing survives through the journal, unless a new wall photo is waiting too.
- **BL-215** also happens on any wall saved in the v1 format that holds a photo, even with the sample room shown; when the wall's write fails; and when the other page's wall is loaded at the moment of the click.
- **BL-222**'s fix is right but its refs miss `extension-site`, which governs the translated breadcrumbs, and `seo-base`, which names the `nav` "Breadcrumb" on every page.
- **BL-16**'s 2,400 px assumed all 18 cards on the home page. It lists ten, eleven with C1.
- **backlog-18's design** says a try is deleted after a failed picture write to free its room. The storage check shows it frees none while the panel is open; the reason to delete it now is that the wall holds the frame.

## Risks / Trade-offs

- [The other page can draw an added print plain for a moment] → the second post on the channel makes it read the picture.
- [If even the layout cannot be saved, the finished try keeps its room until the next open] → it is the only copy of the print then. This reverses backlog-18's step 7 for that case only.
- [Two pages writing at once under a full quota can still fail each other's layout] → the closing page's journal covers it when a page is closing; otherwise the next change writes again. Not worth a lock between pages.
- [A quota set through CDP is not seen for a while once the page has written, and `navigator.storage.estimate()` does not show it] → set it before the page's first write. A 20 MB picture of random bytes under 30 MB is enough.
- [The question line no longer helps phone visitors choose] → the names say what each page is; the owner approved the boards.
