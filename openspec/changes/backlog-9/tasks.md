# Tasks

## 1. Spec deltas

- [x] 1.1 seo-base delta (ADDED "Every live page shows when it last changed", "A translated version writes its date in its language") — written in triage
- [x] 1.2 company-pages delta (MODIFIED "The policies show when they last changed") — written in triage
- [x] 1.3 frame-mat-calculator delta (ADDED "The page answers five questions in the server HTML", REMOVED "The questions answer in the server HTML") — written in triage
- [x] 1.4 measure-frame delta (ADDED "A step title reads as words in the server HTML") — written in triage

## 2. Fixes — one subagent at a time, serially

- [x] 2.1 BL-147 — add `apps/web/src/components/site/updated-line.tsx` to the `seo-base` row of `openspec/specs/README.md`
- [x] 2.2 BL-147 — failing tests:
  - unit `apps/web/src/components/site/__tests__/updated-line.test.tsx`: English renders "Updated November 23, 2026" with `dateTime="2026-11-23"`; `th` gives the year 2026, not 2569; `ar` holds only the digits 0–9 ({@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-date})
  - e2e `e2e/updated-line.spec.ts`: every live page holds exactly one "Updated" `time` whose `datetime` equals its site map date ({@link openspec/specs/seo-base/spec.md#scenario-every-live-page-carries-the-line}); on `/frame-mat-calculator` it is the last text in `main`, after Related tools ({@link openspec/specs/seo-base/spec.md#scenario-a-tool-pages-date}); `/ru/…` and `/ar/…` lines sit inside the `lang` element, in the language ({@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-date}); X1 with `?pinned=0` shows the line ({@link openspec/specs/seo-base/spec.md#scenario-the-line-shows-in-both-modes-of-x1})

  Verify they fail

- [x] 2.3 BL-147 — approved test edit (Decision 1): `e2e/company-pages.spec.ts` policy-date test (`:85-97`) reads one `time` in `main` after "Updated" at the end and no "Last updated" ({@link openspec/specs/company-pages/spec.md#scenario-the-privacy-policys-date}). Verify it fails
- [x] 2.4 BL-147 — `updated-line.tsx` (`UpdatedLine({ id, locale? })`, `longDate` moved from `company-page.tsx`, `Intl` options from Decision 2, `small text-ink-muted`); `updated` template in all 28 `apps/web/src/components/extension/copy/*.ts` from the Decision 2 table and its type in the copy schema; place the line in `app/page.tsx`, the seven tool `app/*/page.tsx`, `components/extension/how-to.tsx` (after both mode sections, inside the `lang` element) and `components/company/company-page.tsx` (drop `updated` and the line under the `h1`, and the `updated` prop at the three policy pages). No `lastModified` changes. Run `humanizer:humanizer` over the English "Updated {date}" (the translations are fixed by Decision 2). Done when 2.2 and 2.3 pass and every other e2e passes unedited
- [x] 2.5 BL-148 — approved test edit (Decision 3): `e2e/frame-mat-content.spec.ts:203-217` cites `{@link openspec/specs/frame-mat-calculator/spec.md#scenario-the-five-questions}`, is named for five questions, lists the five, expects `open` `[true, false, false, false, false]`. Verify it fails
- [x] 2.6 BL-148 — `apps/web/src/app/frame-mat-calculator/page.tsx`: drop the 11x14 and diploma `QUESTIONS` entries (`:163-188`) and the `cap` / `withArticle` helpers (`:72-73`); the `{@link}` at `:161` moves to `#requirement-the-page-answers-five-questions-in-the-server-html`. Done when 2.5 passes and the 11x14 and diploma case tests pass unedited
- [x] 2.7 BL-149 — failing e2e in `e2e/measure-frame-content.spec.ts`: the server HTML's step 2 and step 3 `h3` text, whitespace collapsed, is "2. Enter the sizes Measure the inside at the back" and "3. Your answer Your frame" ({@link openspec/specs/measure-frame/spec.md#scenario-the-step-2-and-step-3-headings}). Verify it fails
- [x] 2.8 BL-149 — `apps/web/src/components/measure-frame/measure-frame.tsx:235-236, 359-360`: `{" "}` between the spans. Done when 2.7 passes and `e2e/measure-frame.spec.ts` passes unedited

## 3. Verify, delete, review, archive, ship

- [ ] 3.1 pnpm fix, pnpm test
- [ ] 3.2 delete shipped bullets BL-147, BL-148, BL-149 from docs/backlog.md
- [ ] 3.3 /code-review high in a fresh subagent; fix, log the rest as new BL items
- [ ] 3.4 archive (/opsx:archive flow, no Tracker); then update the permanent `seo-base` and `company-pages` Public Interface and Behavior (`UpdatedLine`, `CompanyPage` without `updated`); preflight, push, PR, auto-merge
