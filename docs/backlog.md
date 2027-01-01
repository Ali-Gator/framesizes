# Backlog

Open items only. When one ships, **delete it**: its history lives in git and in the spec or
change that fixed it. The detail belongs in the linked spec or source; this file is the lean
index of what's left, grouped by area. Every item has the same shape:

```
- **[BL-nn] <Title>** — <what to do + why it matters, 1–2 sentences>.
  _Refs:_ `<spec / change / source>` · _Status:_ open | gated — <blocker> | deferred — <trigger>
```

**Ids** are `BL-nn` and **monotonic**. A new item takes the number on the `_Next id:_` line
below and bumps that line by one. Do not use the highest id still in the file, because it falls
every time a shipped item is deleted. Ids are **never reused**, so a `BL-nn` in a commit message
or an archived change always means the same item.

_Next id:_ **BL-247**

**Status** is one of: **open** (actionable now), **gated — X** (blocked on a named decision or
dependency), **deferred — X** (waiting on purpose for a named trigger). Split a multi-part item
into separate items rather than letting one grow into a paragraph.

**What goes here and what doesn't.** Work that a named later change already owns goes in the
Tracker, not here. This file holds what no change owns yet: phase-review findings left unfixed,
and defects or gaps found along the way that are worth fixing later. CLAUDE.md ("Backlog") says
when to add and when to fold items in.

## Tooling

- **[BL-1] Drop the TypeScript 6 alias** — `typescript` is aliased to `@typescript/typescript6` only because
  typescript-eslint lacks TS 7 support; once it ships, depend on plain `typescript@^7` and remove
  `@typescript/native`, so `tsc`, Next.js and eslint use one compiler.
  _Refs:_ `package.json`, https://github.com/typescript-eslint/typescript-eslint/issues/10940 · _Status:_ deferred — a
  typescript-eslint release that supports TS 7.1

## Site

- **[BL-49] G1 re-lays out the template on every drag move** — `dragFrame` calls `framesOf` per
  pointer move; pass the frames the view already has. No visible lag at 12 frames yet.
  _Refs:_ `apps/web/src/components/gallery-wall/state.ts` (`dragFrame`) · _Status:_ deferred — a frame cap above 12: measured 2026-12-22, the second layout costs under 0.1 ms per move on a 6x-slowed CPU (backlog-20 triage)
- **[BL-2] Dark theme** — the site ships light only; `tokens.css` has a dark theme, but no page
  was designed or reviewed in it. Add `[data-theme="dark"]` / `prefers-color-scheme` tokens once
  a dark design is approved.
  _Refs:_ `openspec/specs/site-shell/spec.md`, `apps/web/src/app/globals.css` · _Status:_ deferred — a
  reviewed dark design
