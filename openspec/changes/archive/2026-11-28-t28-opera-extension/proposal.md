# Proposal

## Why

"Gallery Wall Layout Generator" is listed in the Chrome Web Store and in Microsoft Edge Add-ons. An Opera add-ons listing adds a third store page that links to framesizes.app, which is the reason for T28.

The Tracker asked for one check first: whether Opera runs the side panel. The owner sideloaded the Chrome package in Opera stable on 2026-11-28:

- `chrome.sidePanel` is an object and `chrome.sidePanel.open` is a function;
- the toolbar button opens the panel on the right, with the planner in it;
- right-click → "Try on my wall" on a shop page (booking.com) opens the panel with the try;
- `chrome.action.getUserSettings()` answers `{ isOnToolbar: false }`, then `true` once pinned from Opera's Extensions (cube) menu.

So Opera runs our code as it is. Opera's own `sidebar_action` is not needed, and T27's plan holds: Opera is one more row in the store table. Opera's acceptance criteria add two package rules that Chrome and Edge do not have:

- "We must be able to review your code, so it can't be obfuscated or minified." Our Vite build minifies.
- "There must be no unused files" and no "unnecessary manifest entries". The package carries `storeDesc`, a Chrome long description nothing reads, in 28 languages.

This is phase 1 of T28: the Opera package, its graphics and its listing kit.

## What Changes

- **The Opera package.** `pnpm --filter extension zip:opera` builds `apps/extension/gallery-wall-layout-generator-opera.zip` from `dist-opera/`. Like Edge's:
  - only `_locales/en` (owner, 2026-11-28);
  - `appName` "Gallery Wall Layout Generator";
  - its own short description: at most 132 characters, different from Chrome's and Edge's, naming no other browser;
  - no `storeDesc`.

  Unlike Edge's, its JavaScript is not minified. Reviewers get a link to the public repo at the packaged commit and the exact build command. The Chrome and Edge packages do not change.

- **The install tab says which store.** The Opera package opens the how-to page with `&store=opera` after `?pinned=0|1`. Until phase 2 the site reads `?store=opera` as Chrome, so an Opera install sees the Chrome wording. Nothing breaks.
- **Screenshots at Opera's size.** Opera asks for 612 × 408, at most 800 × 600. The three 1280 × 800 screenshots are re-rendered to 612 × 408 into `apps/extension/store/opera/`. They are scaled to 612 wide and padded top and bottom in their own dark background, with nothing cropped. The owner approves the PNGs.
- **The listing kit**, a Claude Doc "Gallery Wall Layout Generator: Opera add-ons", linked from CLAUDE.md "Workflow config":
  - the summary and the long description, written against the Chrome Google Doc's keyword tables, naming no other browser, ending with "Official website: https://framesizes.app/";
  - category, website, support and privacy policy links;
  - the source-code note for reviewers: repo link at the packaged commit, Node and pnpm versions, build command, and where the zip appears;
  - a step-by-step guide covering the Opera account, the upload form, each field, the review, and where to find the Opera extension id and listing URL for the go-live.
- **Humanizer** over the new visitor-facing text: the short description, the summary and the long description.

Out of this phase:

- **Phase 2 (`t28-opera-how-to`).** X1 and the G1/F2 extension section pick Opera: `?store=opera` and `OPR/`, the Opera pin text and pin picture (the cube Extensions button, then the pin), and "Add to Opera". T27's canvas has the Opera boards (c*, d3, e3, f3, g3, h3). They were drawn before this check (Q4 A), so phase 2 first checks them against the owner's Opera screenshots. The phase 2 proposal also:
  - asks approval to edit `apps/web/src/components/extension/__tests__/store.test.ts`, whose Opera cases expect Chrome;
  - folds in BL-142 (Edge's FAQ answer attached by position), which an Opera answer would make worse.
- **Go-live.** Once Opera publishes the listing:
  - set the Opera extension id, so the pin poll asks it too;
  - name Opera on About and in the Refund Policy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-wall-extension`:
  - "Each store gets its own package" adds the English-only Opera package with its own short description and unminified scripts;
  - "The first install opens the how-to page" adds `&store=opera` for the Opera package.

## Impact

- **Code:**
  - `apps/extension/src/stores.ts`: an `opera` row, `storeOf("opera")`, and a per-store `minify` flag;
  - `apps/extension/vite.config.ts`: `build.minify` from the store row;
  - `apps/extension/package.json`: `zip:opera`;
  - `apps/extension/src/background.ts`: no logic change, since `howToUrl` already adds `&store=<store>` for any store but Chrome.
- **Tests:**
  - new cases in `apps/extension/src/__tests__/stores.test.ts` and `background.test.ts`;
  - no existing test is edited.
- **Scripts and assets:**
  - `scripts/render-store-graphics.ts` gains the Opera screenshots;
  - new `apps/extension/store/opera/screenshot-{1,2,3}-612x408.png`.
- **Version:** stays 0.1.1. Opera has never seen a version, and the Chrome and Edge packages do not change.
- **Backlog:** no open item sits in this phase's area. BL-142 goes to phase 2.
- **Tracker:** T28 becomes In progress at archive and stays so until phase 2 and the go-live ship.
- **Owner steps outside the repo:**
  - sign in at addons.opera.com with an Opera account and open the developer upload;
  - upload the Opera zip with the kit's fields and the source note;
  - submit once phase 2 is live, so reviewers do not land on the Chrome how-to page.
