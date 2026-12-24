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

_Next id:_ **BL-226**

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

- **[BL-211] Post-launch checks for Q2** — once `/dpi-checker` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t18-dpi-checker · _Status:_ gated — Google has not crawled it yet: on 2026-12-22 the social image and the Rich Results Test passed, URL Inspection read "URL is unknown to Google", and Request indexing was clicked; recheck URL Inspection only (backlog-20 triage)

- **[BL-210] Post-launch checks for Q1** — once `/pixels-to-inches` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t17-pixels-to-inches · _Status:_ gated — Google has not crawled it yet: on 2026-12-22 the social image and the Rich Results Test passed, URL Inspection read "URL is unknown to Google", and Request indexing was clicked; recheck URL Inspection only (backlog-20 triage)

- **[BL-161] P2 "Print layout" on Safari and iOS** — CI prints in Chromium only. On macOS Safari and an
  iPhone, press Print layout and check one Letter page with the board prints, then print from the browser's
  menu and check the whole page prints with its margins (the `afterprint` and print-media fallback).
  _Refs:_ `apps/web/src/components/poster-board-sizes/poster-board-sizes.tsx` (`print`) · _Status:_ gated — a run on macOS Safari and an iPhone: Print layout, then the browser's own print (backlog-10 triage, 2026-12-03)
- **[BL-135] F7 PNG download on an iPhone** — CI's Playwright runs Chromium only. On iOS Safari, save the
  whole wall and a close-up after an upload and check the PNG opens, is 2,400 px on its longer side and
  shows the artwork (an SVG room drawn into a canvas, then `toBlob`).
  _Refs:_ `apps/web/src/components/frame-mockup/export.ts` · _Status:_ gated — an iOS Safari run on an iPhone; on 2026-12-07 the iOS Simulator's photo picker selected a photo but never handed it to the page, so the run was inconclusive (backlog-11 triage)

## Chrome extension

- **[BL-215] A print added on an unsaved wall photo can still be lost** — press "Set the scale" on a new wall
  photo (or open a wall saved in the v1 format), then "Add to my layout", and close the panel within about 300 ms: the try's delete can land before the
  wall's write, which is not journaled while the photo's bytes are unsaved, so neither the frame nor the try is
  left. Delete the try only once a saved wall holds the frame, without keeping a second copy of a picture that
  does not fit.
  _Refs:_ `apps/extension/src/try/use-try.ts` (`clear`), `apps/extension/src/saved-wall.ts` (`journalFor`), `openspec/changes/archive/2026-12-22-backlog-18/design.md` · _Status:_ open (backlog-18 review)
- **[BL-216] With storage full, an added print stops every later save** — when there is no room for the print's
  picture, `writeWall` retries it with each layout write and aborts as a whole, so the added frame and every
  later change are lost on reopening. Seen with a real quota (60 MB picture) on `main` and after BL-213. Tested
  fix: in `write`, when `writeWall` fails with pictures pending, write once more without them; the frame then
  stays as a plain one. Cover it with a real quota (CDP `Storage.overrideQuotaForOrigin`), not a stub.
  _Refs:_ `apps/extension/src/use-wall.ts` (`write`), `apps/extension/src/saved-wall.ts` (`writeWall`) · _Status:_ open (backlog-18 review)
- **[BL-223] A wall photo that does not fit blocks every later save** — the original file is stored with no size
  cap, and while its bytes wait `putPhoto` goes into every write and `journalFor` keeps nothing, so with storage
  full a new wall photo loses the layout and every later change on reopening. The layout cannot simply be saved
  without it: the new scale and marks would pair with the old photo's bytes. Store a smaller copy, or keep the
  last saved wall and say so.
  _Refs:_ `apps/extension/src/use-wall.ts` (`write`), `apps/extension/src/saved-wall.ts` (`toStored`, `journalFor`) · _Status:_ open (backlog-21 triage)
- **[BL-224] "Saved on this device" shows after a failed save** — the panel's line depends only on a saved photo
  and the tab's is fixed text, so a visitor whose storage is full or blocked is told the wall is saved when it is
  not. Show the line only after a write that landed, and say when one did not.
  _Refs:_ `apps/extension/src/panel.tsx` (`SavedLine`), `apps/extension/src/tab.tsx` · _Status:_ gated — a drawn
  board and approved wording for the "not saved" line (backlog-21 triage)
- **[BL-225] Chrome's pin picture does not mark the extension's name as English** — on the 27 translated pages the
  name inside Chrome's pin pictures (four places) has no `lang="en"`; the Edge and Opera pictures mark it, and
  the localization spec asks for it. The picture is one labelled image, so nothing is read aloud wrong today.
  _Refs:_ `apps/web/src/components/extension/pin-picture.tsx`, localization spec "A language version marks its own
  language" · _Status:_ open (backlog-21 triage)
- **[BL-217] Three rare leftovers of an ended try** — nothing is lost in any. A second panel opened while the added
  picture is being written (about 0.1 s) still offers the finished try; a journal replay whose write fails
  hides the added print until the next open; an ended try whose picture never fits stays stored, unseen, until
  the next "Try on my wall".
  _Refs:_ `apps/extension/src/try/use-try.ts` (`clear`), `apps/extension/src/store.ts` (`readTry`, `finishEndedTry`) · _Status:_ deferred — a report of any of the three, or the next change to the try's store (backlog-18 review)
