# Design

## Context

Twelve members picked on 2026-12-16 from the owner's argument "take all easy-peasy bugs and 5-7 more", triaged the same day by twelve read-only investigators. Lanes:

| Id     | Lane | Why                                                                                                 |
| ------ | ---- | --------------------------------------------------------------------------------------------------- |
| BL-195 | B    | Investigator said A; overruled: the fix changes the calls in the existing `url-state.test.tsx`.     |
| BL-202 | B    | Reverses two deliberate spec lines ("left as it was", "never from an effect"); utm scope to choose. |
| BL-203 | A    | The spec's "as typed" already decides it; only new tests.                                           |
| BL-190 | A    | Spec rewording is part of the fix; only new tests.                                                  |
| BL-191 | A    | Sheet was left out by oversight (backlog-13 never discussed it); only new tests.                    |
| BL-204 | A    | One new `it` in `copy.test.ts`; no existing assertion changes.                                      |
| BL-69  | B    | Edits the existing hidden-tab test; when to ask on show is a choice.                                |
| BL-65  | A    | Efficiency only; no requirement changes; new test only.                                             |
| BL-168 | B    | Spec or page: the owner's call.                                                                     |
| BL-87  | B    | The owner's file; scope and wording are the owner's.                                                |
| BL-172 | B    | Investigator said A; overruled: the bullet itself edits an existing test.                           |
| BL-105 | B    | Edits an existing e2e.                                                                              |

## Goals / Non-Goals

**Goals:** no widget drops a key it does not own; PH2's address only ever holds what the widget can read back; F3 never saves a scale outside the range shown; the listed test gaps close.

**Non-Goals:** F1's `ref` key colliding with referral tags (BL-206) and PH2's infinite side (BL-205) stay in the backlog; no visitor-facing copy changes, so no humanizer pass.

## Members

### BL-195: foreign keys survive a pick

`replaceSearch` (`apps/web/src/lib/url-state.ts:56-68`) writes `${pathname}?${search}${hash}`, replacing the whole query, and its three callers (F1 `frame-chart.tsx:83-84`, G4 `mini-planner.tsx:58`, PH2 `art-prints.tsx:82`) each pass only their own keys. The bullet names F1 and G4; PH2 has the same defect. Fix it once where all three route: `replaceSearch(search, keys)` starts from `currentSearch()` (not `location.search`, because of the `pending` queue for fast `replaceState` calls), deletes every key in `keys`, then appends the new pairs. Delete-then-append keeps each widget's fixed key order, after any foreign keys. Callers pass their key lists: F1 `size`, `view`, `ref`; G4 `layout`, `spot`, `gap`; PH2 `ratio`, `size`. `picks.ts`, `state.ts` and `query.ts` stay as they are. PH2's address-follow effect (`art-prints.tsx:70-74`) compares `writeQuery(current)` with the whole `search`; once foreign keys survive that never matches and every write would re-load (typed 3000 × 4500 would snap to the 2:3 chip), so it must compare only the `ratio` and `size` pairs. Follow X1's `mode-switch.tsx:71-74` precedent.

Files: `url-state.ts`, `frame-chart.tsx`, `mini-planner.tsx`, `art-prints.tsx`.

### BL-202: PH2 cleans its own keys on load

After BL-195. In the address-follow effect, after dispatching `load(readQuery(search))`: when `search` has `ratio` or `size` and `writeQuery(loaded)` differs from the own-key part of `search`, set `current.current = loaded` first (as `act()` does at `:78-79`, so the re-render does not load again), then `replaceSearch(writeQuery(loaded), ["ratio","size"])`. A campaign landing with no widget keys is never rewritten. Also covers `?ratio=8:10`, which the bullet does not name.

Files: `art-prints.tsx`. `query.ts` unchanged.

### BL-203: plain decimals in the query

`plain` (`query.ts:16`) is `String(n)`, which gives exponent form below 1e-6 and from 1e21; `readSide`'s decimal pattern refuses it. Use `n.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 100 })` (checked on Node: `0.0000001`, `0.00000015`, `1000000000000000000000`, `1.125`, `8.5`). The lowest-terms template `${w / d}:${h / d}` (`query.ts:24`) goes through `plain` too. Fixes the field fill at `:58` as well.

Files: `apps/web/src/components/art-prints/query.ts`.

### BL-190: a pick the shown layout cannot use counts as nothing picked

