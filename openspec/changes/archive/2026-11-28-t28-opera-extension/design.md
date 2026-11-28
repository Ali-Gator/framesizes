# Design

## Context

- The store table and per-store build come from T27 phase 1. See `apps/extension/src/stores.ts` and `apps/extension/vite.config.ts`:
  - `STORE=<store> vite build` writes `dist-<store>/`;
  - the `store-locales` plugin rewrites `_locales` through `packageMessages`;
  - an unknown `STORE` stops the build;
  - `howToUrl` already adds `&store=<store>` for any store but Chrome, so the worker needs only the new `Store` value.
- The owner's check in Opera stable, 2026-11-28 (proposal, Why), with the Chrome `dist/` sideloaded:
  - `chrome.sidePanel` and its `open` are present;
  - the toolbar button and "Try on my wall" both open the panel, which docks on the right;
  - `chrome.action.getUserSettings()` reports the pin.

  Opera's extensions button is a cube at the top right. Its menu lists the extension with a pin. The Opera version was not noted; the kit records it at upload.

- Opera's acceptance criteria and publishing guidelines (help.opera.com, read 2026-11-28):
  - Code must be reviewable, so it "can't be obfuscated or minified". Third-party libraries are exempt only when "genuine and in an unchanged form". For obfuscated code, give a link to the readable source and the steps to reproduce the build.
  - No remote JavaScript. No unused files, redundant permissions or unnecessary manifest entries.
  - One clearly stated purpose.
  - Name: 45 characters at most. Manifest description: 132 at most.
  - Screenshots: 612 × 408, at most 800 × 600, no interlaced PNG.
  - Upload at `addons.opera.com/developer/upload/`.
  - Not stated: review times, rules on other browsers in the listing, or languages.

## Goals / Non-Goals

**Goals:**

- The Opera package is one row in the store table, with no Opera-only code path.
- A package a reviewer can read, and can rebuild from the public repo.

**Non-Goals:**

- `sidebar_action` or `opr.sidebarAction`. The check shows the side panel works, so this would be a second panel mechanism with nothing to gain.
- Phase 2 and the go-live (proposal, Out of this phase).
- Any change to the Chrome or Edge package.

## Decisions

### D1. `minify` joins the store row

`StorePackage` gains `minify: boolean`:

- `true` for Chrome and Edge;
- `false` for Opera.

`vite.config.ts` sets `build.minify: STORES[store].minify`. The flag sits in the pure table, so a unit test pins which store is unminified. The task also greps the built files, so a broken wire in the config is caught too.

Rejected: shipping minified code with a source link. The criteria say obfuscated code "may be handled with a lower priority", and Opera reviews are already slow by developer reports. Unminified code costs only package size, which no visitor downloads from a page.

Rejected: an Opera-only Vite config. That copies every other setting and lets them drift.

Hashed file names and the single bundle stay. Readable variable names and line breaks are what reviewers need.

### D2. The Opera short description

The Opera short description is new copy:

- 132 characters at most;
- different from Chrome's and Edge's;
- led by "gallery wall planner" and "picture frame layout", from the Chrome Google Doc's keyword tables;
- "Opera side panel" is allowed, since it names Opera's own panel;
- no "Chrome", "Google" or "Edge".

Working draft, 131 characters, finalized with humanizer during apply: "Gallery wall planner in the Opera side panel: plan a picture frame layout with sizes, see shop prints at true size, get nail marks."

`storeDesc` is dropped, as for Edge. The long description lives in the kit and is pasted into the upload form.

### D3. Screenshots are re-rendered, never cropped

`scripts/render-store-graphics.ts` gains an Opera step. For each of `apps/extension/store/screenshot-{1,2,3}-*-1280x800.png`:

- a 612 × 408 page shows the image 612 wide, which makes it 382.5 high, centred vertically;
- the background is the image's own top-left pixel colour, read in the page, so the 13 px bands match the dark backdrop;
- the output is `apps/extension/store/opera/screenshot-<n>-612x408.png`, non-interlaced, as Playwright writes it.

Rejected: cropping to 1.5:1. That would cut 40 px off the window frame on each side.

Rejected: 800 × 533, which is under the maximum. 612 × 408 is the size Opera asks for, and the downscale keeps every label legible. The owner judges that on the PNGs.

The script renders the Edge files too. If they differ only in bytes, restore them, so the commit holds the Opera files only.

### D4. The source note proves the build reproduces

The kit's reviewer note gives:

- `https://github.com/Ali-Gator/framesizes/tree/<sha>`, the commit the zip was built from. Use the branch's last commit; merge commits keep it reachable on `main`.
- Node 22.18 or later, and pnpm 12.4.2 (`packageManager`).
- `pnpm install --frozen-lockfile`, then `pnpm --filter extension zip:opera`.
- The output: `apps/extension/gallery-wall-layout-generator-opera.zip`.
- That React and React DOM are bundled, unminified, from the versions in `pnpm-lock.yaml`.

Before the note is written, a fresh clone at that commit is built and `diff -r` is run against the uploaded `dist-opera/`. The note's claim is then tested, not assumed.

### D5. The listing kit is a Claude Doc

Same shape as Edge's kit (T27 D7):

- summary and long description;
- category Productivity;
- links: website `https://framesizes.app/gallery-wall-planner`, support `https://framesizes.app/contact`, privacy policy `https://framesizes.app/privacy-policy`;
- the source note (D4);
- the graphics list with file paths: 128 icon and the three Opera screenshots;
- a numbered publishing guide, written against Opera's form as it is.

Opera's form fields are not documented in full. The guide's field list is checked against the live form on the owner's first upload, and the doc is corrected then. The kit names the package version it was written for, 0.1.1.

### D6. Sequence and the Opera id

1. Apply this change.
2. The owner uploads the zip.
3. Submit after phase 2 is live, so reviewers do not land on the Chrome how-to page.

Opera signs packages itself, so its extension id will differ from Chrome's. The go-live sets it, as T27's did for Edge.

## Risks / Trade-offs

- **A reviewer reads the bundled React as a changed third-party library.** Mitigation: the source note names the bundled versions and the lockfile. If Opera still objects, split `react` and `react-dom` into their own chunk with `manualChunks`, a config-only change.
- **The Opera version the owner tested is not recorded.** Mitigation: the guide's upload step notes the Opera version used. The check covered the APIs we call, not a version range.
- **Opera's review is slow.** Developer forum reports describe long moderation. Mitigation: phase 2 does not wait on the review. The listing kit is ready before phase 2 ships.
- **Unknown upload-form fields**, such as a promo image size. Mitigation: D5's first-upload correction. A missing graphic is one more render in the same script.

## Migration Plan

Nothing to migrate. Rollback means withdrawing the Opera submission. The Chrome and Edge packages and the site do not change.

## Open Questions

- Does Opera's upload form ask for a promo image, and at what size? It is answered at the owner's first upload, and adds one render if so.
