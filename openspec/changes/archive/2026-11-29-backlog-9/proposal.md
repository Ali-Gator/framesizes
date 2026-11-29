# Proposal

## Why

The owner checked the live tool pages against a new tool-page blocks doc on 2026-11-29. They kept the current approach and picked three fixes. Only the three policies show when a page last changed, so a visitor can't tell how fresh a tool page is. F5's FAQ repeats two questions that the "Frame sizes for common prints" section answers word for word. In F4's server HTML, two step headings run their desktop and phone titles together ("2. Enter the sizesMeasure the inside at the back").

## What Changes

- **Every live page ends with "Updated <date>" (BL-147).** A shared server component prints "Updated" and the page's site map `lastModified` in a `time` element as the last line of the page. It appears on F1–F7, G1, X1 and its 27 translations, and A1–A5. On the three policies, the line replaces "Last updated" under the `h1`. X1's translations say it in their language, with a Gregorian date and Western digits. No `lastModified` changes: adding the line is not a content change.
- **F5 asks five questions (BL-148).** The two FAQ entries that repeat the 11x14 and diploma cases go. The section's h3s keep both secondary keys, and no fact is lost.
- **F4's step headings read as words (BL-149).** A space separates the desktop and phone titles in the "2. Enter the sizes" and "3. Your answer" headings. The visible text and the accessible name are unchanged.

## Members

| Id     | Title                                                    | Lane                                                                                                    |
| ------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| BL-147 | Visible "Updated" line on every live page                | B, decided: every live page, policies moved to the end line (Decision 1), translated on X1 (Decision 2) |
| BL-148 | F5 FAQ repeats the "Frame sizes for common prints" cases | B, decided: test edit approved (Decision 3)                                                             |
| BL-149 | F4 step headings run two titles together                 | A                                                                                                       |

**Parked:** none.

**Base branch:** `origin/main` at `d3fe517`, plus `0d179a8` on `backlog-9`, which logged BL-147 to BL-149.

**Approved test edits:**

- `e2e/frame-mat-content.spec.ts`, test "seven questions, each answered in the HTML, the first open": it becomes five questions (Decision 3).
- `e2e/company-pages.spec.ts`, the policy-date test: it reads "Updated" at the end of the page, not "Last updated" under the `h1` (Decision 1).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-base`: a new requirement for the visible "Updated" line on every live page, from the site map date.
- `company-pages`: the policies' date moves from under the `h1` to the shared end line.
- `frame-mat-calculator`: five questions instead of seven.
- `measure-frame`: step headings keep their two titles apart in the server HTML.

## Impact

- New `apps/web/src/components/site/updated-line.tsx` (mapped to `seo-base` in `openspec/specs/README.md`, added in this change), placed in the ten page files: `app/page.tsx`, the seven tool pages, `components/extension/how-to.tsx` and `components/company/company-page.tsx`. `longDate` moves from `company-page.tsx` into it.
- `components/extension/copy/*.ts` (28 files): one `updated` template each.
- `app/frame-mat-calculator/page.tsx`: two `QUESTIONS` entries and the `cap` / `withArticle` helpers go.
- `components/measure-frame/measure-frame.tsx`: a space between the spans in two `h3`s.
- Tests: new e2e checks for the line and the F4 heading text; the two approved edits above.
