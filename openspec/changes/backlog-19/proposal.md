# Proposal

## Why

`/backlog-batch` run on 2026-12-22 with no argument. Pass 1 ranked the open items by importance and ease. Two are wrong or broken for a visitor today: the drawing on `/how-high-to-hang-pictures` piles its labels on each other on tablets from 768 to about 945 px, and in cm at 768 px shrinks the frame to about 4 px (BL-187); and the extension's "Try on my wall" on a shop's grid names the try after the page ("Wall Art") and offers other prints' sizes (BL-82). Three more are SEO and reading defects on live pages: wide tables give no sign that they scroll on a phone (BL-118, the owner's request), `/frame-mat-calculator` opens with no numbers (BL-115), and the home page leaves a blank band on a phone (BL-25).

## What Changes

- **The hanging drawing fits a tablet (BL-187).** Below 60 rem the drawing follows the phone's approved rules (100 in of wall, two-line pills, no centre-line label, lamp or plant), while the page keeps its two columns from 48 rem. The four field groups stay evenly spaced beside the taller drawing.
- **The centre-line label gives way (BL-187).** From 60 rem the "57 in centre line" label hides while "Top" would cover its words. The dashed line and the caption stay.
- **A try from a link is named after the print (BL-82).** On a link to another page, or a picture inside one, the title and the sizes come from the words of the links to that address, never from the rest of the page. With no size there, the width and height fields open under "No size found for this print. Type the one you'd buy." The Privacy Policy says where the title and sizes come from.
- **A table that scrolls sideways shows it (BL-118).** The last 56 px at the box's right edge fade out while more of the table lies to the right. One CSS rule for every size table and the Privacy Policy's data table.
- **The art print chart stays inside its table (BL-118).** Below 60 rem the Size column takes 100 px, so "Frame of its own size" no longer runs 37 px past the table.
- **F5's intro answers with numbers (BL-115).** The first paragraph gives the 8x10 print's mat opening and frame.
- **No blank band in "All sizes" on a phone (BL-25).** The hidden "Next to" row closes on phones only.
- **BL-192 closed.** The spec names the one case the "N in apart" pill may touch another.
- **BL-20 done in triage.** The phone picker, the filled filter and the forced-colors marks are back in the design system; only its bullet is left to delete.

## Members

| Id     | Title                                                     | Lane                                                                 |
| ------ | --------------------------------------------------------- | -------------------------------------------------------------------- |
| BL-187 | G3: labels overlap on tablets; "Top" covers the line name | C, boards approved (Decisions 1, 2, 9)                               |
| BL-82  | A link's try is titled after the page, not the print      | B, decided: only that link's words (Decision 3)                      |
| BL-118 | Show that a wide table scrolls sideways on a phone        | C, boards approved (Decisions 8, 9)                                  |
| BL-115 | F5's first paragraph has no numbers                       | B, decided: new intro, one test edit (Decision 4)                    |
| BL-25  | Blank band where "Next to" hides on a phone               | B, decided: close it on phones (Decision 5)                          |
| BL-192 | "N in apart" can land back on a pill                      | retire, decided: closed with BL-187 (Decision 6)                     |
| BL-20  | Phone picker in the design system                         | done in triage (Decision 7): design system version `1797925288-781a` |

**Batch size:** five fixes. BL-192 and BL-20 only have their bullets deleted.

**Parked:** none.

**Investigated, not taken:**

- BL-193 (F3's note names the guess it rejects): fixable once the owner picks a rule, and very rare. Beyond the five; stays gated on that decision.
- BL-16 (Related tools on a phone): its gate has been met, but it needs a drawn board or the owner closing it. Beyond the five; its status is now `open`.

**Base branch:** `origin/main` at `8561cf5`, with `cf59fcd` (backlog-20's plan) merged in on 2026-12-22. The open change `backlog-18` edits the same table CSS (`widgets.css`, `size-table.tsx`, page CSS of F4, F5, G2, PH1, Q1), adds `e2e/table-phone.spec.ts` and edits the extension's try. **`/backlog-fix backlog-19` starts only after backlog-18 is merged**: merge `origin/main` into this branch first, then run `openspec validate --changes` again.

**Approved test edits** (the owner, 2026-12-22):

- `e2e/frame-mat-content.spec.ts:148` "the intro names the picture frame size calculator": its expected text becomes the new intro in inches, read through the file's `inches()` helper (Decision 4).

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `hanging-height`: the drawing's phone rules reach up to 60 rem ("The wall is drawn at true scale", "The side pills wrap on a phone", "Only the desktop drawing has the lamp and the plant"); "The widget lays out for desktop and phone" keeps the field groups evenly spaced; "No pill leaves the stage" hides the covered centre-line label and names the apart pill's leftover case.
- `gallery-wall-extension`: "Right-clicking an image offers "Try on my wall"", "The page is read only on the click", "The sizes come from the page text" and "The size step asks for the size the visitor would buy" take a link's own words.
- `company-pages`: "The Privacy Policy states what is collected, where and for how long" says where a try's title and sizes come from.
- `site-shell`: ADDED "A table that scrolls sideways shows it".
- `art-print-sizes`: "The chart lists every art print size by shape" keeps every cell's text inside the chart.
- `frame-mat-calculator`: "The intro sentence names the head keyword" answers with the 8x10 print's numbers.
- `frame-size-chart`: "The all-sizes view compares every listed size" closes the "Next to" row on a phone.

## Impact

- `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`, `components/hanging-height/hang-scene.tsx`; `apps/extension/src/read-page.ts`, `try/size-step.tsx`; `app/privacy-policy/page.tsx`; `app/widgets.css`; `app/art-print-sizes/art-print-sizes.css`; `app/frame-mat-calculator/page.tsx`; `components/frame-chart/frame-chart.tsx`; `lib/site-map.ts` (`lastModified` of F5 and the Privacy Policy).
- New `e2e/table-fade.spec.ts`; new cases in `e2e/hanging-height.spec.ts`, `e2e/table-phone.spec.ts`, `e2e/frame-mat-content.spec.ts`, `e2e/frame-chart-phone.spec.ts`, `e2e/company-pages.spec.ts` and `apps/extension/src/__tests__/`.
- Extension users get BL-82 only with the next store build.
- A browser without scroll-driven animations shows the tables as today.
- Permanent spec prose edited by hand after archive: `gallery-wall-extension` Public Interface and Behavior, `frame-size-chart` Edge Cases (tasks 3.4).
