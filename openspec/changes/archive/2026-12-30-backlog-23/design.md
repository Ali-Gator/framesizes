# Design

## Context

Members and motivation are in proposal.md. Triage on 2026-12-30 read the code at `b2f53e9`. BL-239 was simulated in jsdom with stand-in widgets and Next's commit order. BL-240 was reproduced by running `readPage` in jsdom. BL-241's timeout was reproduced under load. BL-231 and BL-238 were read in the code, not run. No browser and no live shop was used.

| Id     | Lane | Why                                                                            |
| ------ | ---- | ------------------------------------------------------------------------------ |
| BL-239 | A    | A technical choice; the pages' own specs already say what their addresses hold |
| BL-231 | B    | The owner picked which photo comes back while a new one is saving (Decision 1) |
| BL-240 | A    | Narrows a rule the owner accepted in backlog-22, and fails safe                |
| BL-238 | A    | The approved design system already draws it                                    |
| BL-241 | A    | Tooling; no existing test changes                                              |

## Goals / Non-Goals

**Goals:** a widget never reads or writes another page's address; a stored photo file always sits with its own scale; a print never takes another print's name because their addresses end alike; one disabled look; a refused commit says why.

**Non-Goals:** BL-229 and BL-232 (races in the same `write`, next batch); BL-228 (which page's layout wins); new behavior for a shop with a query on every address; a rework of `check-spec-exists.sh`, whose process count makes its tests slow.

## What the bullets get wrong

- **BL-239** says to tie the query to "the pathname the widget mounted on". On a link, `location.pathname` is still the old page's when the new widget first renders: Next calls `pushState` at commit. Captured there, the new widget would be tied to the old page. The path has to come from Next's `usePathname()`. The bullet also misses two more pages: `size` is shared by the chart and the art prints, and `px` by Q1 and Q2.
- **BL-231:** "Sample room" is not needed; "Change photo" and then "My wall photo" does the same. No reload is needed either: the other open page reads the bad pair at once.
- **BL-240** speaks only of a title's words. A neighbour's own name can be taken too.
- **BL-238** misses PH1's "Choose a photo", and Q3's rule leaves the hover fill on a disabled secondary button. The rule was in the design system all along (`bundle.css`, `.fs-btn[disabled]`); the port to `widgets.css` left it out.
- **BL-241:** the test has a name. `scripts/__tests__/hook-bash-write-targets.test.ts`, "allows anything it cannot read a path out of", went over vitest's 5 s limit on 2026-12-05 and 2026-12-24 right after a refused commit, and again in triage with many processes starting at once (8.0 s). It is the likely cause of the two refusals on 2026-12-29, not a proven one: their output is lost.

## Changes per member

### BL-239: `url-state.ts` only

- **`useSearch`** takes its page from `usePathname()` (`next/navigation`). While `location.pathname` is another page's, its snapshot is the last query it saw on its own page, or `""` if it has seen none yet. It then follows the address as today.
  - On a link, the new widget's first render reads `""`. After the push the store notifies, and the widget re-renders with its own address, a query the link carries included. That is the same two steps as hydration, which every widget handles.
  - On Back and Forward, the old widget keeps its last query until it unmounts, so no effect of its own runs on the next page's address.
- **The last query lives in the mounted widget** (a snapshot function made once per mount), never in a module-level map by path: a map would bring back an old query on a later visit.
- **`replaceSearch`** does nothing while the mounted widget's page is not the one in the address. The store records that page when `useSearch` subscribes and forgets it on unmount, so none of the 12 callers changes. With no widget mounted, or with a `null` pathname (unit tests, no router), it writes as today. A page has one widget on this store.
- Not `useSearchParams`: it forces a client-render bailout on static pages.
- Keep the `next/navigation` import inside `url-state.ts`. The extension has no shim for it and does not import this file.
- The lint rules of `eslint-plugin-react-hooks` 7 forbid reading a ref in render: hold the snapshot function in state.

### BL-231: each photo URL has its own file

`use-wall.ts` and `saved-wall.ts`. Root cause: a URL made from the store is only marked as such, and the write takes the file from whatever photo the record holds by then.

- **The URL's own Blob.** `makeUrl` also puts the Blob in `picked`, and `bytesOf` answers from `picked` first, so a write uses the file the URL was made from. `savedPhoto` already prefers it.
- **The photo being saved.** A ref holds the photo a running write is putting, from just before its `writeWall` until that write settles, and only while it is still that write's photo. `chooseWall("photo")` restores it when set, else the saved one (Decision 1). Its URL goes into `picked` but **not** into `madeFromStore`: until it lands it is a picked photo, not the stored one.
- **Traps:**
  1. `load` keeps the URL on screen for an unchanged photo, but each read gives a new Blob object, and "same file" is decided by identity (`toStored`). Point the kept URL at the new record's Blob in the same step that sets `record.current`. Otherwise every later save writes the file again under a new stamp and can overwrite the other page's new photo.
  2. `savedPhoto`'s `same` check compares with `JSON.stringify`, where any Blob is `{}`. Compare the Blob by identity.
  3. A "Sample room" write can start while the new photo's put is running. It finds the new stamp, keeps that photo, and then sets `record.current` back to the older one until `load(true)` ends. When a stored photo was kept, keep the photo the record holds at that moment, not the one this write started with.
  4. A timer that fires between `load` setting the record and React drawing it would now put the old file over the other page's photo. `load` clears the waiting change when it applies a wall: that change is already gone from the screen (BL-228).
  5. The smaller copy takes the file's place in `picked` by the existing lines; they now run for URLs from the store as well, which is right.
- **Added after the review**, both for a nearly full device: `copies` is keyed by the photo's file, not its URL, so a photo brought back under a new URL uses the copy already made; and a failed put looks at the record again before a copy is made, so a file the write before it stored stays, and that second try counts as a write of its own.
- `writeWall`, the journal, the stored format, `loadNewer` and `useWall`'s return value stay as they are.

### BL-240: `read-page.ts`, `ending`

When an address's last part is `p`, `detail` or `details`, and its query is empty once `variant` is left out, `ending` keeps the last two parts instead of one. Everything else is compared as today.

- The word list is a guess, so it carries a `ponytail:` comment like the file's other lists.
- With another query the last part alone still counts: `/fr/details?id=1` and `/en/details?id=1` are one print.
- `/blue-hour/p`, `/en/blue-hour/p` and `/blue-hour/p?variant=2` stay one print.
- This narrows backlog-22's Decision 2, where the owner accepted that a repeated slogan could become a name on such a shop.
- **Rejected:** always comparing the last two parts. It loses names that work today (`/art/x.html` and `/prints/x.html`).

### BL-238: one rule in `widgets.css`

- After `.fs-btn:active`, for `:disabled` and `[aria-disabled="true"]`: opacity 0.45, cursor `not-allowed`, transform `none`. It ties with `:active` on specificity, so it must come later.
- The secondary and ghost hover fills skip those two states. Use `:where(:not(…))`, which leaves their specificity as it is. Not `:enabled`: the class is also on links.
- Delete the rule in `change-dpi.css` and both rules for it in `extension.css`; the extension loads `widgets.css`.
- No component changes. `.mk-chip`, `SegmentedControl` and the drag overlays keep their own rules.

### BL-241: the hook and the time limit

- `pre-commit-tests.sh`: each of the four checks pipes its output through `tail -n 60` to stderr. The script's `pipefail` keeps the check's status, and every refusal still exits 2. Never `head`: it can end a passing check with SIGPIPE. A failure's summary was the last 26 lines or so of 372.
- `vitest.config.ts`: `testTimeout: 30_000`. The slow tests run their processes synchronously, so the limit only judges them afterwards. A hung async test elsewhere takes 30 s to report instead of 5.

## Decisions

### 1. BL-231: which photo "My wall photo" brings back while a new one is saving

- **A (recommended).** The new photo. The visitor gets what they just picked, and it stays saved. If its save has already failed, the older saved photo returns, as today.
- **B.** The older saved photo, as the spec's words say. It is then saved over the new one, which has to be picked and scaled again.

**Answer:** A (user, 2026-12-30)

## Approved design (BL-238)

Design system, https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5, version 1797925288-781a, `components/bundle.css`: `.fs-btn[disabled] { opacity: .45; cursor: not-allowed; transform: none; }`. The approved Q3 canvas (version 1798559150-0f86) uses the same file for its waiting buttons. No new board. The hover guard follows the approved F7 canvas's disabled chip, whose fill does not change under the pointer.

## Risks / Trade-offs

- BL-239: on a copy of the site served under another path (a web archive), a widget would no longer follow or write the address. The home chart keeps its state only there, so its rows would not respond. The live site has no rewrite or base path.
- BL-231: a new photo scaled less than 300 ms before "Sample room" is chosen is still not saved, as today: its write has not started. A wall already stored with the wrong pair cannot be detected or repaired.
- BL-231: a new photo's file can be put twice when the visitor comes back to it before the first put lands.
- BL-240: one print under two different slugs before `/p` now counts as two. Its repeated name is passed over for the next source or the page's title, never another print's name. No live shop with such addresses was checked. The same query on every link (`/blue-hour/p?sc=1`) and other fixed words stay as today.
- BL-241: when many tests fail at once, the first ones are cut off.