- **[BL-9] Social-image font path from `process.cwd()`** — works because the image is prerendered
  from `apps/web` (the Next docs' own pattern); if the route ever renders at request time from
  another directory, `readFile` fails and every `og:image` answers 500. Resolve it from the module
  instead (T1 phase review).
  _Refs:_ `apps/web/src/app/opengraph-image.tsx` · _Status:_ deferred — the image becomes dynamic

- **[BL-186] Answer `Accept: text/markdown` with Markdown** — the third agent-readiness gap from BL-174.
  The smallest shape is the home page only: a `beforeFiles` rewrite in `next.config.ts` matched on the
  `accept` header to a force-static route that returns `llmsText()` as `text/markdown; charset=utf-8`.
  It also needs `Vary: Accept` without overwriting Next's own `Vary` list, and every tool page is a widget
  with no text body to convert.
  _Refs:_ `apps/web/next.config.ts`, `apps/web/src/lib/seo.ts` `llmsText` · _Status:_ deferred — until agent traffic that asks for Markdown shows in Vercel logs or analytics (backlog-12 triage)

- **[BL-245] Post-launch checks for C1** — once `/canvas-sizes` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t20-canvas-sizes · _Status:_ gated — Google has not crawled it yet: on 2026-12-31 the page was live, the social image and the Rich Results Test passed, URL Inspection read "URL is unknown to Google", and Request indexing was clicked on 2027-01-01; recheck URL Inspection only (backlog-24 triage)

- **[BL-236] Post-launch checks for Q3** — once `/change-dpi` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t19-change-dpi · _Status:_ open — all three checks passed on 2026-12-31; nothing left but to delete this item (backlog-24)

- **[BL-211] Post-launch checks for Q2** — once `/dpi-checker` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t18-dpi-checker · _Status:_ open — indexed with its own canonical on 2026-12-31, the other two checks passed on 2026-12-22; nothing left but to delete this item (backlog-24)

- **[BL-210] Post-launch checks for Q1** — once `/pixels-to-inches` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t17-pixels-to-inches · _Status:_ open — indexed with its own canonical on 2026-12-31, the other two checks passed on 2026-12-22; nothing left but to delete this item (backlog-24)

- **[BL-161] P2 "Print layout" on Safari and iOS** — CI prints in Chromium only. On macOS Safari and an
  iPhone, press Print layout and check one Letter page with the board prints, then print from the browser's
  menu and check the whole page prints with its margins (the `afterprint` and print-media fallback).
  _Refs:_ `apps/web/src/components/poster-board-sizes/poster-board-sizes.tsx` (`print`) · _Status:_ gated — a run on macOS Safari and an iPhone: Print layout, then the browser's own print (backlog-10 triage, 2026-12-03)
- **[BL-135] F7 PNG download on an iPhone** — CI's Playwright runs Chromium only. On iOS Safari, save the
  whole wall and a close-up after an upload and check the PNG opens, is 2,400 px on its longer side and
  shows the artwork (an SVG room drawn into a canvas, then `toBlob`).
  _Refs:_ `apps/web/src/components/frame-mockup/export.ts` · _Status:_ gated — an iOS Safari run on an iPhone; on 2026-12-07 the iOS Simulator's photo picker selected a photo but never handed it to the page, so the run was inconclusive (backlog-11 triage)

## Chrome extension

- **[BL-217] Two rare leftovers of an ended try** — nothing is lost in either. A journal replay whose write fails
  hides the added print until the next open; an ended try whose picture never fits stays stored, unseen, until
  the next "Try on my wall".
  _Refs:_ `apps/extension/src/saved-wall.ts` (`replayJournal`), `apps/extension/src/store.ts` (`readTry`, `finishEndedTry`) · _Status:_ deferred — a report of either, or the next change to `replayJournal` or `finishEndedTry` (backlog-18 review)
- **[BL-226] Three rare ways an added print still leaves the wall** — the full-size tab is in a photo step while "Add
  to my layout" is pressed in the panel, so it never reads the wall with the print and its next save drops it; or
  a wall read under way at the click lands and the visitor changes something else in the milliseconds before the
  print's save settles; or the tab starts a slow save (a new photo's bytes) just before it hears of the "Add", it
  lands over 300 ms later, and the print has no picture. In all three the try is already gone.
  _Refs:_ `apps/extension/src/use-wall.ts` (`loadNewer`, `addPrint`) · _Status:_ open — its trigger, the next change to
  which page's layout wins, is BL-232's fix in backlog-24; left out there because the batch was full (backlog-24 triage)
- **[BL-228] A change made while the other page's wall is read is lost** — when the panel or the tab hears that the
  other one saved, it reads the wall and shows it over a change made here in those few milliseconds, which is then
  never saved. The read after a kept photo already gives way to such a change (`load(true)`); here the other page's
  change would be lost instead, so decide which one wins.
  _Refs:_ `apps/extension/src/use-wall.ts` (`load`, `loadNewer`) · _Status:_ open — its trigger, the next change to which page's layout wins, is BL-232's fix in backlog-24; left out there because the batch was full (backlog-24 triage)
- **[BL-229] A change undone while its save is running stays saved** — the page notes what is saved only once the write
  lands, so an undo written before that looks like nothing to save, and the stored wall then differs from the screen
  under a "saved" line. The same goes for a mark put back in "Change photo". Needs a save slower than 300 ms, or one that starts at once ("Add", a hidden page). Read in
  the code, not reproduced.
  _Refs:_ `apps/extension/src/use-wall.ts` (`write`, `sameSaved`) · _Status:_ open — planned in backlog-24
- **[BL-230] Backing out of a photo step can show an old wall** — a page in a photo step ignores the other page's save,
  and backing out with no change neither writes nor reads, so it shows the older wall until the next change in either
  page. Nothing stored is lost. Read in the code, not reproduced.
  _Refs:_ `apps/extension/src/use-wall.ts` (`loadNewer`) · _Status:_ open — its trigger, the next change to `loadNewer`, is backlog-24; left out there because the batch was full. A read on backing out would also change what the test "a stale page's added frame gets its own id" sets up (backlog-24 triage)
