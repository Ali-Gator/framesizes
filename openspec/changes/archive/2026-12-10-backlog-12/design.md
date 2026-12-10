# Design

## Context

Five members, triaged 2026-12-09 by one read-only investigator each. Base `origin/main` at `36afc2f`.

| Id     | Lane | Why                                                                                                                   |
| ------ | ---- | --------------------------------------------------------------------------------------------------------------------- |
| BL-180 | A    | Still real (the backlog-11 fit was reverted in `01d87cd`); the phone board is approved, so the look is decided        |
| BL-182 | A    | Still real (`top()` is unclamped, `.hg-stage` clips); same canvas, Q5 A; one code change with BL-180                  |
| BL-170 | B    | Latent only: no hub today has a live page with a non-live head; the spec's "header order" reads two ways (Decision 1) |
| BL-171 | A    | `/about` and `/contact` carry `sameAs`; the unit assertion exists but cites seo-base, and company-pages says nothing  |
| BL-174 | B    | Trigger fired 2026-12-07; Link header is A, Content Signals needed the owner's `ai-train` call (Decision 2)           |
| BL-186 | D    | Split from BL-174: Markdown negotiation, deferred until agent traffic asks for Markdown                               |
| BL-187 | D    | New: desktop "Top" on the centre-line label for a very wide, short frame; no board yet                                |

## Goals / Non-Goals

**Goals:** G3's pills whole and inside the stage at every width, per the approved canvas; three AI-SEO spec gaps closed; two agent-readiness signals shipped.

**Non-Goals:** Markdown answers (BL-186); any change to llms.txt's output; any pill copy change; new `Vary` handling.

## Members

**BL-180, BL-182 — G3 pills.** Approved canvas: https://claude.ai/artifact/XkUr1EeBPcV1xNPwvcCVss, "BL-180 G3 phone labels", version `1796759390-977d`, boards P1in–P6cm (phone 390, states 1–6, in and cm), Main, D8 (160 in desktop) and D6 (near the ceiling), and the interactive "Widget component (BL-180, option A)" board `Hang.dc.html`, which holds the reference algorithm. **Approved:** owner, 2026-12-08 (CLAUDE.md "Design source", G3 phone labels). Build it from `Hang.dc.html`'s `renderVals`:

- **Wrap (Q1 A).** Pill text is built by `both()` and rendered through `U` as `.u-in` and `.u-cm` spans, so the word already sits inside each unit span. Keep it there: inside both `.u-in` and `.u-cm`, a word span, a real space text node and a length span (the word repeated in each unit), with the length span `display: block` in a `(width < 48rem)` media block. Do not hoist the word into a shared parent, and use no `<br>` or adjacent spans: the e2e cm test expects `.hg-world .hg-pill .u-cm` to read exactly "Top 172.7 cm", and `hang-scene.test.tsx` reads the same text.
- **Centre-line label (Q4 A).** Still rendered in the server HTML; hidden by `display: none` on `.hg-pill.is-line` in the `(width < 48rem)` block. The default-drawing unit test reads the markup and still finds it.
- **Side and widening (Q2 A, Q3 A).** After hydration, a `useLayoutEffect` with a `ResizeObserver` on `.hg-stage` reads its pixel width and estimates each pill's width the way the canvas does (characters × 7.8 px + 16 px, the widest line of a two-line pill; height 16 px per line + 4). Scale `s` starts at the approved px/in (stage width ÷ 100 on a phone, ÷ 168 on desktop). If Top/Bottom do not fit right of the frame (`(stageW/2 − 6 − pillW − 4) / (frameW/2)`), `s` drops to that. If the measuring pill does not fit left of its line, it moves right of the line when the line is on the stage and no nail sits under the pill's span; else `s` drops until it fits on the left. The shown wall is `stageW / s` inches, centred on the frame; the visible world is anchored to the floor line (`y0 = (C + 4) − stageH / s`), so extra height is wall above the ceiling. The effect re-runs on unit switch (the `label` prop), on stage resize and after `document.fonts.ready`. The commit `1675336` (backlog-11, reverted) has a working measure-and-widen hook to reuse: it kept the stage's height and anchored to the floor line; what it lacked was the wrap, the side switch and the clamp, so it shrank ordinary frames.
- **Server paint.** Unchanged: viewBox `0 0 168 H`, frame at x 75, phone crop `left: -34%` on a 168%-wide world. Where no pill is cut (the default frame in inches and in cm, once wrapped), the effect leaves the approved crop in place, so nothing moves on hydration.
- **Decor.** Desktop lamp at 16 in and plant at shown-width − 16 in from the shown wall's left. A phone shows neither (the canvas's `decor: !phone`), since a widened phone wall would otherwise bring the lamp in under the measuring line: hide them with CSS below 48 rem rather than dropping them from the markup, since the server paint is shared and the unit tests read it.
- **Clamp and push apart (Q5 A).** Each side pill's centre is clamped to `[h/2 + 4, stageH − h/2 − 4]` px; then if Top and Bottom are closer than `h + 4` px, each moves half the gap apart. This order is the canvas's. The clamp also applies at the floor (a two-line Bottom pill near 0 in).
- **Pill DOM.** Every pill stays in `.hg-world`, in today's order, with no new `.hg-pill` there; the `.hg-pill` count the e2e cm test expects (three) holds.

Files: `apps/web/src/components/hanging-height/hang-scene.tsx`, `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`; new e2e in `e2e/hanging-height.spec.ts`. The e2e comment at `e2e/hanging-height.spec.ts:81` ("design decision 3") may be reworded (a comment, not an assertion); the `.hg-world` exclusion still holds since the world can be wider than the stage.

