# Design

## Context

- T27 (`t27-store-how-to`) built store picking for two stores:
  - `store.ts` has `SiteStore = "chrome" | "edge"`, `pickStore`, `storeScript` (the same rule as an inline pre-paint script, drift-tested by `store.test.ts`) and `applyStore`;
  - `ByStore` renders a `.st-chrome` and a `.st-edge` variant;
  - one global rule in `widgets.css` hides the variant `<html data-ext-store>` does not name.
- X1 builds Chrome and Edge always. The section, `StoreLink` and the id ask build Edge only once `EDGE_EXTENSION_ID` is set (it was set at the Edge go-live on 2026-11-28).
- Edge's drawings: `edge-pin-picture.tsx` (LTR and RTL) and `MenuFigure store="edge"`, both labelled from `EDGE_LABELS` in English.
- X1's FAQ is an array. `how-to.tsx` swaps the toolbar answer for Edge's at index 1 (BL-142).
- The Opera package (phase 1) opens `…?pinned=0|1&store=opera`. Opera runs `chrome.sidePanel` and `chrome.action.getUserSettings()`, so the pin poll works there once its id is known.
- Opera assigns the extension id when it publishes the listing. The listing's address is `https://addons.opera.com/<lang>/extensions/details/<slug>/`, and the slug comes from the listing, not from the id.
- The owner's Opera 141 screenshots (macOS, 2026-11-28) give the menu and context-menu wording. See the proposal ("Why").

## Goals / Non-Goals

**Goals:**

- Opera is a third row in every store table, with no new mechanism.
- Chrome's and Edge's HTML stays as it is wherever Opera is not built, so T27's tests hold.
- The Opera go-live becomes a two-constant edit plus the About and Refund wording.

**Non-Goals:**

- Opera's own `sidebar_action` (phase 1, rejected).
- Translating Opera's UI labels (T27 Q2 A).
- A separate drawing for Opera GX.
- Any change to `apps/extension`.

## Decisions

### D1. Opera in the pick rule

`SiteStore` becomes `"chrome" | "edge" | "opera"`. The order is:

1. `?store=edge` or `?store=opera` (X1 only);
2. Edge's brands or user agent, unchanged;
3. Opera's brands, "Opera" or "Opera GX", or `/\bOPR\//` in the user agent;
4. Chrome.

`storeScript` gets the same branches, and the `ROWS` table in `store.test.ts` runs every row through both, so they cannot drift. Opera on Android carries `OPR/`, so it gets Opera's phone line. Opera on iOS (`OPT/`, `OPX/`) runs no extensions and is left to Chrome, like Safari.

Rejected: reading `window.opr`. Opera exposes it, but it is an undocumented global, and the brands and the user agent already cover it before paint.

### D2. `ByStore` takes an `opera` variant and merges equal ones

`ByStore({ chrome, edge?, opera?, stores, as })`:

- `undefined` for `edge` or `opera` means "same as Chrome", and `null` means "nothing here", as today for Edge.
- It groups the built stores by variant. One distinct variant renders once, with no class. Otherwise each distinct variant renders once, with one class per store that shows it, for example `class="st-chrome st-opera"`.
- With `stores = ["chrome", "edge"]` the output is byte-identical to today. `by-store.test.tsx` stays as it is.

The hide rule in `widgets.css` becomes one line per store:

```css
html:not([data-ext-store="edge"]):not([data-ext-store="opera"])
  :is(.st-edge, .st-opera):not(.st-chrome),
html[data-ext-store="edge"] :is(.st-chrome, .st-opera):not(.st-edge),
html[data-ext-store="opera"] :is(.st-chrome, .st-edge):not(.st-opera) {
  display: none !important;
}
```

Rejected: a fixed node per store with duplicated text. It triples every shared line in the HTML, and the spec asks that stores sharing a text share one copy.

### D3. Opera's store values and their gate

`lib/extension.ts` gains:

- `OPERA_EXTENSION_ID: string = ""` and `OPERA_STORE_URL: string = ""`;
- `STORES.opera`, whose `pageUrl` returns the listing address, plus its section words from the canvas's Main board;
- `knownIds(chrome, edge, opera)`, the set ids with Chrome's first.

A new test in `lib/__tests__/extension.test.ts` checks that both are empty, or the id matches `^[a-p]{32}$` and the address starts with `https://addons.opera.com/`.

The components that take `edgeId` also take `opera?: { id: string; url: string }`, defaulting to the constants: `ModeSwitch`, `ExtensionStatus`, `StoreLink`, `ExtensionSection`. Opera's own variants are built there only when both are set. X1's how-to builds Opera always: the text needs no id.

`"opera"` stays in `stores` everywhere, set or not, because `<html data-ext-store="opera">` hides every variant without `.st-opera` (D2). While Opera's values are empty:

