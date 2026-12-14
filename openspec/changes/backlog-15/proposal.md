# Proposal

## Why

BL-199. PH1's tiles (t15-photo-print-sizes) are named by a hidden sentence, "4 by 6: cuts 11% of this photo. Show it large.", while their caption reads "4×6 11% cut". To keep axe's label-in-name rule green the caption is hidden from the name, so a speech user who says what they see may not hit the tile (WCAG 2.5.3). The owner chose on 2026-12-14 to name each tile from its caption.

## What Changes

- **A tile's name is its caption:** "4×6 11% cut", "Wallet 5% cut", "4×6 Nothing cut". The caption is no longer hidden from the name, and the hidden sentence goes. (A hidden comma was tried: Chrome pads a visually hidden span with spaces, giving "4×6 , 11% cut".)
- The spec's tile requirement says so, and the camera-photo scenario names the 4x6 tile "4×6 Nothing cut".

No other visitor-facing text changes. No engine change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `photo-print-sizes`: "Each tile shows its size's cut and opens it large" names the tile by its caption.

## Impact

- `apps/web/src/components/photo-prints/photo-prints.tsx`, `copy.ts`; their unit and DOM tests; `e2e/photo-prints.spec.ts` (the tile locator and its accessible name, "4×6 11% cut" and "4×6 Nothing cut"). The owner's yes on the rename covers these test edits.
- `openspec/specs/photo-print-sizes/spec.md` Behavior section (after archive).
- Backlog: BL-199 is deleted.
