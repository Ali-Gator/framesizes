# Tasks

Branch `backlog-15`, from `main` after PR #72. Tests first, citing `openspec/specs/photo-print-sizes/spec.md#scenario-a-camera-photo`, then the code.

## 1. Tile names (BL-199)

- [x] 1.1 Point the tile tests at the caption name: `copy.test.ts` (the tile text), `photo-prints.test.tsx` (the server render: the tile's caption and no label or hidden part; the tile lookup by caption) and `e2e/photo-prints.spec.ts` (the tile locator and its accessible name, "4×6 11% cut" and "4×6 Nothing cut"). Verify they fail on the old names.
- [x] 1.2 Name each tile from its caption, no longer `aria-hidden`; drop the hidden sentence and `tileText`'s `label`. Verify the unit, DOM and PH1 e2e tests pass, the accessibility check included.

## 2. Gate

- [x] 2.1 Run `pnpm fix`, `pnpm test` and `openspec validate --all --no-interactive`. Verify each is green.
