# Tasks

Branch `t28-opera-how-to` from `main`. Decided by the owner on 2026-11-28:

- Q1 A: redraw d3 and e3 from the Opera 141 screenshots, and approve them before any Opera code;
- Q2 A: a new board d5, the Arabic Opera pin picture;
- Q3 A: the browsers answer adds Opera 102.

New tests cite their scenario at its permanent path, `{@link openspec/specs/<capability>/spec.md#<scenario-anchor>}`.

**Existing tests that need edits, waiting for the owner's yes before any is touched:**

- `apps/web/src/components/extension/__tests__/store.test.ts:34` ("Opera OPR/" expects `"opera"`) and `:42` (`?store=opera` expects `"opera"`);
- `e2e/extension-page-stores.spec.ts:59–64` (`?store=opera` drops out of the Chrome loop), `:66–73` (Opera's user agent expects Opera's lines), and `:238–245` (the browsers answer with Opera 102);
- likely, the server-HTML text reads that now also join hidden Opera spans: `e2e/extension-page.spec.ts:20` and `e2e/extension-page-locales.spec.ts:37` and `:137`;
- any other test that fails only because of the keyed FAQ, the new browsers answer or the hidden Opera lines. Each one is listed to the owner before it is edited.

## 1. Canvas (approval gate)