- the section and `ExtensionStatus` pass `opera` as `undefined`, so Opera merges with Chrome (`st-chrome st-opera`) and an Opera visitor sees the Chrome section;
- `StoreLink` passes `opera={null}`, so an Opera visitor sees no store link.

Leaving `"opera"` out of `stores` would render `.st-chrome` and `.st-edge` only, and the Opera hide line would blank the whole section. Edge never hit this: before its id the section built Chrome alone, which renders with no class.

Rejected: deriving the address from the id. Opera's listing URL uses a slug, so a guess would 404 at go-live.

### D4. Opera's drawings

- A new `opera-pin-picture.tsx` holds:
  - `OPERA_LABELS`: `extensions`, `access`, `accessText`, `manage`, `copyImage`, `inspect`, copied verbatim from Opera 141;
  - `OperaPinPicture({ label, dir })`, which draws boards d3 (LTR) and d5 (RTL).
- `PinPicture store="opera"` routes to it, as `store="edge"` routes to `EdgePinPicture`.
- `MenuFigure store="opera"` draws board e3, with "Copy Image", "Try on my wall" and "Inspect Element", each in its own group as Opera shows them. It mirrors on `/ar/` through the existing `dir` rule.
- Every Opera label is `lang="en"`.
- The canvas is redrawn first (tasks 1.x). The boards keep the frame the other pin pictures share (light window, same size), so the three read as one set. Only the toolbar button, the menu's contents and the labels follow the screenshots.

Rejected: Windows-case labels ("Copy image", "Inspect element"). Only the macOS screenshots were checked, and the drawing quotes what a reader can match on their screen.

### D5. Copy

Each `copy/<code>.ts` gains `opera: { answer, store, pin: { text, picture }, faqButton }`, the same shape as `edge`, so `satisfies ExtensionCopy` forces all 28.

- The English lines come from the canvas's Main board and the proposal.
- "Get it from Opera add-ons" is translated like Edge's store line: the sentence is translated around the store's name, which stays "Opera add-ons".
- The browsers answer changes in every dictionary.
- The humanizer runs over the English lines before they are translated, so every language starts from the final wording.

### D6. A keyed FAQ (BL-142)

`faq` becomes `{ title, shops: { q, a }, button: { q, a }, browsers: { q, a } }`. `how-to.tsx` lists them in that fixed order and wraps only `button.a` in `ByStore` with `edge.faqButton` and `opera.faqButton`. The type now fails any dictionary that leaves out the toolbar question.

Rejected: an `id` on each array item. A string id with `satisfies` does not catch a missing or reordered item at compile time.

### D7. Tests

- **Unit:**
  - new `ROWS` cases (`?store=opera`, `OPR/124`, the "Opera" and "Opera GX" brands, and Opera with `?store=edge`);
  - `ByStore` with three stores and merged variants;
  - an `opera-drawings` test (labels, `lang`, marks, RTL);
  - the section and store link with fixture Opera values;
  - the Opera pin poll;
  - the FAQ scenario over 28 dictionaries;
  - the Opera gate.
- **e2e** (new cases in `extension-page-stores.spec.ts`):
  - the Opera install tab, Opera's user agent, pin and usage modes;
  - German and Arabic;
  - no Opera store link before its values;
  - no shift with `?store=opera`.
- The existing cases that expect Opera to read as Chrome are the approved edits listed in the proposal.

## Risks / Trade-offs

- **[Opera GX may draw its menu differently.]** It gets the Opera drawing. The steps (cube, then pin) were checked only in Opera, so a GX visitor may see a different style. A GX check goes in the backlog if one is reported.
- **[The "Access requested" block depends on the site.]** It shows when the extension has no access to the open page, as on the owner's screenshot. Elsewhere Opera may show another heading. The drawing names the click targets, not the block, so the steps stay right either way.
- **[macOS wording on a drawing used on Windows.]** Opera on Windows may write "Copy image". The figure is an illustration, and the item a visitor needs, "Try on my wall", is the extension's own text.
- **[An Opera reviewer lands before the go-live.]** The page shows Opera's how-to with no store link, which is the state the reviewer installed from. Nothing points to another store's page.
- **[Opera's `minimum_chrome_version` handling.]** The FAQ's Opera 102 assumes Opera compares the manifest's 116 with its Chromium version, as Opera 102 is Chromium 116 (Opera's desktop blog, 2023-08). An older Opera fails at install, not on the page.

## Migration Plan

- Ship behind no flag. The Opera store values stay empty, so the live page changes only for Opera visitors (Opera lines) and for everyone in the browsers answer.
- **Go-live, later:** one edit sets `OPERA_EXTENSION_ID` and `OPERA_STORE_URL` together and names Opera on About and in the Refund Policy.
- **Rollback:** clear both constants. Opera visitors keep Opera's how-to with no link.
