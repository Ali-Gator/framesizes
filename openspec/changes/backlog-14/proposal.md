# Proposal

## Why

The owner's report, 2026-12-12, with six screenshots of the live G4 page at 358 px in cm: the drawings' pills cover each other, the frames, the hook marks and the level, and "Above a 213.4 cm sofa" spills out of its option. A check of every drawing and every mini-planner pick found the same faults at 390 px and some at 1280 px (the height pill on the frames next to its line, "Hook mark" on its hook). No backlog item held it; the fix ships as its own batch.

## What Changes

- **Height pills sit beside their line.** In the mini planner the group's height pill sits right of its line (low on it on an open wall, under the centre line's label), and the "8 in" pill right of its line. In step 2's close-up the 8x10's height pill sits left of its line and the 18x24's right of it, the frames moved so both fit; the "Picture" size sits over the 18x24 under its name.
- **The group's width line moves 5 in above the group,** so a pill centred on it clears the frames' tops.
- **Step 4's gap pills sit outside the group:** the two gaps across under it, the gap down left of it; the group moves right of centre to make room.
- **Step 5's "Hook mark" sits above the group** with a line down to the big paper's hook. **Step 7's "Level" sits above the level.**
- **A drawing under 480 px wide** uses a smaller pill (11 px text, 16 px tall) and drops the centre line's label; the floor pill and step 6's caption give its height (G3 drops its label on phones the same way).
- **The Where and gap options wrap inside their buttons;** "Open wall" stays on one line.

No visitor-facing text changes. No engine change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-guide`: new requirement "The drawings' marks keep clear of each other".

## Impact

- `apps/web/src/components/gallery-guide/guide-scene.tsx`, `closeup.tsx`, `mini-planner.tsx`; `apps/web/src/app/guides/how-to-make-a-gallery-wall/guide.css`.
- New e2e `e2e/gallery-guide-marks.spec.ts`. No existing test changes.
