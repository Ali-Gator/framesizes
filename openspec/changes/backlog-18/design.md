# Design

## Context

Triaged on 2026-12-22 against `main` at `3868079`, on Linux (Node 22, a preinstalled Chromium, two CPU cores). Each fix below was prototyped in a scratch copy; none of that code is in this change. The site was built there with the same two fonts from npm, because Google Fonts was not reachable.

## Goals / Non-Goals

**Goals:** every size table can be read on a phone; a try ended by the visitor never returns, and an added print keeps its picture; Q2 never states something false about a file.

**Non-Goals:** a scroll hint (BL-118, needs a board); a new phone layout for tables; the crop race (BL-62).

## Members

### BL-214: columns that hold their words

The shared table is `table-layout: fixed` with `min-width: 600px` and 146 px per `num` column. What is left goes to the other columns, and three tables run out. Measured at 390 px, content width against cell width:

| Table                 | What happens                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| F4 dimensions         | "Frame" and "Mat holds" get 8 px each for 58 px of text, so "4x6" prints over "4 × 6 in"        |
| G2 bed table          | 146 px columns hold up to 220 px in inches and 262 px in cm; its wrap rule starts only at 48rem |
| PH1 "How much … cuts" | the first column gets 16 px for 169 px; still 118 px at 768                                     |

BL-128's guards run at 1280 only, so nothing caught it. Fixes, in each page's own CSS:

- F4: wrap the table in `.mf-dims`, `min-width: 780px`.
- G2: apply the existing 48rem rules (shared widths, wrapped cells) at every width; the 64rem rules stay.
- PH1: mark the second table `.ph-cuts`, `min-width: 680px`, `num` columns 118 px.

With these the overlaps are gone at 320, 390, 500, 600, 768, 1024 and 1280 px, in inches and cm.

Two things a guard must allow: PH2's and Q2's group rows span empty cells on purpose (`.ap-gl` and Q2's own), and F1 at 320 px in cm cuts its second unit with an ellipsis. Q1 at 320 px in cm runs about 10 px into the next cell's padding and stays readable; PH2's last column runs past its cell but has nothing after it. Compare the drawn text boxes of neighbouring cells, not `scrollWidth`.

### BL-213: an ended try is noted at once

"Add to my layout" starts three IndexedDB writes: the print's picture (`writeArt`), the try's delete (`deleteTry`) and, up to 300 ms later, the wall. Chrome drops such writes when the page closes at once (the spec's Behavior already says so for the wall, which has a `localStorage` journal). The picture and the delete have none. With the panel closed right after "Add":

- `main`: the e2e "a print added just before the panel closes keeps its picture" failed in 4 of 5, 7 of 8, 3 of 6 and 4 of 4 runs with two workers. The logged panels had finished every read and showed "What size is it?" for the finished try.
- With only the ended-try note: 17 of 20 failed, now because the picture was missing.
- With the note and the picture recovery: 20 of 20 passed.

How often visitors meet it is unknown: the close must land within a fraction of a second of the click, and these runs were on a slow machine.

Fix:

1. `store.ts`: `endTry(id, frame?)` writes `{ id, frame }` to `localStorage` under one key; `endedTry()` reads it. Storage that throws means no note, as today.
2. `useTry.clear(added?)` calls `endTry` first, then waits for the frame's picture write, then deletes the try. Until then the stored try is the picture's only copy.
3. `useTry.load` ignores a stored try whose id is the ended one.
4. `finishEndedTry()`, called in `useWall.load` after `replayJournal` and before `readWall`: in one transaction, if the stored try is the ended one, put its image under the frame's `art:` key when that key is missing, then delete the try.
5. `addPrint` returns the frame id and the picture write; a refused add returns nothing.

Known limit: a new "Try on my wall" before the panel reopens replaces the stored try, so a picture lost at that close stays lost and the print hangs as a plain frame, as today.

### BL-212: a header that was not read to its end

`storedDpi` returns `undefined` both for no density and for a scan that ran off the slice; `storedOf` turns both into "none". Confirmed with a PNG (300,000-byte `iCCP` before `pHYs`) and a JPEG (five 65,000-byte segments before JFIF): the whole files give 300 DPI, their first 256 KiB give "none". So the defect reaches JPEGs too, which the bullet does not say.

Fix: a new engine function `headerCut(bytes)`, true when a JPEG or PNG scan passes the last byte before the image data, the end marker or a whole `pHYs`. `storedOf` returns `null`, the existing "no line" value, when there is no density and the header was cut. `storedDpi` keeps its contract, so its tests stay as they are. The JPEG scan must read a marker from two bytes: an existing fixture in `state.test.ts` ends right after `FF DA` and must stay "none".

### BL-208: `wrapHead`

`SizeTable` gets `wrapHead?: boolean`, which adds `fs-table-wrap-head` beside `fs-table-wrap`; one rule in `widgets.css` sets `white-space: normal` on its header cells. F4 and F5 pass it and drop their `[aria-label="…"]` rules. F5's `.fs-table-wrap ~ p` e2e selector still matches. No header overflowed at 1280 on the prototype.

## Decisions

All technical and settled here. No product, money or design question blocks the batch.

## Risks / Trade-offs

- F4's table grows from about 650 to 780 px and PH1's cut table from 600 to 680 px, so both scroll a little further. That raises the value of BL-118.
- G2's cells wrap to two lines on a phone, as they already do on a tablet.
- On this machine `e2e/extension-races.spec.ts` "a panel closed inside 300 ms keeps its change" fails on `main` as well: its own 300 ms check reads about 1,000 ms. Judge it in CI.