- **[BL-232] On a full device, a new photo can vanish without the warning** — a write that kept the other page's photo reads
  the wall again while a newer write here is making the smaller copy of a new photo; the read lands first and that
  write drops itself as stale. Checking the write's own turn before the read is not enough: a newer write that found
  nothing to save would then leave the page on the old photo. Read in the code, not reproduced.
  _Refs:_ `apps/extension/src/use-wall.ts` (`write`, `load`) · _Status:_ open — planned in backlog-24
- **[BL-242] The extension can show or save the older wall photo over a new one** — when a read of the wall is under way as
  a new photo's save starts, the older photo comes back on screen and the next change saves it over the new one. When
  "Add to my layout" is pressed just as a read of the other page's new photo lands, the older one is saved over it until
  the next write. Read in the code, not reproduced. Add tests for two guards that have none: the photo `write` keeps when
  another was kept, and `load` clearing the waiting change.
  _Refs:_ `apps/extension/src/use-wall.ts` (`load`, `write`, `addPrint`) · _Status:_ open — planned in backlog-24
- **[BL-246] Leaving a new photo while its file is still being read can lose it** — "Sample room" or "Change photo" and then "My
  wall photo", pressed before the browser has read the new photo's file, brings back the older photo. That one can then be
  saved over the new one, or be drawn at the new one's scale until a reload. With "Sample room" alone the photo's late save
  puts the photo wall back in the store. The photo has already been drawn by then, so its file is at hand: the read would
  have to take seconds. The fix is a select that waits for the file. Split from BL-242; read in the code, not reproduced.
  _Refs:_ `apps/extension/src/use-wall.ts` (`chooseWall`, `write`, `load`) · _Status:_ deferred — a report of it (backlog-24 triage)
- **[BL-243] On a full device, a photo save tried again can land after the other page's wall was read** — the second try
  checks for a newer wall only before it starts, so a read that ends while it runs leaves the other page's wall on
  screen and this page's in the store, until the next change. Read in the code, not reproduced. Reading the wall once
  more after such a try would settle it.
  _Refs:_ `apps/extension/src/use-wall.ts` (`write`, `loadNewer`) · _Status:_ open — planned in backlog-24
- **[BL-220] A product picture linked to its zoom page loses the page's sizes** — on a product page whose picture
  links to a page of its own (`…/blue-hour/zoom`) or to a full-size address with no extension on another path
  (`…/abc/small` to `…/abc/large`), the link counts as another page: no size is found, and a heading such as
  "Product images" can become the title. Before backlog-19 both were read from the page. A path under this
  page's own cannot simply count as this page: grids at `/collections/art` link to `/collections/art/products/x`.
  _Refs:_ `apps/extension/src/read-page.ts` (`leaves`) · _Status:_ deferred — a real shop that does this (backlog-19 review)
- **[BL-221] Rare shop markup still gives a try the wrong name** — in the first three only the title is
  off. A row with a single print and no other link takes the row's heading ("You may also like", "Filter by")
  over the print's own unheaded name; a print drawn as a background takes a larger banner's heading when the banner
  leads to the same address; a heading set to `display: contents` counts as hidden, so the page's title is used.
  A shop that serves pictures and products from one script (`/index.php?image=1`) is read as one page, sizes included.
  A card that is itself a `section` ends the search, so the page's title is used. A neighbour's picture is missed
  when it is a CSS background, or, in a card with no link elsewhere, an `img` in no link: its heading can be taken.
  _Refs:_ `apps/extension/src/read-page.ts` (`inCard`, `inWiderCard`, `own`, `isHidden`, `here`) · _Status:_ deferred — a real shop that does this (backlog-19 review, backlog-22)
- **[BL-100] Check the pin switch on production** — install from the store with the button
  unpinned: the tab opens `?pinned=0`; pin it and the page switches to usage mode within 2 s with
  `pinned` gone from the address. The published extension talks only to `https://framesizes.app/*`.
  _Refs:_ `openspec/changes/archive/2026-11-22-t24-go-live/tasks.md` (After deploy) · _Status:_ gated — a person installs 0.1.1 from the store in desktop Chrome, unpinned, then pins it (backlog-8 triage, 2026-11-26)