- [x] 1.1 On the T27 canvas (https://claude.ai/artifact/ME5xpbNULkbax27e4vRqqp), redraw board d3 (`PinOpera.dc.html`) from the owner's Opera 141 screenshot:
  - the cube button marked 1;
  - a menu titled "Extensions" with a close ×;
  - "Access requested" and "To give an extension access to this site, click it.";
  - the row with the icon, "Gallery Wall Layout Generator", the pin marked 2 and a ⋮;
  - a divider and the "Manage Extensions" button with its open-outside icon.

  Keep the light frame d1 and d2 share (design D4). Verify by opening the board link.

- [x] 1.2 Redraw board e3 (`MenuOpera.dc.html`): "Copy Image", then "Try on my wall" with the extension's icon, then "Inspect Element", each group divided as in the screenshot. Verify by opening the board link.
- [x] 1.3 Add board d5 (`PinOperaRtl.dc.html`), mirroring d3 by d4's rules: the tab strip, toolbar and menu mirror; text, the cube icon, the brand mark and the numbers 1 and 2 don't; labels stay English. Then update the Main board's Opera column:
  - the browsers answer;
  - "Opera (after T28)" becomes "Opera";
  - d3's title and the nMemory and nMenu notes say what Opera 141 shows.

  Verify by opening the board links.

- [x] 1.4 Ask the owner which page the cube-menu screenshot was taken on. If it was not X1 on framesizes.app, Opera may show another heading there than "Access requested". The board and the spec line "Opera's drawings keep Opera's English labels" then change together. Then ask the owner to approve d3, d5 and e3. Record the approval and the canvas version under CLAUDE.md "Design source" (T28 line). No Opera code task below starts before this.

## 2. Store values (tests first)

- [ ] 2.1 Extend `apps/web/src/lib/__tests__/extension.test.ts` with new cases citing "The Opera gate" and "Opera with its values":
  - `OPERA_EXTENSION_ID` and `OPERA_STORE_URL` are both `""`, or the id matches `^[a-p]{32}$` and the address starts with `https://addons.opera.com/`;
  - `STORES.opera.pageUrl` gives the address;
  - `knownIds()` leaves out an empty Opera id, and with fixtures lists Chrome's, Edge's and then Opera's.

  Verify they fail first.

- [ ] 2.2 Implement design D3 in `apps/web/src/lib/extension.ts`, with the section words from the canvas's Main board, and update the file's doc comment. Verify 2.1 passes.

## 3. Store pick (tests first)

- [ ] 3.1 With the owner's yes, edit `store.test.ts:34` and `:42` to expect `"opera"`. Add `ROWS` for:
  - `?store=opera` in Chrome;
  - `OPR/124`;
  - the "Opera" and "Opera GX" brands;
  - `?store=edge` in Opera, which picks Edge;
  - Opera on Android (`OPR/` with `Android`);
  - `?store=opera` in Chrome with `fromQuery: false`, which picks Chrome;
  - `?store=firefox`, which picks Chrome.

  Add an `applyStore` case for `?store=opera`. Cite "The Opera install tab" and "Opera by its browser". Verify the new rows fail first.

- [ ] 3.2 Implement design D1 in `store.ts` (`SiteStore`, `pickStore`, `storeScript`, the doc comment). Verify 3.1 passes, the script drift test included.

## 4. Variants and their CSS

- [ ] 4.1 Add new cases to `__tests__/by-store.test.tsx`, citing "Opera's text beside them" and "Two stores share a text":
  - three distinct texts give three children, `st-chrome`, `st-edge` and `st-opera`;
  - Opera equal to Chrome gives `class="st-chrome st-opera"` and `st-edge`;
  - `opera: null` gives no Opera element;
  - all three equal give one plain child.

  The existing cases stay unedited and must pass. Then implement design D2 in `by-store.tsx`.

- [ ] 4.2 Replace the hide rule in `widgets.css` with design D2's three lines, and update its comment. This is verified by the e2e in 8.2.

## 5. Copy and the keyed FAQ (BL-142)

- [ ] 5.1 Add a unit test citing "The toolbar answer per store". It renders X1's FAQ for every dictionary and checks that the item with that language's toolbar question holds the Chrome, Edge and Opera toolbar answers, and no other item does. Verify it fails first.
- [ ] 5.2 English (`copy/en.ts`):
  - key the FAQ (design D6);
  - add the `opera` block from the canvas's Main board;
  - change the browsers answer to "Chrome 116 or newer, Microsoft Edge 116 or newer, or Opera 102 or newer, on a computer. It opens in the browser's side panel.";
  - name Opera's English labels in the doc comment.

  Run `humanizer:humanizer` over the new and changed English lines, the Opera section strings from 2.2 included. It keeps every fact, "cube (1)", "pin (2)", 116, 102 and "Opera add-ons". If a rewording changes what the canvas says, show it to the owner first.

- [ ] 5.3 Change `how-to.tsx` to the keyed FAQ (design D6), and remove the position comment. Verify 5.1 passes for English.
- [ ] 5.4 The 27 translations: key the FAQ, add the `opera` block, and change the browsers answer. The store line is translated around the store's name, which stays "Opera add-ons", as Edge's does (German: "Bei Microsoft Edge Add-ons herunterladen"). Verify:
  - `pnpm typecheck` (the `satisfies` check);
  - `copy-limits.test.ts` and `head-names-no-browser.test.ts`, unedited;
  - 5.1 for all 28.
- [ ] 5.5 Delete BL-142 from `docs/backlog.md`.

## 6. Drawings

- [ ] 6.1 Add `__tests__/opera-drawings.test.tsx`, citing "The Opera pin picture's labels", "The Opera pin picture in French", "The Opera right-click figure's labels" and "The Arabic Opera pin picture". It checks:
  - the pin picture's labels from `OPERA_LABELS`, each `lang="en"`;
  - the marks 1 and 2;
  - a French accessible name;
  - the RTL picture's cube and menu in the left half, with its text unmirrored;
  - the figure's "Copy Image", "Try on my wall" and "Inspect Element", mirrored on a right-to-left page.

  Verify it fails first.

- [ ] 6.2 Write `opera-pin-picture.tsx` (`OPERA_LABELS`, `OperaPinPicture` LTR and RTL) from the approved d3 and d5. Route `PinPicture store="opera"` to it, and add `MenuFigure store="opera"` from e3, with its style in `widgets.css`. Verify 6.1 passes, and that `edge-drawings.test.tsx` passes unedited.

## 7. Wiring

- [ ] 7.1 `how-to.tsx`:
  - `BUILT` becomes all three stores;
  - Opera variants for the answer, the pin text, the pin picture, the right-click figure and the toolbar answer;
  - `StoreLink` gets `operaLabel`.

  Pass the Opera values (design D3) to `ModeSwitch`, `ExtensionStatus`, `StoreLink` and `ExtensionSection`. Each builds Opera only when both values are set.

- [ ] 7.2 Add unit tests:
  - `store-link.test.tsx` and `extension-section.test.tsx`: with fixture Opera values, "Get it from Opera add-ons", and "Opera extension", "Opera's side panel", "Add to Opera", "Opens Opera add-ons", Opera's phone line and "You have it" line; with empty values, no `addons.opera.com` link and the Chrome markup as it was;
  - `mode-switch.test.tsx`: "The Opera package pins its button", with only the Opera id replying.

  Verify they pass, and that the existing cases pass unedited.

## 8. e2e

- [ ] 8.1 With the owner's yes, edit `e2e/extension-page-stores.spec.ts:59–64`, `:66–73` and `:238–245` (see the list above).
- [ ] 8.2 Add cases to `e2e/extension-page-stores.spec.ts`:
  - the Opera install tab (`?pinned=0&store=opera`): Opera's pin text and one visible pin picture named with the cube;
  - `?pinned=1&store=opera`: Opera's answer and its right-click labels;
  - Opera's user agent with no `store`;
  - Opera's FAQ answer;
  - German pin mode naming Opera;
  - Arabic Opera: one pin picture, its cube and menu in the left half;
  - no `addons.opera.com` link while the values are empty;
  - G1 with an `OPR/124` user agent and empty Opera values: "Chrome extension" and a visible "Add to Chrome" link ("The section in Opera before its values");
  - no layout shift with `?store=opera`;
  - no axe violations in Opera's pin and usage modes.

  Verify with `pnpm test:e2e e2e/extension-page-stores.spec.ts`.

## 9. Gates and docs

- [ ] 9.1 Run `pnpm fix`, then `pnpm test` and `openspec validate --all --no-interactive`. All must pass.
- [ ] 9.2 Check X1 in the browser pane at `?pinned=0&store=opera`, `?pinned=1&store=opera` and `/ar/…?pinned=0&store=opera`, at 1280 and 390, against boards c1, c2, d3, d5 and e3. Fix what differs. Screenshot each for the PR.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md`.
- `/opsx:archive`, then re-add to `openspec/specs/extension-site/spec.md`:
  - **Public Interface:** `SiteStore` with `"opera"`, `ByStore`'s `opera`, `OPERA_EXTENSION_ID`, `OPERA_STORE_URL`, `STORES.opera`, `knownIds`, `OperaPinPicture`, `OPERA_LABELS`, the `opera` copy block and the keyed `faq`;
  - **Behavior:** the three-store pick and hide rule, and Opera's gate;
  - **Edge Cases:** drop "Opera, and `?store=opera`, pick Chrome until Opera is built" and the BL-142 line. Add Opera on iOS (Chrome's lines), Opera GX (Opera's drawing), and Opera before its values.
- Update the Tracker: T28 stays In progress, and add a log line saying Opera's how-to shipped.
- Push, open a PR to `main` and turn on its auto-merge with a merge commit. The PR names BL-142 as shipped and any BL ids added.
- Owner: submit the Opera package once this is live, then send the Opera extension id and the listing URL for the go-live edit (set both constants, name Opera on About and in the Refund Policy).
