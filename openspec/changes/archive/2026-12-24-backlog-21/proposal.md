# Proposal

## Why

`/backlog-batch` run on 2026-12-24 (no argument): the four items open that day. Two lose a visitor's work in the extension: with storage full, one added print stops every later save (BL-216), and a print added on a wall photo that is not saved yet can vanish when the panel closes at once (BL-215). The other two are on the site: the 27 translated extension pages name their breadcrumb trail in English (BL-222), and "Related tools" stacks tall cards on a phone at the end of 18 pages (BL-16).

## What Changes

- **A picture that does not fit no longer stops the wall from being saved (BL-216).** The layout is written first and alone; each added print's picture follows in a write of its own. With no room, the print's frame comes back plain and every later change is kept.
- **An added print's try is deleted only once a saved wall holds its frame (BL-215).** "Add to my layout" writes the wall at once instead of 300 ms later. If that write fails or never lands, the print is offered as a try again on the next open.
- **The breadcrumb landmark is named in the page's language on the 27 translated extension pages (BL-222).** English pages keep "Breadcrumb".
- **"Related tools" takes two columns below 528 px (BL-16).** Thumbnail and name; the question line is hidden on a phone and stays in the HTML. Wider screens do not change.

## Members

| Id     | Title                                                    | Lane |
| ------ | -------------------------------------------------------- | ---- |
| BL-216 | With storage full, an added print stops every later save | A    |
| BL-215 | A print added on an unsaved wall photo can still be lost | A    |
| BL-222 | "Breadcrumb" is English on translated pages              | B    |
| BL-16  | Related tools on a phone                                 | C    |

**Batch size:** four fixes, within the 3–5 range.

**Parked:** none. Every investigated item is in the batch.

**Not investigated:** every gated or deferred item (pass 2 runs only when nothing is open). BL-193, BL-218 and BL-219 wait only for an owner decision, so they are the first candidates for the next batch.

**Logged during triage:** BL-223 (a wall photo that does not fit blocks every later save), BL-224 ("Saved on this device" shows after a failed save), BL-225 (Chrome's pin picture does not mark the extension's name as English).

**Base branch:** `origin/main` at `48659de`.

**Approved test edits** (the owner, 2026-12-24, design.md Decision 1):

- `e2e/extension-page-locales.spec.ts`, "the Spanish breadcrumbs are in Spanish and link to the English pages": the selector `nav[aria-label="Breadcrumb"]` becomes `nav[aria-label="Ruta de navegación"]`. The expected crumbs and `BreadcrumbList` stay.

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-extension`: "The wall is saved on this device" says what is kept with no room for a picture; "The try ends by adding the print or going back" says when an added print's try is deleted.
- `extension-site`: "A translated version's breadcrumbs are translated" covers the landmark's name.
- `seo-base`: "Pages below the home page carry breadcrumbs" limits the name "Breadcrumb" to pages in English.
- `frame-size-chart`: new requirement "Related tools take two columns on a phone".

## Impact

- `apps/extension/src/use-wall.ts`, `saved-wall.ts`, `try/use-try.ts`, comments in `store.ts`.
- `apps/web/src/components/ui/breadcrumbs.tsx`, `components/extension/how-to.tsx`, `components/extension/copy/*.ts` (28 files, one key).
- `apps/web/src/app/widgets.css`, `components/frame-chart/related-tools.tsx`: 18 pages.
- The two extension fixes reach visitors only with the next store upload.
- No new dependency, no paid run, no SEO-guide value changes, no page's content date changes.