The reducer checks a picked diagonal only against the range of the layout it was picked in (`state.ts:107`); after a desktop-to-phone switch (a coarse 600 × 1024 tablet rotating), `done` (`actual-size.tsx:474-492`) saves `scaleFromDiagonal(13)` ≈ 91.3, under the touch minimum. Corrections to the bullet: the check is `step.fits(state.diagonal)` (not the existing `step.fits(step.guess)` at `:482`, which is a different test); on fallback save `step.scale`. One derived "size in use" (the pick if it fits the step shown, else the step's guess) feeds `done`, the phone button (`:522`), the desktop button (`:306`) and the note's `<used>` (`check.tsx:143`); a small helper beside `screenStep` in `check.tsx`. `Diagonals` starts its field empty when the stored pick does not fit (decided here: a field reading 13 beside "Use 11 in" contradicts itself). The reducer's `done` takes `diagonal: number | null`, where `null` clears and `undefined` still keeps, so `state.test.ts:230` holds.

Files: `actual-size.tsx`, `check.tsx`, `state.ts`.

### BL-191: the sheet check is clamped on open

The clamp effect (`actual-size.tsx:454-461`) runs for `card` and `ruler` only. The sheet's slider is always the desk range (60–240), the same `step.range` the effect uses in the desktop layout, and the sheet exists only there. Add `"sheet"` to the condition and fix the comment at `:454`.

Files: `actual-size.tsx`.

### BL-204: PH2's frame claims pinned to the engine

One new `it` in `apps/web/src/components/art-prints/__tests__/copy.test.ts` under "the page's numbers", using `artPrint`, `frames`, `chartRows()` and `artFrames` already imported: 3:4 own frames are exactly 12x16 and 18x24, 6x8 and 9x12 have none but take a mat, 30x40 gets a custom frame; 4:5 8x10 and 16x20 have own frames, 24x30 gets a custom frame; every square has its own frame; 8x12 has none and takes a mat in 11x14, 11x17 (pre-cut for 8x12), 12x16 and 12x18. It catches the engine drifting from the copy, not a hand edit of the paragraph (Next forbids extra exports from `page.tsx`). Cites the existing anchors `#scenario-the-shape-sections-in-the-server-html` and `#scenario-the-questions-in-the-server-html`. No delta.

### BL-69: the pin poll pauses while hidden

`poll` (`mode-switch.tsx:63-81`) re-arms its 2 s timer on every pass, hidden or not. Add a `visibilitychange` listener in the effect at `:92-104`: hidden calls `stop()`, visible re-runs `apply()` (asks at once). The run token already discards a reply in flight across a hide.

Files: `apps/web/src/components/extension/mode-switch.tsx`.

### BL-65: read only the pictures the page lacks

`readWall` (`apps/extension/src/saved-wall.ts:234-246`) reads every `art:` Blob on each load; `replayJournal` (`:319`) calls the whole `readWall()` for `record.at` only. `readWall` takes the ids the page already holds URLs for and skips them; `replayJournal` reads only the current record. Trap: `fromSaved` (`:142-143`) sets `art = undefined` when the bytes are missing, so it must fall back to the URL the page holds for a skipped id (an optional lookup argument, so `saved-wall-keys.test.ts:133-134` keeps passing). `use-wall.ts:140` passes the keys of `artUrls.current`; `:152` passes the lookup. No visible effect; ids are unique and a picture never changes under its id, so skipping is safe.

Files: `saved-wall.ts`, `use-wall.ts`.

### BL-168: G2's link rule matches the page

Spec only. The heading is "The page links only to live pages" (the bullet's "Related tools and links" does not exist). The page links about one size per passage; the bullet's "the bed FAQ's sizes stay plain" is only partly right (its 8x10 is linked). The delta requires the two links its scenarios check and allows the rest either way. No code, no test.

### BL-87: the widget rule is for tool pages

`CLAUDE.md:71` becomes: "Every page targets one search intent; every tool page also carries its own widget variant (research artifact, Plan tab). SEO basics per page: …" (rest unchanged). Plain text, no `{@link}` (`spec-citations.test.ts` scans CLAUDE.md). Covers A1–A5 and X1 without naming them. CLAUDE.md is exempt from the spec hook.

### BL-172: related-tools test uses today's lists

Test only, `apps/web/src/components/frame-chart/__tests__/related-tools.test.tsx`: the F2 helper's `outside` becomes `["C1","G1","G2","X1"]` (as `frame-sizes-on-wall/page.tsx:311`); the case "adds C1 and G1 when live, but not the home page's other cross-hub pages" grows to G2 and X1 in title, live set and expected hrefs (`/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator` after `/gallery-wall-planner`). New: an F1 case (no props, CROSS_HUB) with F1–F7, P1, P2, G1, G2, X1 live expecting Frames, then Posters with `/poster-sizes` and `/poster-board-sizes`, then Gallery wall with only `/gallery-wall-planner`; an F6 helper (`current="F6" outside={["P1","P2"]}`) expecting `/`, F2–F5, F7, then `/poster-sizes`, `/poster-board-sizes`, and no G pages. Citations: `frames-on-wall/spec.md#scenario-f1-to-f7-p1-p2-g1-g2-and-x1-are-live`, `frame-size-chart/spec.md#scenario-f2-to-f7-p1-p2-g1-g2-and-x1-are-live-besides-the-home-page`, `poster-frame-sizes/spec.md#scenario-f1-to-f7-p1-p2-g1-g2-and-x1-are-live` (check each anchor resolves).

### BL-105: macOS-tolerant first-install e2e

Test only, `e2e/extension.spec.ts:105-115`. On `process.platform === "darwin"` widen the URL filter at `:110` to any `framesizes.app` URL (as the Russian test does at `:127`) and accept an optional `/<code>/` segment (may hold a hyphen: `zh-hans`, `pt-br`) before `/extensions/gallery-wall-layout-generator?pinned=0`; still exactly one tab. Elsewhere the exact English match stays.

## Decisions

### Decision 1 — BL-195 + BL-202: how the address treats keys

- **Options:** (a) merge in `replaceSearch` and let PH2 rewrite its own keys on load when they differ; (b) merge only, close BL-202 as won't-fix; (c) neither now.
- **Trade-off:** (a) fixes the shared-junk problem and keeps utm, but reverses the spec's "the address is left as it was" and "never from an effect"; (b) is smaller but leaves `?ratio=abc` to be shared on.
- **Recommendation:** (a). The merge makes the load rewrite safe for campaign keys, and the rewrite is one guarded call in one effect. Approves the call changes in `url-state.test.tsx` (assertions unchanged). The address checks for the link scenarios go in new tests; the existing `art-prints.test.tsx` link tests stay as they are.
- **Answer:** (a) merge + clean on load (owner, 2026-12-16).

### Decision 2 — BL-87: scope of the CLAUDE.md exemption

- **Options:** (a) name A1–A5 and X1; (b) A1–A5 only; (c) reword the rule for tool pages, naming no page.
- **Trade-off:** (a) is explicit but grows with every new widget-less page; (b) leaves X1 to be flagged; (c) needs no upkeep but leans on what "tool page" means.
- **Recommendation:** (a).
- **Answer:** (c) tool pages only, with the wording "Every page targets one search intent; every tool page also carries its own widget variant (research artifact, Plan tab)." (owner, 2026-12-16).

### Decision 3 — BL-168: fix the spec or the page

- **Options:** (a) narrow the spec to the links its scenarios name; (b) link every size, with new scenarios and an edit to `e2e/gallery-ideas-content.spec.ts:247`.
- **Trade-off:** (a) is docs only; (b) adds about seven repeated links to `/` that do little.
- **Recommendation:** (a).
- **Answer:** (a) narrow the spec (owner, 2026-12-16).

### Decision 4 — BL-69: the poll on show, and the test edit

- **Options:** (a) pause while hidden, ask at once on show; (b) pause, wait 2 s on show; (c) won't fix.
- **Trade-off:** (a) switches soonest and reuses `apply()`; (b) is slower for no gain; (c) keeps a pointless timer.
- **Recommendation:** (a). Edits "asks nothing while the tab is hidden, then resumes" (`mode-switch.test.tsx:117-130`) to dispatch `visibilitychange` on hide and show; its `send` assertions stay. The "no timer while hidden" check goes in a new test.
- **Answer:** (a) pause, ask on show; test edit approved (owner, 2026-12-16).

### Decision 5 — BL-105: how strict the e2e stays

- **Options:** (a) darwin-only loosening; (b) loosen everywhere; (c) skip on macOS.
- **Trade-off:** (a) keeps CI strict; (b) stops CI catching English Chrome sent to a translated page; (c) checks nothing on a Mac.
- **Recommendation:** (a).
- **Answer:** (a) darwin-only branch; edit approved (owner, 2026-12-16).

### Decision 6 — BL-172: edit the stale case or only add

- **Options:** (a) edit the F2 helper and the "adds C1 and G1 when live" case, and add F1 and F6 cases; (b) add new cases only.
- **Trade-off:** (b) leaves a case checking less than the spec.
- **Recommendation:** (a).
- **Answer:** (a) edit and add (owner, 2026-12-16).

## Risks

- BL-195 changes a shared helper on three live pages; every existing order assertion holds because foreign keys go first and none of the current tests carry one.
- BL-202 writes from an effect; the `current.current` assignment before the write is what stops a load loop. The e2e count of `replaceState` calls in `e2e/frame-chart.spec.ts:200-207` is F1's and unaffected.
