# Tasks

## 1. Spec deltas

- [x] 1.1 localization delta (MODIFIED "A language version marks its own language") — written in triage
- [x] 1.2 seo-base delta (MODIFIED "A translated version takes its head values from its translation", "A guide describes itself as an article") — written in triage
- [x] 1.3 frames-on-wall delta (MODIFIED "Frames are dragged and snap") — written in triage

## 2. Fixes — one subagent at a time, serially

Approved existing-test edits are only those in proposal.md "Approved test edits" (design.md Decision 1). Any other edit to an existing test: stop and ask the owner. 2.1, 2.2 and 2.5 share `e2e/extension-page-locales.spec.ts`: keep the order.

- [ ] 2.1 BL-78 — new failing tests in `e2e/extension-page-locales.spec.ts`: `<html lang>` and no `dir` on `/ru`, `/zh-hans` and English X1, with `lang="en"` on header and footer ({@link openspec/specs/localization/spec.md#scenario-the-documents-language}); the button's hidden prefix is `lang="ru"` ({@link openspec/specs/localization/spec.md#scenario-the-language-buttons-hidden-words}); `/ru/junk` answers 404 with `lang="en"` in the HTML and after hydration ({@link openspec/specs/localization/spec.md#scenario-a-missing-page-under-a-language-code}); from `/ru/…` with "cm" stored, the header's home link moves in-app (a `window` marker survives), `lang` is "en", `data-unit` is "cm", no console error ({@link openspec/specs/localization/spec.md#scenario-an-in-app-move-to-an-english-page}). Verify they fail (the `/ru/junk` case is a guard and passes today)
- [ ] 2.2 BL-78 — new `apps/web/src/components/i18n/locale-html.tsx` (`LocaleHtml`, design.md); `app/layout.tsx`, `site-header.tsx`, `site-footer.tsx`, `language-picker.tsx`. Done when 2.1 passes, every route in the build is still static, and `extension-page-locales`, `shell*`, `not-found`, `unit*` e2e and the i18n and site unit tests pass unedited
- [ ] 2.3 BL-194 — approved edits (Decision 1): the four dates in `apps/web/src/lib/__tests__/seo.test.ts` ("a guide's article data") and the four in `e2e/gallery-guide-content.spec.ts` (`html.published`, `html.modified`, `datePublished`, `dateModified`) gain `T12:00:00Z` ({@link openspec/specs/seo-base/spec.md#scenario-g4s-article-tags}, {@link openspec/specs/seo-base/spec.md#scenario-g4s-article-data}). Verify they fail
- [ ] 2.4 BL-194 — `apps/web/src/lib/seo.ts`: the noon-UTC helper in `headTags` and `articleJsonLd`. Done when 2.3 passes and `updated-line` e2e and the sitemap tests pass unedited
- [ ] 2.5 BL-77 — new failing test in `e2e/extension-page-locales.spec.ts`: `/ru` and `/ar` hold one `og:image` (1200, 630, image/png) whose path answers 200 with `image/png`, and `og:image:alt` and `twitter:image:alt` equal the page's `h1` ({@link openspec/specs/seo-base/spec.md#scenario-a-translated-versions-social-image}). Verify it fails
- [ ] 2.6 BL-77 — `app/[locale]/extensions/gallery-wall-layout-generator/page.tsx` `generateMetadata` adds `openGraph.images`; correct the comment in its `opengraph-image.tsx`. Done when 2.5 passes and `seo.test.ts` needs no edit beyond 2.3
- [ ] 2.7 BL-45 — new failing test in `apps/web/src/components/frames-on-wall/__tests__/state.test.ts`: a 16x20 at (125.3, 42), an 8x10 dragged from (100, 10) by dx 34 gives x 133.3 and one vertical line at 143.3 ({@link openspec/specs/frames-on-wall/spec.md#scenario-a-drag-near-the-walls-edge-takes-the-snap-that-fits}). Verify it fails (today x is 134, no line)
- [ ] 2.8 BL-45 — `frames-on-wall/state.ts` `dragFrame` passes `wall` to `snapFrame`. Done when 2.7 passes and `state.test.ts` and `e2e/frames-on-wall*.spec.ts` pass otherwise unedited
- [ ] 2.9 BL-166 — `packages/sizes/src/gallery-ideas.ts`: `export` `over` and `beside` with the "Internal" note; `index.ts` unchanged. Two new tests in `packages/sizes/src/__tests__/gallery-ideas.test.ts` (approved import edit): `over` with `big` on a 78 × 34 in piece picks step 1, 46 in wide ({@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width}); `beside` with `sides` on a 31 in high TV picks step 1, 27 in tall ({@link openspec/specs/size-engine/spec.md#requirement-frames-stand-on-both-sides-of-a-tv-matched-to-its-height}). They pass on today's code: change both comparisons to `off <= best.off` locally, see both fail, then restore

## 3. Verify, delete, review, archive, ship

- [ ] 3.1 pnpm fix, pnpm test, and the full e2e suite
- [ ] 3.2 docs/backlog.md: delete shipped BL-78, BL-194, BL-45, BL-166 and retired BL-178, BL-198, BL-200; narrow BL-77 to the text drawn inside the image (the font lacks glyphs for 9 of the 27 `h1`s), still deferred until the whole site is translated. BL-49, BL-210, BL-211 stay
- [ ] 3.3 On-page SEO guide, "Per-page map" tab, the X1 note: add one sentence, "Each translated version's social image alt is its own h1."
- [ ] 3.4 /code-review high in a fresh subagent; fix, log the rest as new BL items. Then archive (/opsx:archive flow, no Tracker) and by hand: `openspec/specs/localization/spec.md` (drop the BL-78 Edge Cases line, add `LocaleHtml` to Public Interface); `openspec/specs/extension-site/spec.md` Edge Cases (translated versions share the English social image; its alt is their `h1`); `openspec/specs/size-engine/spec.md` Edge Cases (the BL-45 line: G1, F2 and the extension all pass the wall; the BL-166 line: no current size reaches a tie, the tests use a 78 in sofa and a 31 in high TV). Preflight, push, PR, auto-merge
- [ ] 3.5 After deploy, Claude in the owner's Chrome: rerun the Rich Results Test on `/guides/how-to-make-a-gallery-wall`; the `Article` shows no date warning. If it still does, log a new BL item
