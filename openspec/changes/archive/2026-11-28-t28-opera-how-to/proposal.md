# Proposal

## Why

Phase 1 (`t28-opera-extension`, archived 2026-11-28) built the Opera package. Its install tab opens X1 with `?pinned=0|1&store=opera`, but the site reads that as Chrome. An Opera visitor, and an Opera reviewer, sees Chrome's puzzle piece, "Chrome keeps new extensions…" and the Chrome Web Store link. This is phase 2 of T28. It makes X1 and the G1/F2 extension section pick Opera, so the Opera listing can be submitted.

The design is the T27 canvas (CLAUDE.md "Design source", T27, https://claude.ai/artifact/ME5xpbNULkbax27e4vRqqp). Its Opera boards were drawn from memory and held back (T27 Q4 A) until T28 confirmed Opera runs the side panel, which phase 1 did. On 2026-11-28 the owner sent two Opera 141 screenshots (macOS), and they differ from the boards:

- **The cube menu (d3).** The title "Extensions" has a close ×. An "Access requested" block follows: "To give an extension access to this site, click it." The extension's row holds its icon, its name, a pin and a ⋮ button. A "Manage Extensions" button with an open-outside icon sits at the foot. The board draws "Manage extensions" with a gear and no ×, no ⋮ and no access block.
- **The right-click menu (e3).** It reads "Copy Image", "Try on my wall" with the extension's icon, then "Inspect Element", each in its own group. The board reads "Copy image" and "Inspect element".

The owner's answers (2026-11-28):

- **Q1 A.** Redraw d3 and e3 from the screenshots. The owner approves the boards before any Opera code.
- **Q2 A.** Add a board d5, the Arabic Opera pin picture, mirrored like Edge's d4, with English labels.
- **Q3 A.** The FAQ "Which browsers does it run on?" adds Opera 102, the first Opera on Chromium 116, for every store and all 28 languages.

T27's other answers hold for Opera. Q1: `?store=` first, then the browser, then Chrome. Q2: Opera's UI labels stay English in every language. Q3: the head names no browser.

## What Changes

- **Canvas first.** d3 and e3 are redrawn from the owner's screenshots, d5 is added, and the owner approves. That approval is recorded under CLAUDE.md "Design source" before the first Opera code commit.
- **Store picking adds Opera.** `?store=opera` picks Opera on X1. So does the browser:
  - `navigator.userAgentData.brands` holding "Opera" or "Opera GX";
  - or a user agent holding `OPR/`.
  - `?store=edge` and Edge's browser checks stay as they are. With no script, every page still shows Chrome.
- **X1 for Opera**, from the canvas's Main board:
  - the answer ("…in Opera's toolbar…");
  - the pin text: "Opera keeps new extensions behind the cube button. Click the cube (1) at the top right of Opera, then the pin (2) next to Gallery Wall Layout Generator. Its button then stays in the toolbar.";
  - the FAQ "no button" answer: "Opera puts new extensions behind the cube button. Pin it once and it stays in the toolbar.";
  - the Opera pin picture (d3), its Arabic mirror (d5), and the Opera right-click figure (e3, mirrored on `/ar/` like every store's).
  - All of this comes in all 28 languages. Opera's own labels stay English and are marked `lang="en"`: "Extensions", "Access requested", the access line, "Manage Extensions", "Copy Image" and "Inspect Element". The pin `h2`, "Show how to pin it" and "Already pinned?" stay shared.
- **The browsers answer, every store, the live Chrome page included:** "Chrome 116 or newer, Microsoft Edge 116 or newer, or Opera 102 or newer, on a computer. It opens in the browser's side panel.", in all 28 languages.
- **The Opera go-live is gated, like Edge's was.** Opera assigns the extension's id when it publishes the listing, and the listing's address uses a name, not the id.
  - `OPERA_EXTENSION_ID` and `OPERA_STORE_URL` stay `""` until then. A unit test refuses one without the other.
  - Until both are set, X1's Opera body has no store link. The section on G1/F2 in Opera stays the Chrome section, and the pin poll asks only Chrome's and Edge's ids. In that state "Already pinned? See how to use it" leaves pin mode.
  - The Opera link, "Add to Opera" and the section lines are built and unit-tested now, with fixture values.
- **The section for Opera, once set:** "Opera extension", "…in Opera's side panel…", "Add to Opera" with "Opens Opera add-ons", "You have it. Click its button in Opera's toolbar…", and on a phone "This extension runs in Opera on a computer. Open this page on a computer to add it."
- **BL-142 folded in.** X1's FAQ answers are keyed to their questions instead of their position, so each store's "no button" answer always sits under "Why isn't the button in my toolbar?".
- **Humanizer** runs over every new or changed visitor-facing text. The canvas lines above are the source. A rewording that changes what they say goes to the owner first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `extension-site`:
  - store picking adds Opera;
  - Opera's lines sit beside Chrome's and Edge's;
  - the pin picture and the Arabic pin picture add Opera;
  - the browsers question names Opera 102;
  - new: Opera visitors get Opera's how-to, Opera's drawings keep Opera's English labels, Opera appears only with its store values, and each FAQ answer sits under its own question.

## Impact

- **Code:**
  - `apps/web/src/lib/extension.ts`: `OPERA_EXTENSION_ID`, `OPERA_STORE_URL`, `STORES.opera`, `knownIds` with Opera;
  - `apps/web/src/components/extension/`:
    - `store.ts`: `SiteStore` adds `"opera"`, plus the pick rule and the script;
    - `by-store.tsx`: an `opera` variant;
    - `how-to.tsx`: Opera variants and the keyed FAQ;
    - `mode-switch.tsx`, `extension-status.tsx`, `store-link.tsx`, `extension-section.tsx`;
    - a new `opera-pin-picture.tsx` (LTR and RTL), `pin-picture.tsx`, `figures.tsx`;
    - `copy/*.ts` (all 28: the `opera` lines, the browsers answer, the keyed FAQ);
  - `apps/web/src/app/widgets.css`: the hide rule for three stores, and the Opera menu style.
- **Tests:** new unit and e2e cases.
- **Existing tests to edit (owner approval needed):**
  - `apps/web/src/components/extension/__tests__/store.test.ts:34` ("Opera OPR/") and `:42` (`?store=opera`): both now expect `"opera"`;
  - `e2e/extension-page-stores.spec.ts:59–64` (`?store=opera` gets Chrome's lines) and `:66–73` (Opera's user agent gets Chrome's lines): both now expect Opera's lines;
  - `e2e/extension-page-stores.spec.ts:238–245`: the browsers answer gets the Opera text;
  - any other test that fails only because of the keyed FAQ or the new browsers answer. Apply lists each one before editing it.
- **Canvas:** the T27 canvas gets d3 and e3 redrawn and d5 added. CLAUDE.md "Design source" records the approval.
- **Backlog:** BL-142 ships and is deleted.
- **Not in scope:**
  - the Opera go-live: setting `OPERA_EXTENSION_ID` and `OPERA_STORE_URL`, and naming Opera on About and in the Refund Policy;
  - the extension package, which already sends `&store=opera`.
- **Tracker:** T28 stays In progress until the Opera go-live.
- **Owner steps:**
  - approve the redrawn boards;
  - submit the Opera package once this is live;
  - send the Opera extension id and the listing URL for the go-live edit.
