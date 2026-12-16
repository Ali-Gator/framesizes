# Proposal

## Why

`/backlog-batch` run on 2026-12-16 with the owner's argument "take all easy-peasy bugs and 5-7 more". The easy bugs are visitor-facing defects with a stated fix: three widgets drop `?utm_source` and every other foreign key on the first click (BL-195), PH2 leaves a query it could not use in the address (BL-202) and writes exponent form it cannot read back (BL-203), and F3 can save a scale outside the range shown now (BL-190, BL-191). Seven smaller items ride along: test gaps (BL-204, BL-172, BL-105), a hidden-tab timer (BL-69), redundant IndexedDB reads (BL-65), a spec that over-promises links (BL-168) and a CLAUDE.md rule that review keeps tripping on (BL-87).

## What Changes

- **Foreign query keys survive a pick (BL-195).** `replaceSearch` sets or deletes only the calling widget's own keys on the current query. Fixes F1, G4 and PH2 at once; other keys keep their place, the widget's keys follow in their fixed order.
- **PH2 cleans its own keys on load (BL-202).** When the address carries `ratio` or `size` and the loaded state would write something else, the widget replaces its own keys without a history entry: `?ratio=abc` loses `ratio`, `?ratio=2:3&size=8x10` becomes `?ratio=2:3`, `?ratio=8:10` becomes `?ratio=4:5`. Other keys stay. This reverses the spec's "the address is left as it was" and "never from an effect", by the owner's decision.
- **PH2 writes plain decimals (BL-203).** Sides go into the query without exponent form, so 0.0000001 × 0.00000015 reads back.
- **F3 never saves a scale outside the range shown (BL-190, BL-191).** A picked size whose scale falls outside the range of the layout now shown counts as nothing picked: the button, the note and the saved scale use the step's guess, and the field is empty. A sheet check that opens outside its slider's range starts at the nearer end, like card and ruler.
- **PH2's frame claims are pinned to the engine (BL-204).** One new unit test checks the 3:4, 4:5, square and 8x12 claims against `artFrames`.
- **X1's pin poll pauses while the tab is hidden (BL-69).** No timer runs while hidden; on show it asks at once.
- **The extension reads only the pictures it lacks (BL-65).** `readWall` skips ids the page already holds a URL for; `replayJournal` reads only the current record.
- **G2's link rule matches the page (BL-168).** The spec names the two links its scenarios check; other sizes may stay plain.
- **CLAUDE.md: the widget rule is for tool pages (BL-87).** "Every page targets one search intent; every tool page also carries its own widget variant (research artifact, Plan tab)."
- **Test fixes (BL-172, BL-105).** The related-tools unit test uses F2's current list and gains F1 and F6 cases; the English first-install e2e accepts a language prefix on macOS only.

## Members

| Id     | Title                                                  | Lane                                                       |
| ------ | ------------------------------------------------------ | ---------------------------------------------------------- |
| BL-195 | A pick on G4 or F1 drops the rest of the query         | B, decided: merge in `replaceSearch` (Decision 1)          |
| BL-202 | PH2 address keeps a query it could not use             | B, decided: clean own keys on load (Decision 1)            |
| BL-203 | PH2 query writes exponent form for tiny or huge sides  | A                                                          |
| BL-190 | F3 saves a picked size without checking the range      | A                                                          |
| BL-191 | F3's sheet check is not clamped on open                | A                                                          |
| BL-204 | PH2 frame claims in page copy are typed by hand        | A                                                          |
| BL-69  | The pin poll wakes every 2 s in a hidden tab           | B, decided: pause, ask on show (Decision 4)                |
| BL-65  | Every load reads every print picture                   | A                                                          |
| BL-168 | G2 spec: which frame sizes in the copy link to `/`     | B, decided: narrow the spec (Decision 3)                   |
| BL-87  | Write the company-page widget exemption into CLAUDE.md | B, decided: tool pages only, wording approved (Decision 2) |
| BL-172 | Related tools unit test uses F2's old list             | B, decided: edit and add (Decision 6)                      |
| BL-105 | English first-install e2e fails on a non-English Mac   | B, decided: darwin-only branch (Decision 5)                |

**Batch size:** twelve fixes. The owner asked for all easy bugs plus 5–7 more (2026-12-16), which overrides the skill's 3–5 ceiling.

**Parked:** none. Every member investigated landed in A or B.

**New items logged in triage:** BL-205 (PH2 accepts an infinite side), BL-206 (F1's `ref` key collides with referral tags).

**Base branch:** `origin/main` at `5b065d0`.

**Approved test edits** (the owner, 2026-12-16):

- `apps/web/src/lib/__tests__/url-state.test.tsx`: the `replaceSearch` calls pass the caller's own keys; assertions unchanged (Decision 1).
- `apps/web/src/components/art-prints/__tests__/art-prints.test.tsx`: "opens no size the ratio does not list" and "shows the default for a link it cannot use" gain address assertions (Decision 1).
- `apps/web/src/components/extension/__tests__/mode-switch.test.tsx`: "asks nothing while the tab is hidden, then resumes" dispatches `visibilitychange` on hide and show (Decision 4).
- `e2e/extension.spec.ts`: "a first install opens one how-to tab with pinned=0" branches on `process.platform === "darwin"` (Decision 5).
- `apps/web/src/components/frame-chart/__tests__/related-tools.test.tsx`: the F2 helper's `outside` and the "adds C1 and G1 when live" case (Decision 6).

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frame-size-chart`: "The widget's state lives in the URL" keeps other keys.
- `gallery-wall-guide`: "The picks are kept in the page's address" keeps other keys.
- `art-print-sizes`: "The shape and the open size live in the address" keeps other keys and writes plain decimals; "A shared address opens its state" cleans the widget's own keys on load.
- `actual-size`: "The screen size can set the scale" drops a pick the shown layout cannot use and clamps the sheet check.
- `gallery-wall-ideas`: "The page links only to live pages" names the size links it requires.
- `extension-site`: "Pin mode switches itself once the button is pinned" pauses while hidden.

`gallery-wall-extension` (BL-65, BL-105) changes no requirement.

## Impact

- `apps/web/src/lib/url-state.ts`; `frame-chart/frame-chart.tsx`; `gallery-guide/mini-planner.tsx`; `art-prints/art-prints.tsx`, `query.ts`; `actual-size/actual-size.tsx`, `check.tsx`, `state.ts`; `extension/mode-switch.tsx`; `apps/extension/src/saved-wall.ts`, `use-wall.ts`; `CLAUDE.md`.
- Tests listed above plus new ones; `e2e/extension.spec.ts`.
- Permanent spec prose edited by hand after archive: art-print-sizes Behavior and Edge Cases, extension-site Edge Cases, gallery-wall-extension interface sketch.
- Backlog: the twelve members are deleted at ship.
