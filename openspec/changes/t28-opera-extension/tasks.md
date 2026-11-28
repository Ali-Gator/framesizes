# Tasks

Branch `t28-opera-extension` from `main`. Decided on 2026-11-28:

- The owner checked Opera stable: side panel, "Try on my wall" and `getUserSettings` all work, so there is no `sidebar_action`.
- The owner chose an English-only Opera package.
- The same name, "Gallery Wall Layout Generator".

No existing test is edited.

## 1. The Opera package (tests first)

- [x] 1.1 In `apps/extension/src/__tests__/stores.test.ts`, add new cases only. Each cites its scenario of "Each store gets its own package" at `openspec/specs/gallery-wall-extension/spec.md#…`. The cases check:
  - `packageMessages("opera", "en", m)` holds exactly `appName` "Gallery Wall Layout Generator" and the Opera `shortDesc`;
  - `packageMessages("opera", lang, m)` is `null` for every other locale;
  - the Opera `shortDesc` is at most 132 characters, differs from the English Chrome `shortDesc` and from the Edge one, and has none of "Chrome", "Google" or "Edge";
  - `STORES.opera.minify` is `false`, and `STORES.chrome.minify` and `STORES.edge.minify` are `true`;
  - `storeOf("opera")` is `"opera"`.

  Verify the new cases fail and the existing ones still pass.

- [x] 1.2 In `apps/extension/src/stores.ts`:
  - `Store` gains `"opera"`;
  - `StorePackage` gains `minify` (design D1);
  - add the `opera` row: `["en"]`, the D2 short description, `storeDesc` dropped, `minify: false`;
  - `storeOf` accepts `"opera"`.

  Run `humanizer:humanizer` over the short description first. The result keeps "gallery wall planner" and "picture frame layout", and stays within 132 characters. Verify 1.1 passes and `pnpm --filter extension typecheck` is clean.

- [x] 1.3 Packaging:
  - `apps/extension/vite.config.ts`: `build.minify: STORES[store].minify`;
  - `apps/extension/package.json`: `zip:opera` builds `dist-opera/` and zips it to `gallery-wall-layout-generator-opera.zip`.

  Verify:
  - `pnpm --filter extension zip` and `zip:edge` give `manifest.json`, `_locales` and `assets/` identical to before (`diff -r` against copies taken before 1.2);
  - `zip:opera` gives `dist-opera/_locales/en` only, and a `manifest.json` equal to Chrome's;
  - its `assets/*.js` are multi-line with readable names. For example, `wc -l` on the largest one is in the thousands, against single digits in `dist/`;
  - `unzip -l` shows `manifest.json` at the zip root;
  - `grep -rlE "Chrome|Edge" dist-opera/manifest.json dist-opera/_locales` prints nothing.

## 2. Install tab names the store (tests first)

- [x] 2.1 In `apps/extension/src/__tests__/background.test.ts`, add one case to "the install tab's store". `howToUrl("fr", false, "opera")`, and `onInstalled` with the Opera store, open `https://framesizes.app/fr/extensions/gallery-wall-layout-generator?pinned=0&store=opera`. Cite {@link openspec/specs/gallery-wall-extension/spec.md#scenario-a-fresh-install-from-opera-add-ons}. The case should pass once 1.2 widens `Store`, since `howToUrl` needs no change. Verify it passes and the other cases are untouched.
- [ ] 2.2 Run a sideload check in Opera. The owner loads `apps/extension/dist-opera` unpacked in Opera stable and confirms:
  - a first install opens `…?pinned=0&store=opera`;
  - the toolbar button opens the panel on the planner;
  - "Try on my wall" opens the panel with the try;
  - `opera://extensions` shows no manifest warning.

  Record the Opera version and results in the PR. Anything that fails stops the change and goes to the owner.

## 3. Screenshots

- [ ] 3.1 Extend `scripts/render-store-graphics.ts` with the Opera step (design D3): three `apps/extension/store/opera/screenshot-<n>-612x408.png`. If the run rewrites the Edge PNGs byte-differently, restore them. Verify each PNG's IHDR reads 612 × 408 with interlace 0, as `manifest.test.ts` reads sizes.
- [ ] 3.2 Show the owner the three PNGs. On approval, record them under CLAUDE.md "Workflow config" → "Design source" ("T28 Opera store screenshots", date) and commit them. Revisions loop here until approved.

## 4. Listing kit

- [ ] 4.1 Create the Claude Doc "Gallery Wall Layout Generator: Opera add-ons" (design D5) with:
  - the summary, one sentence;
  - the long description: written fresh against the Chrome Google Doc's keyword tables, with a Times used column. It names no other browser, calls the panel the "Opera side panel", and ends with "Official website: https://framesizes.app/". Run it through `humanizer:humanizer` before it goes in;
  - the name and short description as packaged;
  - category and links;
  - the graphics list;
  - the package version, 0.1.1.

  Verify the description's character count, stated in the doc, and that it contains none of "Chrome", "Google", "Edge", "Firefox" or "Safari".

- [ ] 4.2 Write the source note (design D4):
  1. Clone the repo fresh into the scratchpad at the branch's last commit.
  2. Run `pnpm install --frozen-lockfile && pnpm --filter extension zip:opera`.
  3. Run `diff -r` of its `dist-opera/` against the one to upload, which must print nothing.

  Then write the note with the commit URL, the Node and pnpm versions, the commands, the output path, and the bundled React versions.

- [ ] 4.3 In the same doc, add the numbered publishing guide:
  1. Opera account, then sign in at addons.opera.com;
  2. the developer upload of `gallery-wall-layout-generator-opera.zip`;
  3. each form field from the kit;
  4. the source note, in the field the form gives for reviewers;
  5. the Opera version used to test;
  6. submit once phase 2 is live (design D6);
  7. the review status page;
  8. where to copy the Opera extension id and the listing URL for the go-live;
  9. how to ship a later version (the "Upgrade" button).

  Link the doc in CLAUDE.md "Workflow config" next to the Edge kit.

## 5. Spec and gates

- [ ] 5.1 After archive, update `openspec/specs/gallery-wall-extension/spec.md` by hand. These sections are not carried by the delta:
  - Public Interface: `Store` adds `"opera"`, `STORES` gains `minify`, `storeOf` takes `"opera"`, plus the `zip:opera` and `dist-opera/` lines;
  - Behavior: the per-store build line names Opera and its unminified scripts.

  Verify `openspec validate --all --no-interactive` passes.

- [ ] 5.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. All must pass.

## Workflow follow-up

- Run the phase review in a fresh `general-purpose` subagent, fix its findings, and log what stays in `docs/backlog.md`.
- `/opsx:archive`, then 5.1. Update the Tracker: T28 becomes `In progress`, and a Log line names the Opera package, the unminified build, the screenshots and the listing kit.
- Push, open the PR to `main`, and turn on auto-merge with a merge commit.
- Phase 2 (`t28-opera-how-to`):
  - check T27's Opera boards against the owner's Opera screenshots (cube Extensions button, pin, panel on the right), and redraw them on the canvas if they differ;
  - X1 and the G1/F2 section pick Opera on `?store=opera` and `OPR/`;
  - ask approval to edit the Opera cases in `apps/web/src/components/extension/__tests__/store.test.ts`;
  - fold in BL-142.
- Go-live, after Opera publishes:
  - set the Opera extension id for the pin poll;
  - About and the Refund Policy name Opera's store.
