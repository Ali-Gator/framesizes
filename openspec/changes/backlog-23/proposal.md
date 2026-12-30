# Proposal

## Why

`/backlog-batch` run on 2026-12-30 (no argument): the five items open that day. Two give a visitor a wrong size or lose what they entered: one tool page opens with another page's DPI, or loses its own on Back (BL-239), and a wall photo in the extension can be stored with another photo's scale (BL-231). One gives a try the wrong print's name (BL-240). One is a button that looks pressable while it is not (BL-238). One hides from the agent which test blocked its commit (BL-241).

## What Changes

- **A page's query stays with its page (BL-239).** Going from Q3 to Q1 by a link no longer carries 150 DPI over, and Back to Q1, Q2, the art prints, the chart or the guide finds the address as it was.
- **A wall photo is always stored with its own scale (BL-231).** "My wall photo", pressed while a new photo is still saving, brings back the new photo instead of the older one.
- **Prints whose addresses end in the same word are told apart (BL-240):** `/blue-hour/p` and `/red-dawn/p` are two prints.
- **A disabled button looks disabled everywhere (BL-238),** as the design system draws it: 45% opacity, the "not allowed" cursor, no press-in and no hover fill.
- **A blocked commit names its failure (BL-241),** and the hook test that timed out on a busy machine gets the time it needs.

## Members

| Id     | Title                                                            | Lane |
| ------ | ---------------------------------------------------------------- | ---- |
| BL-239 | One page's query leaks into the next on a soft navigation        | A    |
| BL-231 | A slow photo save can end up with the older photo's scale        | B    |
| BL-240 | A shop whose product addresses all end alike mixes up its prints | A    |
| BL-238 | A disabled button looks enabled outside Q3                       | A    |
| BL-241 | A commit is sometimes blocked by a unit test nobody can name     | A    |

**Parked:** none. Every investigated item is in the batch.

**Not in the batch:**

- BL-229 and BL-232 were deferred until the next change to `write`, which BL-231 makes. They are now `open`. The batch is at its ceiling of five, and each is a race fix of its own in the same function, so they wait for the next batch.
- BL-193, named "first candidate" by backlog-22, still waits for an owner decision. The five open items filled the batch.
- BL-236: `/change-dpi` is live, so its gate is met and it is now `open`. It is a check on the live page, not a fix.

**Base branch:** `origin/main` at `b2f53e9`, with PR 90 (T19) merged, which logged BL-236 to BL-241.

**Approved test edits:** none. If a fix needs an existing test changed, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frame-size-chart`: adds "A page's query stays with its page" (this capability owns `url-state.ts`).
- `gallery-wall-extension`: "The wall is saved on this device", "The wall select switches walls without losing the photo" and "The page is read only on the click".
- `site-shell`: adds "A disabled button looks disabled".
- `spec-workflow`: "Every agent commit passes the fast gates".

## Impact

- `apps/web/src/lib/url-state.ts`: every page that keeps its state in the address (`/`, `/art-print-sizes`, `/dpi-checker`, `/pixels-to-inches`, `/change-dpi`, `/guides/how-to-make-a-gallery-wall`).
- `apps/web/src/app/widgets.css`, `apps/web/src/app/change-dpi/change-dpi.css`, `apps/extension/src/extension.css`.
- `apps/extension/src/use-wall.ts`, `saved-wall.ts`, `read-page.ts`. The extension's fixes reach visitors only with the next upload to the Chrome, Edge and Opera stores.
- `scripts/hooks/pre-commit-tests.sh`, `vitest.config.ts`.
- No new dependency, no new permission, no change to the stored format, no visitor-facing text, no SEO-guide change, no content date change, no paid run.
