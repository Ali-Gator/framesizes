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

_Next id:_ **BL-162**

**Status** is one of: **open** (actionable now), **gated — X** (blocked on a named decision or
dependency), **deferred — X** (waiting on purpose for a named trigger). Split a multi-part item
into separate items rather than letting one grow into a paragraph.

**What goes here and what doesn't.** Work that a named later change already owns goes in the
Tracker, not here. This file holds what no change owns yet: phase-review findings left unfixed,
and defects or gaps found along the way that are worth fixing later. CLAUDE.md ("Backlog") says
when to add and when to fold items in.

## Tooling

- **[BL-155] Time-zone-safe check dates in the P1 and catalog tests** — `poster-sizes.test.ts` compares
  `new Date(POSTER_CHECK.date)` (UTC midnight) with `Date.now()`, and `frames.test.ts` does the same
  with `CHECK.date`, so a recheck dated to local today east of UTC fails the gate until UTC catches up.
  Compare ISO date strings, as `poster-board.test.ts` does (edits existing tests).
  _Refs:_ `packages/sizes/src/__tests__/poster-sizes.test.ts`, `packages/sizes/src/__tests__/frames.test.ts` · _Status:_ open — t10-poster-board-engine review, 2026-12-02

- **[BL-110] One eighths split in the size engine** — F4's `toEighths` in `state.ts` repeats the
  nearest-eighth rounding of `inEighths`; export the whole-and-eighths split from `units.ts` and use
  it in both, so a field and its written length can never round apart.
  _Refs:_ `apps/web/src/components/measure-frame/state.ts`, `packages/sizes/src/units.ts` · _Status:_ open — t4-measure-picture-frame review, 2026-11-22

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

- **[BL-150] F5 comparison table for the 11x14 and 16x20 cases** — replace each card's two prose
  lines with a table comparing a pre-cut mat with a 2 in mat cut to order (frame, mat border, mat),
  one-line conclusion above it; the diploma case stays. Approved canvas in CLAUDE.md "Design source".
  Ask the owner before scoping the conclusion to "For both prints…".
  _Refs:_ `openspec/specs/frame-mat-calculator/spec.md` (common-prints requirement), `apps/web/src/app/frame-mat-calculator/page.tsx` · _Status:_ open
- **[BL-151] F3 8x10 / Letter / A4 table** — replaces the Letter and A4 cards in "How big is 8x10 next
  to things you know"; the credit card becomes one sentence; adds that Letter does not fit an 8x10
  frame and takes an 8.5x11 frame. The size label follows the in/cm switch. Approved canvas in
  CLAUDE.md "Design source"; existing card tests likely change (owner's approval).
  _Refs:_ `openspec/specs/actual-size/spec.md`, `apps/web/src/app/how-big-is-8x10/page.tsx` · _Status:_ open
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
  _Refs:_ T23 canvas https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv (boards "Sample room v2"), `apps/web/src/components/frames-on-wall/` · _Status:_ open — canvas approved 2026-11-17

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
- **[BL-109] URL Inspection for F4** — after launch, check `/measure-picture-frame` in Search Console's
  URL Inspection: indexed, with its own canonical (guide, after launch).
  _Refs:_ `apps/web/src/app/measure-picture-frame/page.tsx`, pre-publish checklist · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)

- **[BL-114] URL Inspection for F5** — after launch, check `/frame-mat-calculator` in Search Console's
  URL Inspection: indexed, and Google chose the page's own canonical.
  _Refs:_ On-page SEO guide, after launch · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)
- **[BL-125] URL Inspection for F6** — after launch, check `/poster-frame-sizes` in Search Console's
  URL Inspection: indexed, and Google chose the page's own canonical.
  _Refs:_ On-page SEO guide, after launch · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)
- **[BL-134] URL Inspection for F7** — after launch, check `/frame-mockup` in Search Console's URL
  Inspection: indexed, and Google chose the page's own canonical.
  _Refs:_ On-page SEO guide, after launch · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)