- **[BL-102] Check the install tab in Chrome's language** — upload 0.1.1
  (`pnpm --filter extension zip`); once the store passes it, a first install in Chrome set to
  Russian opens `/ru/…`, and in Filipino `/tl/…`.
  _Refs:_ `apps/extension/src/background.ts` `howToUrl` · _Status:_ gated — a person does a first store install in Chrome set to Russian, then Filipino (backlog-8 triage, 2026-11-26)
- **[BL-57] Extension imports apps/web internals** — the panel and the tab import G1, F2 and the unit
  toggle from `apps/web/src` through an alias; a moved file or a new Next-only import breaks the
  extension build, caught only by e2e. Move the shared planner code under `packages/` when a third
  consumer appears (design decision 2).
  _Refs:_ `apps/extension/vite.config.ts`, `apps/extension/tsconfig.json` · _Status:_ deferred — a third consumer of G1's planner
- **[BL-62] The crop can race the side panel's reflow** — with no host permission most shop CDNs fail
  the fetch, so the picture is cut from `captureVisibleTab`; the capture and `readPage`'s box can land
  after `sidePanel.open` narrows the page, so the crop can be off. Measure what happens on real shops
  (task 9.2 ran on Society6, whose picture came from the fetch, so the crop is still unmeasured) and, if it bites, capture before opening or crop from the box measured after the reflow.
  _Refs:_ `apps/extension/src/background.ts` (`onMenuClick`), `apps/extension/src/read-page.ts` · _Status:_ gated — a person tries it in desktop Chrome on shops whose pictures cannot be fetched (backlog-18 triage)
- **[BL-66] A panel reopened right after a close can stay blank** — CI run 44619165253 failed
  `extension-try` "a print added just before the panel closes keeps its picture": the reopened panel
  drew its header but `load()` never settled, so `MAIN` stayed empty for 30 s. The rerun passed and 86
  local runs on macOS did not reproduce it. Suspect an IndexedDB transaction from the closing page
  holding the store; reproduce on Linux (Playwright Docker image) before changing code.
  _Refs:_ `apps/extension/src/use-wall.ts` (`load`, `flush`), `apps/extension/src/store.ts` (`transact`), `e2e/extension-try.spec.ts` · _Status:_ deferred — the same test failing again once BL-213 ships: every failure reproduced on Linux was BL-213, and `load()` settled in each run logged (backlog-18 triage)
- **[BL-77] English text in the translated social image** — the 27 translated X1 versions send the
  English social image with their own `h1` as its alt. The OG font lacks glyphs for 9 of the 27 `h1`s
  (ar, el, hi, ja, ko, ru, th, uk, zh-hans); translating the drawn text needs wider fonts.
  _Refs:_ `apps/web/src/app/[locale]/extensions/gallery-wall-layout-generator/opengraph-image.tsx`,
  `apps/web/src/lib/og-font.ts` · _Status:_ deferred — the whole site is translated

## Widgets