**BL-170 — llms.txt.** Spec reword only (Decision 1). One new unit `it` in `apps/web/src/lib/__tests__/seo.test.ts` builds `llmsText` from a site map in which a hub's head is not live and another of its pages is, and expects that hub's heading and the page. It passes on today's code: it pins the reworded rule. If `llmsText` takes no site map parameter, the test builds the pages the way the existing "leaves out a page that is not live" test does.

**BL-171 — sameAs on About and Contact.** Spec scenario plus one new `it` in `seo.test.ts` (`describe("organizationJsonLd")`): `organizationJsonLd().sameAs` equals the `Organization` node's `sameAs` from `siteJsonLd()`. Both come from `organizationNode()` and `storeListings()`, so a rolled-back store drops out of both; the test pins that they are one list. No signature change; the existing seo-base-linked assertion at `seo.test.ts:371` stays untouched.

**BL-174 — Link header and Content Signals.**

- Link: an `async headers()` in `apps/web/next.config.ts` beside `redirects()` and `rewrites()`, one entry for source `/` with `Link: </llms.txt>; rel="describedby"; type="text/plain"`. `describedby` (RFC 8288 registry: "a resource that describes the context") fits a page-list for agents; isitagentready.com names no rel in its checks, but its own home page sends its agent-skills index as `rel="describedby"` (curl, 2026-12-09). `type` is `text/plain` because that is what `/llms.txt` answers.
- Content Signals: `other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=yes" }` on the `*` rule in `apps/web/src/app/robots.ts` (Next 16.4.5's robots rule type writes `other` keys as lines inside the group). If the installed type lacks `other`, a `route.ts` for robots is out of scope: stop and log it.
- Tests: new e2e in `e2e/seo-home.spec.ts` for the header (`next start` applies `headers()`) and the robots line. The existing robots test checks only `Disallow` and `Sitemap`; it passes unedited.

Files: `apps/web/next.config.ts`, `apps/web/src/app/robots.ts`, `e2e/seo-home.spec.ts`.

## Decisions

### 1. BL-170: what decides llms.txt's sections

The seo-base requirement says "one section per hub in header order". The header shows a hub only once its head page is live; `llmsText` makes a section for any hub with a live page. They differ only if a hub's other page goes live first (likely Q1 `/pixels-to-inches` before Q2 `/dpi-checker`).

- (1) Reword the spec: "one section per hub with a live page, in header order". No code or test change; matches the footer, the existing scenario and the Public Interface comment; a live page stays listed for AI crawlers.
- (2) Follow `liveHubHeads` in code: llms.txt mirrors the header, but a live page under a non-live head drops out, breaking "exactly the live pages", or needs a new fallback rule.

**Recommendation:** (1). llms.txt is a list of indexable pages, not a copy of the header.

**Answer:** (1), reword the spec (owner, 2026-12-09).

### 2. BL-174: the Content-Signal values

robots.txt's `User-Agent: *` group gets `Content-Signal: search=yes, ai-input=yes, …`. `ai-train` options: (a) `yes`, matching the allow-all robots rules and llms.txt; (b) `no`, a stated reservation against training while search and AI answers stay allowed; (c) left out, no stance. It is a stated preference; robots still lets every bot crawl.

**Recommendation:** (a).

**Answer:** (a), `ai-train=yes` (owner, 2026-12-09).

## Corrections to the bullets

- **BL-174** was deferred "after Google indexes F4–F7, P1, P2" with no reason recorded (commit `96c01ef`, t22 archive). That fired on 2026-12-07 (backlog-11 retired BL-109, 114, 125, 134, 152, 159). The Link header and the robots line change neither the HTML nor the canonicals, and Google ignores unknown robots lines. Its third gap is now BL-186.
- **BL-171** says "add a test"; the assertion exists at `seo.test.ts:371` but cites seo-base's home-page scenario. The new `it` cites company-pages and compares with the home node rather than restating URLs.
- **BL-180's** investigator flagged four gaps against the design summary; the interactive canvas board settles each: phones draw no lamp or plant; the wall widens evenly about the frame's centre; pills clamp first, then Top and Bottom push apart; the desktop "57 in centre line" label can meet "Top" only for a frame at least about 150 in wide and at most about 10 in tall. The canvas does not draw that state, so the spec exempts the edge-pinned label from the no-overlap rule and the gap is logged as BL-187, gated on a board.

## Risks / Trade-offs

- [Pill widths are estimated, not measured] the web font's real widths differ a little from 7.8 px/char → the 4 px margins absorb it, and the e2e checks real boxes. If a box check fails by a pixel or two, measure the pills' `getBoundingClientRect()` instead.
- [Hydration shift] the effect changes the world only where a pill would be cut, so the default page does not move; wide frames are typed by the visitor, after hydration.
- [`headers()` on a prerendered page] Vercel applies `next.config` headers to cached static responses; the e2e runs on `next start`, the preflight curls the preview deployment.

## Found during apply

- **BL-174 Link header wording.** Under `next dev`, Next adds next/font preload link-values to the same `Link` header; the prerendered `/` under `next start` sends only ours. The scenario said "equal to", so it now says the header "holds the link-value", and the e2e checks the link-value is among them. Same intent; no product change.
- **Review finding: pill pairs (BL-180, BL-182).** The phase review found that the two-line "Centre" pill met the "8 in" pill for small frames above furniture on a phone (4x6, 5x7 above the sofa), and that pushing Top and Bottom apart could move Top back off the stage (an 8 in frame over 80 in furniture under 8 ft). The canvas's own collision rule (Q5 A: clamp, then push apart) now also covers the measuring pill and the "8 in" pill when their spans meet, and each pair shifts back inside the stage after the push. Two scenarios were added under "No pill leaves the stage". On the sofa cases "8 in" sits about 5 px below the middle of the gap, still on its dimension line.
