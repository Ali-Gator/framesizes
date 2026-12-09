# Tasks

## 1. Spec deltas

- [x] 1.1 hanging-height delta (MODIFIED "The wall is drawn at true scale"; ADDED "The side pills wrap on a phone", "The drawing shows more wall only when a pill needs it", "Only the desktop drawing has the lamp and the plant", "No pill leaves the stage") — written in triage
- [x] 1.2 seo-base delta (MODIFIED "llms.txt lists the live pages", "robots.txt allows everything and names the sitemap"; ADDED "The home page points agents at llms.txt") — written in triage
- [x] 1.3 company-pages delta (MODIFIED "About and Contact describe the organization in structured data") — written in triage

## 2. Fixes — one subagent at a time, serially

No existing test may change. If a fix needs one, stop and ask the owner. Build BL-180 from the approved canvas's `Hang.dc.html` (`design.md`, BL-180).

- [x] 2.1 BL-180, BL-182 — failing e2e in `e2e/hanging-height.spec.ts` (new tests; may reuse the four from commit `1675336`), each checking real boxes against `.hg-stage` and pairwise non-overlap of `.hg-pill`s that are displayed: default in cm at 390 × 844, two-line "Centre"/"144.8 cm" left of the line, world still 100 in ({@link openspec/specs/hanging-height/spec.md#scenario-the-default-frame-in-cm-on-a-phone}); "57 in centre line" not displayed at 390 ({@link openspec/specs/hanging-height/spec.md#scenario-the-centre-line-label-on-a-phone}); 24x36 at 390 in in and cm ({@link openspec/specs/hanging-height/spec.md#scenario-a-24x36-landscape-frame-on-a-phone}); 96 in on D-rings, drop 2, inset 4 at 390, stage height kept, no lamp or plant ({@link openspec/specs/hanging-height/spec.md#scenario-a-96-in-wide-frame-on-two-d-rings-on-a-phone}); 160 in at 1280 ({@link openspec/specs/hanging-height/spec.md#scenario-a-160-in-wide-frame-on-the-desktop}); lamp and plant 16 in from the shown edges at 1280 ({@link openspec/specs/hanging-height/spec.md#scenario-the-lamp-and-plant-on-a-widened-desktop-wall}); 76 in frame under 8 ft at 390 and 1280 ({@link openspec/specs/hanging-height/spec.md#scenario-a-frame-near-the-ceiling}). Verify they fail
- [x] 2.2 BL-180, BL-182 — `apps/web/src/components/hanging-height/hang-scene.tsx` and `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`: two-span pills with a space node, `(width < 48rem)` wrap and `.is-line` hide; post-hydration fit (side switch, widen centred on the frame and anchored to the floor line, desktop-only decor at the new edges), re-run on unit, resize and fonts; clamp then push apart. Server paint unchanged. Done when 2.1 passes and `hang-scene.test.tsx`, `hanging-height.test.tsx`, `e2e/hanging-height.spec.ts` and `e2e/hanging-height-content.spec.ts` pass unedited (only the comment at `hanging-height.spec.ts:81` may be reworded). Screenshot states 1–6 at 390 (in and cm) and 7, 8 and near-ceiling at 1280 and compare with the canvas boards
- [ ] 2.3 BL-170 — new `it` in `apps/web/src/lib/__tests__/seo.test.ts` `describe("llmsText")`: a site map with a hub's head not live and another of its pages live gives that hub's heading with the page under it ({@link openspec/specs/seo-base/spec.md#scenario-llmstxt-lists-a-live-page-whose-hub-head-is-not-live}). Passes on today's code (it pins the reworded rule); optionally align the JSDoc at `seo.ts:215-218` with the new wording
- [ ] 2.4 BL-171 — new `it` in `seo.test.ts` `describe("organizationJsonLd")`: `organizationJsonLd().sameAs` equals the `Organization` node's `sameAs` in `siteJsonLd()` ({@link openspec/specs/company-pages/spec.md#scenario-about-and-contact-carry-the-home-pages-sameas}). Passes on today's code; `seo.test.ts:371` stays untouched
- [ ] 2.5 BL-174 — failing e2e in `e2e/seo-home.spec.ts` (new tests): `/` has `Link: </llms.txt>; rel="describedby"; type="text/plain"` ({@link openspec/specs/seo-base/spec.md#scenario-the-home-pages-link-header}); `/robots.txt` has `Content-Signal: search=yes, ai-input=yes, ai-train=yes` inside the `User-Agent: *` group ({@link openspec/specs/seo-base/spec.md#scenario-robotstxt-states-content-signals}). Verify they fail
- [ ] 2.6 BL-174 — `apps/web/next.config.ts` (`async headers()`, source `/`) and `apps/web/src/app/robots.ts` (`other` on the `*` rule). Done when 2.5 passes and the existing robots, llms and X-Robots-Tag e2e tests pass unedited

## 3. Verify, delete, review, archive, ship

- [ ] 3.1 pnpm fix, pnpm test
- [ ] 3.2 delete shipped bullets BL-180, BL-182, BL-170, BL-171, BL-174 from docs/backlog.md (BL-186 stays)
- [ ] 3.3 /code-review high in a fresh subagent; fix, log the rest as new BL items
- [ ] 3.4 archive (/opsx:archive flow, no Tracker); then by hand: seo-base Public Interface `llmsText` comment and File conventions if they need the Link header noted; hanging-height Behavior prose if it still names a fixed 100 in phone crop; preflight (also `curl -sI` the preview's `/` for the `Link` header), push, PR, auto-merge
