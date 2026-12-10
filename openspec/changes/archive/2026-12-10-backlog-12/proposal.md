# Proposal

## Why

The owner asked on 2026-12-09 for BL-180 and BL-182 plus the AI-SEO items. G3's drawing cuts its own labels on a phone from the default frame up, and the "Top" pill near the ceiling leaves the stage; the phone board that BL-180 was parked on was approved on 2026-12-08. The AI-SEO items are small: llms.txt's spec wording, a missing company-pages scenario for `sameAs`, and two of the three agent-readiness gaps isitagentready.com found. BL-174's trigger (Google indexing F4–F7, P1, P2) fired on 2026-12-07.

## What Changes

- **G3's pills stay whole on the stage (BL-180, BL-182).** Per the approved canvas (Q1–Q5 option A): below 48 rem the measuring pill (while it reads Centre), Top and Bottom wrap to two lines, word over length; the measuring pill sits left of its line, else right of it over the frame unless a nail is under it; when Top and Bottom (or the measuring pill) cannot fit, the drawing shows just enough more wall at true scale, centred on the frame, the stage keeping its size and the room on the floor line; phones hide the "57 in centre line" label; a pill that would leave the stage moves in just enough, and Top and Bottom push apart when they touch. Desktop keeps one-line pills, the label, and the lamp and plant at the wall's edges.
- **llms.txt's spec says what the code does (BL-170).** "One section per hub in header order" becomes "one section per hub with a live page, in header order". No code change.
- **About and Contact `sameAs` gets its own scenario (BL-171).** company-pages states that their `Organization` carries the home page's `sameAs`, with a unit test. No code change.
- **The home page points agents at llms.txt, and robots.txt states content signals (BL-174).** `/` answers with `Link: </llms.txt>; rel="describedby"; type="text/plain"`, and robots.txt's `User-Agent: *` group holds `Content-Signal: search=yes, ai-input=yes, ai-train=yes`.

## Members

| Id     | Title                                                     | Lane                                                           |
| ------ | --------------------------------------------------------- | -------------------------------------------------------------- |
| BL-180 | G3: the phone crop cuts the measuring line and pills      | A (design approved 2026-12-08, canvas version 1796759390-977d) |
| BL-182 | G3: the Top pill is cut by the stage top near the ceiling | A, ships with BL-180 (same canvas, Q5 A)                       |
| BL-170 | llms.txt sections follow HUBS, not the header             | B, decided: reword the spec (Decision 1)                       |
| BL-171 | About and Contact `sameAs` has no spec or test            | A                                                              |
| BL-174 | Agent-readiness extras (Link header, Content Signals)     | B, decided: `ai-train=yes` (Decision 2); Link header A         |

**Batch size:** five members, four fixes (BL-180 and BL-182 are one code change on one canvas). Within the 3–5 range.

**Parked** (status lines in `docs/backlog.md`):

- BL-187 (new): on the desktop, "Top" can land on the "57 in centre line" label for a frame about 150 in or wider and 10 in or shorter. The canvas does not draw it; gated on a board.
- BL-186 (new, split from BL-174): answer `Accept: text/markdown` with Markdown. Deferred until agent traffic asking for Markdown shows in Vercel logs or analytics: it needs a header-matched `beforeFiles` rewrite and a `Vary: Accept` that must not overwrite Next's own `Vary` list, and every tool page is a widget with no text body to convert.

**Not in the batch:** BL-178 (G3 post-launch checks), not investigated this run; still gated on Google crawling `/how-high-to-hang-pictures`, and not AI-SEO.

**Base branch:** `origin/main` at `36afc2f`.

**Approved test edits:** none. No existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `hanging-height`: the default drawing's centre-line label is desktop-only (MODIFIED "The wall is drawn at true scale"), and every pill stays whole on the stage (ADDED).
- `seo-base`: llms.txt's section rule is reworded (MODIFIED "llms.txt lists the live pages"), robots.txt states content signals (MODIFIED "robots.txt allows everything and names the sitemap"), and the home page sends a `Link` header to llms.txt (ADDED).
- `company-pages`: About and Contact carry the home page's `sameAs` (MODIFIED "About and Contact describe the organization in structured data").

## Impact

- `apps/web/src/components/hanging-height/hang-scene.tsx`, `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`; new e2e in `e2e/hanging-height.spec.ts`.
- `apps/web/next.config.ts` (`headers()`), `apps/web/src/app/robots.ts`; new e2e in `e2e/seo-home.spec.ts`.
- `apps/web/src/lib/__tests__/seo.test.ts` (new `it`).
- No new dependency, no paid run, no visitor-facing copy change (pill words and numbers stay as they are).
