# Tasks

## 1. Spec deltas

- [x] 1.1 gallery-wall-extension (MODIFIED "The try ends by adding the print or going back"), written in triage
- [x] 1.2 dpi-checker (MODIFIED "The stored DPI shows beside the real answer") and size-engine (ADDED "A header cut short is told apart from one with no density"), written in triage
- [x] 1.3 measure-frame, gallery-wall-ideas, photo-print-sizes (ADDED no-overlap requirement each), written in triage
- [x] 1.4 pixels-to-inches (ADDED "The chart reads on the narrowest phones"), written during 2.1 after the owner's yes

## 2. Fixes, one at a time, in this order

No existing test may change. If a fix needs that, stop and ask the owner. 2.1–2.4 share `measure-frame.css` and F4's page: keep the order.

- [x] 2.1 BL-214: new `e2e/table-phone.spec.ts`. On every page with an `.fs-table`, at 320, 390 and 768 px, in inches and cm, no cell's drawn text box crosses the text box of the next filled cell in its row (group rows over empty cells pass). Cite {@link openspec/specs/measure-frame/spec.md#scenario-the-dimensions-table-on-a-phone}, {@link openspec/specs/gallery-wall-ideas/spec.md#scenario-the-bed-table-on-a-phone}, {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table-on-a-phone}, {@link openspec/specs/photo-print-sizes/spec.md#scenario-the-cut-table-scrolled-to-its-end}, {@link openspec/specs/pixels-to-inches/spec.md#scenario-the-chart-at-320-px}. Verify it fails on exactly F4, G2, PH1 and Q1 (320 px, cm)
- [x] 2.2 BL-214: the four CSS fixes in design.md. Done when 2.1 passes, `e2e/table-spill.spec.ts` and the four pages' e2e pass unedited, and the tables look right at 390 and 1280
- [x] 2.3 BL-208: new failing case in `apps/web/src/components/ui/__tests__/size-table.test.tsx`: `wrapHead` adds `fs-table-wrap-head`, and without it the class is absent
- [x] 2.4 BL-208: `size-table.tsx`, one rule in `widgets.css`, `wrapHead` on F4 and F5, both `[aria-label="…"]` rules removed. Done when 2.3 and `e2e/table-spill.spec.ts` pass
- [x] 2.5 BL-212: new failing cases. `packages/sizes/src/__tests__/dpi.test.ts`: `headerCut` on the first 256 KiB of a PNG with a 300,000-byte `iCCP` before `pHYs`, a JPEG with five 65,000-byte segments before JFIF, and headers read to their end ({@link openspec/specs/size-engine/spec.md#scenario-a-density-past-the-bytes-read}, {@link openspec/specs/size-engine/spec.md#scenario-a-header-read-to-its-end}). `dpi-checker/__tests__/`: `storedOf` gives `null` for both slices and the file row holds no line ({@link openspec/specs/dpi-checker/spec.md#scenario-a-header-longer-than-the-part-read})
- [x] 2.6 BL-212: `headerCut` in `dpi.ts`, exported from `index.ts`; `storedOf` uses it. Done when 2.5 and every existing dpi and dpi-checker test pass
- [x] 2.7 BL-213: `e2e/fixtures/wall-db.ts` gains a delete helper. New failing e2e in `e2e/extension-try.spec.ts`: add a print, then put the finished try back under `try` and delete the frame's `art:` key (what a dropped write leaves), reopen the panel; the planner shows frame F with its picture and no try ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-adding}). A second one for "Back to my layout" ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-right-after-going-back}). They must fail on any machine, without a race
- [x] 2.8 BL-213: the five steps in design.md. Done when 2.7 passes, `extension-try` and `extension-races` pass unedited, and "a print added just before the panel closes keeps its picture" passes 20 times in a row on Linux
- [x] 2.9 BL-213, review findings: design steps 6 and 7, test first ({@link openspec/specs/gallery-wall-extension/spec.md#scenario-the-panel-closed-before-the-wall-could-be-saved})

## 3. Verify, delete, review, archive, ship

- [x] 3.1 `pnpm fix`, `pnpm test`
- [x] 3.2 delete BL-208, BL-212, BL-213 and BL-214 from `docs/backlog.md` (BL-66, BL-118, BL-62 and BL-20 stay)
- [ ] 3.3 phase review in a fresh subagent; fix, log the rest as new BL items
- [ ] 3.4 archive (no Tracker); then by hand: `openspec/specs/dpi-checker/spec.md` Edge Cases ("reads as storing none (BL-212)" becomes: shows no line) and its `Stored` comment; `openspec/specs/size-engine/spec.md` interface (`headerCut`); `openspec/specs/gallery-wall-extension/spec.md` interface and Behavior (the ended-try note); preflight, push, PR, auto-merge