- **[BL-153] Preview card for P1** — once `/poster-sizes` is deployed, paste `https://framesizes.app/poster-sizes`
  into a chat app or a preview tool and check the card shows the 18x24 and 24x36 posters at one scale (guide checklist 7).
  _Refs:_ `apps/web/src/app/poster-sizes/opengraph-image.tsx`, pre-publish checklist 7 · _Status:_ gated — the page's deploy (t9-poster-sizes, 2026-12-01)
- **[BL-154] Rich Results Test for P1** — run the live P1 URL through the Rich Results Test and confirm
  its `BreadcrumbList` validates (guide checklist 15).
  _Refs:_ `apps/web/src/lib/seo.ts` (`breadcrumbJsonLd`), pre-publish checklist 15 · _Status:_ gated — the page's deploy (t9-poster-sizes, 2026-12-01)
- **[BL-152] URL Inspection for P1** — after launch, check `/poster-sizes` in Search Console's URL
  Inspection: indexed, and Google chose the page's own canonical.
  _Refs:_ On-page SEO guide, after launch · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)
- **[BL-157] Preview card for P2** — once `/poster-board-sizes` is deployed, paste `https://framesizes.app/poster-board-sizes`
  into a chat app or a preview tool and check the card shows the eight board outlines at one scale (guide checklist 7).
  _Refs:_ `apps/web/src/app/poster-board-sizes/opengraph-image.tsx`, pre-publish checklist 7 · _Status:_ gated — the page's deploy (t10-poster-board-sizes, 2026-12-03)
- **[BL-158] Rich Results Test for P2** — run the live P2 URL through the Rich Results Test and confirm
  its `BreadcrumbList` (Home › Posters › Poster board sizes) validates (guide checklist 15).
  _Refs:_ `apps/web/src/lib/seo.ts` (`breadcrumbJsonLd`), pre-publish checklist 15 · _Status:_ gated — the page's deploy (t10-poster-board-sizes, 2026-12-03)
- **[BL-159] URL Inspection for P2** — after launch, check `/poster-board-sizes` in Search Console's URL
  Inspection: indexed, and Google chose the page's own canonical.
  _Refs:_ On-page SEO guide, after launch · _Status:_ gated — Google has not found the page yet: URL Inspection on 2026-12-03 says "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console (backlog-10 triage, 2026-12-03)
