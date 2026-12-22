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

_Next id:_ **BL-215**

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

- **[BL-166] G2's tie rules have no test** — the fit step's "narrower wins" and the TV side
  column's "shorter wins" are never reached by a current size, so flipping either `<` to `<=`
  passes every test. Add a case when a size reaches a tie, or export the step choice to test it.
  _Refs:_ `packages/sizes/src/gallery-ideas.ts` (`fitStep`, `beside`) · _Status:_ open — planned in backlog-20, 2026-12-22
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
- **[BL-187] G3: desktop "Top" can sit on the centre-line label** — the "57 in centre line" label is
  pinned to the stage's right edge; a frame about 150 in or wider and 10 in or shorter puts its "Top"
  pill (57–62 in) at that edge. backlog-12's canvas does not draw it, so its spec exempts the label from
  the no-overlap rule. Draw a board (move Top, or hide the label while they meet).
  _Refs:_ `apps/web/src/components/hanging-height/hang-scene.tsx`, backlog-12 `design.md` · _Status:_ open — boards approved
  2026-12-22; also covers the pile-up of labels from 768 to 945 px (backlog-19)
- **[BL-178] Post-launch checks for G3** — once `/how-high-to-hang-pictures` is deployed: the preview
  card shows its own social image (checklist 7), the Rich Results Test passes its BreadcrumbList (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t13-hanging-height · _Status:_ open — all passed 2026-12-22 (crawled 2026-12-07, Google chose its own canonical); backlog-20 deletes this item
- **[BL-194] Post-launch checks for G4** — once `/guides/how-to-make-a-gallery-wall` is deployed:
  the preview card shows its own social image (checklist 7), the Rich Results Test passes its `Article`
  and `BreadcrumbList` (15), and URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t14-gallery-wall-guide · _Status:_ open — run 2026-12-22: indexed with its own canonical, social image and `BreadcrumbList` pass; the `Article` passes with four warnings, both dates lack a time and zone; fix planned in backlog-20
- **[BL-198] Post-launch checks for PH1** — once `/photo-print-sizes` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t15-photo-print-sizes · _Status:_ open — all passed 2026-12-22 (crawled 2026-12-18, Google chose its own canonical); backlog-20 deletes this item
- **[BL-212] Q2 says "stores no DPI" when the header read ran out** — `storedDpi` returns `undefined`
  both when a JPEG or PNG has no density and when its density sits past the 256 KiB slice Q2 reads
  (a PNG with a large `iCCP` or `iTXt` chunk before `pHYs`). `storedOf` turns both into "none", so
  such a file shows "The file stores no DPI", which is false. Have the engine tell the two apart and
  show no stored line when the scan ran off the slice.
  _Refs:_ `packages/sizes/src/dpi.ts` (`storedDpi`), `apps/web/src/components/dpi-checker/state.ts` (`storedOf`) · _Status:_ open — t18-dpi-checker review, 2026-12-21

- **[BL-211] Post-launch checks for Q2** — once `/dpi-checker` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t18-dpi-checker · _Status:_ gated — Google has not crawled it yet: on 2026-12-22 the social image and the Rich Results Test passed, URL Inspection read "URL is unknown to Google", and Request indexing was clicked; recheck URL Inspection only (backlog-20 triage)

- **[BL-210] Post-launch checks for Q1** — once `/pixels-to-inches` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t17-pixels-to-inches · _Status:_ gated — Google has not crawled it yet: on 2026-12-22 the social image and the Rich Results Test passed, URL Inspection read "URL is unknown to Google", and Request indexing was clicked; recheck URL Inspection only (backlog-20 triage)

- **[BL-200] Post-launch checks for PH2** — once `/art-print-sizes` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t16-art-print-sizes · _Status:_ open — all passed 2026-12-22 (crawled 2026-12-17, Google chose its own canonical); backlog-20 deletes this item
- **[BL-161] P2 "Print layout" on Safari and iOS** — CI prints in Chromium only. On macOS Safari and an
  iPhone, press Print layout and check one Letter page with the board prints, then print from the browser's
  menu and check the whole page prints with its margins (the `afterprint` and print-media fallback).
  _Refs:_ `apps/web/src/components/poster-board-sizes/poster-board-sizes.tsx` (`print`) · _Status:_ gated — a run on macOS Safari and an iPhone: Print layout, then the browser's own print (backlog-10 triage, 2026-12-03)
- **[BL-135] F7 PNG download on an iPhone** — CI's Playwright runs Chromium only. On iOS Safari, save the
  whole wall and a close-up after an upload and check the PNG opens, is 2,400 px on its longer side and
  shows the artwork (an SVG room drawn into a canvas, then `toBlob`).
  _Refs:_ `apps/web/src/components/frame-mockup/export.ts` · _Status:_ gated — an iOS Safari run on an iPhone; on 2026-12-07 the iOS Simulator's photo picker selected a photo but never handed it to the page, so the run was inconclusive (backlog-11 triage)
- **[BL-115] F5's first paragraph has no numbers** — guide checklist 8 asks the first paragraph to
  answer the head keyword with numbers; F5's intro, verbatim from the approved canvas and spec, has
  none. Decide whether to add one (for example the 8x10 + 2 in answer) or exempt tool pages in the guide.
  _Refs:_ `openspec/specs/frame-mat-calculator/spec.md` "The intro in the server HTML", pre-publish checklist 8 · _Status:_ open — new intro approved (backlog-19)

## Chrome extension

- **[BL-213] A try closed right after "Add" comes back** — Chrome drops the panel's last IndexedDB writes when it
  closes at once, so the finished try shows again and the added print loses its picture. Note the ended try in
  `localStorage` and take the picture from the stored try on the next open.
  _Refs:_ `apps/extension/src/try/use-try.ts` (`clear`), `apps/extension/src/use-wall.ts` (`addPrint`), `openspec/changes/backlog-18/design.md` · _Status:_ open (backlog-18 triage)
- **[BL-82] A link's try is titled after the page, not the print** — on a link, `readPage` takes the
  title from the page's `h1` and the sizes from the whole page, so on a category grid the try reads
  "Wall Art" and lists every product's sizes. Prefer the link's text, `aria-label` or the image's alt.
  _Refs:_ `apps/extension/src/read-page.ts`, `apps/extension/src/background.ts` · _Status:_ open — decided: only that link's words (backlog-19)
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
- **[BL-78] `<html lang>` stays English on translated pages** — only X1's content wrapper carries
  `lang`/`dir`, so assistive tech announces the translated `<title>` and the document as English.
  Fix with a per-language root layout (route groups) when the shell is translated.
  _Refs:_ `apps/web/src/app/layout.tsx`, `components/extension/how-to.tsx` · _Status:_ open — planned in backlog-20, 2026-12-22
- **[BL-77] Translated OG image alt** — the 27 translated X1 versions re-export the English social
  image, so `og:image:alt` stays English; the OG font lacks most of their scripts. Translate the alt
  (and, with a wider font, the image text) when the whole site is translated.
  _Refs:_ `apps/web/src/app/[locale]/extensions/gallery-wall-layout-generator/opengraph-image.tsx` · _Status:_ open — the alt is planned in backlog-20, 2026-12-22; the text in the image still waits for a whole-site translation

## Widgets

- **[BL-214] Three tables' columns overlap on a phone** — F4's dimensions table, G2's bed table and PH1's
  "How much each print size cuts" print one column over the next below 48rem (PH1 up to 768 px), because the
  fixed 146 px columns leave no room for the words. Give each its own widths and guard every table at phone widths.
  _Refs:_ `measure-frame.css`, `gallery-ideas.css`, `photo-print-sizes.css`, `openspec/changes/backlog-18/design.md` · _Status:_ open (backlog-18 triage)
- **[BL-208] F4/F5 header wrap rules key on the table title** — `.fs-table-wrap[aria-label="…"] thead th`
  matches the visible table title, which `SizeTable` sets as `aria-label` only when not selectable. A reworded
  title or a selectable table silently drops the wrap; `e2e/table-spill.spec.ts` then goes red. Give
  `SizeTable` a `className` (or wrap it, minding F5's `.fs-table-wrap ~ p` e2e selector) and target that.
  _Refs:_ `apps/web/src/app/measure-picture-frame/measure-frame.css`, `apps/web/src/app/frame-mat-calculator/frame-mat.css`, `apps/web/src/components/ui/size-table.tsx` · _Status:_ open (backlog-17 review)
- **[BL-193] F3's note contradicts itself when the made-up guess is typed** — on a screen where no listed
  size fits (coarse 501 × 501), typing the named guess "7.1" and leaving the field reads "This screen can't
  be 7.1 in. The check uses 7.1 in.", since 7.1 in gives 99.8 px/in. The spec requires the note there.
  Owner to choose: stay quiet for the guess, or new wording.
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` note, `openspec/specs/actual-size/spec.md` · _Status:_ gated — owner decision;
  backlog-19 triage suggests rounding the guess toward inside the range, which edits three tests
- **[BL-192] G3's "N in apart" pill can land back on a pill after the stage clamp** — the pill is pushed
  past the pills it meets, then clamped up into the stage with no second overlap check. Very low furniture
  plus a small two-D-ring frame could put it back on "8 in" or "Bottom", against the spec's no-overlap rule
  (design.md Risks names it). Needs a board: flip above the D-rings' line (Decision 4 option b) or similar.
  _Refs:_ `apps/web/src/components/hanging-height/hang-scene.tsx` fit, backlog-13 `design.md` · _Status:_ open — decided: closed with
  BL-187 (backlog-19)
- **[BL-45] F2 drag should pass the wall to `snapFrame`** — F2's drag handler still snaps without
  the wall and clamps afterwards, so a snap that would leave the bounds is dropped instead of the
  nearest in-bounds one winning. Pass the wall when the F2 drag code is next touched.
  _Refs:_ `apps/web/src/components/frames-on-wall/state.ts` (`dragFrame`), size-engine spec ·
  _Status:_ open — planned in backlog-20, 2026-12-22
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
- **[BL-20] Phone picker in the design system** — backlog-1 added a phone block (stacked size
  rows, 44px filters, compact legend) to `widgets.css`, a diffable port of the design-system
  bundle; add the same variant to the design system's `SizeTable` and `SegmentedControl` so the
  port and its source agree again. backlog-3 widened the drift: forced-colors marks on the selected
  row, the radio dot and the checked `SegmentedControl` option, which the bundle lacks.
  _Refs:_ `apps/web/src/app/widgets.css`, https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5 · _Status:_ open — copied back
  2026-12-22 (design system version 1797925288-781a); bullet goes with backlog-19
- **[BL-25] Blank band where "Next to" hides on a phone** — in "All sizes" the hidden "Next to" row
  keeps its 52px on a phone (design.md hides it with `visibility`); collapsing it removes the gap but
  makes the table jump when the view changes.
  _Refs:_ `apps/web/src/components/frame-chart/frame-chart.tsx` · _Status:_ open — decided: close it on phones only (backlog-19)
- **[BL-118] Show that a wide table scrolls sideways on a phone** — where a table scrolls
  horizontally in its box on a phone, add a visual hint that it scrolls (it may fade once the visitor
  starts scrolling). From the owner's note, 2026-11-23.
  _Refs:_ `apps/web/src/app/widgets.css`, tables that scroll at 390 px: F2, F4, F5, F6, P1, P2, G1, G2, PH1 (both) and PH2; F1 does not · _Status:_ open — boards approved 2026-12-22 (backlog-19)
