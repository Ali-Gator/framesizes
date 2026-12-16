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

_Next id:_ **BL-207**

**Status** is one of: **open** (actionable now), **gated — X** (blocked on a named decision or
dependency), **deferred — X** (waiting on purpose for a named trigger). Split a multi-part item
into separate items rather than letting one grow into a paragraph.

**What goes here and what doesn't.** Work that a named later change already owns goes in the
Tracker, not here. This file holds what no change owns yet: phase-review findings left unfixed,
and defects or gaps found along the way that are worth fixing later. CLAUDE.md ("Backlog") says
when to add and when to fold items in.

## Tooling

- **[BL-172] Related tools unit test uses F2's old list** — `related-tools.test.tsx` renders F2 with
  `outside={["C1","G1"]}`; the page now passes `["C1","G1","G2","X1"]`, and P2 on F1 and F6 is only
  checked in e2e. Update the helper and add those cases (edits an existing test).
  _Refs:_ `apps/web/src/components/frame-chart/__tests__/related-tools.test.tsx` · _Status:_ open — t22 review, 2026-12-05

- **[BL-75] One shared IndexedDB reader for the extension e2e** — `storedKeys`, `storedPrints` and the
  copies in `extension.spec.ts` and `extension-races.spec.ts` each open `gallery-wall` v1 with no
  `onerror`, so a schema bump missed in one copy hangs that test until timeout. Move them to one
  helper in `e2e/fixtures` (edits existing tests).
  _Refs:_ `e2e/extension-try.spec.ts`, `e2e/extension.spec.ts`, `e2e/extension-races.spec.ts` · _Status:_ open — backlog-5 review, 2026-11-20
- **[BL-99] One import from `../saved` in saved.test.ts** — backlog-7 added `checkStored` on a
  second import line; merge it into the first next time the file's tests may be edited.
  _Refs:_ `apps/web/src/components/actual-size/__tests__/saved.test.ts` · _Status:_ deferred — an approved edit there (backlog-7 review, 2026-11-22)
- **[BL-1] Drop the TypeScript 6 alias** — `typescript` is aliased to `@typescript/typescript6` only because
  typescript-eslint lacks TS 7 support; once it ships, depend on plain `typescript@^7` and remove
  `@typescript/native`, so `tsc`, Next.js and eslint use one compiler.
  _Refs:_ `package.json`, https://github.com/typescript-eslint/typescript-eslint/issues/10940 · _Status:_ deferred — a
  typescript-eslint release that supports TS 7.1

## Site

- **[BL-166] G2's tie rules have no test** — the fit step's "narrower wins" and the TV side
  column's "shorter wins" are never reached by a current size, so flipping either `<` to `<=`
  passes every test. Add a case when a size reaches a tie, or export the step choice to test it.
  _Refs:_ `packages/sizes/src/gallery-ideas.ts` (`fitStep`, `beside`) · _Status:_ deferred — a room size that ties, t12 review 2026-12-04
- **[BL-87] Write the company-page widget exemption into CLAUDE.md** — CLAUDE.md says every page
  carries its own widget; A1–A5 carry none by design (t26 proposal and design). Add the exemption
  to its Conventions so a later review does not flag it.
  _Refs:_ `CLAUDE.md`, `openspec/specs/company-pages/spec.md` · _Status:_ open — owner's file, t26 review, 2026-11-21
- **[BL-49] G1 re-lays out the template on every drag move** — `dragFrame` calls `framesOf` per
  pointer move; pass the frames the view already has. No visible lag at 12 frames yet.
  _Refs:_ `apps/web/src/components/gallery-wall/state.ts` (`dragFrame`) · _Status:_ deferred — lag on a slow phone