- **[BL-160] P2 title strip drawn 3½ in under a "4 in" label** — the drawing and the printout draw the
  strip from ½ in to 4 in (the spec's scenario and the canvas), while the readout and the print note say
  "Title strip 4 in". Someone measuring the 22x28 printout at 1:3 finds 3½ in. Owner's call: draw the
  full 4 in band, or word the label as "top 4 in".
  _Refs:_ `apps/web/src/components/poster-board-sizes/board-drawing.tsx` (`stripH`), `answer.ts` (`stripText`) · _Status:_ open — needs the owner's decision (t10 phase review, 2026-12-03)
- **[BL-161] P2 "Print layout" on Safari and iOS** — CI prints in Chromium only. On macOS Safari and an
  iPhone, press Print layout and check one Letter page with the board prints, then print from the browser's
  menu and check the whole page prints with its margins (the `afterprint` and print-media fallback).
  _Refs:_ `apps/web/src/components/poster-board-sizes/poster-board-sizes.tsx` (`print`) · _Status:_ gated — a run on macOS Safari and an iPhone: Print layout, then the browser's own print (backlog-10 triage, 2026-12-03)
- **[BL-135] F7 PNG download on an iPhone** — CI's Playwright runs Chromium only. On iOS Safari, save the
  whole wall and a close-up after an upload and check the PNG opens, is 2,400 px on its longer side and
  shows the artwork (an SVG room drawn into a canvas, then `toBlob`).
  _Refs:_ `apps/web/src/components/frame-mockup/export.ts` · _Status:_ gated — an iOS Safari run: an iPhone, or the iOS Simulator with a test image in Photos (backlog-8 triage, 2026-11-26)
- **[BL-115] F5's first paragraph has no numbers** — guide checklist 8 asks the first paragraph to
  answer the head keyword with numbers; F5's intro, verbatim from the approved canvas and spec, has
  none. Decide whether to add one (for example the 8x10 + 2 in answer) or exempt tool pages in the guide.
  _Refs:_ `openspec/specs/frame-mat-calculator/spec.md` "The intro in the server HTML", pre-publish checklist 8 · _Status:_ gated — owner's copy decision

## Chrome extension

- **[BL-143] Pin the Opera build's `minify` wiring with a test** — only the `STORES` flags are tested;
  if `build.minify: STORES[store].minify` drops out of `vite.config.ts`, every test stays green and
  `zip:opera` ships minified code, which Opera's reviewers reject. Assert it on a built `dist-opera/`
  (e2e build step) or on the resolved Vite config.
  _Refs:_ `apps/extension/vite.config.ts`, `openspec/specs/gallery-wall-extension/spec.md#scenario-only-the-opera-package-is-unminified` · _Status:_ open — t28-opera-extension review, 2026-11-28
- **[BL-144] Size check for the Opera screenshots** — `manifest.test.ts` reads IHDR for the icons
  but not for `store/opera/*.png`; a re-render at another viewport or scale writes the wrong size
  unnoticed, and Opera's form wants 612 × 408 (at most 800 × 600), non-interlaced.
  _Refs:_ `apps/extension/store/opera/`, `scripts/render-store-graphics.ts` · _Status:_ open — t28-opera-extension review, 2026-11-28
- **[BL-146] X1 stays in pin mode for Opera installs until the go-live edit** — Opera add-ons
  assigns the id when it publishes the listing, so between publication and the edit that sets
  `OPERA_EXTENSION_ID` and `OPERA_STORE_URL` the pin poll never asks the Opera id. A visitor who
  pins it stays in pin mode; "Already pinned?" is the way out. Ship the two values the day the
  listing goes live.
  _Refs:_ `apps/web/src/lib/extension.ts`, `components/extension/mode-switch.tsx` · _Status:_ deferred — the Opera listing's publication, t28-opera-how-to review, 2026-11-28
- **[BL-145] `.woff` font fallbacks in the store packages** — each `@fontsource` weight ships `.woff`
  beside `.woff2`; Chromium browsers load only `.woff2`, and Opera's criteria forbid unused files.
  Drop the `.woff` files from the extension build only if Opera's moderator flags them.
  _Refs:_ `apps/extension/dist-opera/assets/` · _Status:_ deferred — an Opera moderation note naming them

- **[BL-82] A link's try is titled after the page, not the print** — on a link, `readPage` takes the
  title from the page's `h1` and the sizes from the whole page, so on a category grid the try reads
  "Wall Art" and lists every product's sizes. Prefer the link's text, `aria-label` or the image's alt.
  _Refs:_ `apps/extension/src/read-page.ts`, `apps/extension/src/background.ts` · _Status:_ gated — spec says "the page's title"; backlog-6 review, 2026-11-21
- **[BL-100] Check the pin switch on production** — install from the store with the button
  unpinned: the tab opens `?pinned=0`; pin it and the page switches to usage mode within 2 s with
  `pinned` gone from the address. The published extension talks only to `https://framesizes.app/*`.
  _Refs:_ `openspec/changes/archive/2026-11-22-t24-go-live/tasks.md` (After deploy) · _Status:_ gated — a person installs 0.1.1 from the store in desktop Chrome, unpinned, then pins it (backlog-8 triage, 2026-11-26)
- **[BL-101] Check G1's extension section on production** — with the extension installed, G1 reads
  "You have it…" at the same height as with it disabled; on a 390 px touch phone it shows "Chrome on
  phones doesn't run extensions…" and no "Add to Chrome".
  _Refs:_ `apps/web/src/components/extension/` · _Status:_ gated — a person with the store extension in desktop Chrome, and a 390 px touch phone (backlog-8 triage, 2026-11-26)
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

- **[BL-136] F5 reverse card can show a border smaller than the one typed** — the ⅟₁₆ in slack
  (backlog-8, BL-120) lets the matched print be a hair bigger than the largest print, and the card
  shows the border for that print: 20.3 × 25.4 cm with 4.5 cm names the 5x7 with "Mat border
  4.4 cm all round". Decide whether the card shows the typed border or the matched print's.
  _Refs:_ `packages/sizes/src/measure.ts` (`PRINT_SLACK`), `apps/web/src/components/frame-mat/answer.ts` · _Status:_ gated — product decision on which border the card shows (backlog-8 review, 2026-11-27)

- **[BL-137] F5 swap with a carried cm size answers from rounded text** — after a reverse answer in
  cm, `swap` writes the carried print as one-decimal cm and clears `exact`, so the next find can
  name a different frame near the ⅜ in edge. Keep `carry.w`/`carry.h` in `exact` after the swap.
  _Refs:_ `apps/web/src/components/frame-mat/state.ts` (`swap`) · _Status:_ open — BL-126 sibling, backlog-8 review, 2026-11-27

- **[BL-138] F4 pressing the lit eighth drops the kept length** — `setField` clears `exact` even when
  the value does not change, so pressing the already-lit ⅜ after a unit switch re-answers from
  16.375 instead of 16.378. Keep `exact` when the new value equals the current one.
  _Refs:_ `apps/web/src/components/measure-frame/state.ts` (`setField`, `eighth`) · _Status:_ open — backlog-8 review, 2026-11-27

- **[BL-139] F5 hides "Print" in openings that have room for it** — the shared `.mt-open`
  container query hides `.mt-art` below about 51 px, sized for F6's "Poster"; F5's "Print" needs
  about 33 px, so a 35–51 px opening loses a label that would fit. Give F5 its own threshold.
  _Refs:_ `apps/web/src/app/frame-mat-calculator/frame-mat.css` · _Status:_ open — polish, backlog-8 review, 2026-11-27

- **[BL-128] E2e guard: no size-table cell spills into the next column** — F6's chart shipped with
  matted cells (up to 328 px in cm) in the shared 146 px `num` column, so text overlapped the next
  column and the table scrolled sideways at 1280. Add a scenario and one e2e that checks every
  `.fs-table` cell's `scrollWidth <= clientWidth` on each live page in both units at 1280. P1
  (`/poster-sizes`, t9-poster-sizes) and P2 (`/poster-board-sizes`, t10-poster-board-sizes) have their own
  scenario and e2e; the other pages still need it.
  _Refs:_ `apps/web/src/app/poster-frame-sizes/poster-frames.css`, `apps/web/src/components/ui/size-table.tsx` · _Status:_ open — F6 chart fix, 2026-11-24

- **[BL-98] F3 chips a small screen cannot use** — on a 7 in tablet in the phone layout (Fire 7,
  600 × 1024) the tablet chips from 12.4 in give under 100 px per inch, so the touch slider ignores
  them; a tap fills "Other size" with 13 while no chip is pressed and the button still says "Use
  11 in" (a small laptop does the same with 32 in). Hide such chips or say why, with BL-94's note.
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` (`Diagonals`) · _Status:_ open — backlog-7 review, 2026-11-22
- **[BL-94] F3 says nothing when a typed screen size is ignored** — a size whose scale the slider
  cannot show leaves the field holding it while the check uses the picked size or the guess; only the
  button's "Use N in" changes, and that change is not announced. Add a polite note beside the field,
  in space kept for it so nothing moves (t3 phase review).
  _Refs:_ `apps/web/src/components/actual-size/check.tsx` (`Diagonals`) · _Status:_ open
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
  _Refs:_ `packages/sizes/src/frames.ts` · _Status:_ deferred — the next size data check
- **[BL-119] Check 24x30 and 30x40 frames at retail** — they would give 18x24 and 24x36 posters an
  even mat on F6 (3¼ / 3¼ in; 3¼ / 2¼ in), but the 19-size catalog stops at 27x40 and adding them
  changes F1, F2 (descriptions "4x6 to 27x40", "all 19"), F4 and F5. F6 canvas Q5 chose "not now".
  Checked 2026-11-30 (t9 `verification.md`): both sold at Target and Walmart, mostly by frame makers
  selling there; no change yet. P1 lists both as poster sizes (not frames).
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