- **[BL-218] A swatch or artist link hides the name beside a print's link** — in a grid card whose picture
  link holds no words, the heading beside it is read only while the card holds no link to another address. A
  `?variant=` swatch or an artist link ends the search, and so does a card that is itself a `section`, so the
  try is still titled "Wall Art". Decide which
  links may sit in one print's card (the same path with another query, for example) without ever taking a
  neighbour's name: `/product?id=1` and `?id=2` are two prints.
  _Refs:_ `apps/extension/src/read-page.ts` (`inCard`), `openspec/specs/gallery-wall-extension/spec.md` "A print's name beside its link" · _Status:_ gated — the owner picks which links end a card (backlog-19 review)
- **[BL-219] A print linked at two paths loses its name** — a line that a link to another path carries too is
  passed over, so where the grid links `/collections/art/products/blue-hour` and "Recently viewed" links
  `/products/blue-hour`, "Blue Hour" is dropped and the try takes the page's title. Prefer a repeated heading
  from inside the clicked link over the page's title.
  _Refs:_ `apps/extension/src/read-page.ts` (`shared`), `openspec/specs/gallery-wall-extension/spec.md` "The page is read only on the click" · _Status:_ gated — the owner agrees to change the "words that links to other pages carry too" rule (backlog-19 review)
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
  _Refs:_ `apps/extension/src/read-page.ts` (`inCard`, `own`, `isHidden`, `here`) · _Status:_ deferred — a real shop that does this (backlog-19 review)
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
- **[BL-222] "Breadcrumb" is English on translated pages** — the breadcrumb `nav`'s `aria-label` is fixed
  English inside content marked with the page's language, so a screen reader reads it with the wrong voice
  on all 27 versions. Give `Breadcrumbs` a `label` prop, filled from each language's copy (27 new words).
  _Refs:_ `apps/web/src/components/ui/breadcrumbs.tsx`, `components/extension/how-to.tsx`, localization
  spec "A language version marks its own language" · _Status:_ open (backlog-20 review, 2026-12-23)

## Widgets

- **[BL-193] F3's note contradicts itself when the made-up guess is typed** — on a screen where no listed
  size fits (coarse 501 × 501), typing the named guess "7.1" and leaving the field reads "This screen can't
  be 7.1 in. The check uses 7.1 in.", since 7.1 in gives 99.8 px/in. The spec requires the note there.
  Owner to choose: stay quiet for the guess, or new wording.
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` note, `openspec/specs/actual-size/spec.md` · _Status:_ gated — owner decision;
  backlog-19 triage suggests rounding the guess toward inside the range, which edits three tests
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
- **[BL-16] Related tools on a phone** — once the 18 launch pages are live the block is about
  2,400px of stacked cards on a phone; review its layout then.
  _Refs:_ `apps/web/src/components/frame-chart/related-tools.tsx` · _Status:_ open — 18 of 20 launch
  pages live, the home block is about 1,380 px (ten cards); needs a drawn board (backlog-19 triage)
- **[BL-17] Recheck the 20x30 and 27x40 mat pairings** — both show "No mat", but about one listing
  in seven pairs them with a 16x24 / 24x36 mat (t2 `verification.md`); look again at the next data
  check. Rechecked 2026-11-23 (t6 `verification.md`): 20x30 matted for 16x24 is mostly one maker,
  27x40 matted for 24x36 one listing; no change. Rechecked 2026-11-30 (t9 `verification.md`): 20x30
  for 16x24 still mostly Craig Frames plus one Target size chart, 27x40 for 24x36 none; no change.
  Rechecked 2026-12-14 (t15 `verification.md`): Target's page 1 shows 20x30 matted to 11x14 only,
  27x40 for 24x36 none; no change. Rechecked 2026-12-15 (t16 `verification.md`): Target still 20x30
  matted to 11x14 only, 27x40 for 24x36 none; no change.
  _Refs:_ `packages/sizes/src/frames.ts` · _Status:_ deferred — the next size data check
- **[BL-119] Check 24x30 and 30x40 frames at retail** — they would give 18x24 and 24x36 posters an
  even mat on F6 (3¼ / 3¼ in; 3¼ / 2¼ in), but the 19-size catalog stops at 27x40 and adding them
  changes F1, F2 (descriptions "4x6 to 27x40", "all 19"), F4 and F5. F6 canvas Q5 chose "not now".
  Checked 2026-11-30 (t9 `verification.md`): both sold at Target and Walmart, mostly by frame makers
  selling there; no change yet. P1 lists both as poster sizes (not frames). Rechecked 2026-12-14
  (t15 `verification.md`): same picture, Walmart and Target, mostly frame makers; no change.
  Rechecked 2026-12-15 (t16 `verification.md`): Target lists both, mostly Americanflat, PosterPalooza
  and Craig Frames; no change. PH2 lists 24x30 and 30x40 art prints with no frame of their own size.
  _Refs:_ `packages/sizes/src/frames.ts`, `openspec/changes/t6-poster-frame-engine/design.md` · _Status:_ deferred — the next size data check
