# Tasks

## 1. Spec

- [x] 1.1 gallery-wall-guide delta (ADDED "The drawings' marks keep clear of each other")

## 2. Tests, then code

- [x] 2.1 New `e2e/gallery-guide-marks.spec.ts`: a `misfits()` check (pill on pill, pill out of its drawing, pill on a moulding strip, paper edge, hook dot or level, option text out of its button) over every drawing for each of the 20 mini-planner picks, at 358 in cm and at 390 and 1280 in both units. Verify it fails on `main`
- [x] 2.2 `guide-scene.tsx`, `closeup.tsx`: a `place` on marks (beside the point) and `wide` (dropped under 480 px); width line 5 in up; close-ups laid out again; hook mark and level above. `guide.css`: the scene a container, the `gg-at-*` places, the phone pill, `.gg-seg`. `mini-planner.tsx`: `gg-seg` on both controls, "Open wall" on one line. Done when 2.1 passes and every existing test passes unedited

## 3. Verify, review, archive, ship

- [x] 3.1 pnpm fix, pnpm test
- [ ] 3.2 /code-review high in a fresh subagent; fix, log the rest as BL items
- [ ] 3.3 archive (no Tracker); preflight, push, PR, auto-merge