- **[BL-193] F3's note contradicts itself when the made-up guess is typed** — on a screen where no listed
  size fits (coarse 501 × 501), typing the named guess "7.1" and leaving the field reads "This screen can't
  be 7.1 in. The check uses 7.1 in.", since 7.1 in gives 99.8 px/in. The spec requires the note there.
  Owner's choice (2026-12-31): stay quiet when the typed size is the one the check already uses.
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` note, `openspec/specs/actual-size/spec.md` · _Status:_ open — planned
  in backlog-24
- **[BL-47] Gallery engine re-measures and re-validates** — `place()` measures every subtree again
  at each level, and `measureGroup` checks each hanger twice (once itself, once in `nailMarks`).
  Harmless at 12 frames; pass the measured sizes down if the cap grows.
  _Refs:_ `packages/sizes/src/gallery.ts` · _Status:_ deferred — a frame cap above 12
  (t11-gallery-wall-engine review, 2026-11-16)
- **[BL-46] Centring with only one side edge marked** — `usableArea` centres between a lone
  marked side edge and the far photo bound; the spec only says "between the marked side edges,
  else across the bounds". `photoEdges` always sets both today, so pin the rule once a one-sided
  mark is possible.
  _Refs:_ `packages/sizes/src/wall.ts` (`usableArea`), size-engine spec · _Status:_ gated — a
  one-sided wall mark (t11-gallery-wall-engine review, 2026-11-16)

- **[BL-15] Widget analytics events** — the chart sends no events (size picked, view, reference,
  unit); add them once a metrics plan names what to measure.
  _Refs:_ `apps/web/src/components/frame-chart/frame-chart.tsx` · _Status:_ deferred — a metrics plan
- **[BL-17] Recheck the 20x30 and 27x40 mat pairings** — both show "No mat", but about one listing
  in seven pairs them with a 16x24 / 24x36 mat (t2 `verification.md`); look again at the next data
  check. Rechecked 2026-11-23 (t6 `verification.md`): 20x30 matted for 16x24 is mostly one maker,
  27x40 matted for 24x36 one listing; no change. Rechecked 2026-11-30 (t9 `verification.md`): 20x30
  for 16x24 still mostly Craig Frames plus one Target size chart, 27x40 for 24x36 none; no change.
  Rechecked 2026-12-14 (t15 `verification.md`): Target's page 1 shows 20x30 matted to 11x14 only,
  27x40 for 24x36 none; no change. Rechecked 2026-12-15 (t16 `verification.md`): Target still 20x30
  matted to 11x14 only, 27x40 for 24x36 none; no change. Rechecked 2026-12-31 (t20 `verification.md`):
  the same at Target; no change.
  _Refs:_ `packages/sizes/src/frames.ts` · _Status:_ deferred — the next size data check
- **[BL-119] Check 24x30 and 30x40 frames at retail** — they would give 18x24 and 24x36 posters an
  even mat on F6 (3¼ / 3¼ in; 3¼ / 2¼ in), but the 19-size catalog stops at 27x40 and adding them
  changes F1, F2 (descriptions "4x6 to 27x40", "all 19"), F4 and F5. F6 canvas Q5 chose "not now".
  Checked 2026-11-30 (t9 `verification.md`): both sold at Target and Walmart, mostly by frame makers
  selling there; no change yet. P1 lists both as poster sizes (not frames). Rechecked 2026-12-14
  (t15 `verification.md`): same picture, Walmart and Target, mostly frame makers; no change.
  Rechecked 2026-12-15 (t16 `verification.md`): Target lists both, mostly Americanflat, PosterPalooza
  and Craig Frames; no change. PH2 lists 24x30 and 30x40 art prints with no frame of their own size.
  Rechecked 2026-12-31 (t20 `verification.md`): Target page 1 shows both, mostly Americanflat; no change.
  _Refs:_ `packages/sizes/src/frames.ts`, `openspec/changes/t6-poster-frame-engine/design.md` · _Status:_ deferred — the next size data check
- **[BL-233] Q3 changes an EXIF value that shares its bytes with the resolution** — a file whose focal
  length of 72/1 points at the same 8 bytes as its 72 DPI gets a focal length of 300; rebuilding IFD0
  when another entry points there would avoid it.
  _Refs:_ `packages/sizes/src/set-dpi.ts` (`withResolution`), t19-change-dpi-engine `design.md` · _Status:_ deferred — a real file that does this: none seen
- **[BL-234] Q3's new `eXIf` hides the EXIF of an old ImageMagick PNG** — with EXIF only in a
  `Raw profile type exif` text chunk, Pillow stops applying its orientation (macOS still does, Chromium
  never did); convert that chunk or refuse the file.
  _Refs:_ `packages/sizes/src/set-dpi.ts` (`setPng`) · _Status:_ deferred — a real file that does this: none seen
- **[BL-235] Q3 can lose a photo's second image when the multi-picture index comes before EXIF** — EXIF
  with no resolution grows by 70 bytes, and the index's offsets do not move; refuse such a file or fix the
  offsets. Phones and cameras tried put EXIF first and store a DPI, so nothing grows.
  _Refs:_ `packages/sizes/src/set-dpi.ts` (`setJpeg`) · _Status:_ deferred — a real file in this order: none seen
- **[BL-237] Q3 can name the wrong shape for a rotated photo with two different densities** — the "before"
  size pairs the across density with the turned width; read the EXIF orientation and swap the two.
  _Refs:_ `apps/web/src/components/change-dpi/state.ts`, t19-change-dpi `design.md` (Risks) · _Status:_ deferred — a real
  file with both an orientation and two densities: none seen
