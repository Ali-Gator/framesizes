# Tasks

Branch `t19-change-dpi`, cut from `origin/main` after the engine PR (#89) merged. In every group, tests come first and cite their scenario as `{@link openspec/specs/<capability>/spec.md#<anchor>}`, then the code. Until archive the anchors resolve against this change's deltas.

The reference for layout and copy is the Q3 canvas (CLAUDE.md "Design source"), version `1798559150-0f86`: Widget draws every state, Main and Phone390 draw the page, S1 to S6 draw the states, and `q3.css` holds the styles.

Read the bundled Next.js docs named in a task before writing that code.

## 1. Set-up

- [x] 1.1 Get the owner's approval for proposal items 1–5 and record the date and answers here. Then verify `pnpm test` is green on the branch before any edit. If the owner picks another answer, update the scenarios, design decisions and tasks it touches first.

  Approved by the owner 2026-12-29: items 1–5, all as recommended. `pnpm test` before any edit: green, 876 e2e passed and 10 skipped, 2026-12-29.

- [x] 1.2 Run `humanizer:humanizer` over all of the page's visitor-facing text, taken from the canvas, before any copy or test is written: every section's copy, the FAQ, the widget's lines, notes, errors and buttons, the social image's alt and the `aria-label`s. Keep every size, number, fact and SEO-guide keyword. Leave the title, `h1`, description and keyword headings verbatim. A rewording that changes what the canvas says goes to the owner. Record each edit here, and change the scenarios that quote it. Verify `openspec validate t19-change-dpi --strict` passes.

  Done 2026-12-29. One edit, quoted by no scenario: in "How to increase the DPI of an image", "People mean two different things by this." (a line that only announces the two cards) became "This can mean a higher number in the file or more detail in the photo." The rest stays: its negatives ("no sharper", "Not on this page") correct what visitors believe, and its short lines are widget labels and states.

## 2. Widget logic

- [x] 2.1 Write `components/change-dpi/__tests__/state.test.ts` (design decisions 1 and 2):
  - `INITIAL`: the sample, 300 pressed, before 56 × 42 in, after 13.44 × 10.08 in;
  - every typed DPI in "The DPI errors", plus "1,200" (1200, grouped), 1, 9999 and "300" (presses its chip);
  - `loaded` over the sample (`opened`) and over a file (`replaced`), keeping the DPI; `failed` with each refusal keeps the source; `sample` gives `back`;
  - a DPI change clears the note and `saving`; `load` keeps a picked file;
  - before sizes for 200 × 100 DPI (8.64 × 11 in) and for no stored DPI (none).

  Implement `state.ts`. Verify the tests pass.

- [x] 2.2 Write `copy.test.ts`, pinning every string the widget scenarios quote, in both units where a length appears:
  - the stored lines, the notes with and without a valid DPI, the four refusals, and the reading line at 24,000,000 and 999,999 bytes;
  - the chips' lines, the own-DPI line, the grouped line and the DPI errors;
  - the line for a higher, a lower, the same, a first DPI and two numbers (squashed, stretched);
  - the button, the lines under it and the sample's two lines;
  - the file names: `IMG_2041.jpg`, `my.photo.JPG`, `Screenshot 2026-12-29.png`, and `scan` as a JPEG and as a PNG;
  - the drawn sizes at both widths, on one scale, never under 4 × 3 px;
  - the page's numbers: the answer, the increase section and the four table rows.

  Implement `copy.ts` (design decision 6). Verify the tests pass.

- [x] 2.3 Write `query.test.ts`: `writeQuery` for 300 (`""`), 150, 240 and an error (`undefined`); `readQuery` for 72, 150, 300, 96 and 240, and for `0`, `72.5`, `10000`, `abc`, `1,200` and no key (all 300). Implement `query.ts` (design decision 7). Verify the tests pass.

## 3. Widget UI

- [x] 3.1 Move Q2's upload box into `components/ui/image-drop.tsx` (design decision 5). Verify that `dpi-checker.test.tsx`, `e2e/dpi-checker.spec.ts` and `e2e/dpi-checker-content.spec.ts` pass unedited.
- [x] 3.2 Write a markup test of the widget's server render for "The widget in the server HTML" and "The sample's line", with both units, the group named "New DPI", the field's name and the `aria-live` regions. Build `change-dpi.tsx` (design decision 8) and `app/change-dpi/change-dpi.css` from the canvas's `q3.css`. Verify the test passes.
- [x] 3.3 Verify with DOM tests, each citing its scenario. Build the JPEG and PNG fixtures as bytes with `Image.decode` stubbed, as Q2's DOM tests do:
  - a pick, a second pick, a newer pick over a running read, the reading line with the pick and download buttons disabled, and back to the sample;
  - a JPEG named `scan` whose `File` has an empty `type`, as a browser gives a name with no extension, and a file of another kind with an empty `type` (refused as not an image);
  - the four refusals, each keeping the last image, its DPI and its download, and each revoking the refused file's URL;
  - a file with no DPI and one with two numbers;
  - the chips, the field, its errors with `aria-invalid` and `aria-describedby`, and what waits for a valid DPI;
  - the download: the saved blob's `storedDpi`, type and name for a JPEG and a PNG, the making and saved lines, a change after it, a change during it (saves the DPI clicked, shows no "Saved"), and a file that can no longer be read;
  - the address after each change with no new history entry, an error that keeps it, each shared link, the links it cannot read, and a new address that keeps a picked file.

## 4. The page (`app/change-dpi/`)

- [x] 4.1 Set Q3 live in `site-map.ts` with the SEO guide's title, `h1` and description, and `lastModified` set to the merge date. Add `"Q3"` to PH1's `RelatedTools`. Verify that `checkSiteMap` passes (title 49 characters with the suffix, description 148) and that `site-map.test.ts`, `seo.test.ts`, `related-tools.test.tsx` and `site-footer.test.tsx` pass unedited.
- [x] 4.2 Add `e2e/change-dpi-content.spec.ts`:
  - the outline, the answer in both units, and the widget's server render;
  - the how-to, increase and helps sections with their links;
  - the table in both units, the five questions with the first open, and Related tools;
  - the title, description, canonical, `og:image:alt`, three breadcrumbs with one `BreadcrumbList`, none of `FAQPage`, `HowTo` and `WebApplication`, and the header's current hub;
  - the first screen at 390 × 664;
  - the accessibility check in the four states of "Accessibility checks", at both sizes.

  Add a new Q3 test to `e2e/table-spill.spec.ts` (1280 px, both units) and to `e2e/table-phone.spec.ts` (its phone widths, both units). Build `page.tsx` (design decision 9). Verify the tests pass, and that `updated-line.spec.ts`, `seo-pages.spec.ts` (three content links to `/change-dpi`) and the shell's 320 px and accessibility checks pass.

- [x] 4.3 Build `opengraph-image.tsx` (read `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`; design decision 10). Verify `pnpm build` prerenders it at 1200 × 630, under 300 KB, and look at the PNG.
- [x] 4.4 Add `e2e/change-dpi.spec.ts` with real images, so the browser decodes them. Take the PNG from `e2e/fixtures/photo-6000x4000.png` with a pHYs chunk of 2835 added, as `dpi-checker.spec.ts` does. Make the JPEG in the browser with `canvas.toBlob("image/jpeg")` and add a 72 DPI JFIF density in the test.
  - At 1280 × 800: the layout in "Desktop"; pick the PNG and download it at 300 DPI; catch the `download` event and check the name, that `storedDpi` reads 300 by 300, and that every IDAT chunk equals the picked file's; check that no request made after the pick sends a body or names the file.
  - Pick the JPEG, type 240 and download it: the name, 240 by 240, and the same bytes from the start-of-scan marker on.
  - A JPEG with cut-off EXIF after a good pick: the refusal, with the good file's download still on.
  - `?dpi=150`, a reload, and the back button after three DPI changes.
  - At 390 × 664: "Phone", with the height from "New DPI" to the button's end.
  - At 320 × 640 in cm with a two-number file: no sideways page scroll.

  Verify the tests pass.

- [x] 4.5 Try the widget on an iPhone in the iOS Simulator against the local build: pick a HEIC and a JPEG from Photos, download each at 300 DPI, and open the saved file. If the page receives the HEIC and refuses it, set `accept="image/jpeg,image/png"` on Q3 and repeat (design decision 12). Record the iOS version and results here. If no simulator is available, log a backlog item gated on an iPhone run and say so in the PR.

  Done 2026-12-29 in the iOS Simulator, iPhone 17, iOS 27.2, Safari, against the local build. Two 2400 × 1600 px photos in Photos, one HEIC and one JPEG: Safari hands the page a JPEG, `photo.jpeg`, for both, so the page never sees the HEIC and `accept` stays `image/*`. Each downloaded at 300 DPI; Safari asks "Do you want to download", and both saved files open as JPEGs at 300 × 300 DPI, 2400 px wide.

- [x] 4.6 Run `humanizer:humanizer` over any visitor-facing text added or changed since task 1.2, before its commit. Verify the unit, DOM and content tests pass.

  Done 2026-12-29. The page's prose is the canvas copy already edited in 1.2. The only text added since is two `aria-label`s (Q1's "Other DPI", the widget's name) and the social image's alt from proposal item 3, checked against the skill's patterns: no edits.

## 5. Live-page links elsewhere (approved test edits only)

- [x] 5.1 Point the approved tests at their new scenarios. Each edit adds only Q3:
  - `e2e/dpi-checker-content.spec.ts` → `dpi-checker` "The section with Q3 live" and "Q2 and Q3 live";
  - `e2e/pixels-inches-content.spec.ts` → `pixels-to-inches` "The printing section with Q2 and Q3 live" and "Q1, Q2 and Q3 live";
  - `e2e/photo-prints-content.spec.ts` "links only to live pages" → `photo-print-sizes` "PH1, PH2, Q1, Q2 and Q3 live";
  - `e2e/seo-home.spec.ts` → `seo-base` "The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, Q3, G2, G3, G4 and the company pages" (51 URLs, `/change-dpi` among them).

  Verify they pass. Any other failing test goes to the owner before it is edited.

## 6. Gate

- [x] 6.1 Run `pnpm fix`, `pnpm test`, `pnpm build`, the full e2e suite and `openspec validate --all --no-interactive`. Verify each is green.

  Done 2026-12-29 at 0c8eb49: unit and lint gates green, the build is green, the full e2e suite has 902 passed, 10 skipped and none failed, and `openspec validate` passes 27 of 27.

- [x] 6.2 On the built page at 1280 and 390 px, compare each widget state with the canvas's boards by screenshot. Verify the differences are only those in proposal items 4 and 5 and the edits recorded in 1.2.

  Done 2026-12-29 on the built page: sample, a pick, no stored DPI, two numbers, saved, 72.5 and a refused file, at 1280 and 390, plus 840, the narrowest two-column width. Differences from the canvas:

  - items 4 and 5, and the wording edits from 1.2 ("image" for a picked file);
  - the drop box is Q2's shared one, so its icon is white on the wall colour (design decision 5);
  - the canvas draws prints in a fixed 222 px box, wider than its own 207 px column at 1280, so a 6000 × 4000 px file ran past the panel. The page caps each drawing at its column;
  - near 840 px the canvas's single DPI row cut "Other" short. The row wraps there.

- [x] 6.3 Run the SEO guide's pre-publish checklist for Q3 on the built HTML and record the result here. Log the checks that need the live URL (preview card, Rich Results Test, URL Inspection) as one backlog item, as BL-211 is for Q2. Log the rotated two-density file (`design.md`, Risks) as another.

  Done 2026-12-29 on the built HTML. Pass: status 200, the trailing slash redirects once, no `noindex`, one absolute canonical, the guide's title, description and `h1`, Open Graph and Twitter tags with the page's own 1200 × 630 image (47 KB) and alt, JSON-LD, decorative images with an empty alt, a footer link, three content links in, and a sitemap entry dated 2026-12-29. Not applicable: affiliate links. Needs the live URL: BL-236. The rotated two-density file: BL-237.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review`). Fix its findings, and log what stays unfixed in `docs/backlog.md` (next id BL-236).
- `/opsx:archive`. Then:
  - re-add Public Interface, Behavior and Edge Cases to `openspec/specs/change-dpi/spec.md`, and name the shared upload box in `dpi-checker`'s Public Interface;
  - add the `change-dpi` row to `openspec/specs/README.md`: `apps/web/src/app/change-dpi/**, apps/web/src/components/change-dpi/**`.
- Update the Tracker: set T19 to `Done` and add a Log line.
- Push, open a PR to `main` naming any backlog ids added, and turn on auto-merge with a merge commit.