- **[BL-51] Richer sample room on F2 and G1** — swap the flat sample room for the drawn v2 room
  (lamp light, baseboard, wood floor, cushioned sofa, plant) at the same 144 × 96 in geometry, so
  F2, G1 and the extension share one room. Adds plant and lamp-light colours to the design system.
  _Refs:_ T23 canvas https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv (boards "Sample room v2"), `apps/web/src/components/frames-on-wall/`, `apps/web/src/components/gallery-ideas/room-scene.tsx`, `apps/web/src/components/hanging-height/hang-scene.tsx`, `apps/web/src/components/gallery-guide/guide-scene.tsx` · _Status:_ open — canvas approved 2026-11-17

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
  _Refs:_ `apps/web/src/components/hanging-height/hang-scene.tsx`, backlog-12 `design.md` · _Status:_ gated — no board for a very wide, short desktop frame (backlog-12 triage)
- **[BL-178] Post-launch checks for G3** — once `/how-high-to-hang-pictures` is deployed: the preview
  card shows its own social image (checklist 7), the Rich Results Test passes its BreadcrumbList (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t13-hanging-height · _Status:_ gated — Google has not crawled it yet: URL Inspection read "URL is unknown to Google" on 2026-12-07, while the social image and the Rich Results Test (BreadcrumbList) passed that day, and Request indexing was clicked that day (priority crawl queue); recheck URL Inspection only (backlog-11 triage)
- **[BL-194] Post-launch checks for G4** — once `/guides/how-to-make-a-gallery-wall` is deployed:
  the preview card shows its own social image (checklist 7), the Rich Results Test passes its `Article`
  and `BreadcrumbList` (15), and URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t14-gallery-wall-guide · _Status:_ gated — the deploy of T14
- **[BL-198] Post-launch checks for PH1** — once `/photo-print-sizes` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t15-photo-print-sizes · _Status:_ gated — the deploy of T15
- **[BL-200] Post-launch checks for PH2** — once `/art-print-sizes` is deployed: the preview card
  shows its own social image (checklist 7), the Rich Results Test passes its `BreadcrumbList` (15), and
  URL Inspection shows it indexed with its own canonical.
  _Refs:_ On-page SEO guide, pre-publish checklist, t16-art-print-sizes · _Status:_ gated — the deploy of T16
- **[BL-195] A pick on G4 or F1 drops the rest of the query** — `writePicks` (G4) and `chartSearch`
  (F1) write only their own keys, so `?utm_source=…` is gone after one click. Set or delete only the
  page's own keys on the current query.
  _Refs:_ `apps/web/src/components/gallery-guide/picks.ts`, `apps/web/src/components/frame-chart/state.ts` · _Status:_ open — t14 review, 2026-12-12
- **[BL-206] F1's `ref` key collides with referral tags** — F1 owns `?ref=` for its reference object,
  so a landing like `?ref=producthunt` is read as an unknown reference and overwritten or deleted on the
  first pick, even once foreign keys are kept (BL-195). Rename F1's key or ignore values it does not know.
  _Refs:_ `apps/web/src/components/frame-chart/state.ts`, `openspec/specs/frame-size-chart/spec.md` · _Status:_ open — backlog-16 triage, 2026-12-16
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
  _Refs:_ `openspec/specs/frame-mat-calculator/spec.md` "The intro in the server HTML", pre-publish checklist 8 · _Status:_ gated — owner's copy decision

## Chrome extension

- **[BL-82] A link's try is titled after the page, not the print** — on a link, `readPage` takes the
  title from the page's `h1` and the sizes from the whole page, so on a category grid the try reads
  "Wall Art" and lists every product's sizes. Prefer the link's text, `aria-label` or the image's alt.
  _Refs:_ `apps/extension/src/read-page.ts`, `apps/extension/src/background.ts` · _Status:_ gated — spec says "the page's title"; backlog-6 review, 2026-11-21
- **[BL-100] Check the pin switch on production** — install from the store with the button
  unpinned: the tab opens `?pinned=0`; pin it and the page switches to usage mode within 2 s with
  `pinned` gone from the address. The published extension talks only to `https://framesizes.app/*`.
  _Refs:_ `openspec/changes/archive/2026-11-22-t24-go-live/tasks.md` (After deploy) · _Status:_ gated — a person installs 0.1.1 from the store in desktop Chrome, unpinned, then pins it (backlog-8 triage, 2026-11-26)
- **[BL-102] Check the install tab in Chrome's language** — upload 0.1.1
  (`pnpm --filter extension zip`); once the store passes it, a first install in Chrome set to
  Russian opens `/ru/…`, and in Filipino `/tl/…`.
  _Refs:_ `apps/extension/src/background.ts` `howToUrl` · _Status:_ gated — a person does a first store install in Chrome set to Russian, then Filipino (backlog-8 triage, 2026-11-26)
- **[BL-105] The English first-install e2e fails on a Mac set to another language** — Chromium
  ignores `--lang` on macOS, so since 0.1.1 the install tab follows the system language and "a first
  install opens one how-to tab with pinned=0" expects English. CI (Linux) passes; on darwin accept
  any `/<code>/` prefix. Edits an existing test, so it needs the owner's yes.
  _Refs:_ `e2e/extension.spec.ts` · _Status:_ open — t24-go-live review, 2026-11-22
- **[BL-57] Extension imports apps/web internals** — the panel and the tab import G1, F2 and the unit
  toggle from `apps/web/src` through an alias; a moved file or a new Next-only import breaks the
  extension build, caught only by e2e. Move the shared planner code under `packages/` when a third
  consumer appears (design decision 2).
  _Refs:_ `apps/extension/vite.config.ts`, `apps/extension/tsconfig.json` · _Status:_ deferred — a third consumer of G1's planner
- **[BL-62] The crop can race the side panel's reflow** — with no host permission most shop CDNs fail
  the fetch, so the picture is cut from `captureVisibleTab`; the capture and `readPage`'s box can land
  after `sidePanel.open` narrows the page, so the crop can be off. Measure what happens on real shops
  (task 9.2 ran on Society6, whose picture came from the fetch, so the crop is still unmeasured) and, if it bites, capture before opening or crop from the box measured after the reflow.
  _Refs:_ `apps/extension/src/background.ts` (`onMenuClick`), `apps/extension/src/read-page.ts` · _Status:_ open — t23-try-on-my-wall review, 2026-11-19
- **[BL-65] Every load reads every print picture** — `readWall` reads all `art:` Blobs on each load
  (twice when a journal is replayed), though a page reuses the URLs it holds. Read only the ids it has
  no URL for.
  _Refs:_ `apps/extension/src/saved-wall.ts` (`readWall`, `replayJournal`) · _Status:_ open — t23-try-on-my-wall review, 2026-11-19
- **[BL-66] A panel reopened right after a close can stay blank** — CI run 44619165253 failed
  `extension-try` "a print added just before the panel closes keeps its picture": the reopened panel
  drew its header but `load()` never settled, so `MAIN` stayed empty for 30 s. The rerun passed and 86
  local runs on macOS did not reproduce it. Suspect an IndexedDB transaction from the closing page
  holding the store; reproduce on Linux (Playwright Docker image) before changing code.
  _Refs:_ `apps/extension/src/use-wall.ts` (`load`, `flush`), `apps/extension/src/store.ts` (`transact`), `e2e/extension-try.spec.ts` · _Status:_ open — CI flake, 2026-11-20
- **[BL-69] The pin poll wakes every 2 s in a hidden tab** — it sends nothing while hidden but keeps
  its timer running; pausing on `visibilitychange` would stop the wake-ups. Polish.
  _Refs:_ `apps/web/src/components/extension/mode-switch.tsx` · _Status:_ open — t24 phase review, 2026-11-20
- **[BL-70] The pin picture is hard to read on a phone** — the 880-wide toolbar drawing scales to
  about 360 px, so its menu text is near 5 px. Pin mode is rare on a phone (extensions need a
  computer), so a cropped phone variant of the menu is optional. Translated labels are longer:
  the menu's grey lines shrink below 11.5 px in Hungarian, Greek and Russian (t25).
  _Refs:_ `apps/web/src/components/extension/pin-picture.tsx` · _Status:_ open — t24 apply, 2026-11-20
- **[BL-78] `<html lang>` stays English on translated pages** — only X1's content wrapper carries
  `lang`/`dir`, so assistive tech announces the translated `<title>` and the document as English.
  Fix with a per-language root layout (route groups) when the shell is translated.
  _Refs:_ `apps/web/src/app/layout.tsx`, `components/extension/how-to.tsx` · _Status:_ deferred — whole-site translation (t25 review)
- **[BL-77] Translated OG image alt** — the 27 translated X1 versions re-export the English social
  image, so `og:image:alt` stays English; the OG font lacks most of their scripts. Translate the alt
  (and, with a wider font, the image text) when the whole site is translated.
  _Refs:_ `apps/web/src/app/[locale]/extensions/gallery-wall-layout-generator/opengraph-image.tsx` · _Status:_ deferred — whole-site translation

## Widgets

- **[BL-202] PH2 address keeps a query it could not use** — `?ratio=abc` or `?ratio=2:3&size=8x10`
  stays in the bar after the widget shows the default or opens nothing, so it gets shared on. After a
  `load`, replace the address with `writeQuery(loaded)` when it differs.
  _Refs:_ `apps/web/src/components/art-prints/art-prints.tsx`, `query.ts` · _Status:_ open — t16 review, 2026-12-16
- **[BL-203] PH2 query writes exponent form for tiny or huge sides** — `String(n)` gives `1e-7`, which
  `readSide` refuses, so a link for 0.0000001 × 0.00000015 opens on the default. Write sides without
  exponents, or refuse sides outside a sane range.
  _Refs:_ `apps/web/src/components/art-prints/query.ts` (`plain`) · _Status:_ open — t16 review, 2026-12-16
- **[BL-205] PH2 accepts an infinite side** — a side of 309 or more digits parses to `Infinity`, and
  `readSide` checks only `n > 0`; with both sides infinite `read()` passes (the ratio is `NaN`), the lists
  come out empty and the address gets `ratio=Infinity:Infinity`. Add a finite check in `readSide`.
  _Refs:_ `apps/web/src/components/art-prints/state.ts` (`readSide`) · _Status:_ open — backlog-16 triage, 2026-12-16
- **[BL-204] PH2 frame claims in page copy are typed by hand** — the 3:4, 4:5 and square paragraphs
  and FAQ 5 name which sizes have a frame of their own size or need a mat; they match `artFrames`
  today but no test ties them to it. Build them in `copy.ts` or pin them in `copy.test.ts`.
  _Refs:_ `apps/web/src/app/art-print-sizes/page.tsx` · _Status:_ open — t16 review, 2026-12-16

- **[BL-193] F3's note contradicts itself when the made-up guess is typed** — on a screen where no listed
  size fits (coarse 501 × 501), typing the named guess "7.1" and leaving the field reads "This screen can't
  be 7.1 in. The check uses 7.1 in.", since 7.1 in gives 99.8 px/in. The spec requires the note there.
  Owner to choose: stay quiet for the guess, or new wording.
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` note, `openspec/specs/actual-size/spec.md` · _Status:_ gated — owner decision (backlog-13 review)
- **[BL-190] F3 saves a picked size without checking the range shown now** — `done` re-derives the scale
  from `state.diagonal`, which the reducer checked only against the range of the layout it was picked in.
  A coarse tablet that picks a ~90 px/in size in the desktop layout and narrows to the phone layout saves
  90, under the touch minimum of 100. Fall back to the step's guess (and its label) when `!step.fits`.
  _Refs:_ `apps/web/src/components/actual-size/actual-size.tsx` `done` · _Status:_ open — backlog-13 review, 2026-12-11
- **[BL-191] F3's sheet check is not clamped into its slider's range on open** — backlog-13 clamps only card
  and ruler checks (the spec names those two). A desktop sheet check on a screen whose guess is above
  240 px/in starts and saves out of range. Rare screen; add a scenario, then add `"sheet"` to the clamp.
  _Refs:_ `actual-size.tsx` clamp effect, `openspec/specs/actual-size/spec.md` · _Status:_ open — backlog-13 review, 2026-12-11
- **[BL-192] G3's "N in apart" pill can land back on a pill after the stage clamp** — the pill is pushed
  past the pills it meets, then clamped up into the stage with no second overlap check. Very low furniture
  plus a small two-D-ring frame could put it back on "8 in" or "Bottom", against the spec's no-overlap rule
  (design.md Risks names it). Needs a board: flip above the D-rings' line (Decision 4 option b) or similar.
  _Refs:_ `apps/web/src/components/hanging-height/hang-scene.tsx` fit, backlog-13 `design.md` · _Status:_ gated — no board for the clamped case (backlog-13 review)
- **[BL-164] One wide/phone text switch and one muted label class** — `.f3-wide`/`.f3-phone` and
  `.f5-cmp-wide` repeat the same 48rem show/hide, and the uppercase muted label style is declared
  again in `.f5-cmp caption`, `.f3-sheets-tag` and F3's phone row labels. Move both to
  `globals.css`. Also: F5's "Print" cutoff is 36 px, but the e2e covers only 40–51 px openings; add
  a 37–39 px case.
  _Refs:_ `apps/web/src/app/frame-mat-calculator/frame-mat.css`, `apps/web/src/app/how-big-is-8x10/actual-size.css` · _Status:_ open — backlog-10 review, 2026-12-03

- **[BL-168] G2 spec: which frame sizes in the copy link to `/`** — the requirement says every frame
  size named in the copy links to `/`, but the page links only the first or main size in a passage
  (the loveseat's 8x10, the grid's narrow size, the bed FAQ's sizes stay plain text) and the scenarios
  test only those links. Narrow the requirement to the links the scenarios name, or link every size.
  _Refs:_ `openspec/specs/gallery-wall-ideas/spec.md` (Related tools and links), `apps/web/src/app/gallery-wall-ideas/page.tsx` · _Status:_ open — t12 review, 2026-12-05
- **[BL-128] E2e guard: no size-table cell spills into the next column** — F6's chart shipped with
  matted cells (up to 328 px in cm) in the shared 146 px `num` column, so text overlapped the next
  column and the table scrolled sideways at 1280. Add a scenario and one e2e that checks every
  `.fs-table` cell's `scrollWidth <= clientWidth` on each live page in both units at 1280. P1
  (`/poster-sizes`, t9-poster-sizes), P2 (`/poster-board-sizes`, t10-poster-board-sizes) and G2
  (`/gallery-wall-ideas`, t12-gallery-ideas), PH1 (`/photo-print-sizes`, t15-photo-print-sizes) and
  PH2 (`/art-print-sizes`, t16-art-print-sizes) have their own scenario and e2e; the other pages still need it.
  _Refs:_ `apps/web/src/app/poster-frame-sizes/poster-frames.css`, `apps/web/src/components/ui/size-table.tsx` · _Status:_ open — F6 chart fix, 2026-11-24

- **[BL-45] F2 drag should pass the wall to `snapFrame`** — F2's drag handler still snaps without
  the wall and clamps afterwards, so a snap that would leave the bounds is dropped instead of the
  nearest in-bounds one winning. Pass the wall when the F2 drag code is next touched.
  _Refs:_ `apps/web/src/components/frames-on-wall/state.ts` (`dragFrame`), size-engine spec ·
  _Status:_ deferred — next F2 drag change (t11-gallery-wall-engine review, 2026-11-16)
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
  _Refs:_ `apps/web/src/components/frame-chart/related-tools.tsx` · _Status:_ gated — most related
  pages live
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
  _Refs:_ `apps/web/src/app/widgets.css`, https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5 · _Status:_ open — found in backlog-1, 2026-11-13
- **[BL-25] Blank band where "Next to" hides on a phone** — in "All sizes" the hidden "Next to" row
  keeps its 52px on a phone (design.md hides it with `visibility`); collapsing it removes the gap but
  makes the table jump when the view changes.
  _Refs:_ `apps/web/src/components/frame-chart/frame-chart.tsx` · _Status:_ gated — the owner's call on the trade-off
- **[BL-118] Show that a wide table scrolls sideways on a phone** — where a table scrolls
  horizontally in its box on a phone, add a visual hint that it scrolls (it may fade once the visitor
  starts scrolling). From the owner's note, 2026-11-23.
  _Refs:_ `apps/web/src/app/widgets.css`, size tables on F1, F4, F5 (and F6's chart) · _Status:_ open — owner's request
